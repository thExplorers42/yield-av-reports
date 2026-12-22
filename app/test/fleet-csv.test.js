import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, parseFleetCsv } from '../src/lib/fleet-csv.js';
import { aerialTiles } from '../src/frame/aerial.js';

const now = Date.parse('2026-12-21T23:00:00Z');
const cars = 'Fleet ID,plate,make\nCAR-001,8ABC123,"Acme, Inc"\nCAR-002,,\n';
const head = 'fleet_id,start,end,latitude,longitude,resolution,travel_lane,trip\n';

test('quoted cells, blank lines and spreadsheet tabs are read', () => {
  assert.deepEqual(parseCsv('a,"b ""x"", c"\r\n\r\n1,2').map((r) => [r.line, r.cells]), [[1, ['a', 'b "x", c']], [3, ['1', '2']]]);
  assert.deepEqual(parseCsv('a\tb\n1,5\t2')[1].cells, ['1,5', '2']);
});

test('vehicles and stops become records; local times are San Francisco time', () => {
  const r = parseFleetCsv({ vehicles: cars, stops: `${head}car-001,2026-12-20 14:03,2026-12-20 14:11,37.76046,-122.41513,towed,yes,empty` }, { now });
  assert.deepEqual(r.problems, []);
  assert.equal(r.vehicles[0].make, 'Acme, Inc');
  assert.equal(r.events[0].start, '2026-12-20T22:03:00.000Z');
  assert.equal(r.events[0].travelLane, true);
  assert.equal(r.events[0].synthetic, false);
  assert.equal(r.events[0].imported, true);
});

test('bad rows are named by line and left out; good ones stay', () => {
  const r = parseFleetCsv({ vehicles: `${cars}CAR-001,,\nTW-0412,,`, stops: `${head}CAR-001,2026-12-20 14:03,,37.76,-122.41,,,\nCAR-009,2026-12-20 14:03,,37.76,-122.41,,,\nCAR-002,yesterday,,,,,,\nCAR-002,2026-12-25 10:00,,37.76,-122.41,,,` }, { now, registry: [{ fleetId: 'TW-0412', synthetic: true }] });
  assert.equal(r.vehicles.length, 2);
  assert.equal(r.events.length, 1);
  assert.match(r.problems.join('\n'), /Vehicles, line 4: CAR-001 is listed twice[\s\S]*line 5: TW-0412 is already in the demo fleet[\s\S]*Stops, line 3: CAR-009 is not in the fleet[\s\S]*line 4: check start[\s\S]*latitude and longitude[\s\S]*line 5: check the date/);
});

test('a missing column stops that table with one clear message', () => {
  assert.deepEqual(parseFleetCsv({ stops: 'fleet_id,start\nA-1,x' }, { now }).problems, ['Stops: the first line needs the columns latitude, longitude.']);
});

test('aerial tiles cover the picture, and the tile over the centre holds it', () => {
  const t = aerialTiles([-122.41535, 37.75983], 300, 94);
  assert.ok(Math.min(...t.map((a) => a.x)) <= -300 && Math.max(...t.map((a) => a.x + a.w)) >= 300);
  assert.ok(Math.max(...t.map((a) => a.y)) >= 94 && Math.min(...t.map((a) => a.y - a.h)) <= -94);
  assert.equal(t.filter((a) => a.x <= 0 && a.x + a.w > 0 && a.y >= 0 && a.y - a.h < 0).length, 1);
});
