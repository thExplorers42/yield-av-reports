// The aerial photo under the map: which bundled tiles (static/picture/aerial) cover the picture, and where.
// The grid is the one in scripts/build_aerial.py. Tiles come with the app; nothing is fetched from elsewhere.
const WEST = -122.52;
const NORTH = 37.835;
const DLON = 0.003;
const DLAT = 0.0024;

export const AERIAL_CREDIT = 'Photo: USGS and USDA, May 2022';

/** Tiles in a box of metres around a point: [{ file, x, y, w, h }], x and y from the centre, north up. */
export function aerialTiles([lon, lat], halfWidth, halfHeight) {
  const kx = 111320 * Math.cos((lat * Math.PI) / 180);
  const ky = 110540;
  const col = (metres) => Math.floor((lon + metres / kx - WEST) / DLON);
  const row = (metres) => Math.floor((NORTH - lat - metres / ky) / DLAT);
  const out = [];
  for (let c = col(-halfWidth); c <= col(halfWidth); c += 1) {
    for (let r = row(halfHeight); r <= row(-halfHeight); r += 1) {
      out.push({ file: `${c}_${r}.webp`, x: (WEST + c * DLON - lon) * kx, y: (NORTH - r * DLAT - lat) * ky, w: DLON * kx, h: DLAT * ky });
    }
  }
  return out;
}
