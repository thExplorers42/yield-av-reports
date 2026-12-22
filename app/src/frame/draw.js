// Draws Which Car's two pictures as SVG: the match (map and clock) and the filing deadlines. Pure
// functions from data to markup, so they are tested in Node and look the same everywhere. Colours
// are classes in picture.css, which follow the Atlassian theme; no inline styles, no network.
import { aerialTiles, AERIAL_CREDIT } from './aerial.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = (x) => Math.round(x * 10) / 10;
const textWidth = (s, size = 12) => String(s).length * size * 0.56;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

export const MAP_HEIGHT = 230;
const LANE = 24;
const AXIS = 22;

/** Total height of the match picture, so the frame can be sized before it loads. */
export function matchHeight(scene) {
  if (!scene) return 0;
  return MAP_HEIGHT + (scene.clock ? 10 + AXIS + LANE * ((scene.clock.said ? 1 : 0) + Math.min(5, scene.vehicles.length)) : 0) + 2;
}

/** Cut a line to the picture's box (Liang-Barsky); null when it is outside. */
function clip(x1, y1, x2, y2, w, h) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1], [dx, w - x1], [-dy, y1], [dy, h - y1]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    if (t0 > t1) return null;
  }
  return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}

const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** One name per street, on its longest visible stretch, where it does not cover anything else. */
function streetNames(lines, taken, w, h) {
  const byName = new Map();
  for (const l of lines) {
    if (!byName.has(l.name)) byName.set(l.name, []);
    byName.get(l.name).push(l);
  }
  const out = [];
  const streets = [...byName.entries()].map(([name, ls]) => ({ name, ls, len: ls.reduce((s, l) => s + l.len, 0) })).sort((a, b) => b.len - a.len);
  for (const { name, ls, len } of streets) {
    const tw = textWidth(name, 11);
    if (len < tw + 16 || out.length >= 9) continue;
    for (const l of [...ls].sort((a, b) => b.len - a.len)) {
      const cx = (l.x1 + l.x2) / 2;
      const cy = (l.y1 + l.y2) / 2;
      let angle = (Math.atan2(l.y2 - l.y1, l.x2 - l.x1) * 180) / Math.PI;
      if (angle > 90) angle -= 180;
      if (angle <= -90) angle += 180;
      const c = Math.abs(Math.cos((angle * Math.PI) / 180));
      const s = Math.abs(Math.sin((angle * Math.PI) / 180));
      const bw = (tw * c + 12 * s) / 2 + 2;
      const bh = (tw * s + 12 * c) / 2 + 2;
      const box = [cx - bw, cy - bh, cx + bw, cy + bh];
      if (box[0] < 2 || box[1] < 2 || box[2] > w - 2 || box[3] > h - 2 || taken.some((t) => overlaps(box, t))) continue;
      taken.push(box);
      out.push(`<text class="street-name" transform="translate(${n(cx)} ${n(cy)}) rotate(${n(angle)})" text-anchor="middle" dy="4">${esc(name)}</text>`);
      break;
    }
  }
  return out.join('');
}

function scaleBar(scale, h) {
  const metres = [10, 20, 50, 100, 200].filter((m) => m * scale <= 90).pop() || 10;
  const w = metres * scale;
  return `<g class="scale"><path d="M12 ${h - 16}v4h${n(w)}v-4"/><text x="${n(16 + w)}" y="${h - 9}">${metres} m</text></g>`;
}

const CAR = 'M-6 1.5v3h2v-1.5h8v1.5h2v-3l-1.6-4.6a1.6 1.6 0 0 0-1.5-1.1h-5.8a1.6 1.6 0 0 0-1.5 1.1zM-3.6-1.2l.9-2.4h5.4l.9 2.4z';

/** A label beside a marker, moved to the first side that is free. */
function chip(x, y, text, cls, taken, w, h, order = ['right', 'left', 'above', 'below']) {
  const tw = textWidth(text, 12) + 14;
  const at = {
    right: [x + 15, y - 11], left: [x - 15 - tw, y - 11], above: [x - tw / 2, y - 37], below: [x - tw / 2, y + 15],
  };
  let best = null;
  for (const side of order) {
    const [bx, by] = at[side];
    const box = [bx, by, bx + tw, by + 22];
    if (box[0] < 4 || box[1] < 4 || box[2] > w - 4 || box[3] > h - 4) continue;
    if (!best) best = box;
    if (!taken.some((t) => overlaps(box, t))) { best = box; break; }
  }
  if (!best) best = [clamp(x + 15, 4, w - tw - 4), clamp(y - 11, 4, h - 26), 0, 0];
  taken.push([best[0], best[1], best[0] + tw, best[1] + 22]);
  return `<g class="chip ${cls}"><rect x="${n(best[0])}" y="${n(best[1])}" width="${n(tw)}" height="22" rx="4"/><text x="${n(best[0] + tw / 2)}" y="${n(best[1] + 15)}" text-anchor="middle">${esc(text)}</text></g>`;
}

const STATE_WORD = { confirmed: 'confirmed', best: 'best match', other: 'also nearby' };

function drawMap(scene, w, selected, aerial) {
  const h = MAP_HEIGHT;
  const scale = h / 2 / scene.half; // pixels per metre
  const X = (x) => w / 2 + x * scale;
  const Y = (y) => h / 2 - y * scale;
  const lines = [];
  for (const [name, x1, y1, x2, y2] of scene.streets) {
    const c = clip(X(x1), Y(y1), X(x2), Y(y2), w, h);
    if (c) lines.push({ name, x1: c[0], y1: c[1], x2: c[2], y2: c[3], len: Math.hypot(c[2] - c[0], c[3] - c[1]) });
  }
  const d = lines.map((l) => `M${n(l.x1)} ${n(l.y1)}L${n(l.x2)} ${n(l.y2)}`).join('');
  const road = clamp(14 * scale, 5, 18);

  // The photo covers the drawn streets; where a tile is missing, the streets show.
  const photo = aerial && scene.centre ? aerialTiles(scene.centre, w / 2 / scale, h / 2 / scale)
    .map((t) => `<image href="./aerial/${t.file}" x="${n(X(t.x))}" y="${n(Y(t.y))}" width="${n(t.w * scale + 0.6)}" height="${n(t.h * scale + 0.6)}" preserveAspectRatio="none"/>`).join('') : '';
  const credit = photo ? AERIAL_CREDIT : 'Streets: DataSF';

  const taken = [[0, h - 26, 150, h], [w - textWidth(credit, 10) - 14, h - 18, w, h]];
  for (const v of scene.vehicles) taken.push([X(v.x) - 12, Y(v.y) - 12, X(v.x) + 12, Y(v.y) + 12]);
  const place = scene.place ? { x: X(0), y: Y(0) } : null;
  if (place) taken.push([place.x - 9, place.y - 9, place.x + 9, place.y + 9]);

  // The vehicle that matters is drawn last, so it is on top; its label is placed first.
  const order = [...scene.vehicles].sort((a, b) => (b.state !== 'other') - (a.state !== 'other'));
  const chips = new Map();
  for (const v of order) {
    if (v.state === 'other' && v.eventId !== selected && order.length > 4) continue;
    chips.set(v.eventId, chip(X(v.x), Y(v.y), v.fleetId, `is-${v.state}`, taken, w, h, X(v.x) < place?.x ? ['left', 'below', 'above', 'right'] : ['right', 'below', 'above', 'left']));
  }
  // A vehicle standing on the reported place covers its dot; the shaded area and the label still mark it.
  const covered = place && scene.vehicles.some((v) => Math.hypot(X(v.x) - place.x, Y(v.y) - place.y) < 18);
  const placeChip = place ? chip(place.x, place.y, scene.place.label, 'is-place', taken, w, h, ['above', 'right', 'below', 'left']) : '';
  const markers = [...order].reverse().map((v) => `<g class="vehicle is-${v.state}${v.eventId === selected ? ' is-selected' : ''}" data-pick="${esc(v.eventId)}" tabindex="0" role="button" aria-label="${esc(`${v.fleetId}, ${STATE_WORD[v.state]}, ${v.time}`)}"><title>${esc(`${v.fleetId}, ${STATE_WORD[v.state]}, ${v.time}`)}</title><g transform="translate(${n(X(v.x))} ${n(Y(v.y))})"><circle class="ring" r="15"/><circle class="dot" r="11"/><path class="car" d="${CAR}"/></g>${chips.get(v.eventId) || ''}</g>`).join('');

  return `<g${photo ? ' class="aerial"' : ''}><rect class="land" width="${w}" height="${h}"/>
<path class="road-edge" stroke-width="${n(road + 2)}" d="${d}"/><path class="road" stroke-width="${n(road)}" d="${d}"/>${photo}
${place && !scene.vehicles.length ? `<circle class="searched" cx="${n(place.x)}" cy="${n(place.y)}" r="${n(scene.radius * scale)}"/>` : ''}
${place && scene.place.precision ? `<circle class="precision" cx="${n(place.x)}" cy="${n(place.y)}" r="${n(scene.place.precision * scale)}"/>` : ''}
${streetNames(lines, taken, w, h)}
${place && !covered ? `<circle class="place" cx="${n(place.x)}" cy="${n(place.y)}" r="6"/>` : ''}${placeChip}
${markers}
${scaleBar(scale, h)}<text class="credit" x="${w - 8}" y="${h - 7}" text-anchor="end">${credit}</text></g>`;
}

function drawClock(scene, w, top, selected) {
  const { from, to, said, ticks } = scene.clock;
  const left = 84;
  const right = w - 14;
  const T = (t) => left + ((clamp(t, from, to) - from) / (to - from)) * (right - left);
  const lanes = [...scene.vehicles].sort((a, b) => (b.state !== 'other') - (a.state !== 'other')).slice(0, 5);
  const rows = (said ? 1 : 0) + lanes.length;
  const bottom = top + rows * LANE;
  let y = top;
  let out = ticks.map(([t, label]) => `<path class="tick" d="M${n(T(t))} ${top}V${bottom + 4}"/><text class="tick-label" x="${n(T(t))}" y="${bottom + 17}" text-anchor="middle">${esc(label)}</text>`).join('');
  if (said) {
    const a = T(said.from);
    const b = Math.max(a + 3, T(said.to));
    out += `<rect class="said-band" x="${n(a)}" y="${top}" width="${n(b - a)}" height="${bottom - top}"/>
<text class="lane-name" x="0" y="${y + 16}">Reported</text><rect class="said" x="${n(a)}" y="${y + 7}" width="${n(b - a)}" height="10" rx="3"/>`;
    y += LANE;
  }
  for (const v of lanes) {
    const a = T(v.from);
    const b = Math.max(a + 5, T(v.to));
    const tw = textWidth(v.time, 11);
    // The time goes after its bar, unless it would run off the picture or across the edge of the reported time.
    const crosses = said && [T(said.from), T(said.to)].some((edge) => edge > b && edge < b + 8 + tw);
    const after = b + 6 + tw < right && !(crosses && a - 6 - tw > left);
    out += `<g class="lane is-${v.state}${v.eventId === selected ? ' is-selected' : ''}" data-pick="${esc(v.eventId)}"><rect class="hit" x="0" y="${y}" width="${w}" height="${LANE}"/>
<text class="lane-name" x="0" y="${y + 16}">${esc(v.fleetId)}</text><rect class="bar" x="${n(a)}" y="${y + 6}" width="${n(b - a)}" height="12" rx="3"/><text class="lane-time" x="${n(after ? b + 6 : a - 6)}" y="${y + 16}" text-anchor="${after ? 'start' : 'end'}">${esc(v.time)}</text></g>`;
    y += LANE;
  }
  return out;
}

/** The match: where and when, for the reported place and every vehicle nearby. */
export function drawMatch(scene, width, selected = null, aerial = false) {
  const w = Math.max(280, Math.round(width));
  const h = matchHeight(scene);
  const best = scene.vehicles.find((v) => v.state !== 'other');
  const label = `Map of ${scene.place?.label || scene.onStreets || 'the area'}: ${best ? `${best.fleetId}, ${STATE_WORD[best.state]}, ${best.time}` : `no fleet vehicle within ${scene.radius} metres`}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}">
<defs><clipPath id="map-edge"><rect width="${w}" height="${MAP_HEIGHT}" rx="6"/></clipPath></defs>
<g clip-path="url(#map-edge)">${drawMap(scene, w, selected, aerial)}</g><rect class="map-border" x="0.5" y="0.5" width="${w - 1}" height="${MAP_HEIGHT - 1}" rx="6"/>
${scene.clock ? drawClock(scene, w, MAP_HEIGHT + 10, selected) : ''}</svg>`;
}

// ---------- filing deadlines ----------

const cardHeight = (data) => 36 + 18 * Math.min(2, Math.max(1, ...data.groups.map((g) => g.lines.length)));

/** Total height of the deadlines picture: the cards are as tall as the fullest one needs. */
export function deadlinesHeight(data) {
  return cardHeight(data) + 60;
}

const DAY = 86400000;

/**
 * Deadlines on one line from today to the last one.
 * @param {{today:string, groups:Array<{date:string,label:string,left:number,lines:string[],tone:string}>}} data
 */
export function drawDeadlines(data, width) {
  const w = Math.max(280, Math.round(width));
  const h = deadlinesHeight(data);
  const cardH = cardHeight(data);
  const axis = h - 30;
  const day = (iso) => Date.parse(`${iso}T00:00:00Z`);
  const start = Math.min(day(data.today), ...data.groups.map((g) => day(g.date)));
  const end = Math.max(day(data.today) + 14 * DAY, ...data.groups.map((g) => day(g.date)));
  const cardW = Math.min(172, (w - 24) / Math.max(1, data.groups.length) - 8);
  const X = (t) => 24 + ((t - start) / (end - start)) * (w - 48 - cardW * 0.5);

  const months = [];
  const m = new Date(start);
  for (let t = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1); t <= end; t = Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth() + 1, 1)) {
    months.push(`<path class="tick" d="M${n(X(t))} ${axis - 4}v8"/><text class="tick-label" x="${n(X(t))}" y="${axis + 20}" text-anchor="middle">${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date(t).getUTCMonth()]}</text>`);
  }
  // Cards sit over their date; a card that would cover the one before it moves right.
  let edge = 0;
  const groups = data.groups.map((g, i) => {
    const x = X(day(g.date));
    const room = (data.groups.length - 1 - i) * (cardW + 8);
    const cx = clamp(x - 16, edge, w - cardW - room);
    edge = cx + cardW + 8;
    const lines = g.lines.slice(0, 2);
    return `<g class="deadline is-${g.tone}"><title>${esc(`${g.label}: ${g.lines.join(', ')}`)}</title>
<path class="stem" d="M${n(clamp(x, cx + 8, cx + cardW - 8))} ${cardH}L${n(x)} ${axis}"/><rect class="card" x="${n(cx) + 0.5}" y="0.5" width="${n(cardW) - 1}" height="${cardH}" rx="6"/><rect class="stripe" x="${n(cx) + 0.5}" y="8" width="3" height="${cardH - 16}" rx="1.5"/>
<text class="date" x="${n(cx + 12)}" y="20">${esc(g.label)}</text><text class="left" x="${n(cx + cardW - 10)}" y="20" text-anchor="end">${esc(g.leftText)}</text>
${lines.map((l, k) => `<text class="line" x="${n(cx + 12)}" y="${41 + k * 18}">${esc(l)}</text>`).join('')}
<circle class="dot" cx="${n(x)}" cy="${axis}" r="6"/></g>`;
  }).join('');
  const now = X(day(data.today));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(`Filing deadlines: ${data.groups.map((g) => `${g.label}, ${g.lines.join(' and ')}`).join('; ')}`)}">
<path class="axis" d="M${n(X(start))} ${axis}H${w - 8}"/>${months.join('')}<circle class="today" cx="${n(now)}" cy="${axis}" r="4"/><text class="tick-label is-today" x="${n(now)}" y="${axis + 20}" text-anchor="middle">Today</text>${groups}</svg>`;
}
