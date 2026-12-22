// The picture behind a match: the streets around the reported place, the vehicles the fleet's records
// put nearby, and when each was there. Everything is in metres from the centre and local clock text,
// so the browser only has to draw it. The streets come from the data bundled with the app.
import { streetsNear, distanceMetres, fireStations } from './geo.js';
import { clock } from './time.js';

const MIN = 60 * 1000;
const HALF_WIDTH = 900; // enough for a wide panel at the smallest scale

function lastFact(facts, key) {
  let found = null;
  for (const f of facts || []) if (f.key === key) found = f;
  return found;
}

function offset(from, to) {
  return {
    x: Math.round((to[0] - from[0]) * 111320 * Math.cos((from[1] * Math.PI) / 180)),
    y: Math.round((to[1] - from[1]) * 110540),
  };
}

/** Round times for the axis, about four of them. */
function ticksBetween(from, to, tz) {
  const step = [5, 10, 15, 30, 60, 120, 180, 360].find((m) => (to - from) / (m * MIN) <= 6) || 720;
  const out = [];
  for (let t = Math.ceil(from / (step * MIN)) * step * MIN; t <= to; t += step * MIN) out.push([t, clock(new Date(t).toISOString(), tz)]);
  return out;
}

/**
 * @param {object} a  the stored analysis
 * @param {string} tz the desk's time zone
 * @returns {object|null} null when there is no place to draw
 */
export function matchScene(a, tz) {
  const place = lastFact(a.facts, 'place');
  const time = lastFact(a.facts, 'time');
  const events = (a.candidates || []).filter((c) => c.summary?.lon != null)
    .map((c) => ({ ...c.summary, eventId: c.eventId, confidence: c.confidence }));
  const confirmed = a.confirmedEvent?.lon != null ? a.confirmedEvent : null;
  if (confirmed && !events.some((e) => e.eventId === confirmed.eventId)) events.unshift({ ...confirmed, confidence: 'strong' });
  const first = confirmed || events[0] || null;
  const centre = place?.point || (first ? [first.lon, first.lat] : null);
  if (!centre) return null;

  const vehicles = events.map((e) => ({
    eventId: e.eventId,
    fleetId: e.fleetId,
    ...offset(centre, [e.lon, e.lat]),
    from: Date.parse(e.start),
    to: Date.parse(e.end || e.start),
    time: e.end && clock(e.end, tz) !== clock(e.start, tz) ? `${clock(e.start, tz)}–${clock(e.end, tz)}` : clock(e.start, tz),
    state: confirmed ? (e.eventId === confirmed.eventId ? 'confirmed' : 'other') : e.eventId === first?.eventId ? 'best' : 'other',
  }));

  const radius = a.searched?.metres || 300;
  const furthest = Math.max(0, ...vehicles.map((v) => Math.abs(v.y)), ...vehicles.map((v) => Math.abs(v.x) / 2.2));
  // Close in on the vehicles; with none, show the whole area that was searched.
  const half = vehicles.length ? Math.min(radius + 20, Math.max(80, furthest * 1.35, (place?.precisionMetres || 0) * 1.3)) : radius + 25;

  const station = place?.point ? fireStations().find((s) => distanceMetres(centre, s.pt) <= half) : null;
  const said = time?.start && time?.end ? { from: Date.parse(time.start), to: Date.parse(time.end) } : null;
  let clockAxis = null;
  if (said || vehicles.length) {
    const starts = [said?.from, ...vehicles.map((v) => v.from)].filter((n) => n != null);
    const ends = [said?.to, ...vehicles.map((v) => v.to)].filter((n) => n != null);
    const from = Math.min(...starts);
    const to = Math.max(...ends);
    const pad = Math.max(4 * MIN, (to - from) * 0.06);
    clockAxis = { from: from - pad, to: to + pad, said, ticks: ticksBetween(from - pad, to + pad, tz) };
  }

  return {
    place: place?.point ? { label: String(place.value).split(',')[0], precision: place.precisionMetres || null } : null,
    station: station ? { label: station.name, ...offset(centre, station.pt) } : null,
    onStreets: !place?.point && place?.streetKeys?.length ? String(place.value) : null,
    centre,
    radius,
    half: Math.round(half),
    streets: streetsNear(centre, HALF_WIDTH, half + 30),
    vehicles,
    clock: clockAxis,
  };
}
