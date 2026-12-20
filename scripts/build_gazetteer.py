r"""Build the San Francisco gazetteer that ships inside the Forge app.

Inputs (all DataSF, Open Data Commons PDDL; download commands in DATA.md):
  data/raw/sf_intersections.json  Street Intersections (gmfx-8h6i)
  data/raw/sf_streets.json        Streets - Active and Retired (3psu-pn9h), active only
  data/raw/sffd_facilities.json   City Facilities (nc68-ngbr), Fire Department stations

Output:
  app/src/data/sf-gazetteer.js   (ES module: export default JSON.parse("..."))

Why it exists: reports say "Folsom and 4th", "682 Broadway" or "outside Station 7".
Geocoding them locally keeps the app on Atlassian-hosted compute with no data egress.

Key format (must match normToken in app/src/lib/geo.js):
  full street key = BASE + " " + TYPE, uppercase, no punctuation, no leading zeros
  e.g. "04TH" "ST" -> "4TH ST"; "O'FARRELL" "ST" -> "OFARRELL ST"; "THE EMBARCADERO" -> "EMBARCADERO"

Common-word street names ("Still St", "Service St") would match ordinary words in a report,
so the build marks them using the system word list (/usr/share/dict/words on macOS):
  wordBases: base names that are ordinary lowercase English words
  weakBases: the subset on minor streets (fewer than 25 intersection pairs); the geocoder
             only accepts these with a street type, a house number or a second street.
"""
import collections
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "app" / "src" / "data" / "sf-gazetteer.js"
WORDS = Path("/usr/share/dict/words")

# Names people use that differ from the DataSF spelling: alias base -> DataSF base
ALIASES = {
    "MLK": "MARTIN LUTHER KING JR",
    "DR MARTIN LUTHER KING JR": "MARTIN LUTHER KING JR",
    "JFK": "JOHN F KENNEDY",
    "S VAN NESS": "SOUTH VAN NESS",
    "BAYSHORE": "BAY SHORE",
    "ARMY": "CESAR CHAVEZ",  # Cesar Chavez St was Army St until 1995
}


def norm_base(name):
    s = (name or "").upper().replace("'", "").replace(".", "")
    s = re.sub(r"[^A-Z0-9 ]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    if s.startswith("THE "):
        s = s[4:]
    s = re.sub(r"\b0+(\d)", r"\1", s)  # 04TH -> 4TH
    return s


def full_key(base, st_type):
    b = norm_base(base)
    t = norm_base(st_type)
    return (b + " " + t).strip() if t else b


# DataSF drops apostrophes; put back the ones people expect to read.
DISPLAY_WORDS = {"OFARRELL": "O'Farrell", "OSHAUGHNESSY": "O'Shaughnessy", "JR": "Jr"}


def display_name(key):
    """'4TH ST' -> '4th St', 'MCALLISTER ST' -> 'McAllister St', 'OFARRELL ST' -> "O'Farrell St"."""
    words = []
    for w in key.split(" "):
        if w in DISPLAY_WORDS:
            words.append(DISPLAY_WORDS[w])
        elif re.fullmatch(r"\d+(ST|ND|RD|TH)", w):
            words.append(w.lower())
        elif re.fullmatch(r"MC[A-Z]{2,}", w):
            words.append("Mc" + w[2:].capitalize())
        else:
            words.append(w.capitalize())
    return " ".join(words)


def r5(x):
    return round(float(x), 5)


def build():
    inter = json.load(open(RAW / "sf_intersections.json"))
    streets = json.load(open(RAW / "sf_streets.json"))
    fac = json.load(open(RAW / "sffd_facilities.json"))

    # 1. Intersections: node -> set of full street keys, point
    nodes = collections.defaultdict(lambda: {"keys": set(), "pt": None})
    for r in inter:
        k = full_key(r.get("st_name"), r.get("st_type"))
        if not k:
            continue
        n = nodes[r["cnn"]]
        n["keys"].add(k)
        n["pt"] = r["the_geom"]["coordinates"]
    pairs = collections.defaultdict(list)
    for n in nodes.values():
        keys = sorted(n["keys"])
        for i in range(len(keys)):
            for j in range(i + 1, len(keys)):
                pairs[keys[i] + "|" + keys[j]].append([r5(n["pt"][0]), r5(n["pt"][1])])
    # keep at most 3 points per pair (curved streets meet more than once)
    intersections = {k: v[:3] for k, v in pairs.items()}

    # 2. Street names: base -> list of full keys (for typeless mentions like "Mission")
    names = collections.defaultdict(set)
    display = {}
    for r in inter:
        k = full_key(r.get("st_name"), r.get("st_type"))
        if k:
            names[norm_base(r.get("st_name"))].add(k)
            display[k] = display_name(k)

    # 3. Address segments: full key -> [[lo, hi, lon1, lat1, lon2, lat2], ...]
    segs = collections.defaultdict(list)
    for r in streets:
        nums = [float(r.get(f) or 0) for f in ("lf_fadd", "lf_toadd", "rt_fadd", "rt_toadd")]
        nums = [x for x in nums if x > 0]
        if not nums:
            continue
        coords = (r.get("line") or {}).get("coordinates") or []
        if len(coords) < 2:
            continue
        k = full_key(r.get("street"), r.get("st_type"))
        a, b = coords[0], coords[-1]
        # address increases from the 'from' end; ranges are given per side
        lo = min(float(r.get("lf_fadd") or 0) or 9e9, float(r.get("rt_fadd") or 0) or 9e9)
        hi = max(float(r.get("lf_toadd") or 0), float(r.get("rt_toadd") or 0))
        if lo > hi:
            lo, hi = min(nums), max(nums)
        segs[k].append([int(lo), int(hi), r5(a[0]), r5(a[1]), r5(b[0]), r5(b[1])])
        names[norm_base(r.get("street"))].add(k)
        display.setdefault(k, display_name(k))

    # 4. Fire stations
    stations = {}
    for r in fac:
        name = r.get("common_name") or ""
        m = re.search(r"Fire Station\s*#?\s*(\d+)", name, re.I)
        if not m or name.lower().startswith("old "):
            continue
        num = str(int(m.group(1)))
        stations.setdefault(num, {
            "name": "Fire Station " + num,
            "address": (r.get("address") or "").title(),
            "pt": [r5(r["longitude"]), r5(r["latitude"])],
        })

    # 5. Aliases ("St Francis" for "Saint Francis", "MLK", "Army St")
    for base in list(names):
        if base.startswith("SAINT "):
            names["ST " + base[6:]] |= names[base]
    for alias, target in ALIASES.items():
        if target in names:
            names[alias] |= names[target]

    # 6. Street names that are also ordinary words
    pair_count = collections.Counter()
    for key in intersections:
        a, b = key.split("|")
        pair_count[a] += 1
        pair_count[b] += 1
    words = set()
    if WORDS.exists():
        words = {w.strip().upper() for w in WORDS.open() if w.strip().islower()}
    else:
        print("warning: no word list at", WORDS, "- weakBases will be empty", file=sys.stderr)
    word_bases = sorted(b for b in names if b in words)
    weak_bases = sorted(b for b in word_bases if max(pair_count[k] for k in names[b]) < 25)

    out = {
        "source": "DataSF (PDDL): Street Intersections gmfx-8h6i, Streets 3psu-pn9h, City Facilities nc68-ngbr",
        "built": "2026-12-21",
        "names": {k: sorted(v) for k, v in sorted(names.items())},
        "display": display,
        "intersections": intersections,
        "segments": segs,
        "fireStations": stations,
        "wordBases": word_bases,
        "weakBases": weak_bases,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(out, separators=(",", ":"))
    OUT.write_text(
        "// Generated by scripts/build_gazetteer.py from DataSF open data (PDDL). Do not edit.\n"
        "export default JSON.parse(" + json.dumps(text) + ");\n"
    )
    old_json = OUT.with_suffix(".json")
    if old_json.exists():
        old_json.unlink()
    print("names", len(out["names"]), "intersections", len(intersections),
          "segment streets", len(segs), "fire stations", len(stations),
          "word bases", len(word_bases), "weak", len(weak_bases),
          "bytes", OUT.stat().st_size)


if __name__ == "__main__":
    sys.exit(build())
