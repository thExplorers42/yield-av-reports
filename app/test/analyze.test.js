import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeReport, mergeFacts, eventWindow } from '../src/lib/analyze.js';
import { extractFacts, factValue } from '../src/lib/extract.js';
import { draftReply } from '../src/lib/reply.js';
import { goldenScenario, crashScenario, replayRecords, replayDescription, replayEvents } from '../src/lib/demo.js';

const NOW = '2026-12-21T23:02:00Z';

test('golden journey end to end: analyse, confirm, duties, reply', () => {
  const sc = goldenScenario(NOW);
  const input = { text: `${sc.report.summary}\n${sc.report.description}`, receivedAt: NOW, requestType: 'emergency', reporterRole: 'fire', events: sc.events, now: NOW };
  const first = analyzeReport(input);
  assert.equal(first.extractor, 'rules');
  assert.equal(first.candidates[0].fleetId, 'TW-0412');
  assert.equal(first.candidates[0].confidence, 'strong');
  assert.equal(first.duties.find((d) => d.id === 'cpuc-stoppage').status, 'check');
  const draft0 = draftReply(first, { issueKey: 'AVR-1', now: NOW });
  assert.match(draft0.text, /identifying which of our vehicles/);

  const confirmed = analyzeReport({ ...input, previous: { ...first, confirmed: { eventId: first.candidates[0].eventId, by: 'analyst', at: NOW } } });
  assert.equal(confirmed.confirmedEvent.fleetId, 'TW-0412');
  assert.deepEqual(confirmed.duties.filter((d) => d.status === 'required').map((d) => d.id), ['dmv-immobilization', 'cpuc-stoppage', 'cpuc-complaint']);
  const draft = draftReply(confirmed, { issueKey: 'AVR-1', now: NOW });
  assert.match(draft.text, /Our vehicle TW-0412 was stopped at Fire Station 7, 2300 Folsom St today from 14:03 to 14:12\./);
  assert.match(draft.text, /a field technician drove it away/);
  assert.match(draft.text, /the California DMV and the California Public Utilities Commission \(CPUC\)/);
  assert.match(draft.text, /Your reference is AVR-1\./);

  // The confirmation survives a reload that does not include the event.
  const again = analyzeReport({ ...input, events: [], previous: confirmed });
  assert.equal(again.confirmedEvent.fleetId, 'TW-0412');
  assert.equal(again.duties.find((d) => d.id === 'cpuc-stoppage').status, 'required');
});

test('rejected candidates stay rejected; corrections win', () => {
  const sc = goldenScenario(NOW);
  const input = { text: sc.report.description, receivedAt: NOW, reporterRole: 'fire', events: sc.events, now: NOW };
  const a = analyzeReport({ ...input, previous: { rejected: [sc.events[0].eventId] } });
  assert.ok(!a.candidates.some((c) => c.fleetId === 'TW-0412'));
  const b = analyzeReport({ ...input, previous: { corrections: [{ key: 'blockedFireStation', value: false, quote: '', source: 'analyst', by: 'x', at: NOW }] } });
  assert.equal(factValue(b.facts, 'blockedFireStation'), false);
});

test('no vehicle found: the reply says what was searched', () => {
  const a = analyzeReport({ text: 'A robotaxi blocked the crosswalk at Geary and Masonic 20 minutes ago', receivedAt: NOW, events: [], now: NOW });
  assert.equal(a.candidates.length, 0);
  assert.match(draftReply(a, { issueKey: 'AVR-9', now: NOW }).text, /none of our vehicles was there/);
});

test('the model can point at a place the rules missed, but the words must be in the text', () => {
  const text = 'The robotaxi was stuck outside the Ferry Building for ages';
  const a = analyzeReport({ text, receivedAt: NOW, events: [], now: NOW, modelRead: { facts: [{ key: 'stopped', value: true, quote: 'stuck' }], placeText: 'Ferry Building', timeText: '' } });
  assert.equal(a.extractor, 'model and rules');
  const b = analyzeReport({ text, receivedAt: NOW, events: [], now: NOW, modelRead: { facts: [], placeText: 'Pier 39', timeText: '', skipped: null } });
  assert.equal(b.facts.find((f) => f.key === 'place'), undefined);
});

test('model facts are merged conservatively', () => {
  const text = 'It struck the hood with my fist after it nearly hit me';
  const rules = extractFacts(text, { receivedAt: NOW }).facts;
  // The model says no crash and adds a near miss with a real quote, plus an invented quote.
  const merged = mergeFacts(rules, [
    { key: 'crashAlleged', value: false, quote: 'nearly hit me' },
    { key: 'nearMiss', value: true, quote: 'nearly hit me' },
    { key: 'hospital', value: true, quote: 'went to hospital' },
  ], text);
  assert.equal(factValue(merged, 'nearMiss'), true);
  assert.equal(factValue(merged, 'hospital'), undefined, 'invented quotes are dropped');
});

test('a safety fact only the rules saw is kept and flagged', () => {
  const text = 'The car hit a cyclist on Valencia';
  const rules = extractFacts(text, { receivedAt: NOW }).facts;
  const merged = mergeFacts(rules, [{ key: 'stopped', value: false, quote: 'The car' }], text);
  const crash = merged.find((f) => f.key === 'crashAlleged');
  assert.equal(crash.value, true);
  assert.equal(crash.disputed, true);
});

test('crash scenario: 5-Day duty and a careful reply', () => {
  const sc = crashScenario(NOW);
  const prev = analyzeReport({ text: sc.report.description, receivedAt: NOW, events: sc.events, now: NOW });
  const a = analyzeReport({ text: sc.report.description, receivedAt: NOW, events: sc.events, now: NOW, previous: { confirmed: { eventId: prev.candidates[0].eventId } } });
  assert.equal(a.duties[0].id, 'nhtsa-5day');
  assert.equal(a.duties[0].due.date, '2026-12-26');
  const reply = draftReply(a, { issueKey: 'AVR-2', now: NOW });
  assert.match(reply.text, /was involved in a collision/);
  assert.match(reply.text, /sorry you were hurt/);
  assert.ok(reply.basis.includes('The reporter said they were hurt'));
});

test('a replayed 311 record uses its published fields and finds its synthetic event', () => {
  const rec = replayRecords().find((r) => replayEvents(r).some((e) => e.type === 'stop' && Math.abs(e.lat - r.lat) < 0.001));
  const text = replayDescription(rec);
  const a = analyzeReport({ text, receivedAt: NOW, requestType: 'city-311', events: replayEvents(rec), now: NOW });
  assert.equal(a.extractor, 'city 311 record');
  assert.equal(a.facts.find((f) => f.key === 'place').value, rec.place);
  assert.ok(a.candidates.length >= 1);
  const w = eventWindow(text, NOW, 'city-311');
  assert.ok(Date.parse(w.from) < Date.parse(replayEvents(rec)[0].start));
});
