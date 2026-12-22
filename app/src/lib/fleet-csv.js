// The fleet and its stop log, pasted as CSV on the setup page: read, checked row by row, and turned into the
// same records the MCP tool makes. A row with a problem is reported with its line number and left out.
import { parseFleetEvent } from './fleet-event.js';
import { zonedTime, DEFAULT_TZ } from './time.js';

export const VEHICLE_COLUMNS = ['fleet_id', 'plate', 'vin', 'make', 'model', 'year'];
export const STOP_COLUMNS = ['fleet_id', 'start', 'end', 'latitude', 'longitude', 'type', 'resolution', 'travel_lane', 'trip'];
export const MAX_ROWS = 500;

/** CSV text to rows of cells, with quoted cells. Tabs work too, so a copy from a spreadsheet does. */
export function parseCsv(text) {
  const src = String(text || '').replace(/^\uFEFF/, '');
  const comma = src.split(/\r?\n/, 1)[0].includes('\t') ? '\t' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let at = 1;
  const endRow = () => {
    row.push(cell.trim());
    if (row.some((c) => c)) rows.push({ line: at, cells: row });
    row = []; cell = '';
  };
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (c === '\n') line += 1;
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; } else if (c === comma) { row.push(cell.trim()); cell = ''; } else if (c === '\n') { endRow(); at = line; } else if (c !== '\r') cell += c;
  }
  endRow();
  return rows;
}

/** Rows as objects by column name, or the reason they cannot be read. */
function table(text, what, needed) {
  const [head, ...rows] = parseCsv(text);
  if (!head) return { rows: [], problems: [] };
  const names = head.cells.map((h) => h.toLowerCase().replace(/[\s-]+/g, '_'));
  const missing = needed.filter((n) => !names.includes(n));
  if (missing.length) return { rows: [], problems: [`${what}: the first line needs the column${missing.length > 1 ? 's' : ''} ${missing.join(', ')}.`] };
  if (rows.length > MAX_ROWS) return { rows: [], problems: [`${what}: ${rows.length} rows. Import up to ${MAX_ROWS} at a time.`] };
  return { rows: rows.map((r) => ({ line: r.line, ...Object.fromEntries(names.map((n, i) => [n, r.cells[i] || ''])) })), problems: [] };
}

/** "2026-12-21 14:03" is the desk's local time; a value with an offset or a Z keeps its own. */
function when(value, tz) {
  const m = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!m) return value;
  return new Date(zonedTime(Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5]), tz)).toISOString();
}

const YES_NO = { yes: 'true', y: 'true', true: 'true', no: 'false', n: 'false', false: 'false' };

/**
 * @param {{vehicles?: string, stops?: string}} text the two pasted tables
 * @param {{registry?: object[]}} known the fleet that is already loaded
 * @returns {{vehicles: object[], events: object[], problems: string[]}}
 */
export function parseFleetCsv({ vehicles = '', stops = '' } = {}, { registry = [], tz = DEFAULT_TZ, now = Date.now() } = {}) {
  const cars = table(vehicles, 'Vehicles', ['fleet_id']);
  const log = table(stops, 'Stops', ['fleet_id', 'start', 'latitude', 'longitude']);
  const problems = [...cars.problems, ...log.problems];
  const known = new Map(registry.map((v) => [v.fleetId, v]));
  const added = new Map();
  for (const r of cars.rows) {
    const fleetId = r.fleet_id.toUpperCase();
    if (!/^[A-Z0-9-]{2,20}$/.test(fleetId)) problems.push(`Vehicles, line ${r.line}: fleet_id must be 2 to 20 letters, digits or dashes.`);
    else if (added.has(fleetId)) problems.push(`Vehicles, line ${r.line}: ${fleetId} is listed twice.`);
    else if (known.has(fleetId) && !known.get(fleetId).imported) problems.push(`Vehicles, line ${r.line}: ${fleetId} is already in the demo fleet.`);
    else if (r.year && !/^(19|20)\d{2}$/.test(r.year)) problems.push(`Vehicles, line ${r.line}: year must have four digits.`);
    else added.set(fleetId, { fleetId, vin: r.vin || null, plate: r.plate || null, year: r.year ? Number(r.year) : null, make: r.make || null, model: r.model || null, synthetic: false, imported: true });
  }
  const events = new Map();
  for (const r of log.rows) {
    const lane = r.travel_lane ? YES_NO[r.travel_lane.toLowerCase()] || r.travel_lane : '';
    const { event, error } = parseFleetEvent({
      fleetId: r.fleet_id, type: r.type || 'stop', start: when(r.start, tz), end: when(r.end, tz), latitude: r.latitude || NaN, longitude: r.longitude || NaN,
      resolution: r.resolution, travelLane: lane, trip: r.trip,
    }, { tz, now });
    const car = event && (added.get(event.fleetId) || known.get(event.fleetId));
    if (error) problems.push(`Stops, line ${r.line}: ${error.replace(/^Check: /, 'check ')}`);
    else if (!car) problems.push(`Stops, line ${r.line}: ${event.fleetId} is not in the fleet or in the vehicle list.`);
    else if (events.has(event.eventId)) problems.push(`Stops, line ${r.line}: ${event.fleetId} has two rows that start at the same minute.`);
    else events.set(event.eventId, { ...event, synthetic: Boolean(car.synthetic), imported: true, source: 'Imported from the fleet\'s stop log' });
  }
  return { vehicles: [...added.values()], events: [...events.values()], problems };
}
