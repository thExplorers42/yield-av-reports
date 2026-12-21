import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts } from '../src/lib/extract.js';
import { rankCandidates, reportsForEvent } from '../src/lib/match.js';
import { fireStation } from '../src/lib/geo.js';

const RECEIVED = '2026-12-21T23:02:00Z';
const GOLDEN = "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call.";
const s7 = fireStation(7).pt;

// Offsets in degrees: 0.0001 deg is about 11 m north-south and 9 m east-west in San Francisco.
const ev = (over) => ({
  eventId: 'e', fleetId: 'TW-0412', type: 'stop', start: '2026-12-21T22:03:00Z', end: '2026-12-21T22:12:00Z',
  lon: s7[0] + 0.0001, lat: s7[1] + 0.0001, resolution: 'field-technician', inService: true, travelLane: true, ...over,
});

test('the golden match is strong and explains itself', () => {
  const report = extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' });
  const [best, ...rest] = rankCandidates(report, [
    ev({ eventId: 'right' }),
    ev({ eventId: 'far', fleetId: 'TW-0107', lon: s7[0] + 0.01 }), // about 880 m away
    ev({ eventId: 'late', fleetId: 'TW-0233', start: '2026-12-21T23:40:00Z', end: '2026-12-21T23:45:00Z' }),
  ]);
  assert.equal(best.eventId, 'right');
  assert.equal(best.confidence, 'strong');
  assert.equal(rest.length, 0, 'events too far away or too late are not candidates');
  assert.match(best.reasons[0], /^Stopped 14 m from Fire Station 7/);
  assert.ok(best.reasons.some((r) => r.includes('“this afternoon around 2:10”')));
  assert.ok(best.reasons.some((r) => r.includes('field technician')));
  assert.equal(best.reasons.filter((r) => r.includes('Fire Station 7')).length, 1, 'the station is named once, not twice');
});

test('a station blocked from a nearby corner still gets the distance to the station', () => {
  const report = extractFacts("A driverless car blocked our fire station's driveway at 19th and Shotwell for 6 minutes this afternoon around 2:10.", { receivedAt: RECEIVED, reporterRole: 'fire' });
  const [best] = rankCandidates(report, [ev({ eventId: 'right', end: '2026-12-21T22:09:00Z' })]);
  assert.ok(best, 'the stop is a candidate');
  assert.ok(best.reasons.some((r) => /^The stop is \d+ m from Fire Station 7 \(DataSF\)$/.test(r)), best.reasons.join(' | '));
});

test('two equally good stops are both only possible', () => {
  const report = extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' });
  const out = rankCandidates(report, [ev({ eventId: 'a' }), ev({ eventId: 'b', fleetId: 'TW-0388' })]);
  assert.equal(out.length, 2);
  assert.ok(out.every((c) => c.confidence !== 'strong'));
});

test('one line per vehicle: its best event, with its other events noted', () => {
  const report = extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' });
  const out = rankCandidates(report, [
    ev({ eventId: 'best' }),
    ev({ eventId: 'again', start: '2026-12-21T22:20:00Z', end: '2026-12-21T22:23:00Z' }),
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].eventId, 'best');
  assert.deepEqual(out[0].otherEvents, ['again']);
  assert.equal(out[0].confidence, 'strong');
  assert.ok(out[0].reasons.some((r) => /TW-0412 also stopped nearby at 14:20/.test(r)), out[0].reasons.join(' | '));
});

test('two stops by one vehicle that both fit: the one nearer the stated time leads', () => {
  // "around 2:10" is the window 13:55–14:25. Both stops overlap it and score the same.
  const report = extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' });
  const out = rankCandidates(report, [
    ev({ eventId: 'earlier', start: '2026-12-21T21:56:00Z', end: '2026-12-21T22:05:00Z' }),
    ev({ eventId: 'nearer', start: '2026-12-21T22:05:00Z', end: '2026-12-21T22:14:00Z' }),
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].eventId, 'nearer');
  assert.deepEqual(out[0].otherEvents, ['earlier']);
  assert.ok(out[0].reasons[1].startsWith('14:05–14:14;'), out[0].reasons.join(' | '));
});

test('a named fleet number breaks the tie', () => {
  const report = extractFacts(`${GOLDEN} It was TW-0388.`, { receivedAt: RECEIVED, reporterRole: 'fire' });
  const out = rankCandidates(report, [ev({ eventId: 'a' }), ev({ eventId: 'b', fleetId: 'TW-0388' })]);
  assert.equal(out[0].fleetId, 'TW-0388');
  assert.ok(out[0].reasons.includes('The reporter named TW-0388'));
});

test('a crash report prefers a collision record', () => {
  const report = extractFacts('The robotaxi hit my car at Folsom and 4th 20 minutes ago', { receivedAt: RECEIVED });
  const corner = report.place.point;
  const out = rankCandidates(report, [
    ev({ eventId: 'stop', lon: corner[0], lat: corner[1], start: '2026-12-21T22:40:00Z', end: '2026-12-21T22:44:00Z' }),
    ev({ eventId: 'crash', type: 'collision', lon: corner[0], lat: corner[1], start: '2026-12-21T22:41:00Z', end: '2026-12-21T22:41:00Z' }),
  ]);
  assert.equal(out[0].eventId, 'crash');
});

test('a street-only report needs the event on that street', () => {
  const report = extractFacts('A driverless car was stuck on Valencia Street this morning', { receivedAt: RECEIVED });
  const onValencia = rankCandidates(report, [ev({ lon: -122.42145, lat: 37.76395, start: '2026-12-21T17:30:00Z', end: '2026-12-21T17:40:00Z' })]);
  const offValencia = rankCandidates(report, [ev({ lon: -122.4155, lat: 37.7640, start: '2026-12-21T17:30:00Z', end: '2026-12-21T17:40:00Z' })]);
  assert.equal(onValencia.length, 1);
  assert.equal(offValencia.length, 0);
});

test('reverse lookup: which reports might a new event explain', () => {
  const reports = [
    { issueKey: 'AVR-1', ...extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' }) },
    { issueKey: 'AVR-2', ...extractFacts('A robotaxi blocked the crosswalk at Geary and Masonic 20 minutes ago', { receivedAt: RECEIVED }) },
  ];
  const hits = reportsForEvent(ev({}), reports);
  assert.deepEqual(hits.map((h) => h.issueKey), ['AVR-1']);
});
