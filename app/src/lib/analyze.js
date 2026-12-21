// One report, analysed: facts with the reporter's words, the vehicle candidates, and the duties.
// Pure function of its inputs, so the trigger, the panel, the Rovo actions and the tests all get
// the same answer.
import { extractFacts, factValue, verifyQuotes } from './extract.js';
import { geocodeAll } from './geo.js';
import { parseTimeWindow, DEFAULT_TZ } from './time.js';
import { rankCandidates, MATCH_LIMITS } from './match.js';
import { assessDuties, DEFAULT_PROFILE } from './duties.js';
import { replayRecord, zonedFloating } from './demo.js';

export const ANALYSIS_VERSION = 1;
const HOUR = 3600 * 1000;

// Facts where missing one costs a filing: if either reader sees it, keep it and flag the disagreement.
const SAFETY_KEYS = new Set(['crashAlleged', 'fatality', 'hospital', 'vulnerableRoadUser', 'airbag', 'towAway', 'policeNotice', 'priorityReview', 'blockedFireStation', 'emergencyVehicleDelayed', 'emergencyScene']);

/**
 * Merge the model's facts (already checked against the text) with the rules' facts.
 * Place and time always come from the rules (geocoder, clock arithmetic); the model only
 * points at the words.
 */
export function mergeFacts(rulesFacts, modelFacts, text) {
  if (!modelFacts?.length) return rulesFacts;
  const { kept } = verifyQuotes(modelFacts.map((f) => ({ ...f, source: 'reporter' })), text);
  const out = rulesFacts.filter((f) => ['place', 'time', 'duration', 'reporterRole', 'fleetNumber', 'plate', 'operatorNamed', 'responderUnit'].includes(f.key));
  const keys = new Set([...rulesFacts.map((f) => f.key), ...kept.map((f) => f.key)]);
  for (const key of keys) {
    if (out.some((f) => f.key === key)) continue;
    const r = rulesFacts.find((f) => f.key === key);
    const m = kept.find((f) => f.key === key);
    if (r && m) {
      out.push(r.value === m.value ? { ...m, readers: ['model', 'rules'] } : { ...(r.value === true ? r : m), disputed: true, readers: ['model', 'rules'] });
    } else if (m) {
      out.push({ ...m, readers: ['model'] });
    } else if (r) {
      // The model did not see it. Keep safety facts (and flag them); drop the rest.
      if (SAFETY_KEYS.has(key) && r.value === true) out.push({ ...r, disputed: true, readers: ['rules'] });
      else if (!SAFETY_KEYS.has(key)) out.push({ ...r, readers: ['rules'] });
    }
  }
  return out;
}

// When the rules found no place or time, the model's pointer to the words can help; the
// geocoder and the clock arithmetic still do the work, and the words must be in the text.
function withModelHints(rulesFacts, modelRead, text, receivedAt, tz) {
  if (!modelRead) return rulesFacts;
  let facts = rulesFacts;
  const placeText = (modelRead.placeText || '').trim();
  if (placeText && text.includes(placeText) && !facts.some((f) => f.key === 'place')) {
    const [p] = geocodeAll(placeText);
    if (p) {
      facts = [...facts, { key: 'place', value: p.label, quote: p.quote, source: 'reporter', kind: p.kind, point: p.point, precisionMetres: p.precisionMetres, streetKeys: p.streetKeys || null, readers: ['model'] }];
    }
  }
  const timeText = (modelRead.timeText || '').trim();
  const t = facts.find((f) => f.key === 'time');
  if (timeText && text.includes(timeText) && t && t.basis === 'received') {
    const w = parseTimeWindow(timeText, receivedAt, tz);
    if (w.basis !== 'received') {
      facts = facts.map((f) => (f.key === 'time' ? { ...f, value: w.label, quote: w.quote, start: w.start, end: w.end, basis: w.basis, confidence: w.confidence, source: 'reporter', readers: ['model'] } : f));
    }
  }
  return facts;
}

/** Facts for a replayed City 311 record: published fields only, quoted from the description. */
function factsFor311(text, receivedAt, tz) {
  const id = text.match(/City 311 record (\d+)/);
  const rec = id ? replayRecord(id[1]) : null;
  if (!rec) return null;
  const facts = [];
  // Quote the record's own lines when the text carries them; otherwise quote the published field.
  const line = (prefix, fallback) => {
    const l = text.split('\n').find((x) => x.startsWith(prefix));
    return l ? l.replace(new RegExp(`^${prefix}\\s*`), '') : fallback;
  };
  const filedMs = zonedFloating(rec.filed, tz);
  facts.push({
    key: 'place', value: rec.place, quote: line('Location:', rec.place), source: 'city 311 record',
    kind: rec.placeKind, point: [rec.lon, rec.lat], precisionMetres: 25, streetKeys: null,
  });
  const window = parseTimeWindow('', new Date(filedMs).toISOString(), tz); // the hours before it was filed
  facts.push({
    key: 'time', value: window.label, quote: line('Filed:', `${rec.filed.replace('T', ' ').slice(0, 16)} San Francisco time`), source: 'city 311 record',
    start: window.start, end: new Date(filedMs).toISOString(), basis: 'filed', confidence: 'low',
  });
  if (rec.category === 'stopped_improperly') facts.push({ key: 'stopped', value: true, quote: `Category: ${line('Category:', 'stopped improperly')}`, source: 'city 311 record' });
  // "unknown" and "other" name nobody, so they are not an operator named by the reporter.
  if (rec.operator && !['unknown', 'other'].includes(rec.operator.toLowerCase())) facts.push({ key: 'operatorNamed', value: rec.operator, quote: `Operator recorded: ${line('Operator recorded:', rec.operator)}`, source: 'city 311 record' });
  facts.push({ key: 'reporterRole', value: 'city-311', quote: '', source: 'request type' });
  return { facts, record: rec };
}

/**
 * @param {object} input
 * @param {string} input.text            summary plus description
 * @param {string} input.receivedAt      when the desk received it (ISO)
 * @param {string} [input.requestType]   'emergency' | 'report' | 'notice' | 'city-311'
 * @param {string} [input.reporterRole]  'fire' | 'police' | 'ems' | null
 * @param {object[]} input.events        fleet events near the report's time
 * @param {object[]} [input.modelFacts]  facts read by the language model, if it ran
 * @param {object} [input.previous]      the stored analysis (keeps confirmation, rejections and corrections)
 */
export function analyzeReport({ text, receivedAt, requestType = null, reporterRole = null, reporterRoleSource = null, events = [], modelRead = null, previous = null, tz = DEFAULT_TZ, profile = DEFAULT_PROFILE, now = new Date().toISOString() }) {
  const city = requestType === 'city-311' ? factsFor311(text, receivedAt, tz) : null;
  const rules = city ? { facts: city.facts } : extractFacts(text, { receivedAt, tz, reporterRole: reporterRole || undefined, reporterRoleSource: reporterRoleSource || undefined });
  const modelFacts = modelRead?.facts || null;
  let facts = city ? rules.facts : mergeFacts(withModelHints(rules.facts, modelRead, text, receivedAt, tz), modelFacts, text);
  const corrections = previous?.corrections || [];
  facts = [...facts, ...corrections];

  const rejected = new Set(previous?.rejected || []);
  const candidates = rankCandidates({ facts }, events.filter((e) => !rejected.has(e.eventId)), { tz })
    .slice(0, 5)
    .map(({ event, ...c }) => ({ ...c, summary: eventSummary(event, tz) }));
  // A confirmation stands even if its event falls outside the window loaded this time.
  const confirmed = previous?.confirmed || null;
  const confirmedEvent = confirmed
    ? events.find((e) => e.eventId === confirmed.eventId) || previous?.confirmedEvent || null
    : null;
  const duties = assessDuties({ facts, event: confirmedEvent, noticeAt: receivedAt, profile });

  return {
    version: ANALYSIS_VERSION,
    analysedAt: now,
    noticeAt: receivedAt,
    extractor: city ? 'city 311 record' : modelFacts?.length ? 'model and rules' : 'rules',
    modelNote: modelRead?.skipped || null,
    facts,
    corrections,
    candidates,
    searched: { metres: MATCH_LIMITS.maxMetres, minutes: MATCH_LIMITS.maxMinutesApart, events: events.length },
    confirmed,
    confirmedEvent,
    rejected: [...rejected],
    duties,
    city311: city ? { caseId: city.record.caseId, filed: city.record.filed } : null,
  };
}

/** The window of fleet events worth loading for a report: its time window plus the match margin. */
export function eventWindow(text, receivedAt, requestType, tz = DEFAULT_TZ) {
  let start;
  let end;
  if (requestType === 'city-311') {
    const id = text.match(/City 311 record (\d+)/);
    const rec = id ? replayRecord(id[1]) : null;
    const filed = rec ? zonedFloating(rec.filed, tz) : Date.parse(receivedAt);
    start = filed - 6 * HOUR;
    end = filed;
  } else {
    const w = parseTimeWindow(text, receivedAt, tz);
    start = Date.parse(w.start);
    end = Date.parse(w.end);
  }
  const margin = MATCH_LIMITS.maxMinutesApart * 60 * 1000;
  // Events are stored by start time; a long stop can start well before the window.
  return { from: new Date(start - margin - 2 * HOUR).toISOString(), to: new Date(end + margin).toISOString() };
}

/** A compact, display-ready description of a vehicle event. */
export function eventSummary(e, tz = DEFAULT_TZ) {
  if (!e) return null;
  return {
    eventId: e.eventId, fleetId: e.fleetId, type: e.type, start: e.start, end: e.end, lon: e.lon, lat: e.lat,
    resolution: e.resolution || null, inService: e.inService, travelLane: e.travelLane, synthetic: Boolean(e.synthetic),
    source: e.source || null, note: e.note || null, tz,
  };
}

/** Facts a person can correct, and the plain words for each. */
export const FACT_LABELS = {
  place: 'Place',
  time: 'Time',
  duration: 'How long (minutes)',
  blockedFireStation: 'Blocked a fire station',
  emergencyVehicleDelayed: 'Delayed an emergency vehicle',
  responderUnit: 'Responder unit',
  emergencyScene: 'At an emergency scene',
  stopped: 'Vehicle stopped',
  crashAlleged: 'Crash alleged',
  avWasStruck: 'Our vehicle was struck',
  vulnerableRoadUser: 'Pedestrian or cyclist involved',
  fatality: 'Death alleged',
  hospital: 'Taken to hospital',
  injury: 'Injury',
  airbag: 'Air bag deployed',
  towAway: 'Towed away',
  nearMiss: 'Near miss',
  policeNotice: 'Police Notice of AV Noncompliance',
  priorityReview: 'Priority review marked',
  trafficViolation: 'Traffic violation alleged',
  pickupDropoff: 'Pickup or drop-off',
  doubleParked: 'Double-parked',
  bikeLane: 'Bike lane',
  transit: 'Transit lane or stop',
  crosswalk: 'Crosswalk',
  intersection: 'In the intersection',
  rail: 'On rail tracks',
  fleetNumber: 'Fleet number given',
  plate: 'Plate given',
  operatorNamed: 'Operator named',
  reporterRole: 'Reporter',
};

/** Facts whose values a person may set to true or false. */
export const CORRECTABLE = ['crashAlleged', 'avWasStruck', 'vulnerableRoadUser', 'fatality', 'hospital', 'airbag', 'towAway', 'policeNotice', 'priorityReview', 'blockedFireStation', 'emergencyVehicleDelayed', 'emergencyScene', 'stopped', 'trafficViolation', 'pickupDropoff', 'doubleParked', 'bikeLane', 'transit', 'crosswalk', 'intersection', 'rail'];

export { factValue };
