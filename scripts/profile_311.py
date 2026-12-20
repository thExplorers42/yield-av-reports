r"""Reproduce the SF 311 AV-complaint facts quoted in DATA.md and the pitch.

Usage:
  curl -sS -G 'https://data.sf.gov/resource/vw6y-z8j6.json' \
    --data-urlencode "\$where=service_name='Autonomous Vehicle Complaints'" \
    --data-urlencode '$limit=50000' --data-urlencode '$order=requested_datetime ASC' \
    -o data/raw/sf311_av.json
  python3 -I scripts/profile_311.py data/raw/sf311_av.json
"""
import collections
import json
import statistics
import sys
from datetime import datetime


def parse(ts):
    return datetime.fromisoformat(ts.replace(".000", ""))


def main(path):
    rows = json.load(open(path))
    print("rows", len(rows), rows[0]["requested_datetime"], "->", rows[-1]["requested_datetime"])
    print("status", collections.Counter(r.get("status_description") for r in rows))
    notes = collections.Counter((r.get("status_notes") or "") for r in rows)
    for note, count in notes.most_common(3):
        print(count, repr(note))
    hours = sorted(
        (parse(r["closed_date"]) - parse(r["requested_datetime"])).total_seconds() / 3600
        for r in rows
        if r.get("closed_date")
    )
    print("closed", len(hours), "median h", round(statistics.median(hours), 1),
          "p25", round(hours[len(hours) // 4], 1), "p75", round(hours[3 * len(hours) // 4], 1),
          "within 24h", sum(1 for h in hours if h <= 24))
    print("details", collections.Counter(r.get("service_details") for r in rows).most_common(8))
    print("source", collections.Counter(r.get("source") for r in rows))
    print("per month", sorted(collections.Counter(r["requested_datetime"][:7] for r in rows).items()))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/raw/sf311_av.json")
