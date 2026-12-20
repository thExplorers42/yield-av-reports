import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geocode, geocodeAll, distanceMetres, distanceToStreet, nearestCorner } from '../src/lib/geo.js';

function near(actual, expected, metres) {
  const d = distanceMetres(actual, expected);
  assert.ok(d <= metres, `expected within ${metres} m, got ${Math.round(d)} m`);
}

test('intersection with a typeless numbered street', () => {
  const g = geocode('Your car stopped at Folsom and 4th for ten minutes');
  assert.equal(g.kind, 'intersection');
  assert.equal(g.label, 'Folsom St & 4th St');
  assert.equal(g.quote, 'Folsom and 4th');
  near(g.point, [-122.40116, 37.78202], 5);
});

test('ampersand, slash and "at" corners', () => {
  assert.equal(geocode('5th & Mission').label, '5th St & Mission St');
  assert.equal(geocode('blocked Mission/16th').label, 'Mission St & 16th St');
  assert.equal(geocode('stuck on Market at Castro').label, 'Market St & Castro St');
  assert.equal(geocode('at the corner of Third Street and King').label, '3rd St & King St');
});

test('a unit number is not a house number, and a clock time is not either', () => {
  const g = geocode('Engine 7 was blocked at Mission and 16th');
  assert.equal(g.kind, 'intersection');
  assert.equal(g.label, 'Mission St & 16th St');
  const t = geocode('at 2:15 Mission and 16th');
  assert.equal(t.kind, 'intersection');
  assert.ok(!geocodeAll('at 2:15 Mission and 16th').some((x) => x.kind === 'address'));
});

test('house numbers are placed along the street', () => {
  const g = geocode('a robotaxi idling in front of 682 Broadway');
  assert.equal(g.kind, 'address');
  assert.equal(g.quote, '682 Broadway');
  // SF 311 case 202000437827 records 682 BROADWAY at 37.79771757, -122.40833528
  near(g.point, [-122.40833528, 37.79771757], 60);
  const b = geocode('the 2300 block of Folsom');
  assert.equal(b.kind, 'address');
  assert.equal(b.quote, '2300 block of Folsom');
});

test('fire stations by number', () => {
  const g = geocode("It sat across Station 7's apparatus bay doors");
  assert.equal(g.kind, 'fire-station');
  assert.equal(g.station, 7);
  assert.equal(g.quote, "Station 7's");
  assert.equal(geocode('outside Fire Station #7').quote, 'Fire Station #7');
  assert.equal(geocode('station 99'), null);
});

test('a block between two cross streets', () => {
  const g = geocode('double parked on Valencia between 16th and 17th');
  assert.equal(g.kind, 'block');
  assert.equal(g.label, 'Valencia St between 16th St and 17th St');
  assert.ok(g.precisionMetres > 25 && g.precisionMetres < 200);
});

test('apostrophes, aliases and two-word names', () => {
  assert.equal(geocode("O'Farrell and Hyde").label, "O'Farrell St & Hyde St");
  assert.equal(geocode('Geary and Masonic').label, 'Geary Blvd & Masonic Ave');
  assert.equal(geocode('South Van Ness & 16th').label, 'South Van Ness Ave & 16th St');
  assert.equal(geocode('on MLK Dr').label, 'Martin Luther King Jr Dr');
  assert.equal(geocode('on MLK Dr').quote, 'MLK Dr');
  assert.equal(geocode('St. Francis Blvd').label, 'Saint Francis Blvd');
});

test('ordinary words are not streets', () => {
  assert.equal(geocode('It was still in service and would not move'), null);
  assert.equal(geocode('The car blocked the lane for a long time'), null);
  assert.equal(geocode(''), null);
});

test('a lone street narrows the search without a point', () => {
  const g = geocode('one of your cars keeps stopping on Market');
  assert.equal(g.kind, 'street');
  assert.equal(g.point, null);
  assert.deepEqual(g.streetKeys, ['MARKET ST']);
  assert.ok(distanceToStreet([-122.41926, 37.77515], g.streetKeys) < 15); // Market & Van Ness (DataSF)
  assert.ok(distanceToStreet([-122.4194, 37.7793], g.streetKeys) > 300); // City Hall is not on Market
});

test('quotes are exact substrings of the input', () => {
  const text = 'Waymo-looking car at FOLSOM ST & 04TH ST, then again near Station 7';
  for (const g of geocodeAll(text)) assert.ok(text.includes(g.quote), g.quote);
});

test('nearest corner names a coordinate', () => {
  const c = nearestCorner([-122.40116, 37.78202]);
  assert.match(c.label, /Folsom St & 4th St|4th St & Folsom St/);
  assert.ok(c.metres < 5);
});
