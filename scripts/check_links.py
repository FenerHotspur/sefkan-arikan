#!/usr/bin/env python3
"""Check external URLs across JSON datasets for broken HTTP responses."""
import json
import os
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
UA = "Mozilla/5.0 (compatible; SefkanLinkChecker/1.0; +https://github.com/FenerHotspur/sefkan-arikan)"


def collect_urls():
    urls = set()
    for fn in ("events.json", "kungfu.json"):
        d = json.load(open(os.path.join(DATA, fn), encoding="utf-8"))
        for list_key in ("events", "items"):
            for rec in d.get(list_key, []):
                u = rec.get("source_url")
                if u:
                    urls.add(u)
    return sorted(urls)


def check_url(url: str) -> str:
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return f"OK {r.status}"
    except urllib.error.HTTPError as e:
        # Some sites block HEAD (403/405); treat as reachable-but-restricted warning
        if e.code in (403, 405, 429):
            return f"WARN {e.code} (bot protection)"
        return f"FAIL {e.code}"
    except Exception as exc:
        return f"WARN ({exc})"


def main():
    urls = collect_urls()
    failures = 0
    for u in urls:
        status = check_url(u)
        print(f"  {status:26s} {u}")
        if status.startswith("FAIL"):
            failures += 1
    print(f"Checked {len(urls)} URLs, {failures} hard failures.")
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
