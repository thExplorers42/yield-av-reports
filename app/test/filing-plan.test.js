import test from 'node:test';
import assert from 'node:assert/strict';
import { filingPlan } from '../src/lib/filing-plan.js';

const duties = [
  { id: 'a', status: 'required', title: 'A' }, { id: 'b', status: 'required', title: 'B' },
  { id: 'c', status: 'check', title: 'C' }, { id: 'd', status: 'not-required', title: 'D' },
];

test('only required filings that do not exist yet are created', () => {
  const p = filingPlan({ duties, filings: { a: { key: 'AVR-1' } }, confirmed: { fleetId: 'TW-1' }, candidates: [{}] });
  assert.deepEqual(p, { ids: ['b'], already: [{ key: 'AVR-1', filing: 'A' }], waiting: false });
});

test('running it again creates nothing', () => {
  assert.deepEqual(filingPlan({ duties, filings: { a: { key: 'AVR-1' }, b: { key: 'AVR-2' } } }).ids, []);
});

test('an unconfirmed vehicle is flagged, because it can add filings', () => {
  assert.equal(filingPlan({ duties: [], candidates: [{}] }).waiting, true);
  assert.equal(filingPlan({ duties: [], candidates: [] }).waiting, false);
});
