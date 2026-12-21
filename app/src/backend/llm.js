// Facts read by a language model (Forge LLMs), with a spend cap and a quiet fallback.
// The model only points at words; code checks every quote and decides everything else (D7, D11).
import { chat } from '@forge/llm';
import { kvs } from '@forge/kvs';

export const MODEL = 'claude-haiku-5-5';
const CALLS_PER_HOUR = 30;

const KEYS = {
  stopped: 'the vehicle was stopped, stuck or not moving',
  blockedFireStation: 'it blocked a fire station, its driveway or apparatus bay doors',
  emergencyVehicleDelayed: 'it delayed or blocked an emergency vehicle (engine, ambulance, police car)',
  emergencyScene: 'it was at or entered an emergency scene (fire, crash scene, police tape, hose lines)',
  crashAlleged: 'the reporter says the vehicle was in a crash or made contact with a person, vehicle or object',
  avWasStruck: 'another vehicle struck the driverless vehicle',
  vulnerableRoadUser: 'a pedestrian, cyclist, scooter rider or wheelchair user was struck',
  fatality: 'someone died',
  hospital: 'someone was taken to or went to a hospital or emergency room',
  injury: 'someone was injured (true) or the reporter says nobody was hurt (false)',
  airbag: 'an air bag deployed',
  towAway: 'a vehicle was towed away',
  nearMiss: 'it nearly hit someone or something, without contact',
  policeNotice: 'a police officer issued a Notice of AV Noncompliance (form OL 325)',
  priorityReview: 'the officer marked priority review on that notice',
  trafficViolation: 'it broke a traffic rule (ran a red light, illegal turn, wrong way, ignored an officer)',
  pickupDropoff: 'it was picking up or dropping off a passenger',
  doubleParked: 'it double-parked or stopped in a travel lane to load',
  bikeLane: 'it was in or blocking a bike lane',
  transit: 'it was in or blocking a bus lane, bus stop or rail line',
  crosswalk: 'it was in or blocking a crosswalk',
  intersection: 'it was stopped in an intersection',
  rail: 'it was on rail or streetcar tracks',
};

const SYSTEM = `You read one report about a driverless vehicle that someone sent to the vehicle's operator.
Record what the report says with the record_facts tool. Rules:
- Every fact needs "quote": the shortest span copied exactly, character for character, from the report that supports it. Never paraphrase, never fix spelling, never join separate parts.
- Include a fact only if the report states it or clearly implies it. If unsure, leave it out.
- A near miss is not a crash. "Could have hit", "almost hit" or "afraid it would hit" is not a crash.
- Something the reporter did ("I hit the brakes", "I banged on the window") is not a crash by the vehicle.
- Use value true or false for each fact. Use false only when the report denies it ("nobody was hurt").
- placeText: the exact words naming where it happened, or "". timeText: the exact words giving when, or "".
Facts you may record:
${Object.entries(KEYS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}`;

const TOOL = {
  type: 'function',
  function: {
    name: 'record_facts',
    description: 'Record the facts stated in the report, each with an exact quote.',
    parameters: {
      type: 'object',
      properties: {
        facts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              key: { type: 'string', enum: Object.keys(KEYS) },
              value: { type: 'boolean' },
              quote: { type: 'string' },
            },
            required: ['key', 'value', 'quote'],
          },
        },
        placeText: { type: 'string' },
        timeText: { type: 'string' },
      },
      required: ['facts', 'placeText', 'timeText'],
    },
  },
};

async function withinBudget() {
  const hour = new Date().toISOString().slice(0, 13);
  const key = `llm-calls-${hour}`;
  const used = (await kvs.get(key)) || 0;
  if (used >= CALLS_PER_HOUR) return false;
  await kvs.set(key, used + 1, { ttl: { value: 2, unit: 'HOURS' } }).catch(() => kvs.set(key, used + 1));
  return true;
}

/**
 * @returns {Promise<{facts: object[], placeText: string, timeText: string, usage: object} | {skipped: string}>}
 */
export async function readWithModel(text) {
  if (!text || text.length > 6000) return { skipped: 'The report is empty or too long for the model.' };
  if (!(await withinBudget())) return { skipped: `The hourly cap of ${CALLS_PER_HOUR} model calls is reached.` };
  try {
    const res = await chat({
      model: MODEL,
      max_completion_tokens: 900,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: text },
      ],
      tools: [TOOL],
      tool_choice: { type: 'function', function: { name: 'record_facts' } },
    });
    const call = res?.choices?.[0]?.message?.tool_calls?.[0];
    let args = call?.function?.arguments;
    if (typeof args === 'string') args = JSON.parse(args);
    if (!args || !Array.isArray(args.facts)) return { skipped: 'The model returned no facts.' };
    const facts = args.facts
      .filter((f) => f && KEYS[f.key] && typeof f.value === 'boolean' && typeof f.quote === 'string' && f.quote.trim())
      .map((f) => ({ key: f.key, value: f.value, quote: f.quote.trim(), source: 'reporter' }));
    console.log('yield llm read', JSON.stringify({ model: MODEL, facts: facts.length, usage: res.usage || null }));
    return { facts, placeText: args.placeText || '', timeText: args.timeText || '', usage: res.usage || null, model: MODEL, at: new Date().toISOString() };
  } catch (e) {
    const code = e?.code || e?.status || e?.name;
    console.warn('yield llm unavailable', JSON.stringify({ code, message: String(e?.message || e).slice(0, 200) }));
    return { skipped: code === 'FORGE_LLMS_USAGE_QUOTA_EXCEEDED' || e?.status === 429 ? 'The model is over its hourly quota.' : 'The model is unavailable.' };
  }
}
