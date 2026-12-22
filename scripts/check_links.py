#!/usr/bin/env python3
"""Check source links and write data/status/links.json.

Curated links are reported. A city event whose page is gone (404/410 twice) is hidden by the next
collection. Sites that refuse automated checks count as restricted, never as broken.
"""
import json
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from livelib import DATA, UA, _write, load, now, stamp

EVENT_LIMIT = 80  # the soonest events; the rest are checked as their date approaches


def probe(url, method):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method=method, headers={"User-Agent": UA}), timeout=15) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0


def check(url):
    code = probe(url, "HEAD")
    if code in (404, 405, 410):  # some servers answer HEAD wrongly
        time.sleep(2)
        code = probe(url, "GET")
    return "ok" if 200 <= code < 400 else "broken" if code in (404, 410) else "restricted"


def main():
    curated = {r["source_url"] for name, k in (("events.json", "events"), ("kungfu.json", "items")) for r in load(name, {}).get(k, [])}
    curated |= {r["url"] for r in load("europe/directory.json", {}).get("entries", [])}
    curated |= {c["url"] for city in load("europe/cities.json", {}).get("cities", []) for c in city.get("calendars", [])}
    today = now().date().isoformat()
    events = [e["url"] for e in load("city_events.json", {"events": []})["events"] if e["start"][:10] >= today][:EVENT_LIMIT]
    # Links hidden earlier are checked again, so an event returns when its page does.
    events = list(dict.fromkeys(events + load("status/links.json", {}).get("broken_events", [])))
    urls = sorted(curated | set(events))
    with ThreadPoolExecutor(6) as pool:
        result = dict(zip(urls, pool.map(check, urls)))
    doc = {"last_checked": stamp(), "checked": len(urls), "ok": sum(v == "ok" for v in result.values()),
           "restricted": sorted(u for u in curated if result[u] == "restricted"),
           "broken_curated": sorted(u for u in curated if result[u] == "broken"),
           "broken_events": sorted(u for u in events if result[u] == "broken")}
    _write(DATA / "status" / "links.json", doc)
    print(json.dumps({k: v if not isinstance(v, list) else len(v) for k, v in doc.items()}))
    for u in doc["broken_curated"]:
        print(f"::warning::Broken curated link: {u}")


if __name__ == "__main__":
    main()
