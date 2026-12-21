import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTimeWindow, findDuration, zonedTime, clock, localDate, daysUntil } from '../src/lib/time.js';

// 15:02 in San Francisco on Monday 21 December 2026.
const RECEIVED = '2026-12-21T23:02:00Z';
const local = (iso) => `${localDate(iso)} ${clock(iso)}`;

test('zonedTime handles standard and daylight time', () => {
  assert.equal(zonedTime(2026, 12, 21, 14, 10).toISOString(), '2026-12-21T22:10:00.000Z');
  assert.equal(zonedTime(2026, 7, 1, 14, 10).toISOString(), '2026-07-01T21:10:00.000Z');
});

test('part of day plus approximate clock time', () => {
  const w = parseTimeWindow('for about 8 minutes this afternoon around 2:10, and Engine 7', RECEIVED);
  assert.equal(local(w.start), '2026-12-21 13:55');
  assert.equal(local(w.end), '2026-12-21 14:25');
  assert.equal(w.confidence, 'medium');
  assert.equal(w.quote, 'this afternoon around 2:10');
});

test('relative times count back from arrival', () => {
  const w = parseTimeWindow('It happened 20 minutes ago on Market', RECEIVED);
  assert.equal(local(w.start), '2026-12-21 14:32');
  assert.equal(local(w.end), '2026-12-21 14:52');
  assert.equal(w.quote, '20 minutes ago');
});

test('explicit date and time', () => {
  const w = parseTimeWindow('At 5:13pm on 12/14 a robotaxi blocked the lane', RECEIVED);
  assert.equal(local(w.start), '2026-12-14 17:03');
  assert.equal(local(w.end), '2026-12-14 17:23');
  assert.equal(w.confidence, 'high');
});

test('a bare clock time is the most recent such time, never the future', () => {
  // 4:30 without am/pm, received at 15:02: 04:30 today, since 16:30 today is in the future.
  const w = parseTimeWindow('blocked the driveway at 4:30', RECEIVED);
  assert.equal(localDate(w.start), '2026-12-21');
  assert.equal(clock(new Date((Date.parse(w.start) + Date.parse(w.end)) / 2).toISOString()), '04:30');
});

test('present tense means right now', () => {
  const w = parseTimeWindow('A driverless car is blocking our station right now', RECEIVED);
  assert.equal(w.basis, 'present');
  assert.equal(local(w.end), '2026-12-21 15:07');
});

test('a date with no time gives the whole day, low confidence', () => {
  const w = parseTimeWindow('On November 12 one of them ran the light', RECEIVED);
  assert.equal(localDate(w.start), '2026-11-12');
  assert.equal(w.confidence, 'low');
});

test('no time words falls back to the hours before arrival', () => {
  const w = parseTimeWindow('Your car blocked the crosswalk', RECEIVED);
  assert.equal(w.basis, 'received');
  assert.equal(w.quote, '');
});

test('durations', () => {
  assert.equal(findDuration('for about 8 minutes').minutes, 8);
  assert.equal(findDuration('it sat there 15-20 minutes').minutes, 18);
  assert.equal(findDuration('blocked us for half an hour').minutes, 30);
  assert.equal(findDuration('waited for a few minutes').minutes, 3);
  assert.equal(findDuration('20 minutes ago'), null);
});

test('days to a due date count from today in the desk\'s time zone, wherever the viewer is', () => {
  const now = new Date('2026-12-21T05:50:00Z'); // still 20 December in San Francisco, already 21 December in India
  assert.equal(daysUntil('2026-12-31', 'America/Los_Angeles', now), 11);
  assert.equal(daysUntil('2026-12-31', 'Asia/Kolkata', now), 10);
  assert.equal(daysUntil('2026-12-20', 'America/Los_Angeles', now), 0, 'due today');
  assert.equal(daysUntil('2026-12-19', 'America/Los_Angeles', now), -1, 'a day late');
  assert.equal(daysUntil(null), null);
});

test('the local date of an evening instant is the San Francisco date, not the UTC one', () => {
  // A filing submitted at 17:30 on 20 December in San Francisco: 01:30 UTC on 21 December.
  assert.equal(localDate('2026-12-21T01:30:00.000Z'), '2026-12-20');
  assert.equal(localDate('2026-12-21T07:59:00.000Z'), '2026-12-20');
  assert.equal(localDate('2026-12-21T08:00:00.000Z'), '2026-12-21');
});
