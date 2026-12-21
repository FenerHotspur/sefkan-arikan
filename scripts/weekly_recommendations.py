#!/usr/bin/env python3
"""Generate weekly curated recommendations from verified active datasets."""
import datetime as dt
import json
import os

from livelib import upcoming

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EVENTS_PATH = os.path.join(ROOT, "data", "events.json")
KUNGFU_PATH = os.path.join(ROOT, "data", "kungfu.json")
OUT_PATH = os.path.join(ROOT, "data", "recommendations.json")


def main():
    events = json.load(open(EVENTS_PATH, encoding="utf-8")).get("events", [])
    kf = json.load(open(KUNGFU_PATH, encoding="utf-8")).get("items", [])

    picks = []
    seen_cats = set()
    # Dated events of the coming week first; the curated directories fill any gap.
    for ev in [*upcoming(7), *events]:
        cat = ev.get("category")
        if cat not in seen_cats:
            picks.append(ev)
            seen_cats.add(cat)
        if len(picks) >= 4:
            break

    if kf:
        picks.append({
            "id": kf[0]["id"],
            "title": kf[0]["title"],
            "category": "kung-fu",
            "date": None,
            "evergreen": True,
            "summary": kf[0]["summary"],
            "source_url": kf[0]["source_url"],
            "last_verified": kf[0]["last_verified"],
        })

    out = {
        "generated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "week": dt.date.today().strftime("%Y-W%W"),
        "picks": picks,
    }
    tmp = OUT_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, OUT_PATH)
    print(f"Generated {len(picks)} weekly recommendations for {out['week']}.")


if __name__ == "__main__":
    main()
