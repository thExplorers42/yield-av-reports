# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
"""Downloads the aerial photo tiles that Which Car ships inside the app (app/static/picture/aerial).

Source: USGS NAIP Imagery, The National Map (USGS and USDA). Public domain, no key. San Francisco was
photographed on 18 and 19 May 2022 at 0.6 m a pixel. Tiles sit on a plain longitude/latitude grid, so the map
places each one by its corner alone. Only tiles near a street are kept.

    uv run scripts/build_aerial.py          # about 160 requests; skips blocks it already has

The tiles are not in git (see .gitignore). Run this before `forge deploy`, or Aerial shows the drawn streets.
"""
import io, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "app/static/picture/aerial"
WEST, NORTH = -122.52, 37.835          # the grid's corner; app/src/frame/aerial.js has the same numbers
DLON, DLAT = 0.003, 0.0024             # one tile: about 264 by 265 m
PX, BLOCK = 448, 4                     # 0.59 m a pixel; 4 by 4 tiles to a request
SERVICE = "https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage"


def wanted():
    """Tiles with a street in them or within about 60 m."""
    src = (ROOT / "app/src/data/sf-gazetteer.js").read_text()
    data = json.loads(json.loads(re.search(r'JSON\.parse\((".*")\)', src, re.S).group(1)))
    keep = set()
    for segments in data["segments"].values():
        for s in segments:
            for k in range(11):
                lon, lat = s[2] + (s[4] - s[2]) * k / 10, s[3] + (s[5] - s[3]) * k / 10
                for a in (-0.0007, 0.0007):
                    for b in (-0.0006, 0.0006):
                        keep.add((int((lon + a - WEST) / DLON), int((NORTH - lat - b) / DLAT)))
    return keep


def fetch(block, tiles):
    bx, by = block
    todo = [t for t in tiles if not (OUT / f"{t[0]}_{t[1]}.webp").exists()]
    if not todo:
        return 0
    w, n = WEST + bx * BLOCK * DLON, NORTH - by * BLOCK * DLAT
    q = urllib.parse.urlencode({
        "bbox": f"{w:.6f},{n - BLOCK * DLAT:.6f},{w + BLOCK * DLON:.6f},{n:.6f}", "bboxSR": 4326, "imageSR": 4326,
        "size": f"{PX * BLOCK},{PX * BLOCK}", "format": "jpg", "compressionQuality": 90, "f": "image",
        "interpolation": "RSP_BilinearInterpolation", "adjustAspectRatio": "false",
    })
    for attempt in range(4):
        try:
            with urllib.request.urlopen(f"{SERVICE}?{q}", timeout=60) as r:
                img = Image.open(io.BytesIO(r.read())).convert("RGB")
            break
        except Exception as e:
            if attempt == 3:
                raise SystemExit(f"block {block}: {e}")
            time.sleep(3 * (attempt + 1))
    for x, y in todo:
        px, py = (x - bx * BLOCK) * PX, (y - by * BLOCK) * PX
        img.crop((px, py, px + PX, py + PX)).save(OUT / f"{x}_{y}.webp", quality=58, method=4)
    return len(todo)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    keep = wanted()
    blocks = {}
    for t in keep:
        blocks.setdefault((t[0] // BLOCK, t[1] // BLOCK), []).append(t)
    print(f"{len(keep)} tiles in {len(blocks)} requests", flush=True)
    if "--count" in sys.argv:
        return
    with ThreadPoolExecutor(4) as pool:
        made = sum(pool.map(lambda b: fetch(*b), blocks.items()))
    files = list(OUT.glob("*.webp"))
    print(f"made {made}; {len(files)} files, {sum(f.stat().st_size for f in files) / 1e6:.1f} MB")


main()
