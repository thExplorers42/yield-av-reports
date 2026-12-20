// Measures the bundled geocoder against real SF 311 records, which carry both the address
// text and DataSF's own coordinates. Usage: node scripts/eval_geocoder.mjs data/raw/sf311_av.json
import { readFileSync } from 'node:fs';
import { geocode, distanceMetres } from '../app/src/lib/geo.js';

const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const results = { address: [], intersection: [] };
let missed = 0;
const misses = [];
for (const r of rows) {
  if (!r.lat || !r.address || /not associated/i.test(r.address)) continue;
  const first = r.address.split(',')[0].trim();
  let text;
  let kind;
  if (/^INTERSECTION /i.test(r.address)) {
    const parts = r.address.replace(/^INTERSECTION /i, '').split(',').map((s) => s.trim());
    text = `${parts[0]} & ${parts[1]}`;
    kind = 'intersection';
  } else if (/^\d+ /.test(first)) {
    text = first;
    kind = 'address';
  } else {
    continue;
  }
  const g = geocode(text);
  const truth = [Number(r.long), Number(r.lat)];
  if (!g || !g.point) { missed += 1; misses.push(text); continue; }
  results[kind].push(distanceMetres(g.point, truth));
}
function pct(arr, p) {
  const s = [...arr].sort((a, b) => a - b);
  return Math.round(s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]);
}
for (const [kind, arr] of Object.entries(results)) {
  if (!arr.length) continue;
  const within = (m) => ((100 * arr.filter((d) => d <= m).length) / arr.length).toFixed(1);
  console.log(`${kind}: n=${arr.length} median=${pct(arr, 50)} m p90=${pct(arr, 90)} m within 50 m=${within(50)}% within 100 m=${within(100)}%`);
}
console.log(`not placed: ${missed}`, misses.slice(0, 15));
