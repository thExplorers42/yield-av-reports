// Which of our vehicles was it? Scores the fleet's own events against what the reporter said
// (place, time, what happened) and explains each score in words a person can check.
import { distanceMetres, distanceToStreet, nearestCorner, fireStations } from './geo.js';
import { clock, DEFAULT_TZ } from './time.js';

const MIN = 60 * 1000;

export const MATCH_LIMITS = {
  // Beyond these, an event is not a candidate at all.
  maxMetres: 300,
  maxMinutesApart: 30,
  // Street-only reports ("on Market"): the event must be on that street.
  streetMetres: 40,
};

const RESOLUTION_TEXT = {
  resumed: 'it moved on by itself',
  'remote-guidance': 'remote assistance guided it out',
  'remote-driver': 'a remote driver moved it',
  'field-technician': 'a field technician drove it away',
  'first-responder': 'a first responder drove it out of the way',
  towed: 'it was towed',
};

export function resolutionText(r) {
  return RESOLUTION_TEXT[r] || 'resolution not recorded';
}

const TYPE_TEXT = {
  stop: 'stopped',
  collision: 'was in a collision',
  'emergency-yield': 'yielded to an emergency vehicle',
  'remote-assistance': 'asked for remote assistance',
  passed: 'passed',
};

function hasFact(facts, key) {
  let v;
  for (const f of facts || []) if (f.key === key) v = f.value;
  return v === true || (typeof v === 'number' && v > 0) || (typeof v === 'string' && v.length > 0);
}

function factOf(facts, key) {
  let found;
  for (const f of facts || []) if (f.key === key) found = f;
  return found;
}

/** Minutes between two intervals (0 if they overlap). */
function minutesApart(aStart, aEnd, bStart, bEnd) {
  if (aEnd >= bStart && bEnd >= aStart) return 0;
  return Math.min(Math.abs(bStart - aEnd), Math.abs(aStart - bEnd)) / MIN;
}

function stationNear(point, metres = 40) {
  let best = null;
  for (const s of fireStations()) {
    const d = distanceMetres(point, s.pt);
    if (d <= metres && (!best || d < best.d)) best = { ...s, d };
  }
  return best;
}

/**
 * Rank fleet events against a report.
 * @param {{facts: object[]}} report  facts from extract.js (place fact carries point/precision/streetKeys)
 * @param {object[]} events vehicle events
 * @returns {Array<{eventId, fleetId, score, confidence, distanceMetres, minutesApart, reasons: string[], event}>}
 */
export function rankCandidates(report, events, { tz = DEFAULT_TZ, limits = MATCH_LIMITS } = {}) {
  const facts = report.facts || [];
  const place = factOf(facts, 'place');
  const time = factOf(facts, 'time');
  const tStart = time ? Date.parse(time.start) : null;
  const tEnd = time ? Date.parse(time.end) : null;
  const wantsStop = ['blockedFireStation', 'emergencyVehicleDelayed', 'stopped', 'doubleParked', 'emergencyScene'].some((k) => hasFact(facts, k));
  const wantsCrash = hasFact(facts, 'crashAlleged');
  const fleetHint = factOf(facts, 'fleetNumber')?.value;
  const duration = factOf(facts, 'duration');

  const out = [];
  // Breaks ties between equal scores: minutes from the middle of the event to the moment the reporter gave.
  const fromSaid = new Map();
  for (const ev of events || []) {
    const point = [ev.lon, ev.lat];
    const eStart = Date.parse(ev.start);
    const eEnd = Date.parse(ev.end || ev.start);
    const reasons = [];

    // Where
    let sPlace = 0.25; // no place given: weak evidence either way
    let dist = null;
    if (place?.point) {
      dist = distanceMetres(point, place.point);
      const allowed = (place.precisionMetres || 50) + 60;
      if (dist > Math.max(limits.maxMetres, allowed)) continue;
      sPlace = dist <= allowed ? 1 : Math.max(0, 1 - (dist - allowed) / (limits.maxMetres - allowed + 1)) * 0.6;
      reasons.push(`${capital(TYPE_TEXT[ev.type] || 'was')} ${Math.round(dist)} m from ${place.value}`);
    } else if (place?.streetKeys?.length) {
      dist = distanceToStreet(point, place.streetKeys);
      if (dist > limits.streetMetres) continue;
      sPlace = 0.7;
      reasons.push(`${capital(TYPE_TEXT[ev.type] || 'was')} on ${place.value} (${Math.round(dist)} m from the street centre line)`);
    } else {
      const corner = nearestCorner(point);
      if (corner) reasons.push(`${capital(TYPE_TEXT[ev.type] || 'was')} near ${corner.label}; the report gives no place`);
    }

    // When
    let sTime = 0.3;
    let apart = null;
    if (tStart != null && !Number.isNaN(tStart)) {
      apart = minutesApart(eStart, eEnd, tStart, tEnd);
      if (apart > limits.maxMinutesApart) continue;
      // A vague window ("this morning", or no time at all) is weaker evidence than "around 2:10".
      const widthMin = (tEnd - tStart) / MIN;
      const sharpness = widthMin <= 45 ? 1 : widthMin <= 150 ? 0.8 : 0.6;
      sTime = (apart === 0 ? 1 : Math.max(0, 1 - apart / limits.maxMinutesApart) * 0.8) * sharpness;
      const span = ev.end && clock(ev.end, tz) !== clock(ev.start, tz) ? `${clock(ev.start, tz)}–${clock(ev.end, tz)}` : `At ${clock(ev.start, tz)}`;
      const said = time.quote ? `the report says “${time.quote}”` : 'the report gives no time, so the window is the hours before it arrived';
      reasons.push(`${span}; ${said}${apart ? `, ${Math.round(apart)} min apart` : ''}`);
    }

    // What: the kind of event, and how long it lasted against what the reporter said
    let sWhat = 0.5;
    if (wantsCrash) sWhat = ev.type === 'collision' ? 1 : 0.2;
    else if (wantsStop) sWhat = ev.type === 'stop' ? 1 : ev.type === 'remote-assistance' ? 0.8 : 0.3;
    if (duration?.value > 0 && ev.end) {
      const evMin = (eEnd - eStart) / MIN;
      const ratio = Math.min(evMin, duration.value) / Math.max(evMin, duration.value, 0.1);
      sWhat *= 0.5 + 0.5 * Math.min(1, ratio * 2);
      reasons.push(`It lasted ${formatMinutes(evMin)}; the report says “${duration.quote}”`);
    }
    if (ev.type === 'stop' && ev.resolution) reasons.push(`Afterwards ${resolutionText(ev.resolution)}`);
    const st = stationNear(point);
    // Worth saying only when the place in the report is not that station already.
    if (st && hasFact(facts, 'blockedFireStation') && !reasons.some((r) => r.includes(st.name))) reasons.push(`The stop is ${Math.round(st.d)} m from ${st.name} (DataSF)`);

    let score = 0.45 * sPlace + 0.3 * sTime + 0.25 * sWhat;
    // A fleet number from the reporter lifts that vehicle and lowers the others (it may be misread, so not to zero).
    if (fleetHint && fleetHint === ev.fleetId) {
      score = Math.min(1, score + 0.15);
      reasons.push(`The reporter named ${fleetHint}`);
    } else if (fleetHint) {
      score *= 0.85;
      reasons.push(`The reporter named ${fleetHint}, not this vehicle`);
    }
    const candidate = {
      eventId: ev.eventId, fleetId: ev.fleetId, score: round2(score), distanceMetres: dist == null ? null : Math.round(dist),
      minutesApart: apart == null ? null : Math.round(apart), reasons, event: ev,
    };
    if (apart != null) fromSaid.set(candidate, Math.abs((eStart + eEnd) / 2 - (tStart + tEnd) / 2) / MIN);
    out.push(candidate);
  }

  out.sort((a, b) => b.score - a.score
    || (fromSaid.get(a) ?? 0) - (fromSaid.get(b) ?? 0)
    || (a.distanceMetres ?? 0) - (b.distanceMetres ?? 0));
  // One line per vehicle: its best-fitting event, with its other events nearby noted. Ruling that
  // event out brings the vehicle's next event forward.
  const byVehicle = new Map();
  for (const c of out) {
    const best = byVehicle.get(c.fleetId);
    if (!best) {
      byVehicle.set(c.fleetId, c);
      continue;
    }
    best.otherEvents = [...(best.otherEvents || []), c.eventId];
    best.reasons.push(`${c.fleetId} also ${TYPE_TEXT[c.event.type] || 'was'} nearby at ${clock(c.event.start, tz)}`);
  }
  const unique = [...byVehicle.values()];
  for (let i = 0; i < unique.length; i += 1) {
    const next = unique[i + 1];
    const clear = !next || unique[i].score - next.score >= 0.15;
    unique[i].confidence = unique[i].score >= 0.8 && clear && i === 0 ? 'strong' : unique[i].score >= 0.55 ? 'possible' : 'weak';
  }
  return unique;
}

/** Reverse direction: which open reports might a newly recorded event explain? */
export function reportsForEvent(event, reports, opts) {
  const hits = [];
  for (const r of reports || []) {
    const [best] = rankCandidates(r, [event], opts);
    if (best && best.score >= 0.55) hits.push({ issueKey: r.issueKey, score: best.score, reasons: best.reasons });
  }
  return hits.sort((a, b) => b.score - a.score);
}

function formatMinutes(m) {
  if (m < 1) return `${Math.round(m * 60)} seconds`;
  return `${Math.round(m)} minute${Math.round(m) === 1 ? '' : 's'}`;
}

function round2(x) {
  return Math.round(x * 100) / 100;
}

function capital(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
