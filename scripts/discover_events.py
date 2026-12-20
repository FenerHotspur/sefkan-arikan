#!/usr/bin/env python3
"""Safe RSS/public-source event discovery for SEFKAN Ecosystem.
Preserves existing verified data whenever a feed is unreachable or returns empty.
"""
import datetime as dt
import hashlib
import json
import os
import sys
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES_PATH = os.path.join(ROOT, "data", "sources.json")
EVENTS_PATH = os.path.join(ROOT, "data", "events.json")
UA = "Mozilla/5.0 (compatible; SefkanEcosystemBot/1.0; +https://github.com/FenerHotspur/sefkan-arikan)"


def stable_id(prefix: str, url: str) -> str:
    return f"{prefix}-{hashlib.sha256(url.encode('utf-8')).hexdigest()[:10]}"


def fetch_rss(url: str, timeout: int = 12):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
    root = ET.fromstring(raw)
    items = []
    for item in root.findall(".//item")[:8]:
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        desc = (item.findtext("description") or "").strip()
        if title and link.startswith(("http://", "https://")):
            items.append((title, link, desc[:220]))
    return items


def main():
    today = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    with open(SOURCES_PATH, "r", encoding="utf-8") as f:
        sources = json.load(f)
    with open(EVENTS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Keep every existing record, even when several share one source URL
    # (e.g. a venue and its exhibitions). URLs are only used to skip duplicates.
    records = list(data.get("events", []))
    by_url = {}
    for e in records:
        if e.get("source_url"):
            by_url.setdefault(e["source_url"], []).append(e)
    added = 0
    errors = 0

    for feed in sources.get("feeds", []):
        if not feed.get("enabled") or feed.get("type") != "rss":
            continue
        try:
            items = fetch_rss(feed["url"])
            for title, link, desc in items:
                if link in by_url:
                    for e in by_url[link]:
                        e["last_verified"] = today
                    continue
                rec = {
                    "id": stable_id(feed["category"], link),
                    "title": title,
                    "category": feed["category"],
                    "city": "Copenhagen / Denmark",
                    "date": None,
                    "evergreen": False,
                    "summary": desc or f"Discovered via {feed['name']}.",
                    "source_url": link,
                    "last_verified": today,
                }
                records.append(rec)
                by_url[link] = [rec]
                added += 1
        except Exception as exc:
            errors += 1
            print(f"[WARN] Could not fetch {feed['id']}: {exc}", file=sys.stderr)

    # Preserve existing verified records — never overwrite with empty data
    if records:
        data["events"] = records
        data["updated_at"] = now_iso
        tmp = EVENTS_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, EVENTS_PATH)

    print(f"Discovery complete: {len(data.get('events', []))} total, {added} added, {errors} feed warnings.")


if __name__ == "__main__":
    main()
