import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFleetEvent, TRIPS } from '../src/lib/fleet-event.js';

const base = {
  fleetId: 'tw-0412', type: 'Stop', start: '2026-12-21T14:03:00-08:00', end: '2026-12-21T14:12:00-08:00',
  latitude: 37.75999, longitude: -122.41535, resolution: 'field-technician',
};

test('a stop from the fleet becomes an event record', () => {
  const { event, error } = parseFleetEvent(base);
  assert.equal(error, undefined);
  assert.equal(event.eventId, 'TW-0412-20261221-1403');
  assert.equal(event.fleetId, 'TW-0412');
  assert.equal(event.type, 'stop');
  assert.equal(event.start, '2026-12-21T22:03:00.000Z');
  assert.equal(event.travelLane, true, 'a stop counts as in a travel lane unless the fleet says otherwise');
  assert.equal(event.inService, true);
});

test('what the fleet does not say stays unknown, never a guessed no', () => {
  const { event } = parseFleetEvent(base);
  assert.equal(event.passengerPresent, null);
  assert.equal(event.rideComplete, null);
  assert.equal(event.enRoute, null);
  assert.equal(event.timeDispatch, null);
  assert.equal(event.timeArrive, null);
});

test('the trip word fills the passenger questions', () => {
  assert.deepEqual(Object.keys(TRIPS), ['empty', 'to-pickup', 'passenger', 'passenger-completed', 'passenger-not-completed', 'out-of-service']);
  const toPickup = parseFleetEvent({ ...base, trip: 'to-pickup' }).event;
  assert.equal(toPickup.passengerPresent, false);
  assert.equal(toPickup.enRoute, true);
  assert.equal(toPickup.inService, true);
  const done = parseFleetEvent({ ...base, trip: 'Passenger-Completed' }).event;
  assert.equal(done.passengerPresent, true);
  assert.equal(done.rideComplete, true);
  const aboard = parseFleetEvent({ ...base, trip: 'passenger' }).event;
  assert.equal(aboard.rideComplete, null, 'a passenger aboard, outcome not said: the row asks a person');
  assert.equal(parseFleetEvent({ ...base, trip: 'out-of-service' }).event.inService, false);
});

test('help at the scene as an ISO 8601 interval', () => {
  const { event } = parseFleetEvent({ ...base, response: '2026-12-21T14:05:00-08:00/2026-12-21T14:11:00-08:00' });
  assert.equal(event.timeDispatch, '2026-12-21T22:05:00.000Z');
  assert.equal(event.timeArrive, '2026-12-21T22:11:00.000Z');
});

test('strings from an agent are read as the booleans they say', () => {
  assert.equal(parseFleetEvent({ ...base, travelLane: 'false' }).event.travelLane, false);
  assert.equal(parseFleetEvent({ ...base, travelLane: false }).event.travelLane, false);
});

test('bad input is named, all at once, and nothing is stored', () => {
  const { error, event } = parseFleetEvent({
    fleetId: '', type: 'teleport', start: 'yesterday', latitude: 0, longitude: 0,
    resolution: 'magic', travelLane: 'maybe', trip: 'joyride', response: '2026-12-21T14:11:00-08:00/2026-12-21T14:05:00-08:00',
  });
  assert.equal(event, undefined);
  for (const word of ['fleetId', 'type', 'start', 'latitude', 'resolution', 'travelLane', 'trip', 'response']) {
    assert.ok(error.includes(word), `${word} in: ${error}`);
  }
  assert.match(parseFleetEvent({ ...base, end: '2026-12-21T13:00:00-08:00' }).error, /end, after start/);
});

test('only a desk or Jira admin may send events, and only for registry vehicles', async () => {
  const { senderRefusal, vehicleRefusal } = await import('../src/lib/fleet-event.js');
  assert.match(senderRefusal({ deskKey: null, canAdminister: true }), /not set up yet/);
  assert.match(senderRefusal({ deskKey: 'AVR', canAdminister: false }), /Only an administrator of the AVR desk or a Jira admin/);
  assert.match(senderRefusal({ deskKey: 'AVR', canAdminister: false }), /nothing was stored/);
  assert.equal(senderRefusal({ deskKey: 'AVR', canAdminister: true }), null);
  assert.match(vehicleRefusal({ fleetId: 'TW-9999', vehicle: null }), /^TW-9999 is not in Which Car's fleet registry, so the event was not stored/);
  assert.equal(vehicleRefusal({ fleetId: 'TW-0412', vehicle: { fleetId: 'TW-0412' } }), null);
});

test('an event that has not happened yet is refused', () => {
  const now = Date.parse('2026-12-21T14:12:00-08:00');
  assert.equal(parseFleetEvent(base, { now }).error, undefined);
  assert.match(parseFleetEvent({ ...base, start: '2026-12-22T14:03:00-08:00', end: '2026-12-22T14:12:00-08:00' }, { now }).error, /in the future/);
});
