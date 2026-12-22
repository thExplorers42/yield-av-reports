// A vehicle event as the fleet's own systems send it (the record-vehicle-event action and MCP tool),
// checked and turned into the event record the matcher, the duties and the regulator rows read.
// What the fleet does not say stays unknown (null), so a regulator row asks a person instead of
// guessing.
import { localParts, DEFAULT_TZ } from './time.js';

export const EVENT_TYPES = ['stop', 'remote-assistance', 'collision', 'emergency-yield', 'passed'];
export const RESOLUTIONS = ['resumed', 'remote-guidance', 'remote-driver', 'field-technician', 'first-responder', 'towed'];

/** The trip the vehicle was on, in one word, and what each one tells the CPUC stoppage row. */
export const TRIPS = {
  empty: { inService: true, passengerPresent: false, enRoute: false },
  'to-pickup': { inService: true, passengerPresent: false, enRoute: true },
  passenger: { inService: true, passengerPresent: true, enRoute: false },
  'passenger-completed': { inService: true, passengerPresent: true, rideComplete: true, enRoute: false },
  'passenger-not-completed': { inService: true, passengerPresent: true, rideComplete: false, enRoute: false },
  'out-of-service': { inService: false, passengerPresent: false, enRoute: false },
};

export function eventIdFor(fleetId, startIso, tz = DEFAULT_TZ) {
  const p = localParts(startIso, tz);
  const pad = (n) => String(n).padStart(2, '0');
  return `${fleetId}-${p.year}${pad(p.month)}${pad(p.day)}-${pad(p.hour)}${pad(p.minute)}`;
}

const blank = (x) => x === undefined || x === null || x === '';

// Who may send a fleet event, and for which vehicles. An event can make a vehicle the candidate on reports
// that start legal duties, so only an administrator of the desk or a Jira admin may send one (checked as
// the caller), and only for a vehicle in the fleet registry. Each returns the refusal in words, or null.

export function senderRefusal({ deskKey, canAdminister }) {
  if (!deskKey) return 'The report desk is not set up yet, so there are no reports to match events to. A Jira admin sets it up from Apps > Which Car setup.';
  if (!canAdminister) return `Only an administrator of the ${deskKey} desk or a Jira admin can record vehicle events, so nothing was stored. A fleet system signs in with an account that has one of those roles.`;
  return null;
}

export function vehicleRefusal({ fleetId, vehicle }) {
  return vehicle ? null : `${fleetId} is not in Which Car's fleet registry, so the event was not stored. Only vehicles in the registry are matched to reports.`;
}

/**
 * @param {object} payload the action's inputs
 * @returns {{error: string} | {event: object}} the event record, without the vehicle's synthetic flag
 */
export function parseFleetEvent(payload, { tz = DEFAULT_TZ, now = Date.now() } = {}) {
  const fleetId = String(payload?.fleetId || '').trim().toUpperCase();
  const type = String(payload?.type || '').trim().toLowerCase();
  const start = new Date(payload?.start || '');
  const end = payload?.end ? new Date(payload.end) : start;
  const lat = Number(payload?.latitude);
  const lon = Number(payload?.longitude);
  const problems = [];
  if (!/^[A-Z0-9-]{2,20}$/.test(fleetId)) problems.push('fleetId, such as TW-0412');
  if (!EVENT_TYPES.includes(type)) problems.push(`type, one of ${EVENT_TYPES.join(', ')}`);
  if (Number.isNaN(start.getTime())) problems.push('start, an ISO date-time such as 2026-12-21T14:03:00-08:00');
  else if (Number.isNaN(end.getTime()) || end < start) problems.push('end, after start');
  // A wrong date would hide the vehicle from the report it explains. Two minutes allow for clock drift.
  else if (end.getTime() > now + 2 * 60000) problems.push(`the date: this event is in the future (${tz} time)`);
  if (!(lat > 37.6 && lat < 37.9 && lon > -122.6 && lon < -122.3)) problems.push('latitude and longitude in San Francisco');
  const resolution = blank(payload?.resolution) ? null : String(payload.resolution).trim().toLowerCase();
  if (resolution && !RESOLUTIONS.includes(resolution)) problems.push(`resolution, one of ${RESOLUTIONS.join(', ')}`);

  let travelLane = null;
  if (!blank(payload?.travelLane)) {
    if (payload.travelLane === true || payload.travelLane === 'true') travelLane = true;
    else if (payload.travelLane === false || payload.travelLane === 'false') travelLane = false;
    else problems.push('travelLane, true or false');
  }

  const tripWord = blank(payload?.trip) ? null : String(payload.trip).trim().toLowerCase();
  if (tripWord && !TRIPS[tripWord]) problems.push(`trip, one of ${Object.keys(TRIPS).join(', ')}`);
  const trip = (tripWord && TRIPS[tripWord]) || {};

  // When help at the scene was sent and when it arrived, as an ISO 8601 interval (sent/arrived).
  let timeDispatch = null;
  let timeArrive = null;
  if (!blank(payload?.response)) {
    const [sent, arrived] = String(payload.response).split('/').map((s) => new Date(s.trim()));
    if (!sent || !arrived || Number.isNaN(sent.getTime()) || Number.isNaN(arrived.getTime()) || arrived < sent) {
      problems.push('response, an ISO 8601 interval sent/arrived such as 2026-12-21T14:05:00-08:00/2026-12-21T14:11:00-08:00');
    } else {
      timeDispatch = sent.toISOString();
      timeArrive = arrived.toISOString();
    }
  }
  if (problems.length) return { error: `Check: ${problems.join('; ')}.` };

  return {
    event: {
      eventId: eventIdFor(fleetId, start.toISOString(), tz),
      fleetId,
      type,
      start: start.toISOString(),
      end: end.toISOString(),
      lat: Math.round(lat * 1e6) / 1e6,
      lon: Math.round(lon * 1e6) / 1e6,
      // Not given: counted as in service (the duties then ask about the CPUC row rather than skip it).
      inService: trip.inService ?? true,
      travelLane: travelLane ?? type === 'stop',
      passengerPresent: trip.passengerPresent ?? null,
      rideComplete: trip.rideComplete ?? null,
      enRoute: trip.enRoute ?? null,
      timeDispatch,
      timeArrive,
      resolution,
      adsEngaged: true,
      source: 'Recorded by the fleet through the record-vehicle-event tool',
    },
  };
}
