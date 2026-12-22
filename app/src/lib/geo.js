// Local geocoding for reports in San Francisco, using DataSF open data bundled with the app
// (built by scripts/build_gazetteer.py). There are no network calls, so no data leaves Atlassian.
//
// Every result carries `quote`: the reporter's own words it came from, an exact substring
// of the input, so the UI can show where each fact came from.
import gazetteer from '../data/sf-gazetteer.js';

const TYPE_WORDS = {
  STREET: 'ST', ST: 'ST', AVENUE: 'AVE', AVE: 'AVE', AV: 'AVE', BOULEVARD: 'BLVD', BLVD: 'BLVD',
  DRIVE: 'DR', DR: 'DR', WAY: 'WAY', PLACE: 'PL', PL: 'PL', TERRACE: 'TER', TER: 'TER', COURT: 'CT',
  CT: 'CT', LANE: 'LN', LN: 'LN', ROAD: 'RD', RD: 'RD', HIGHWAY: 'HWY', HWY: 'HWY', ALLEY: 'ALY',
  ALY: 'ALY', CIRCLE: 'CIR', CIR: 'CIR', PLAZA: 'PLZ', PLZ: 'PLZ',
};

const ORDINAL_WORDS = {
  FIRST: '1ST', SECOND: '2ND', THIRD: '3RD', FOURTH: '4TH', FIFTH: '5TH', SIXTH: '6TH',
  SEVENTH: '7TH', EIGHTH: '8TH', NINTH: '9TH', TENTH: '10TH', ELEVENTH: '11TH', TWELFTH: '12TH',
};

// Words allowed between two street names for them to read as a corner: "Mission & 16th",
// "Folsom at the corner of 4th", "Mission/16th".
const CONNECTORS = new Set(['&', 'AND', '/', 'AT', '@', 'X', 'NEAR', 'BY', 'OFF', 'CORNER', 'OF', 'THE', 'CROSS']);
const BETWEEN_WORDS = new Set(['BETWEEN', 'BTWN', 'BTW', 'BW', 'BETWEN']);
const STATION_WORDS = new Set(['STATION', 'STN', 'FIREHOUSE']);
// "Engine 7 Folsom" is a unit, not a house number.
const UNIT_WORDS = new Set([
  'ENGINE', 'TRUCK', 'MEDIC', 'AMBULANCE', 'UNIT', 'RESCUE', 'SQUAD', 'BATTALION', 'CAR', 'BUS',
  'ROUTE', 'LINE', 'MUNI', 'E', 'T', 'M', 'RA', 'NO', '#', 'CHIEF', 'TRAIN', 'STATION', 'STN',
]);
// Words that make a lone, ordinary-word street name read as a place: "on Market", "down Pine".
const PLACE_PREPOSITIONS = new Set(['ON', 'ALONG', 'DOWN', 'UP', 'AT', 'ONTO', 'OFF', 'TO', 'FROM', 'CROSSING']);

const WEAK = new Set(gazetteer.weakBases);
const WORD = new Set(gazetteer.wordBases);

// first token -> [{ base, toks }], longest first, so "SOUTH VAN NESS" wins over "SOUTH".
const BASE_INDEX = new Map();
for (const base of Object.keys(gazetteer.names)) {
  const toks = base.split(' ');
  if (!BASE_INDEX.has(toks[0])) BASE_INDEX.set(toks[0], []);
  BASE_INDEX.get(toks[0]).push({ base, toks });
}
for (const list of BASE_INDEX.values()) list.sort((a, b) => b.toks.length - a.toks.length);

// Every intersection point, for describing a raw coordinate ("near Folsom St & 19th St").
const INTERSECTION_POINTS = [];
for (const [key, pts] of Object.entries(gazetteer.intersections)) {
  for (const pt of pts) INTERSECTION_POINTS.push([pt[0], pt[1], key]);
}

const TOKEN_RE = /[A-Za-z0-9]+(?:['’.][A-Za-z0-9]+)*|[&/@#:]/g;

/** Split text into tokens with their character offsets, normalised like the gazetteer keys. */
export function tokenize(text) {
  const tokens = [];
  const src = String(text || '');
  TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = TOKEN_RE.exec(src)) !== null) {
    tokens.push({ raw: m[0], norm: normToken(m[0]), start: m.index, end: m.index + m[0].length });
  }
  // "16 St" -> "16TH ST"
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const t = tokens[i];
    const next = TYPE_WORDS[tokens[i + 1].norm];
    if (/^\d{1,2}$/.test(t.norm) && (next === 'ST' || next === 'AVE') && Number(t.norm) > 0) {
      t.norm = `${Number(t.norm)}${ordinalSuffix(Number(t.norm))}`;
    }
  }
  return tokens;
}

function normToken(raw) {
  let s = raw.toUpperCase();
  if (/^\d+['’]S$/.test(s)) s = s.slice(0, -2); // "7's" -> "7"
  s = s.replace(/['’.]/g, '');
  if (ORDINAL_WORDS[s]) return ORDINAL_WORDS[s];
  return s.replace(/^0+(\d)/, '$1'); // "04TH" -> "4TH"
}

function ordinalSuffix(n) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return 'TH';
  return ({ 1: 'ST', 2: 'ND', 3: 'RD' })[n % 10] || 'TH';
}

/** Street names mentioned in the tokens, in reading order. */
export function findStreetMentions(tokens) {
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    const candidates = BASE_INDEX.get(tokens[i].norm);
    let hit = null;
    if (candidates) {
      for (const c of candidates) {
        let ok = true;
        for (let k = 1; k < c.toks.length; k += 1) {
          if (!tokens[i + k] || tokens[i + k].norm !== c.toks[k]) { ok = false; break; }
        }
        if (ok) { hit = c; break; }
      }
    }
    if (!hit) { i += 1; continue; }
    let end = i + hit.toks.length;
    let keys = gazetteer.names[hit.base];
    let typed = false;
    const type = tokens[end] && TYPE_WORDS[tokens[end].norm];
    if (type) {
      // compare the type suffix, so aliases ("MLK Dr", "St. Francis Blvd") take their type too
      const exact = keys.filter((k) => k.endsWith(` ${type}`) && k.split(' ').length > 1);
      if (exact.length) { keys = exact; typed = true; end += 1; }
    }
    out.push({
      base: hit.base, keys, start: i, end, typed,
      weak: !typed && WEAK.has(hit.base),
      word: !typed && WORD.has(hit.base),
    });
    i = end;
  }
  return out;
}

function intersectionOf(keysA, keysB) {
  for (const a of keysA) {
    for (const b of keysB) {
      if (a === b) continue;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      const pts = gazetteer.intersections[key];
      if (pts && pts.length) return { key, a, b, point: pts[0], spread: spreadMetres(pts) };
    }
  }
  return null;
}

function spreadMetres(pts) {
  let max = 0;
  for (let i = 0; i < pts.length; i += 1) {
    for (let j = i + 1; j < pts.length; j += 1) max = Math.max(max, distanceMetres(pts[i], pts[j]));
  }
  return max;
}

function interpolateAddress(number, keys) {
  for (const key of keys) {
    for (const [lo, hi, x1, y1, x2, y2] of gazetteer.segments[key] || []) {
      if (number >= lo && number <= hi) {
        const t = hi > lo ? (number - lo) / (hi - lo) : 0.5;
        return { key, point: [round5(x1 + (x2 - x1) * t), round5(y1 + (y2 - y1) * t)] };
      }
    }
  }
  return null;
}

function round5(x) {
  return Math.round(x * 1e5) / 1e5;
}

/** Human name for a gazetteer key: "OFARRELL ST" -> "O'Farrell St". */
export function streetName(key) {
  return gazetteer.display[key] || String(key).toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());
}

function quoteOf(text, tokens, first, last) {
  return text.slice(tokens[first].start, tokens[last].end);
}

function gap(tokens, from, to) {
  return tokens.slice(from, to).map((t) => t.norm);
}

function otherStreet(hit, mainKeys) {
  return mainKeys.includes(hit.a) ? hit.b : hit.a;
}

function mainStreet(hit, mainKeys) {
  return mainKeys.includes(hit.a) ? hit.a : hit.b;
}

/**
 * Every place the text describes, best first. Kinds, in order of trust:
 * block ("Valencia between 16th and 17th"), intersection, address, fire station, street.
 */
export function geocodeAll(text) {
  const src = String(text || '');
  const tokens = tokenize(src);
  const mentions = findStreetMentions(tokens);
  const found = [];

  // Block: "Valencia between 16th and 17th", "Valencia b/t 16th & 17th", "Mission from 16th to 17th"
  for (let i = 0; i + 2 < mentions.length; i += 1) {
    const [m1, m2, m3] = [mentions[i], mentions[i + 1], mentions[i + 2]];
    const g1 = gap(tokens, m1.end, m2.start).join(' ');
    const g2 = gap(tokens, m2.end, m3.start).join(' ');
    const between = (BETWEEN_WORDS.has(g1) || g1 === 'B / T' || g1 === 'IN BETWEEN') && ['AND', '&', '/'].includes(g2);
    const fromTo = g1 === 'FROM' && g2 === 'TO';
    if (!between && !fromTo) continue;
    const a = intersectionOf(m1.keys, m2.keys);
    const b = intersectionOf(m1.keys, m3.keys);
    if (!a || !b) continue;
    const span = distanceMetres(a.point, b.point);
    if (span > 600) continue; // more than a block or two: too vague for a point
    found.push({
      kind: 'block',
      point: [round5((a.point[0] + b.point[0]) / 2), round5((a.point[1] + b.point[1]) / 2)],
      precisionMetres: Math.round(span / 2 + 25),
      label: `${streetName(mainStreet(a, m1.keys))} between ${streetName(otherStreet(a, m1.keys))} and ${streetName(otherStreet(b, m1.keys))}`,
      quote: quoteOf(src, tokens, m1.start, m3.end - 1),
      streetKeys: [mainStreet(a, m1.keys)],
    });
  }

  // Intersection: two streets joined by "and", "&", "at", "/", "near the corner of" ...
  for (let i = 0; i + 1 < mentions.length; i += 1) {
    const [m1, m2] = [mentions[i], mentions[i + 1]];
    const g = gap(tokens, m1.end, m2.start);
    if (g.length > 4 || !g.every((w) => CONNECTORS.has(w))) continue;
    if (g.length === 0 && (m1.weak || m2.weak)) continue;
    const hit = intersectionOf(m1.keys, m2.keys);
    if (!hit) continue;
    found.push({
      kind: 'intersection',
      point: hit.point,
      precisionMetres: hit.spread > 150 ? Math.round(hit.spread) : 25,
      label: `${streetName(hit.a)} & ${streetName(hit.b)}`,
      quote: quoteOf(src, tokens, m1.start, m2.end - 1),
      streetKeys: [hit.a, hit.b],
    });
  }

  // Address: "682 Broadway", "2300 Folsom St", "the 2300 block of Folsom"
  for (const m of mentions) {
    let numIdx = m.start - 1;
    if (tokens[numIdx]?.norm === 'THE') numIdx -= 1; // "131 The Embarcadero"
    let blockForm = false;
    if (numIdx >= 2 && tokens[numIdx].norm === 'OF' && tokens[numIdx - 1].norm === 'BLOCK') {
      numIdx -= 2;
      blockForm = true;
    }
    const numTok = tokens[numIdx];
    if (!numTok || !/^\d{1,5}$/.test(numTok.norm)) continue;
    const before = tokens[numIdx - 1];
    if (before && (before.norm === ':' || UNIT_WORDS.has(before.norm))) continue;
    const hit = interpolateAddress(Number(numTok.norm), m.keys);
    if (!hit) continue;
    found.push({
      kind: 'address',
      point: hit.point,
      precisionMetres: blockForm ? 80 : 40,
      label: blockForm ? `${numTok.norm} block of ${streetName(hit.key)}` : `${numTok.norm} ${streetName(hit.key)}`,
      quote: quoteOf(src, tokens, numIdx, m.end - 1),
      streetKeys: [hit.key],
    });
  }

  // Fire station: "Station 7", "Fire Station #7", "station 7's driveway"
  for (let i = 0; i < tokens.length; i += 1) {
    let num = null;
    let last = i;
    const glued = tokens[i].norm.match(/^STATION(\d{1,2})$/);
    if (glued) {
      num = glued[1];
    } else if (STATION_WORDS.has(tokens[i].norm)) {
      let j = i + 1;
      if (tokens[j] && (tokens[j].norm === '#' || tokens[j].norm === 'NO')) j += 1;
      if (tokens[j] && /^\d{1,2}$/.test(tokens[j].norm)) { num = tokens[j].norm; last = j; }
    }
    if (!num) continue;
    const station = gazetteer.fireStations[String(Number(num))];
    if (!station) continue;
    const first = i > 0 && tokens[i - 1].norm === 'FIRE' ? i - 1 : i;
    found.push({
      kind: 'fire-station',
      point: station.pt,
      precisionMetres: 50,
      label: `${station.name}, ${station.address}`,
      quote: quoteOf(src, tokens, first, last),
      station: Number(num),
    });
  }

  // A single street: no point, but it narrows the search to vehicles on that street.
  for (const m of mentions) {
    const prev = tokens[m.start - 1];
    const placeWord = Boolean(prev && PLACE_PREPOSITIONS.has(prev.norm));
    if ((m.weak || m.word) && !placeWord) continue;
    found.push({
      kind: 'street',
      point: null,
      precisionMetres: null,
      label: m.keys.map(streetName).join(' or '),
      quote: quoteOf(src, tokens, m.start, m.end - 1),
      streetKeys: m.keys,
    });
  }

  const order = { block: 0, intersection: 1, address: 2, 'fire-station': 3, street: 4 };
  return found.sort((a, b) => order[a.kind] - order[b.kind] || src.indexOf(a.quote) - src.indexOf(b.quote));
}

/** The best place the text describes, or null. */
export function geocode(text) {
  return geocodeAll(text)[0] || null;
}

/** Great-circle distance in metres between [lon, lat] points. */
export function distanceMetres(a, b) {
  if (!a || !b) return Infinity;
  const R = 6371008.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Shortest distance in metres from a point to any segment of the given streets. */
export function distanceToStreet(point, streetKeys) {
  if (!point || !streetKeys?.length) return Infinity;
  const kx = 111320 * Math.cos((point[1] * Math.PI) / 180);
  const ky = 110540;
  let best = Infinity;
  for (const key of streetKeys) {
    for (const seg of gazetteer.segments[key] || []) {
      const ax = (seg[2] - point[0]) * kx;
      const ay = (seg[3] - point[1]) * ky;
      const bx = (seg[4] - point[0]) * kx;
      const by = (seg[5] - point[1]) * ky;
      const dx = bx - ax;
      const dy = by - ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
    }
  }
  return best;
}

/** The nearest point on any street to a coordinate, so a demo car stands on the road and not in a house. */
export function onStreet(point) {
  const kx = 111320 * Math.cos((point[1] * Math.PI) / 180);
  const ky = 110540;
  let best = point;
  let bestD = Infinity;
  for (const segments of Object.values(gazetteer.segments)) {
    for (const seg of segments) {
      const ax = (seg[2] - point[0]) * kx;
      const ay = (seg[3] - point[1]) * ky;
      const dx = (seg[4] - seg[2]) * kx;
      const dy = (seg[5] - seg[3]) * ky;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      const d = Math.hypot(ax + t * dx, ay + t * dy);
      if (d < bestD) { bestD = d; best = [point[0] + (ax + t * dx) / kx, point[1] + (ay + t * dy) / ky]; }
    }
  }
  return best;
}

/** Name the nearest corner to a coordinate: { label, metres, point }. */
export function nearestCorner(point) {
  if (!point) return null;
  let best = null;
  let bestD = Infinity;
  for (const p of INTERSECTION_POINTS) {
    const d = distanceMetres(point, p);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (!best) return null;
  const [a, b] = best[2].split('|');
  return { label: `${streetName(a)} & ${streetName(b)}`, metres: Math.round(bestD), point: [best[0], best[1]] };
}

/** Fire station by number. */
export function fireStation(number) {
  return gazetteer.fireStations[String(Number(number))] || null;
}

/** All fire stations as [{ number, name, address, pt }], for "within N m of a station" checks. */
export function fireStations() {
  return Object.entries(gazetteer.fireStations).map(([number, s]) => ({ number: Number(number), ...s }));
}

/**
 * The streets within a box around a point, for drawing: [name, x1, y1, x2, y2] in whole metres
 * east and north of the point.
 */
export function streetsNear(point, halfWidth, halfHeight) {
  const kx = 111320 * Math.cos((point[1] * Math.PI) / 180);
  const ky = 110540;
  const out = [];
  for (const [key, segments] of Object.entries(gazetteer.segments)) {
    for (const s of segments) {
      const x1 = (s[2] - point[0]) * kx;
      const y1 = (s[3] - point[1]) * ky;
      const x2 = (s[4] - point[0]) * kx;
      const y2 = (s[5] - point[1]) * ky;
      if (Math.min(x1, x2) > halfWidth || Math.max(x1, x2) < -halfWidth || Math.min(y1, y2) > halfHeight || Math.max(y1, y2) < -halfHeight) continue;
      out.push([streetName(key), Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)]);
    }
  }
  return out;
}
