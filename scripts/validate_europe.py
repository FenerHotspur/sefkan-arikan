#!/usr/bin/env python3
"""Validate data/europe/*.json: schema, https links, unique ids, known scopes, three languages."""
import json, sys
from pathlib import Path
D = Path(__file__).resolve().parent.parent / "data" / "europe"
err = []
cities = json.loads((D / "cities.json").read_text())["cities"]
ids = {c["id"] for c in cities}; countries = {c["country"] for c in cities}
for c in cities:
    for k in ("id", "name", "country", "lat", "lon", "tz", "events_source", "calendars"):
        if k not in c: err.append(f"city {c.get('id')}: missing {k}")
    if c.get("events_source") not in ("collected", "official_calendars"): err.append(f"city {c['id']}: bad events_source")
    for cal in c.get("calendars", []):
        if not cal["url"].startswith("https://"): err.append(f"city {c['id']}: non-https {cal['url']}")
d = json.loads((D / "directory.json").read_text())
seen = set()
for e in d["entries"]:
    if e["id"] in seen: err.append(f"dup id {e['id']}")
    seen.add(e["id"])
    if e["section"] not in d["sections"]: err.append(f"{e['id']}: unknown section")
    if e["scope"] not in ids | countries | {"EU"}: err.append(f"{e['id']}: unknown scope {e['scope']}")
    if not e["url"].startswith("https://"): err.append(f"{e['id']}: non-https")
    for l in ("en", "da", "tr"):
        if not e["desc"].get(l): err.append(f"{e['id']}: missing desc.{l}")
w = D / "weather.json"
if w.exists():
    for cid, v in json.loads(w.read_text()).get("cities", {}).items():
        if cid not in ids: err.append(f"weather: unknown city {cid}")
        if not -45 < v["now"]["temp"] < 45: err.append(f"weather {cid}: implausible")
print("\n".join(err) or f"OK: {len(cities)} cities, {len(d['entries'])} directory entries")
sys.exit(1 if err else 0)
