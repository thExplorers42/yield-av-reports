// Demo data for the fictional operator Tollwind. Everything here is synthetic and labelled as
// such, except the City 311 records, which are real and replayed as published (see DATA.md 2.3).
// In a real deployment, vehicle events come from the operator's own fleet systems.
import { localParts, DEFAULT_TZ } from './time.js';
import { fireStation, geocode, onStreet } from './geo.js';
import REPLAY from '../data/sf311-replay.js';

export const SYNTHETIC_SOURCE = 'Synthetic demo fleet event (Tollwind is a fictional operator)';
const MIN = 60 * 1000;

// ---------- fleet registry ----------

const FLEET_NUMBERS = [101, 107, 115, 122, 138, 144, 156, 163, 171, 189, 203, 217, 233, 246, 258, 261, 277, 290, 305, 318, 342, 356, 388, 412];

/** The demo fleet: visibly synthetic VINs and plates (DECISIONS.md D10). */
export const FLEET = FLEET_NUMBERS.map((n, i) => {
  const num = String(n).padStart(4, '0');
  return {
    fleetId: `TW-${num}`,
    vin: `SYNTHTW${String(n).padStart(10, '0')}`, // 17 characters, never a valid real VIN
    plate: `SYN${num}`,
    year: i % 3 === 0 ? 2025 : 2026,
    make: 'Tollwind',
    model: 'TW1',
    adsVersion: i % 4 === 0 ? 'tw-ads 4.1.3' : 'tw-ads 4.2.0',
    synthetic: true,
  };
});

export function vehicle(fleetId) {
  return FLEET.find((v) => v.fleetId === fleetId) || null;
}

// ---------- helpers ----------

// Small deterministic generator so reloading demo data gives the same events.
function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// Move a point by metres east and north.
function offset([lon, lat], east, north) {
  return [lon + east / (111320 * Math.cos((lat * Math.PI) / 180)), lat + north / 110540];
}

const iso = (ms) => new Date(ms).toISOString();

function eventId(fleetId, startMs, tz) {
  const p = localParts(startMs, tz);
  const pad = (n) => String(n).padStart(2, '0');
  return `${fleetId}-${p.year}${pad(p.month)}${pad(p.day)}-${pad(p.hour)}${pad(p.minute)}`;
}

function makeEvent({ fleetId, type, startMs, minutes, point, tz, ...rest }) {
  return {
    eventId: eventId(fleetId, startMs, tz),
    fleetId,
    type,
    start: iso(startMs),
    end: iso(startMs + Math.round(minutes * 60) * 1000),
    lon: Math.round(point[0] * 1e6) / 1e6,
    lat: Math.round(point[1] * 1e6) / 1e6,
    inService: true,
    passengerPresent: false,
    rideComplete: null,
    enRoute: false,
    travelLane: type === 'stop',
    adsEngaged: true,
    synthetic: true,
    source: SYNTHETIC_SOURCE,
    ...rest,
  };
}

/** "this afternoon around 2:10", in the reporter's words, for a time shortly before now. */
export function spokenTime(atMs, nowMs, tz = DEFAULT_TZ) {
  const t = localParts(atMs, tz);
  const n = localParts(nowMs, tz);
  const sameDay = t.year === n.year && t.month === n.month && t.day === n.day;
  const h12 = t.hour % 12 || 12;
  const clockText = `${h12}:${String(t.minute).padStart(2, '0')}`;
  let part;
  if (t.hour < 12) part = 'morning';
  else if (t.hour < 17) part = 'afternoon';
  else part = 'evening';
  if (sameDay) return `this ${part} around ${clockText}`;
  if (t.hour >= 19) return `last night around ${clockText}`;
  return `yesterday ${part} around ${clockText}`;
}

// ---------- scenarios (relative to now, so a judge can run them at any time) ----------

/**
 * The golden journey: a fire captain's one sentence, the vehicle stop that explains it, and
 * nearby events the matcher has to rule out.
 */
export function goldenScenario(nowIso = new Date().toISOString(), tz = DEFAULT_TZ) {
  const now = Date.parse(nowIso);
  const anchor = Math.floor((now - 50 * MIN) / (5 * MIN)) * 5 * MIN; // about 50 minutes ago
  const station = fireStation(7);
  // DataSF's point for the station is the middle of its yard. The driveway is on 19th St, seen on the 2022 aerial
  // photo: clear kerb there, trees and parked cars on Folsom St.
  const bay = offset(station.pt, 19, 70);
  const events = [
    makeEvent({
      fleetId: 'TW-0412', type: 'stop', startMs: anchor - 7 * MIN, minutes: 9, point: bay, tz,
      enRoute: true, curbOffsetM: 2.1, speedLimitMs: 11.2, effortsBefore: ['ads', 'remote-assistance'],
      resolution: 'field-technician', timeDispatch: iso(anchor - 5 * MIN), timeArrive: iso(anchor),
      note: 'Stopped on a blocked lane edge; remote assistance could not find a path; a field technician drove it away.',
    }),
    makeEvent({
      fleetId: 'TW-0107', type: 'emergency-yield', startMs: anchor + MIN, minutes: 0.67, point: offset(bay, 23, 60), tz,
      travelLane: false, resolution: 'resumed', note: 'Pulled right for an engine running with lights and sirens.',
    }),
    makeEvent({
      fleetId: 'TW-0388', type: 'stop', startMs: anchor - 20 * MIN, minutes: 4, point: offset(bay, 180, 14), tz,
      passengerPresent: true, curbOffsetM: 0.3, travelLane: false, speedLimitMs: 11.2, effortsBefore: ['ads'],
      resolution: 'remote-guidance', note: 'Waited for a delivery truck; remote assistance confirmed a path.',
    }),
    makeEvent({
      fleetId: 'TW-0233', type: 'stop', startMs: anchor - 185 * MIN, minutes: 3, point: offset(bay, -70, -4), tz,
      speedLimitMs: 11.2, effortsBefore: ['ads'], resolution: 'resumed', note: 'Brief stop for a double-parked van.',
    }),
  ];
  const text = `One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes ${spokenTime(anchor, now, tz)}, and Engine 7 couldn't get out on a call.`;
  return {
    key: 'golden',
    events,
    report: {
      requestType: 'emergency',
      summary: 'Car blocked our apparatus bay doors at Station 7',
      description: text,
      reporterRole: 'fire',
      organization: 'San Francisco Fire Department',
    },
  };
}

/** A crash with a hospital visit: the NHTSA 5-Day clock. */
export function crashScenario(nowIso = new Date().toISOString(), tz = DEFAULT_TZ) {
  const now = Date.parse(nowIso);
  const at = Math.floor((now - 35 * MIN) / MIN) * MIN;
  const corner = geocode('Valencia and 17th').point;
  return {
    key: 'crash',
    events: [makeEvent({
      fleetId: 'TW-0277', type: 'collision', startMs: at, minutes: 0, point: offset(corner, 4, -6), tz,
      passengerPresent: true, rideComplete: false, travelLane: true, speedLimitMs: 11.2, resolution: 'remote-driver',
      note: 'Contact with a cyclist entering the intersection; the vehicle stopped and the remote team took over.',
    })],
    report: {
      requestType: 'report',
      summary: 'Your car hit my bike',
      description: `Your driverless car hit my bike at Valencia and 17th ${spokenTime(at, now, tz)}. I went to the ER with a sprained wrist. The car just sat there in the bike lane.`,
      reporterRole: null,
      organization: null,
    },
  };
}

/** A police Notice of AV Noncompliance: the DMV 72-hour clock. */
export function noticeScenario(nowIso = new Date().toISOString(), tz = DEFAULT_TZ) {
  const now = Date.parse(nowIso);
  const at = Math.floor((now - 70 * MIN) / MIN) * MIN;
  const corner = geocode('Mission and 24th').point;
  return {
    key: 'notice',
    events: [makeEvent({
      fleetId: 'TW-0156', type: 'remote-assistance', startMs: at, minutes: 2, point: offset(corner, 0, 8), tz,
      passengerPresent: true, rideComplete: true, travelLane: true, resolution: 'remote-guidance',
      note: 'Remote assistance session after a traffic stop by police.',
    })],
    report: {
      requestType: 'notice',
      summary: 'Notice of AV Noncompliance issued to TW-0156',
      description: `SFPD Mission Station. ${spokenTime(at, now, tz).replace(/^./, (c) => c.toUpperCase())}, vehicle TW-0156 made an illegal U-turn at Mission and 24th. I issued a Notice of AV Noncompliance (OL 325) and left it in the vehicle. Priority review is not marked.`,
      reporterRole: 'police',
      organization: 'San Francisco Police Department',
    },
  };
}

// ---------- City 311 replay ----------

export const REPLAY_SOURCE = REPLAY.source;

/** The real 311 records the desk can replay, most recent first. */
export function replayRecords(limit = REPLAY.records.length) {
  return [...REPLAY.records].sort((a, b) => (a.filed < b.filed ? 1 : -1)).slice(0, limit);
}

export function replayRecord(caseId) {
  return REPLAY.records.find((r) => r.caseId === String(caseId)) || null;
}

/** The text a replayed record carries into the desk: the published fields, nothing invented. */
export function replayDescription(r) {
  const category = r.category ? r.category.replace('_', ' ') : 'not recorded';
  const operator = r.operator || 'not recorded';
  return [
    `City 311 record ${r.caseId}, as published by DataSF (311 Cases, PDDL 1.0; attribution San Francisco 311).`,
    `Filed: ${r.filed.replace('T', ' ').slice(0, 16)} San Francisco time, by ${r.channel || 'an unrecorded channel'}`,
    `Category: ${category}`,
    `Operator recorded: ${operator}`,
    `Location: ${r.place}${r.zip ? `, ${r.zip}` : ''}${r.neighborhood ? ` (${r.neighborhood})` : ''}`,
    `City status: ${r.status || 'unknown'}${r.statusNotes ? `. “${r.statusNotes}”` : ''}`,
  ].join('\n');
}

/**
 * Synthetic fleet events around a replayed record: most get a plausible stop or pass shortly
 * before the filing time, some a decoy outside the match limits, some nothing.
 */
export function replayEvents(r, tz = DEFAULT_TZ) {
  const rand = rng(r.caseId);
  const filedMs = zonedFloating(r.filed, tz);
  const roll = rand();
  const fleetId = FLEET[Math.floor(rand() * FLEET.length)].fleetId;
  const spot = onStreet(offset([r.lon, r.lat], (rand() - 0.5) * 40, (rand() - 0.5) * 40));
  const startMs = filedMs - (8 + Math.floor(rand() * 32)) * MIN;
  if (roll < 0.6) {
    const stop = r.category !== 'moving_improperly';
    return [makeEvent({
      fleetId, type: stop ? 'stop' : 'passed', startMs, minutes: stop ? 2 + Math.floor(rand() * 10) : 0, point: spot, tz,
      travelLane: stop, speedLimitMs: 11.2, effortsBefore: stop ? ['ads', 'remote-assistance'] : undefined,
      resolution: stop ? (rand() < 0.5 ? 'remote-guidance' : 'resumed') : undefined,
      note: stop ? 'Synthetic stop placed near a real 311 complaint.' : 'Synthetic location record: the vehicle passed this point.',
    })];
  }
  if (roll < 0.8) {
    return [makeEvent({
      fleetId, type: 'stop', startMs: startMs - 3 * 60 * MIN, minutes: 3, point: onStreet(offset(spot, 500, 300)), tz,
      speedLimitMs: 11.2, resolution: 'resumed', note: 'Synthetic decoy: too far and too early to match.',
    })];
  }
  return [];
}

// A floating local time "2026-10-02T09:45:00" in the operator's zone, as an instant.
function zonedFloating(text, tz) {
  const [d, t] = text.split('T');
  const [y, m, day] = d.split('-').map(Number);
  const [hh, mm, ss] = t.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, day, hh, mm, ss || 0);
  const p = localParts(guess, tz);
  const shown = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return guess - (shown - guess);
}

export { zonedFloating };

/** A day of ordinary fleet activity, so the event log is not only the scenarios. */
export function backgroundEvents(nowIso = new Date().toISOString(), tz = DEFAULT_TZ, count = 30) {
  const now = Date.parse(nowIso);
  const rand = rng(`background-${nowIso.slice(0, 10)}`);
  const corners = ['Market and 5th', 'Mission and 16th', 'Geary and Masonic', 'Van Ness and Geary', 'Divisadero and Haight',
    '3rd and King', 'Polk and Sutter', 'Columbus and Broadway', 'Fell and Masonic', 'Irving and 9th Ave', 'Folsom and 4th',
    'Townsend and 7th', 'Castro and 18th', 'Taraval and 19th Ave', 'Lombard and Fillmore']
    .map((c) => geocode(c)).filter(Boolean);
  const types = ['stop', 'stop', 'remote-assistance', 'emergency-yield', 'stop'];
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const corner = corners[Math.floor(rand() * corners.length)];
    const type = types[Math.floor(rand() * types.length)];
    const startMs = now - Math.floor(rand() * 22 * 60) * MIN - 90 * MIN;
    const resolution = type === 'emergency-yield' ? 'resumed' : rand() < 0.6 ? 'resumed' : rand() < 0.8 ? 'remote-guidance' : 'field-technician';
    const minutes = type === 'emergency-yield' ? 0.5 + rand() : resolution === 'field-technician' ? 6 + rand() * 10 : 0.5 + rand() * 6;
    out.push(makeEvent({
      fleetId: FLEET[Math.floor(rand() * FLEET.length)].fleetId, type, startMs, minutes,
      point: onStreet(offset(corner.point, (rand() - 0.5) * 60, (rand() - 0.5) * 60)), tz,
      travelLane: type !== 'emergency-yield' && rand() < 0.7, passengerPresent: rand() < 0.4, enRoute: rand() < 0.3,
      speedLimitMs: 11.2, effortsBefore: ['ads'], resolution,
      timeDispatch: resolution === 'field-technician' ? iso(startMs + 2 * MIN) : undefined,
      timeArrive: resolution === 'field-technician' ? iso(startMs + Math.max(3, minutes - 1) * MIN) : undefined,
      note: 'Synthetic background event.',
    }));
  }
  return out;
}
