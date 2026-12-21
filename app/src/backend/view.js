// What the report panel shows, shaped on the server so the panel stays simple and every string
// uses the operator's time zone.
import { FACT_LABELS, CORRECTABLE } from '../lib/analyze.js';
import { clock, localDate, daysUntil } from '../lib/time.js';
import { resolutionText } from '../lib/match.js';
import { humanDate } from '../lib/duties.js';

const TYPE_WORDS = {
  stop: 'Stopped',
  'remote-assistance': 'Remote assistance',
  collision: 'Collision',
  'emergency-yield': 'Yielded to an emergency vehicle',
  passed: 'Passed by',
};

const ROLE_WORDS = { fire: 'Fire department', police: 'Police', ems: 'EMS', 'city-311': 'City 311 record' };

function minutesBetween(a, b) {
  return Math.round(((Date.parse(b) - Date.parse(a)) / 60000) * 10) / 10;
}

/**
 * When a vehicle event happened, on the desk's own calendar: "20 December 2026, 21:38–21:47". The date is
 * the local one: an evening stop in San Francisco is already the next day in UTC.
 */
export function eventWhen(e, tz) {
  if (!e?.start) return '';
  const day = localDate(e.start, tz);
  const date = humanDate(day);
  if (!e.end || e.end === e.start) return `${date}, ${clock(e.start, tz)}`;
  const endDay = localDate(e.end, tz);
  if (endDay !== day) return `${date}, ${clock(e.start, tz)} to ${humanDate(endDay)}, ${clock(e.end, tz)}`;
  if (clock(e.end, tz) === clock(e.start, tz)) return `${date}, ${clock(e.start, tz)}`;
  return `${date}, ${clock(e.start, tz)}–${clock(e.end, tz)}`;
}

const spanText = eventWhen;

export function eventView(e, tz) {
  if (!e) return null;
  const mins = e.end ? minutesBetween(e.start, e.end) : 0;
  return {
    eventId: e.eventId,
    fleetId: e.fleetId,
    type: e.type,
    typeText: TYPE_WORDS[e.type] || e.type,
    when: spanText(e, tz),
    minutes: mins,
    lengthText: mins >= 1 ? `${Math.round(mins)} min` : mins > 0 ? `${Math.round(mins * 60)} s` : null,
    afterwards: e.resolution ? resolutionText(e.resolution) : null,
    inService: e.inService !== false,
    travelLane: Boolean(e.travelLane),
    synthetic: Boolean(e.synthetic),
    source: e.source || null,
  };
}

function whenText(iso, tz) {
  return iso ? `${humanDate(localDate(iso, tz))}, ${clock(iso, tz)}` : null;
}

/** "20 Dec 2026, 17:14": short enough for a list of entries in a narrow panel. */
function shortWhen(iso, tz) {
  return iso ? `${humanDate(localDate(iso, tz)).replace(/ ([A-Z][a-z]{2})[a-z]+ /, ' $1 ')}, ${clock(iso, tz)}` : null;
}

const HISTORY_WORDS = {
  confirmed: 'Confirmed the vehicle',
  rejected: 'Ruled out a vehicle',
  unconfirmed: 'Undid the vehicle confirmation',
  restored: 'Restored a vehicle',
  corrected: 'Changed a fact',
  'correction-removed': 'Undid a fact change',
  'filings-created': 'Created filings',
  replied: 'Sent the reply',
  'read-again': 'Read the report again',
  'new-event': 'Checked a new fleet event',
};

const READ_HISTORY = {
  'model and rules': 'Read by the language model, checked by rules',
  'by the language model, checked by rules': 'Read by the language model, checked by rules',
  rules: 'Read by rules',
  'by rules': 'Read by rules',
  'city 311 record': 'Read from the City 311 record',
  'from the City 311 record': 'Read from the City 311 record',
};

/**
 * One line of the panel's activity list. Older entries stored raw details ("stopped = false",
 * full event ids, every filing's title); they are shown in the same words as new ones.
 */
export function historyText(h) {
  const d = h.detail || '';
  if (h.action === 'read') return READ_HISTORY[d] || 'Read the report';
  if (h.action === 'corrected' || h.action === 'correction-removed') {
    let label = d;
    let value = null;
    const raw = d.match(/^(\w+) = (true|false|null)$/);
    const said = d.match(/^(.*): (Yes|No)$/);
    if (raw) {
      label = FACT_LABELS[raw[1]] || raw[1];
      value = raw[2] === 'null' ? null : raw[2] === 'true' ? 'Yes' : 'No';
    } else if (said) {
      [, label, value] = said;
    }
    return h.action === 'corrected' && value ? `Changed “${label}” to ${value}` : `Undid the change to “${label}”`;
  }
  let detail = d;
  const event = d.match(/^(.+)-(\d{8})-(\d{2})(\d{2})$/);
  if (event) detail = `${event[1]}, event at ${event[3]}:${event[4]}`;
  if (h.action === 'filings-created') detail = d.split('; ').map((s) => s.split(' ')[0]).join(', ');
  const words = HISTORY_WORDS[h.action] || h.action;
  return detail ? `${words}: ${detail}` : words;
}

function factDisplay(f, tz) {
  if (f.key === 'reporterRole') return ROLE_WORDS[f.value] || String(f.value);
  if (f.key === 'time' && f.start && f.end && tz) {
    const sameDay = localDate(f.start, tz) === localDate(f.end, tz);
    return sameDay ? `${humanDate(localDate(f.start, tz))}, ${clock(f.start, tz)}–${clock(f.end, tz)}` : `${whenText(f.start, tz)} to ${whenText(f.end, tz)}`;
  }
  if (f.key === 'duration') return `About ${f.value} minutes`;
  if (typeof f.value === 'boolean') return f.value ? 'Yes' : 'No';
  return String(f.value);
}

// Where a fact came from, when the quote alone does not say it. Facts both readers agree on
// need no note: the header already says how the report was read.
function factSource(f) {
  if (f.source === 'analyst') return 'Changed by a person';
  if (f.source === 'received') return 'No time given, so the hours before the report arrived';
  if (f.source === 'city 311 record') return 'From the City 311 record';
  if (f.source && f.source.startsWith("Reporter's organization")) return f.source;
  if (f.source === 'request type') return 'From the request type';
  if (f.disputed) return 'The model and the rules read this differently; check it';
  if (f.readers?.length === 1 && f.readers[0] === 'model') return 'Only the model read this; the quote is checked';
  if (f.readers?.length === 1 && f.readers[0] === 'rules') return 'Only the rules read this';
  return null;
}

export function factsView(a, tz) {
  const corrected = new Map((a.corrections || []).map((c) => [c.key, c]));
  const seen = new Map();
  for (const f of a.facts || []) seen.set(f.key, f); // later entries (corrections) win
  const order = ['place', 'time', 'duration', 'blockedFireStation', 'emergencyVehicleDelayed', 'responderUnit', 'emergencyScene', 'stopped',
    'crashAlleged', 'avWasStruck', 'vulnerableRoadUser', 'injury', 'hospital', 'fatality', 'airbag', 'towAway', 'nearMiss',
    'policeNotice', 'priorityReview', 'trafficViolation', 'pickupDropoff', 'doubleParked', 'bikeLane', 'transit', 'crosswalk',
    'intersection', 'rail', 'fleetNumber', 'plate', 'operatorNamed', 'reporterRole'];
  const keys = [...seen.keys()].sort((x, y) => (order.indexOf(x) + 100 * (order.indexOf(x) < 0)) - (order.indexOf(y) + 100 * (order.indexOf(y) < 0)));
  return keys.map((key) => {
    const f = seen.get(key);
    const original = (a.facts || []).find((x) => x.key === key && x.source !== 'analyst');
    return {
      key,
      label: FACT_LABELS[key] || key,
      value: f.value,
      display: factDisplay(f, tz),
      quote: f.quote || original?.quote || null,
      source: factSource(f),
      disputed: Boolean(f.disputed) && !corrected.has(key),
      corrected: corrected.has(key),
      correctable: CORRECTABLE.includes(key),
      precision: key === 'place' && f.precisionMetres ? `within about ${f.precisionMetres} m` : null,
      confidence: key === 'time' ? f.confidence || null : null,
    };
  });
}

function strengthText(c) {
  return c.confidence === 'strong' ? 'Strong match' : c.confidence === 'possible' ? 'Possible match' : 'Weak match';
}

export function panelView(a, { issueKey, tz, draft, profile }) {
  const filings = a.filings || {};
  const duty = (d) => {
    const daysLeft = daysUntil(d.due?.date, tz);
    return {
      id: d.id,
      status: d.status,
      regulator: d.regulator,
      title: d.title,
      reasons: d.reasons,
      due: d.due ? { date: d.due.date, label: d.due.label, basis: d.due.basis, package: d.due.package || null, daysLeft } : null,
      late: Boolean(d.late) || (daysLeft != null && daysLeft < 0 && !filings[d.id]),
      quotes: d.quotes || [],
      copies: (d.copies || []).map((c) => c.what),
      hasTemplate: ['cpuc-stoppage', 'cpuc-complaint', 'dmv-immobilization', 'dmv-ol325'].includes(d.template),
      filing: filings[d.id] || null,
    };
  };
  const view = {
    issueKey,
    operator: profile?.operator || 'Tollwind',
    state: a.index?.state || null,
    readBy: a.extractor,
    modelNote: a.modelNote || null,
    analysedAt: a.analysedAt,
    receivedAt: a.noticeAt,
    receivedText: `${humanDate(localDate(a.noticeAt, tz))}, ${clock(a.noticeAt, tz)}`,
    report: { text: a.report?.text || '', requestType: a.report?.requestType || null, organization: a.report?.organization || null },
    city311: a.city311 || null,
    facts: factsView(a, tz),
    vehicle: a.confirmed ? {
      fleetId: a.confirmed.fleetId,
      by: a.confirmed.by || null,
      at: a.confirmed.at,
      via: a.confirmed.via || 'panel',
      event: eventView(a.confirmedEvent, tz),
      registry: a.vehicle ? { make: a.vehicle.make, model: a.vehicle.model, year: a.vehicle.year, plate: a.vehicle.plate, vin: a.vehicle.vin, synthetic: Boolean(a.vehicle.synthetic) } : null,
    } : null,
    candidates: (a.candidates || []).map((c) => ({
      eventId: c.eventId,
      fleetId: c.fleetId,
      score: c.score,
      confidence: c.confidence,
      strength: strengthText(c),
      reasons: c.reasons,
      metres: c.distanceMetres,
      event: eventView(c.summary, tz),
    })),
    rejected: a.rejected || [],
    searched: a.searched,
    duties: (a.duties || []).map(duty),
    reply: { draft: draft?.text || '', basis: draft?.basis || [], sent: a.reply ? { ...a.reply, when: whenText(a.reply.at, tz) } : null },
    history: (a.history || []).slice(-12).reverse().map((h) => ({ ...h, when: shortWhen(h.at, tz), text: historyText(h) })),
  };
  view.next = nextStep(view);
  return view;
}

/** The one thing to do next on this report, so nobody has to work it out from the sections. */
function nextStep(v) {
  const required = v.duties.filter((d) => d.status === 'required');
  const toFile = required.filter((d) => !d.filing);
  const firstDue = toFile.filter((d) => d.due).sort((x, y) => (x.due.date < y.due.date ? -1 : 1))[0];
  if (!v.vehicle && v.candidates.length) {
    const top = v.candidates[0];
    return { done: false, text: `Next: confirm the vehicle. ${top.fleetId} is the ${top.confidence === 'strong' ? 'strong' : 'best'} match.` };
  }
  if (toFile.length) {
    return { done: false, text: `Next: create ${toFile.length === 1 ? 'the filing' : `${toFile.length} filings`}${firstDue ? `, the first due ${firstDue.due.label.replace(/^by /, '')}` : ''}.` };
  }
  if (!v.reply.sent) {
    return { done: false, text: v.vehicle || !v.candidates.length ? 'Next: send the reply to the reporter.' : 'Next: send the reply.' };
  }
  return { done: true, text: required.length ? `Done here: ${required.length === 1 ? 'the filing is' : 'the filings are'} on the Filings page, and the reply is sent.` : 'Done here: nothing to file, and the reply is sent.' };
}
