import test from 'node:test';
import assert from 'node:assert/strict';
import { goldenScenario, crashScenario, noticeScenario, replayRecords, replayEvents, backgroundEvents } from '../src/lib/demo.js';
import { onStreet, distanceMetres } from '../src/lib/geo.js';

test('every demo car stands on a street, so the aerial photo never shows one in a yard or a house', () => {
  const now = '2026-12-21T20:00:00.000Z';
  const events = [
    ...[goldenScenario, crashScenario, noticeScenario].flatMap((s) => s(now).events),
    ...replayRecords().flatMap((r) => replayEvents(r)),
    ...backgroundEvents(now),
  ];
  assert.ok(events.length > 30);
  for (const e of events) {
    const metres = distanceMetres([e.lon, e.lat], onStreet([e.lon, e.lat]));
    assert.ok(metres < 9, `${e.eventId} is ${Math.round(metres)} m from the nearest street line`);
  }
});
