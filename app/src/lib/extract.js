// Facts from a report, by rules. This runs when the language model is unavailable, and it also
// checks the model's output: both return the same shape, and every fact carries `quote`, the
// reporter's exact words, so a person can see where it came from.
import { geocodeAll } from './geo.js';
import { timeWindow, findDuration, DEFAULT_TZ } from './time.js';

// Each pattern returns the first match in the text, or null.
function first(text, patterns) {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return { quote: m[0].trim(), index: m.index };
  }
  return null;
}

function negated(text, index, window = 30) {
  const before = text.slice(Math.max(0, index - window), index).toLowerCase();
  // plain negation ("didn't hit"), near misses ("almost hit") and hypotheticals ("could have hit")
  return /\b(no|not|didn'?t|did not|never|without|wasn'?t|was not|nobody|no one|none|almost|nearly|near(?:ly)? miss|could|would|might|may|will|going to|about to|to avoid|avoid|afraid|worried|if)\b[^.!?]*$/.test(before);
}

const RE = {
  fireStation: [
    /\b(apparatus bay(?: doors?)?|bay doors?|firehouse|fire station(?: driveway| door| doors| exit| apron| ramp)?|station (?:driveway|door|doors|exit|apron|ramp))\b/i,
  ],
  // These read as a fire station only when the report is from fire crews or mentions an engine.
  fireStationInContext: [
    /\b(?:blocking|blocked|in front of|across|outside|sat (?:across|in front of)|parked (?:across|in front of))\s+(?:our|the)\s+(?:station|driveway)\b/i,
    /\b(?:our|the) station\b/i,
  ],
  emergencyVehicle: [
    /\b(?:fire (?:engine|truck|rig)|engine \d{1,3}|truck \d{1,3}|medic \d{1,3}|rescue \d{1,3}|ambulance|ems unit|fire apparatus|patrol car|police car|squad car)\b/i,
    /\b(?:code 3|lights and sirens|lights and siren|running hot|on a call|responding to (?:a|an) (?:call|fire|emergency))\b/i,
    /\b(?:engine|truck|medic|rescue|battalion)\b(?=[^.]{0,40}\b(?:blocked|couldn'?t|could not|delayed|stuck|wait))/i,
  ],
  emergencyScene: [
    /\b(?:(?:fire|crime|emergency|accident|active) scene|fire hose|hose ?line|police tape|crime scene tape|caution tape|perimeter|cordon)\b/i,
  ],
  stopped: [
    /\b(?:stopped|stalled|stuck|frozen|froze|sat|sitting|idling|idled|(?<!(?:a|the|another) )parked|double[- ]parked|won'?t move|would ?n[o']t move|did ?n[o']t move|not moving|stopped moving|blocking|blocked)\b/i,
  ],
  crash: [
    /\b(?:hit|struck|ran into|crashed into|collided with|rear[- ]ended|sideswiped|clipped|bumped into|backed into|knocked (?:me|him|her|them) (?:down|over)|ran over)\s+(?!(?:the|my|his|her|their|our) (?:brakes?|gas|horn|button|pedal|accelerator|road|streets?|panic)\b)(?:(?:me|us|someone|somebody)\b|(?:my|a|an|the|our|his|her|their|another|two|parked)\s+[a-z-]+|(?:pedestrians?|cyclists?|bikes?|scooters?|cars?|vehicles?|people)\b)/i,
    /\b(?:collision|crash|fender[- ]bender|accident) (?:with|involving|between)\b/i,
    /\b(?:was|got|were|been) (?:hit|struck|rear[- ]ended|sideswiped|clipped|run over)\b/i,
  ],
  avStruck: [
    /\b(?:car|driver|truck|bus|someone|vehicle)\s+(?:hit|rear[- ]ended|sideswiped|struck|backed into|ran into)\s+(?:the|your|a)\s+(?:waymo|zoox|tollwind|robotaxi|autonomous|driverless|av|self[- ]driving)\b/i,
    /\b(?:your|the)\s+(?:car|vehicle|robotaxi|av)\s+(?:was|got)\s+(?:hit|rear[- ]ended|sideswiped|struck)\b/i,
  ],
  vulnerable: [
    /\b(?:pedestrian|walking|on foot|crosswalk|while crossing|crossing the street|cyclist|bicycl(?:e|ist)|bike|e-?bike|scooter|wheelchair|stroller|skateboard|motorcycl(?:e|ist)|moped|kid|child|dog walker)\b/i,
  ],
  hospital: [
    /\b(?:hospital|emergency room|\bER\b|urgent care|taken away by ambulance|transported|ambulance took|went to the er|admitted)\b/,
    /\b(?:hospital|emergency room|urgent care|transported)\b/i,
  ],
  injury: [
    /\b(?:injur(?:y|ies|ed)|hurt|bleeding|broken|fracture[ds]?|concussion|bruised|sprain(?:ed)?|pain|stitches)\b/i,
  ],
  noInjury: [
    /\b(?:no one|nobody|no-one) (?:was |got )?(?:hurt|injured)\b/i,
    /\bno injur(?:y|ies)\b/i,
    /\b(?:i'?m|we'?re|i am|we are|everyone(?:'s| is)) (?:fine|ok|okay|unhurt)\b/i,
  ],
  fatality: [/\b(?:killed|died|dead|fatal(?:ity|ly)?)\b/i],
  airbag: [/\bair ?bags?\b/i],
  towAway: [/\b(?:towed|tow truck|tow-away|had to be towed)\b/i],
  policeNotice: [
    /\bnotice of (?:autonomous vehicle|av) noncompliance\b/i,
    /\bOL[- ]?325\b/i,
    /\bnon-?compliance notice\b/i,
  ],
  priorityReview: [/\bpriority review\b/i, /\bpriority box\b/i],
  violation: [
    /\b(?:ran|run|running|blew|blew through|went through) (?:a|the|two)? ?(?:red light|stop sign|red|light)\b/i,
    /\b(?:wrong way|wrong-way|illegal (?:turn|u-?turn|left|right)|u-?turn|no left turn|no right turn|speeding|failed to yield|did not yield|didn'?t yield|ignored (?:the |an? |my )?(?:officer|police|hand signals?|traffic control|flagger)|drove (?:through|into) (?:the )?(?:closure|police tape|cones|scene))\b/i,
  ],
  pudo: [/\b(?:pick(?:ed|ing)? ?up|drop(?:ped|ping)? ?off|pickup|drop-off|dropoff|passengers? (?:got|getting) (?:in|out))\b/i],
  doubleParked: [/\bdouble[- ]park(?:ed|ing)?\b/i, /\bin the (?:travel |traffic )?lane (?:to|while) (?:pick|drop)/i],
  bikeLane: [/\bbike lane\b/i],
  transit: [/\b(?:bus stop|bus lane|transit lane|muni (?:stop|lane|bus|train)|streetcar|light rail|cable car|tracks)\b/i],
  crosswalk: [/\b(?:crosswalk|curb ramp)\b/i],
  intersection: [/\b(?:in the (?:middle of the )?intersection|blocking the intersection|blocked the intersection)\b/i],
  rail: [/\b(?:on the (?:tracks|rails)|train tracks|rail tracks|muni tracks|streetcar tracks)\b/i],
};

const OPERATORS = ['tollwind', 'waymo', 'zoox', 'tesla', 'cruise', 'motional', 'avride', 'nuro', 'may mobility'];

const RESPONDER_UNIT = /\b(?:engine|truck|medic|rescue|ambulance|battalion|squad|unit|e|t|m)\s?#?(\d{1,3})\b/i;

/**
 * @param {string} text the report (summary plus description)
 * @param {object} opts { receivedAt, tz, reporterRole, reporterRoleSource }
 */
export function extractFacts(text, opts = {}) {
  const src = String(text || '');
  const tz = opts.tz || DEFAULT_TZ;
  const facts = [];
  const add = (key, value, hit, extra = {}) => {
    if (!hit) return;
    facts.push({ key, value, quote: hit.quote, source: 'reporter', ...extra });
  };

  // Place
  const places = geocodeAll(src);
  const place = places[0] || null;
  if (place) {
    add('place', place.label, { quote: place.quote }, {
      kind: place.kind, point: place.point, precisionMetres: place.precisionMetres, streetKeys: place.streetKeys || null,
    });
  }

  // Time and duration
  const when = timeWindow(src, opts.receivedAt, tz);
  facts.push({
    key: 'time', value: when.label, quote: when.quote, source: when.quote ? 'reporter' : 'received',
    start: when.start, end: when.end, basis: when.basis, confidence: when.confidence,
  });
  const dur = findDuration(src);
  if (dur) add('duration', dur.minutes, { quote: dur.quote }, { low: dur.low, high: dur.high });

  // What happened
  const station = places.find((p) => p.kind === 'fire-station');
  const fireContext = opts.reporterRole === 'fire' || /\b(?:engine|eng \d|apparatus|firefighters?|fire (?:crew|department|engine|truck)|SFFD|AFD)\b/i.test(src);
  const fs = first(src, RE.fireStation) || (fireContext ? first(src, RE.fireStationInContext) : null);
  if (fs || station) add('blockedFireStation', true, fs || { quote: station.quote });
  const ev = first(src, RE.emergencyVehicle);
  if (ev) add('emergencyVehicleDelayed', true, ev);
  const unit = src.match(RESPONDER_UNIT);
  if (unit && /^(engine|truck|medic|rescue|ambulance|battalion|squad|unit)/i.test(unit[0])) {
    add('responderUnit', unit[0].replace(/\s+/g, ' '), { quote: unit[0] });
  }
  add('emergencyScene', true, first(src, RE.emergencyScene));

  const stop = first(src, RE.stopped);
  if (stop && !negated(src, stop.index, 12)) add('stopped', true, stop);

  const crash = first(src, RE.crash);
  // "I struck the hood" or "we hit the curb": the reporter is the actor, not the vehicle.
  const reporterActs = crash && !/^(?:was|got|were|been)\b/i.test(crash.quote) && /\b(?:i|we)\s+(?:then\s+|accidentally\s+|almost\s+)?$/i.test(src.slice(Math.max(0, crash.index - 16), crash.index));
  const crashAlleged = crash && !reporterActs && !negated(src, crash.index);
  if (crashAlleged) {
    add('crashAlleged', true, crash);
    const struck = first(src, RE.avStruck);
    if (struck) add('avWasStruck', true, struck);
    const vru = first(src, RE.vulnerable);
    if (vru) add('vulnerableRoadUser', true, vru);
    const fatal = first(src, RE.fatality);
    if (fatal && !negated(src, fatal.index)) add('fatality', true, fatal);
    const noHurt = first(src, RE.noInjury);
    const hosp = first(src, RE.hospital);
    const hurt = first(src, RE.injury);
    if (hosp && !negated(src, hosp.index)) add('hospital', true, hosp);
    if (noHurt) add('injury', false, noHurt);
    else if (hurt && !negated(src, hurt.index)) add('injury', true, hurt);
    const bag = first(src, RE.airbag);
    if (bag && !negated(src, bag.index)) add('airbag', true, bag);
    const tow = first(src, RE.towAway);
    if (tow && !negated(src, tow.index)) add('towAway', true, tow);
  } else {
    const near = src.match(/\b(?:almost|nearly|just missed|close call|near[- ]miss(?:ed)?)\b(?:\s+[A-Za-z'-]+){0,3}/i);
    if (near) add('nearMiss', true, { quote: near[0].trim() });
  }

  const notice = first(src, RE.policeNotice);
  if (notice) {
    add('policeNotice', true, notice);
    const pr = first(src, RE.priorityReview);
    // "priority review is not marked" negates after the words, so look both ways.
    const after = pr ? src.slice(pr.index + pr.quote.length, pr.index + pr.quote.length + 30) : '';
    const deniedAfter = /^\s*(?:box\s+)?(?:is|was)?\s*(?:not|n't|un)(?:\s*(?:marked|checked|ticked|selected))|^\s*(?:box\s+)?(?:is|was)?\s*(?:left\s+)?(?:blank|unchecked|unmarked)/i.test(after);
    if (pr && !negated(src, pr.index, 15) && !deniedAfter) add('priorityReview', true, pr);
  }
  const viol = first(src, RE.violation);
  if (viol && !negated(src, viol.index, 12)) add('trafficViolation', true, viol);

  const pu = first(src, RE.pudo);
  if (pu) add('pickupDropoff', true, pu);
  add('doubleParked', true, first(src, RE.doubleParked));
  add('bikeLane', true, first(src, RE.bikeLane));
  add('transit', true, first(src, RE.transit));
  add('crosswalk', true, first(src, RE.crosswalk));
  add('intersection', true, first(src, RE.intersection));
  add('rail', true, first(src, RE.rail));

  // Vehicle hints: the reporter rarely has these, but use them when given.
  const fleet = src.match(/\b(?:TW|tw)[- ]?(\d{3,4})\b/);
  if (fleet) add('fleetNumber', `TW-${fleet[1].padStart(4, '0')}`, { quote: fleet[0] });
  const plate = src.match(/\b(?:plate|license|licence|tag)s?\s*(?:#|no\.?|number)?\s*:?\s*([A-Z0-9]{2,8}(?:[- ][A-Z0-9]{1,4})?)\b/i);
  if (plate && /\d/.test(plate[1])) add('plate', plate[1].toUpperCase(), { quote: plate[0] });
  const lower = src.toLowerCase();
  for (const op of OPERATORS) {
    const i = lower.search(new RegExp(`\\b${op}\\b`));
    if (i >= 0) { add('operatorNamed', titleOp(op), { quote: src.slice(i, i + op.length) }); break; }
  }

  // Who is reporting: the request type says it best; otherwise look for words.
  const role = opts.reporterRole ? { value: opts.reporterRole, quote: '', source: opts.reporterRoleSource || 'request type' } : roleFromText(src);
  if (role) facts.push({ key: 'reporterRole', value: role.value, quote: role.quote || '', source: role.quote ? 'reporter' : role.source });

  return { facts, place, places, when, duration: dur, extractor: 'rules' };
}

function titleOp(op) {
  return op.split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

function roleFromText(src) {
  const fire = src.match(/\b(?:captain|lieutenant|firefighter|fire department|SFFD|AFD|engine company|battalion chief|our engine|our station|our apparatus)\b/i);
  if (fire) return { value: 'fire', quote: fire[0] };
  const police = src.match(/\b(?:officer|sergeant|SFPD|APD|police department|badge|patrol)\b/i);
  if (police) return { value: 'police', quote: police[0] };
  const ems = src.match(/\b(?:paramedic|EMT|EMS|medic unit)\b/i);
  if (ems) return { value: 'ems', quote: ems[0] };
  return null;
}

/** Lookup helper: the value of a fact, honouring analyst overrides (last one wins). */
export function factValue(facts, key) {
  let v;
  for (const f of facts || []) if (f.key === key) v = f.value;
  return v;
}

/** Keep only facts whose quote really appears in the text (for model output). */
export function verifyQuotes(facts, text) {
  const src = String(text || '');
  const kept = [];
  const dropped = [];
  for (const f of facts || []) {
    if (!f.quote || f.source !== 'reporter' || src.includes(f.quote)) kept.push(f);
    else dropped.push(f);
  }
  return { kept, dropped };
}
