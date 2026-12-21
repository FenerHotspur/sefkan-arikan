#!/usr/bin/env python3
"""Archive expired dated events while preserving evergreen entries."""
import datetime as dt
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EVENTS_PATH = os.path.join(ROOT, "data", "events.json")


def main():
    today = dt.date.today()
    with open(EVENTS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    active, newly_archived = [], []
    archived = data.get("archived", [])

    for ev in data.get("events", []):
        d_str = ev.get("date")
        if d_str and not ev.get("evergreen"):
            try:
                ev_date = dt.date.fromisoformat(d_str[:10])
                if ev_date < today:
                    newly_archived.append(ev)
                    continue
            except ValueError:
                pass
        active.append(ev)

    # Weekly housekeeping happens here daily: archived records are dropped after half a year.
    keep_from = (today - dt.timedelta(days=180)).isoformat()
    kept = [e for e in archived if (e.get("date") or e.get("last_verified") or keep_from)[:10] >= keep_from]
    if newly_archived or len(kept) != len(archived):
        data["events"] = active
        data["archived"] = kept + newly_archived
        tmp = EVENTS_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, EVENTS_PATH)

    print(f"Cleanup complete: {len(active)} active, {len(newly_archived)} archived.")


if __name__ == "__main__":
    main()
