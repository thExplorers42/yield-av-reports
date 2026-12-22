import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeReport } from '../src/lib/analyze.js';
import { goldenScenario } from '../src/lib/demo.js';
import { matchScene } from '../src/lib/scene.js';

const TZ = 'America/Los_Angeles';
const now = '2026-12-21T05:20:00.000Z';

function golden(events) {
  const sc = goldenScenario(now, TZ);
  return analyzeReport({ text: sc.report.description, receivedAt: now, requestType: 'emergency', events: events || sc.events, tz: TZ, now });
}

test('the scene puts the station, the streets and the matched vehicle where the records say', () => {
  const s = matchScene(golden(), TZ);
  assert.equal(s.place.label, 'Fire Station 7');
  const best = s.vehicles.find((v) => v.state === 'best');
  assert.equal(best.fleetId, 'TW-0412');
  assert.ok(best.y > 60 && best.y < 80 && best.x > 0 && best.x < 45, 'the stop is on 19th St, across the driveway');
  assert.ok(s.streets.some(([name]) => name === 'Folsom St'));
  assert.ok(s.vehicles.every((v) => Math.abs(v.y) <= s.half), 'every vehicle is inside the picture');
  assert.ok(best.from < s.clock.said.to && best.to > s.clock.said.from, 'the stop overlaps the reported time');
  assert.ok(s.clock.ticks.length >= 2 && s.clock.ticks.length <= 8);
  assert.ok(JSON.stringify(s).length < 40000, 'small enough to send with the report');
});

test('with no vehicle nearby, the scene shows the whole area that was searched', () => {
  const s = matchScene(golden([]), TZ);
  assert.equal(s.vehicles.length, 0);
  assert.ok(s.half > s.radius);
});

test('no place and no vehicle: nothing to draw', () => {
  assert.equal(matchScene({ facts: [], candidates: [], searched: { metres: 300 } }, TZ), null);
});
