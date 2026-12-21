// Census tract and ZIP code for a point in San Francisco (DataSF boundaries, built by
// scripts/build_areas.py). The CPUC complaint template requires both.
import AREAS from '../data/sf-areas.js';

function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Even-odd over all rings handles holes and multi-part areas.
function find(list, [x, y]) {
  for (const a of list) {
    const [x1, y1, x2, y2] = a.bbox;
    if (x < x1 || x > x2 || y < y1 || y > y2) continue;
    let inside = false;
    for (const r of a.rings) if (inRing(x, y, r)) inside = !inside;
    if (inside) return a.id;
  }
  return null;
}

/** 11-digit 2020 census tract GEOID, or null outside San Francisco. */
export function censusTract(point) {
  return point ? find(AREAS.tracts, point) : null;
}

/** Five-digit ZIP code, or null outside San Francisco. */
export function zipCode(point) {
  return point ? find(AREAS.zips, point) : null;
}

export const AREA_SOURCES = AREAS.source;
