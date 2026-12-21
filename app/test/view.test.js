import { test } from 'node:test';
import assert from 'node:assert/strict';
import { historyText } from '../src/backend/view.js';

test('activity lines read the same for entries stored before and after the wording change', () => {
  // How the first read was stored, then and now.
  assert.equal(historyText({ action: 'read', detail: 'model and rules' }), 'Read by the language model, checked by rules');
  assert.equal(historyText({ action: 'read', detail: 'by the language model, checked by rules' }), 'Read by the language model, checked by rules');
  assert.equal(historyText({ action: 'read', detail: 'city 311 record' }), 'Read from the City 311 record');

  // Fact changes: raw field names became labels.
  assert.equal(historyText({ action: 'corrected', detail: 'stopped = false' }), 'Changed “Vehicle stopped” to No');
  assert.equal(historyText({ action: 'corrected', detail: 'Vehicle stopped: No' }), 'Changed “Vehicle stopped” to No');
  assert.equal(historyText({ action: 'correction-removed', detail: 'stopped = null' }), 'Undid the change to “Vehicle stopped”');
  assert.equal(historyText({ action: 'correction-removed', detail: 'Vehicle stopped' }), 'Undid the change to “Vehicle stopped”');

  // Event ids become the vehicle and the time; filings become their keys.
  assert.equal(historyText({ action: 'restored', detail: 'TW-0233-20261220-1649' }), 'Restored a vehicle: TW-0233, event at 16:49');
  assert.equal(
    historyText({ action: 'filings-created', detail: 'AVR-18 DMV vehicle immobilization (quarterly report row); AVR-19 CPUC stoppage event (quarterly report row)' }),
    'Created filings: AVR-18, AVR-19',
  );
  assert.equal(historyText({ action: 'replied', detail: null }), 'Sent the reply');
  assert.equal(historyText({ action: 'confirmed', detail: 'TW-0412, stop at 16:03' }), 'Confirmed the vehicle: TW-0412, stop at 16:03');
});

test('an evening stop keeps its San Francisco date (UTC is already the next day)', async () => {
  const { eventWhen } = await import('../src/backend/view.js');
  const tz = 'America/Los_Angeles';
  // 21:38–21:47 on 20 December in San Francisco is 05:38–05:47 UTC on 21 December.
  assert.equal(eventWhen({ start: '2026-12-21T05:38:00.000Z', end: '2026-12-21T05:47:00.000Z' }, tz), '20 December 2026, 21:38–21:47');
  // Just after 16:00 in San Francisco is already midnight-past in UTC.
  assert.equal(eventWhen({ start: '2026-12-21T00:10:00.000Z', end: '2026-12-21T00:19:00.000Z' }, tz), '20 December 2026, 16:10–16:19');
  // Across local midnight, both dates are named.
  assert.equal(eventWhen({ start: '2026-12-21T07:55:00.000Z', end: '2026-12-21T08:05:00.000Z' }, tz), '20 December 2026, 23:55 to 21 December 2026, 00:05');
  // A moment in time.
  assert.equal(eventWhen({ start: '2026-12-21T05:38:00.000Z', end: '2026-12-21T05:38:00.000Z' }, tz), '20 December 2026, 21:38');
});
