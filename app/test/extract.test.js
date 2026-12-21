import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extractFacts, factValue, verifyQuotes } from '../src/lib/extract.js';

const RECEIVED = '2026-12-21T23:02:00Z';
const facts = (text, opts = {}) => extractFacts(text, { receivedAt: RECEIVED, ...opts }).facts;
const has = (f, key) => factValue(f, key) === true;

test('the golden sentence', () => {
  const text = "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call.";
  const f = facts(text, { reporterRole: 'fire' });
  assert.equal(factValue(f, 'place'), 'Fire Station 7, 2300 Folsom St');
  assert.equal(factValue(f, 'duration'), 8);
  assert.ok(has(f, 'blockedFireStation'));
  assert.ok(has(f, 'emergencyVehicleDelayed'));
  assert.ok(has(f, 'stopped'));
  assert.equal(factValue(f, 'responderUnit'), 'Engine 7');
  assert.equal(factValue(f, 'reporterRole'), 'fire');
  assert.ok(!has(f, 'crashAlleged'));
  for (const x of f) if (x.source === 'reporter') assert.ok(text.includes(x.quote), `quote not in text: ${x.quote}`);
});

test('crash severity facts', () => {
  const f = facts('The robotaxi hit a cyclist at Valencia and 16th. She was taken to the hospital.');
  assert.ok(has(f, 'crashAlleged'));
  assert.ok(has(f, 'vulnerableRoadUser'));
  assert.ok(has(f, 'hospital'));
});

test('negations, near misses and hypotheticals are not crashes', () => {
  assert.ok(!has(facts('It almost hit me in the crosswalk'), 'crashAlleged'));
  assert.ok(!has(facts('It could have hit someone'), 'crashAlleged'));
  assert.ok(!has(facts("It didn't hit anyone but blocked the lane"), 'crashAlleged'));
  assert.ok(has(facts('It almost hit me in the crosswalk'), 'nearMiss'));
});

test('the reporter acting is not the vehicle crashing', () => {
  assert.ok(!has(facts('I hit the brakes when it cut me off'), 'crashAlleged'));
  assert.ok(!has(facts('We hit the curb trying to get around it'), 'crashAlleged'));
  assert.ok(has(facts('I was hit by the Tollwind car'), 'crashAlleged'));
});

test('another vehicle striking ours is recorded', () => {
  const f = facts('A driver rear-ended the robotaxi at 3rd and King');
  assert.ok(has(f, 'crashAlleged'));
  assert.ok(has(f, 'avWasStruck'));
});

test('police notice and priority review', () => {
  const f = facts('Officer here. I issued a Notice of AV Noncompliance (OL 325) and marked priority review.');
  assert.ok(has(f, 'policeNotice'));
  assert.ok(has(f, 'priorityReview'));
  assert.equal(factValue(f, 'reporterRole'), 'police');
});

test('priority review that is not marked is not priority', () => {
  assert.ok(!has(facts('I issued an OL 325. Priority review is not marked.'), 'priorityReview'));
  assert.ok(!has(facts('I issued an OL 325; the priority review box was left blank.'), 'priorityReview'));
  assert.ok(!has(facts('I issued an OL 325, no priority review.'), 'priorityReview'));
  assert.ok(has(facts('I issued an OL 325 and checked priority review.'), 'priorityReview'));
});

test('"the station" means a fire station only in a fire context', () => {
  assert.ok(!has(facts('A car was blocking the station entrance at Caltrain'), 'blockedFireStation'));
  assert.ok(has(facts('It was blocking our station and the engine could not leave'), 'blockedFireStation'));
});

test('vehicle hints and operator names', () => {
  const f = facts('Tollwind car TW-412 blocked the bike lane on Polk');
  assert.equal(factValue(f, 'fleetNumber'), 'TW-0412');
  assert.equal(factValue(f, 'operatorNamed'), 'Tollwind');
  assert.ok(has(f, 'bikeLane'));
});

test('later facts override earlier ones', () => {
  const f = [...facts('It hit a parked car'), { key: 'crashAlleged', value: false, quote: '', source: 'analyst' }];
  assert.equal(factValue(f, 'crashAlleged'), false);
});

test('verifyQuotes drops invented quotes', () => {
  const text = 'It stopped at Folsom and 4th';
  const { kept, dropped } = verifyQuotes([
    { key: 'stopped', value: true, quote: 'stopped', source: 'reporter' },
    { key: 'crashAlleged', value: true, quote: 'it crashed', source: 'reporter' },
  ], text);
  assert.equal(kept.length, 1);
  assert.equal(dropped[0].key, 'crashAlleged');
});

// Real public reports (City of Austin AV log). Kept out of the repository; the test runs when present.
const AUSTIN = new URL('../../data/raw/austin/austin_av.json', import.meta.url);
test('every quote is the reporter\'s exact words (Austin log)', { skip: !existsSync(AUSTIN) && 'Austin data not downloaded' }, () => {
  const data = JSON.parse(readFileSync(AUSTIN, 'utf8'));
  const rows = (data.features || data).map((x) => x.attributes || x.properties || x);
  let checked = 0;
  for (const r of rows) {
    const text = Object.values(r).filter((v) => typeof v === 'string' && v.length > 40).join('\n');
    if (!text) continue;
    for (const f of extractFacts(text, { receivedAt: RECEIVED }).facts) {
      if (f.source === 'reporter' && f.quote) assert.ok(text.includes(f.quote), `not verbatim: ${f.quote}`);
    }
    checked += 1;
  }
  assert.ok(checked > 300, `only ${checked} reports checked`);
});
