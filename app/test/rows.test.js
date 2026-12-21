import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFacts } from '../src/lib/extract.js';
import { fireStation } from '../src/lib/geo.js';
import { buildRow, toCsv, exportFileName, TEMPLATES, cpucDateTime, choicesFor, normaliseChoice } from '../src/lib/rows.js';

const RECEIVED = '2026-12-21T23:02:00Z';
const GOLDEN = "One of your cars sat across our apparatus bay doors at Station 7 for about 8 minutes this afternoon around 2:10, and Engine 7 couldn't get out on a call.";
const s7 = fireStation(7).pt;
const facts = extractFacts(GOLDEN, { receivedAt: RECEIVED, reporterRole: 'fire' }).facts;
const event = {
  eventId: 'TW-0412-20261221-1403', fleetId: 'TW-0412', type: 'stop', start: '2026-12-21T22:03:00Z', end: '2026-12-21T22:12:00Z',
  lon: s7[0], lat: s7[1], resolution: 'field-technician', inService: true, travelLane: true, passengerPresent: false, enRoute: true,
  effortsBefore: ['ads', 'remote-assistance'], speedLimitMs: 11.2, timeDispatch: '2026-12-21T22:05:00Z', timeArrive: '2026-12-21T22:10:00Z',
};
const vehicle = { fleetId: 'TW-0412', vin: 'SYNTH0TW000000412', plate: 'SYN0412', year: 2026, make: 'Demo', model: 'Robotaxi' };
const cellOf = (row, column, n = 0) => row.cells.filter((c) => c.column === column)[n];

test('a vehicle record that does not say who was aboard leaves those cells to a person, never a guessed N', () => {
  const quiet = { ...event, passengerPresent: undefined, enRoute: null, rideComplete: undefined };
  const row = buildRow('cpuc-stoppage', { facts, event: quiet, vehicle, profile: {} });
  for (const column of ['PassengerPresent', 'RideComplete', 'EnRoute']) {
    assert.equal(cellOf(row, column).state, 'needs-person', column);
    assert.equal(cellOf(row, column).value, '', column);
  }
  const aboard = buildRow('cpuc-stoppage', { facts, event: { ...event, passengerPresent: true, rideComplete: false }, vehicle, profile: {} });
  assert.equal(cellOf(aboard, 'PassengerPresent').value, 'Y');
  assert.equal(cellOf(aboard, 'RideComplete').value, 'N');
  assert.equal(cellOf(aboard, 'RideComplete').from, 'vehicle record');
});

test('CPUC stoppage row has the template\'s 29 columns, duplicate header included', () => {
  const row = buildRow('cpuc-stoppage', { facts, event, vehicle, profile: {} });
  assert.equal(row.cells.length, 29);
  assert.equal(row.headers.filter((h) => h === 'NHTSAReportID4').length, 2);
  assert.equal(cellOf(row, 'DateTime').value, '20261221 14:03:00');
  assert.equal(cellOf(row, 'TimeResolution').value, '20261221 14:12:00');
  assert.equal(cellOf(row, 'Quarter').value, '4');
  assert.equal(cellOf(row, 'LocDrivewayFD').value, 'Y');
  assert.equal(cellOf(row, 'LocDrivewayFD').from, 'reporter');
  assert.equal(cellOf(row, 'Resolution').value, 'Manual removal (by carrier)');
  assert.equal(cellOf(row, 'TimeArrive').value, '20261221 14:10:00');
  assert.equal(cellOf(row, 'RideComplete').state, 'not-applicable');
  assert.equal(cellOf(row, 'VIN').value, 'SYNTH0TW000000412');
});

test('CPUC complaint row: 50 columns, optional blanks say "Not provided."', () => {
  const row = buildRow('cpuc-complaint', { facts, event, vehicle, profile: {} });
  assert.equal(row.cells.length, 50);
  assert.equal(cellOf(row, 'ComplaintSafety').value, 'Y');
  assert.equal(cellOf(row, 'ComplaintOther').value, 'N');
  for (const col of TEMPLATES['cpuc-complaint'].optional) assert.equal(cellOf(row, col).value, 'Not provided.', col);
  assert.equal(cellOf(row, 'TimeofIncident').value, '20261221 14:03:00');
  assert.equal(cellOf(row, 'IncLat').value, s7[1].toFixed(6));
  assert.equal(cellOf(row, 'IncidenceTract').value, '06075022801');
  assert.equal(cellOf(row, 'IncidenceZip').value, '94110');
});

test('complaint row before a vehicle is confirmed asks for the VIN', () => {
  const row = buildRow('cpuc-complaint', { facts, event: null, vehicle: null, profile: {} });
  assert.equal(cellOf(row, 'VIN').state, 'needs-person');
  assert.equal(cellOf(row, 'IncLat').from, 'report (geocoded)');
});

test('DMV immobilization row follows the dictionary formats', () => {
  const row = buildRow('dmv-immobilization', { facts, event, vehicle, profile: {} });
  assert.equal(row.cells.length, 11);
  assert.equal(cellOf(row, 'DATE').value, '2026-12-21');
  assert.equal(cellOf(row, 'TIME').value, '14:03');
  assert.equal(cellOf(row, 'LONGITUDE').value, Math.abs(s7[0]).toFixed(4));
  assert.ok(!cellOf(row, 'LONGITUDE').value.startsWith('-'));
  assert.equal(cellOf(row, 'LENGTH OF IMMOBILIZATION').value, '9');
  assert.equal(cellOf(row, 'ACTIONS TAKEN TO REMOVE THE VEHICLE').value, "driven by manufacturer's designee dispatched to stop location");
  assert.equal(row.cells[9].value, '1');
  assert.match(cellOf(row, 'NARRITIVE').value, /Fire Station 7/);
});

test('OL 325 row leaves the officer\'s details to a person', () => {
  const f = extractFacts('I issued a Notice of AV Noncompliance and marked priority review', { receivedAt: RECEIVED }).facts;
  const row = buildRow('dmv-ol325', { facts: f, event, vehicle, profile: { operator: 'Tollwind' }, reportText: 'I issued a Notice of AV Noncompliance and marked priority review' });
  assert.equal(row.cells.length, 38);
  assert.equal(cellOf(row, 'SECTION 2 - VEHICLE PLATE').value, 'SYN0412');
  assert.equal(cellOf(row, 'SECTION 6 - OBSERVED DRIVING BEHAVIOR - NOTICE OF PRIORITY NONCOMPLIANCE (Yes/No)').value, 'Yes');
  assert.equal(cellOf(row, 'SECTION 7 - OFFICER NAME').state, 'needs-person');
  assert.ok(row.open > 10);
});

test('Yes/No columns say which words they take, in the template\'s own spelling', () => {
  const f = extractFacts('I issued a Notice of AV Noncompliance', { receivedAt: RECEIVED }).facts;
  const ol325 = buildRow('dmv-ol325', { facts: f, event, vehicle, profile: { operator: 'Tollwind' }, reportText: 'x' });
  assert.deepEqual(cellOf(ol325, 'SECTION 5 - PARKED (Yes/No)').choices, ['Yes', 'No']);
  assert.equal(cellOf(ol325, 'SECTION 7 - OFFICER NAME').choices, undefined);
  const crash = extractFacts('Your car hit my bike at 5th and Mission and I was hurt', { receivedAt: RECEIVED }).facts;
  const complaint = buildRow('cpuc-complaint', { facts: crash, event, vehicle, profile: {} });
  assert.deepEqual(cellOf(complaint, 'CollisionPedestrian').choices, ['Y', 'N']);
  assert.deepEqual(choicesFor({ column: 'SECTION 7 - DATE' }), null);
  assert.deepEqual(choicesFor({ column: 'SECTION 4 - NO INTERACTION (Yes/No)' }), ['Yes', 'No']);
  assert.equal(normaliseChoice(['Yes', 'No'], 'y'), 'Yes');
  assert.equal(normaliseChoice(['Yes', 'No'], ' NO '), 'No');
  assert.equal(normaliseChoice(['Y', 'N'], 'yes'), 'Y');
  assert.equal(normaliseChoice(['Y', 'N'], 'n'), 'N');
  assert.equal(normaliseChoice(['Y', 'N'], 'maybe'), null);
});

test('CSV output: exact header line, RFC 4180 quoting', () => {
  const row = buildRow('dmv-immobilization', { facts, event, vehicle, profile: {} });
  const csv = toCsv('dmv-immobilization', [row.cells]);
  const [header, line] = csv.split('\r\n');
  assert.equal(header, TEMPLATES['dmv-immobilization'].headers.map((h) => (h.includes(',') ? `"${h}"` : h)).join(','));
  assert.ok(line.includes('"automated driving system, remote assistance"'));
  assert.ok(csv.endsWith('\r\n'));
});

test('file names follow the regulators\' conventions', () => {
  assert.equal(exportFileName('cpuc-stoppage', { when: RECEIVED }), 'PSG0000000_202612_AV_Stoppage-Incident_Part0.csv');
  assert.equal(exportFileName('dmv-immobilization', { when: RECEIVED, quarter: 4, year: 2026 }), 'AVD000.VIR.Q4.2026.csv');
  assert.equal(exportFileName('dmv-ol325', { when: RECEIVED }), 'AVD000.AVNC.1502.12.21.2026.csv');
  assert.equal(cpucDateTime('2026-07-01T21:10:05Z'), '20260701 14:10:05');
});
