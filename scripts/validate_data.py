#!/usr/bin/env python3
"""Validate all JSON datasets in /data/ for schema integrity and valid URLs."""
import json
import os
import sys
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def valid_url(u: str) -> bool:
    p = urlparse(u or "")
    return p.scheme in ("http", "https") and bool(p.netloc)


def check_events(path: str):
    data = json.load(open(path, encoding="utf-8"))
    events = data.get("events")
    assert isinstance(events, list) and len(events) > 0, "events.json must contain a non-empty list"
    seen = set()
    for e in events:
        for field in ("id", "title", "category", "source_url", "last_verified"):
            assert e.get(field), f"Missing {field} in event: {e}"
        assert e["id"] not in seen, f"Duplicate ID: {e['id']}"
        seen.add(e["id"])
        assert valid_url(e["source_url"]), f"Invalid URL: {e['source_url']}"
    print(f"OK events.json: {len(events)} verified records")


def check_kungfu(path: str):
    data = json.load(open(path, encoding="utf-8"))
    items = data.get("items")
    assert isinstance(items, list) and len(items) > 0, "kungfu.json must contain a non-empty list"
    for item in items:
        for field in ("id", "title", "category", "summary", "source_url", "last_verified"):
            assert item.get(field), f"Missing {field} in kungfu item: {item}"
        assert valid_url(item["source_url"]), f"Invalid URL: {item['source_url']}"
    print(f"OK kungfu.json: {len(items)} knowledge records")


def check_sources(path: str):
    data = json.load(open(path, encoding="utf-8"))
    feeds = data.get("feeds", [])
    assert isinstance(feeds, list) and len(feeds) > 0, "sources.json must contain feeds"
    assert len({f["id"] for f in feeds}) == len(feeds), "Duplicate source id"
    for f in feeds:
        assert valid_url(f.get("url")), f"Invalid feed URL: {f}"
    print(f"OK sources.json: {len(feeds)} authorized sources")


def main():
    try:
        check_events(os.path.join(DATA, "events.json"))
        check_kungfu(os.path.join(DATA, "kungfu.json"))
        check_sources(os.path.join(DATA, "sources.json"))
    except AssertionError as exc:
        print(f"[ERROR] Validation failed: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
