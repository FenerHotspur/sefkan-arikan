#!/usr/bin/env python3
"""Validate the live datasets, and that every page loads the current scripts and stylesheets."""
import hashlib
import json
import re
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
PAGES = sorted(p for p in [*ROOT.glob("*.html"), *ROOT.glob("*/index.html")] if p.name != "offline.html" and not p.name.startswith("google"))  # offline.html is a bare fallback page
DATE = re.compile(r"\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d)?([+-]\d\d:\d\d)?)?")


def read(name):
    p = ROOT / "data" / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def main():
    if d := read("city_events.json"):
        ids = [e["id"] for e in d["events"]]
        assert ids and len(ids) == len(set(ids)), "city_events.json: empty or duplicate ids"
        for e in d["events"]:
            for f in ("title", "url", "source_name", "venue", "start", "status", "last_verified", "topics"):
                assert e.get(f), f"{e['id']}: missing {f}"
            assert e["url"].startswith("https://") and DATE.fullmatch(e["start"]), f"{e['id']}: bad url or date"
            assert e["status"] in ("scheduled", "sold_out", "cancelled") and e["free"] in (True, False, None), e["id"]
        print(f"OK city_events.json: {len(ids)} events")
    if d := read("news.json"):
        for x in d["items"]:
            assert x["title"] and x["url"].startswith("https://") and x["source_name"] and DATE.fullmatch(x["published"]), x
            assert x.get("stype") in ("journalism", "press_release", "advocacy", "curated"), f"{x['id']}: missing or unknown source type"
        print(f"OK news.json: {len(d['items'])} headlines")
    if d := read("weather.json"):
        assert len(d["hours"]) == 72 and d["source_name"], "weather.json incomplete"
        print("OK weather.json")
    if d := read("live_feed.json"):
        assert d["items"] and all(x["title"] and x["url"].startswith("https://") for x in d["items"]), "live_feed.json"
        print(f"OK live_feed.json: {len(d['items'])} items")
    if d := read("radio.json"):
        st = d["stations"]
        assert len({x["id"] for x in st}) == len(st) == 20 and {x["region"] for x in st} == {"dk", "world"}, "radio.json: ids or regions"
        styles = (ROOT / "js/radio.js").read_text(encoding="utf-8")
        for x in st:
            assert x["stream"].startswith("https://") and x["site"].startswith("https://") and ZoneInfo(x["tz"]), x["id"]
            assert len(re.findall(rf"\b{x['style']}: \"", styles)) == 3, f"radio.json: {x['id']}: style lacks a translation"
        print(f"OK radio.json: {len(st)} stations")
    for page in PAGES:
        found = re.findall(r'["/]((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=(\w+))?"', page.read_text(encoding="utf-8"))
        assert {"css/live.css", "js/live.js"} <= {f for f, _ in found}, f"{page.relative_to(ROOT)} lacks the live bar"
        for name, version in found:
            assert version == hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:8], f"{page.relative_to(ROOT)}: old version of {name}. Run scripts/link_live_assets.py"
    print(f"OK live assets on {len(PAGES)} pages")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except AssertionError as e:
        print(f"[ERROR] {e}", file=sys.stderr)
        sys.exit(1)
