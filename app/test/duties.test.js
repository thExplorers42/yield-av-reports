import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts } from '../src/lib/extract.js';
import { fireStation } from '../src/lib/geo.js';
import {
  assessDuties, isBusinessDay, nextBusinessDay, cpucQuarter, dmvQuarterlyDate, federalHolidays, RULES,
} from '../src/lib/duties.js';

const RECEIVED = '2026-12-21T23:02:00Z'; // Monday 21 December 2026, 15:02 in San Francisco
const GOLDEN = "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call.";
const s7 = fireStation(7).pt;
const STOP = {
  eventId: 'e1', fleetId: 'TW-0412', type: 'stop', start: '2026-12-21T22:03:00Z', end: '2026-12-21T22:12:00Z',
  lon: s7[0], lat: s7[1], resolution: 'field-technician', inService: true, travelLane: true, adsEngaged: true,
};

const facts = (text, opts = {}) => extractFacts(text, { receivedAt: RECEIVED, ...opts }).facts;
const byId = (duties) => Object.fromEntries(duties.map((d) => [d.id, d]));

test('golden journey before the vehicle is confirmed', () => {
  const d = byId(assessDuties({ facts: facts(GOLDEN, { reporterRole: 'fire' }), noticeAt: RECEIVED }));
  assert.equal(d['cpuc-stoppage'].status, 'check');
  assert.equal(d['dmv-immobilization'].status, 'check');
  assert.equal(d['cpuc-complaint'].status, 'check');
  assert.equal(d['frip-review'].status, 'note');
  assert.equal(d['nhtsa-5day'].status, 'not-required');
  assert.equal(d['dmv-ol325'].status, 'not-required');
});

test('golden journey after the vehicle is confirmed', () => {
  const duties = assessDuties({ facts: facts(GOLDEN, { reporterRole: 'fire' }), event: STOP, noticeAt: RECEIVED });
  const d = byId(duties);
  assert.deepEqual(duties.filter((x) => x.status === 'required').map((x) => x.id), ['dmv-immobilization', 'cpuc-stoppage', 'cpuc-complaint']);
  assert.equal(d['dmv-immobilization'].due.date, '2026-12-31');
  assert.equal(d['dmv-immobilization'].copies[0].to, 'CPUC');
  assert.ok(d['dmv-immobilization'].reasons.includes('Code 1: blocking an emergency vehicle or responder station'));
  assert.equal(d['cpuc-stoppage'].due.date, '2027-02-01');
  assert.match(d['cpuc-stoppage'].due.label, /^by /);
  assert.equal(d['cpuc-stoppage'].due.package, 'Q4 2026 package');
  assert.ok(d['cpuc-stoppage'].reasons.some((r) => r.includes('LocDrivewayFD = Y') && r.includes('“apparatus bay doors”')));
  assert.ok(d['cpuc-complaint'].complaintKinds.includes('safety'));
});

test('every duty quotes its rule with a citation and a link', () => {
  for (const [id, rule] of Object.entries(RULES)) {
    assert.ok(rule.quotes.length > 0, id);
    for (const q of rule.quotes) {
      assert.ok(q.text.length > 20 && q.cite && /^https:\/\//.test(q.url), `${id}: ${q.cite}`);
    }
  }
});

test('crash with hospital transport: 5 calendar days, no weekend extension', () => {
  const d = byId(assessDuties({
    facts: facts('The Tollwind car hit a cyclist at Valencia and 16th and she was taken to the hospital'),
    noticeAt: RECEIVED,
  }));
  assert.equal(d['nhtsa-5day'].status, 'required');
  assert.equal(d['nhtsa-5day'].due.date, '2026-12-26'); // a Saturday, and that is the deadline
  assert.equal(d['dmv-collision'].due.date, '2026-12-26');
  assert.equal(d['nhtsa-5day'].copies[0].to, 'CPUC');
});

test('minor crash: the 15th of next month, moved past weekends and federal holidays', () => {
  const minor = facts('The Tollwind robotaxi backed into my parked car. Nobody was hurt.');
  const oct = byId(assessDuties({ facts: minor, noticeAt: '2026-10-20T18:00:00Z' }));
  assert.equal(oct['nhtsa-monthly'].due.date, '2026-11-16'); // 15 November 2026 is a Sunday
  const jan = byId(assessDuties({ facts: minor, noticeAt: '2027-01-20T18:00:00Z' }));
  assert.equal(jan['nhtsa-monthly'].due.date, '2027-02-16'); // 15 February 2027 is Presidents' Day
  const dec = byId(assessDuties({ facts: minor, noticeAt: RECEIVED }));
  assert.equal(dec['nhtsa-monthly'].due.date, '2027-01-15');
});

test('our vehicle struck by another, minor damage: a person checks the damage', () => {
  const d = byId(assessDuties({ facts: facts('A pickup truck rear-ended the Tollwind robotaxi at 3rd and King'), noticeAt: RECEIVED }));
  assert.equal(d['nhtsa-monthly'].status, 'check');
  assert.ok(d['nhtsa-monthly'].reasons.some((r) => r.includes('$1,000')));
});

test('a crash naming another operator is a check, not a filing', () => {
  const d = byId(assessDuties({ facts: facts('A Waymo hit a pedestrian at Market and 5th'), noticeAt: RECEIVED }));
  assert.equal(d['nhtsa-5day'].status, 'check');
  assert.ok(d['nhtsa-5day'].reasons.some((r) => r.includes('named Waymo')));
  assert.equal(d['nhtsa-5day'].due.date, '2026-12-26', 'the deadline is still shown');
});

test('police notice: 72 hours, or 24 with priority review', () => {
  const plain = byId(assessDuties({ facts: facts('Officer here: I issued a Notice of AV Noncompliance to your car'), noticeAt: RECEIVED }));
  assert.equal(plain['dmv-ol325'].status, 'required');
  assert.equal(plain['dmv-ol325'].due.at, '2026-12-24T23:02:00.000Z');
  const urgent = byId(assessDuties({ facts: facts('I issued an OL 325 and marked priority review'), noticeAt: RECEIVED }));
  assert.equal(urgent['dmv-ol325'].due.label, 'by 22 December 2026, 15:02');
  const early = byId(assessDuties({ facts: facts('I issued an OL 325'), noticeAt: '2026-06-01T18:00:00Z' }));
  assert.equal(early['dmv-ol325'].status, 'not-required');
  assert.match(early['dmv-ol325'].reasons[0], /applies from 1 July 2026/);
});

test('short or self-resolved stops are not rows, and say why', () => {
  const f = facts('A robotaxi stopped in the bike lane on Polk');
  const short = byId(assessDuties({ facts: f, noticeAt: RECEIVED, event: { ...STOP, end: '2026-12-21T22:04:30Z', resolution: 'remote-guidance' } }));
  assert.equal(short['cpuc-stoppage'].status, 'not-required');
  assert.match(short['cpuc-stoppage'].reasons[0], /under two minutes.*monthly fleet totals/);
  assert.equal(short['dmv-immobilization'].status, 'not-required');
  assert.match(short['dmv-immobilization'].reasons[0], /remote assistance guided it out/);
  const resumed = byId(assessDuties({ facts: f, noticeAt: RECEIVED, event: { ...STOP, resolution: 'resumed' } }));
  assert.match(resumed['cpuc-stoppage'].reasons[0], /moved on by itself/);
});

test('remote assistance counts as outside help for the CPUC, not as an immobilization for the DMV', () => {
  const d = byId(assessDuties({ facts: facts('stuck on Polk'), noticeAt: RECEIVED, event: { ...STOP, resolution: 'remote-guidance' } }));
  assert.equal(d['cpuc-stoppage'].status, 'required');
  assert.equal(d['dmv-immobilization'].status, 'not-required');
});

test('calendar helpers', () => {
  assert.ok(federalHolidays(2026).has('2026-07-03')); // 4 July 2026 is a Saturday
  assert.equal(isBusinessDay('2026-07-03'), false);
  assert.equal(nextBusinessDay('2026-07-03'), '2026-07-06');
  assert.equal(isBusinessDay('2026-11-26'), false); // Thanksgiving
  assert.deepEqual(cpucQuarter('2026-12-21'), { year: 2026, quarter: 4, nominal: '2027-02-01', date: '2027-02-01' });
  assert.equal(cpucQuarter('2027-04-10').date, '2027-08-02'); // 1 August 2027 is a Sunday
  assert.equal(dmvQuarterlyDate('2026-12-21'), '2026-12-31');
  assert.equal(dmvQuarterlyDate('2027-01-05'), '2027-03-31');
});

test('a report raised during judging (January 2027) falls in Q1 2027', () => {
  // The same golden stop, on Friday 15 January 2027 at 14:03 in San Francisco; the report at 15:02.
  const received = '2027-01-15T23:02:00Z';
  const stop = { ...STOP, start: '2027-01-15T22:03:00Z', end: '2027-01-15T22:12:00Z' };
  const d = byId(assessDuties({ facts: facts(GOLDEN, { reporterRole: 'fire', receivedAt: received }), event: stop, noticeAt: received }));
  assert.equal(d['dmv-immobilization'].status, 'required');
  assert.equal(d['dmv-immobilization'].due.date, '2027-03-31');
  assert.equal(d['cpuc-stoppage'].status, 'required');
  // 1 May 2027 is a Saturday, so the Q1 package moves to Monday 3 May.
  assert.equal(d['cpuc-stoppage'].due.date, '2027-05-03');
  assert.equal(d['cpuc-stoppage'].due.package, 'Q1 2027 package');
  assert.equal(d['cpuc-complaint'].due.date, '2027-05-03');
});
