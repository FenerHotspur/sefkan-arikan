"""Shared helpers for the live collectors: polite HTTP, dates, safe writes and per-section status.

Rules that every collector follows:
* A failing source is recorded and skipped; its last valid records are kept until they expire.
* A dataset is only written when its content changed, so unchanged data never causes a commit.
* A status file is refreshed when data changed, when the set of failing sources changed, or
  after STATUS_EVERY hours. It never claims an update that did not happen.
"""
import datetime as dt
import gzip
import hashlib
import html
import json
import os
import re
import time
import urllib.error
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
STATUS = DATA / "status"
CPH = ZoneInfo("Europe/Copenhagen")
UA = "Mozilla/5.0 (compatible; SefkanEcosystemBot/1.0; +https://github.com/FenerHotspur/sefkan-arikan)"
STATUS_EVERY = 6  # hours
_last_hit = {}


def now():
    return dt.datetime.now(CPH)


def stamp(d=None):
    return (d or now()).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_iso(value):
    d = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
    return d if d.tzinfo else d.replace(tzinfo=CPH)


def fetch(url, tries=3, timeout=30):
    """GET with retry, backoff and at least one second between requests to the same host."""
    host = url.split("/")[2]
    error = None
    for attempt in range(tries):
        wait = 1.0 - (time.monotonic() - _last_hit.get(host, -9))
        time.sleep(max(0, wait) + (4 * attempt))
        _last_hit[host] = time.monotonic()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "gzip"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                body = r.read()
                body = gzip.decompress(body) if r.headers.get("Content-Encoding") == "gzip" else body
                if len(body) < 40_000 and b"One moment, please" in body:
                    error = "the site asks for a browser check, which is respected and not bypassed"
                    break
                return body
        except urllib.error.HTTPError as e:
            error = f"HTTP {e.code}"
            if e.code in (400, 401, 403, 404, 410):
                break  # retrying will not help
        except Exception as e:
            error = f"{type(e).__name__}: {e}"[:120]
    raise RuntimeError(error)


def text(value, limit=None):
    """Plain text from HTML-ish input: no tags, entities, soft hyphens or doubled spaces."""
    s = html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(str(value or ""))))
    s = re.sub(r"\s+", " ", s.replace("\u00ad", "").replace("\u200b", "")).strip()
    if limit and len(s) > limit:
        s = s[:limit].rsplit(" ", 1)[0].rstrip(" ,.;:–-") + "…"
    return s


def key(*parts):
    return hashlib.sha256("|".join(str(p).casefold() for p in parts).encode()).hexdigest()[:12]


def load(name, default):
    p = DATA / name
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def _write(path, doc):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def save(name, doc):
    """Write only if something besides `updated_at` changed. Returns True when written."""
    old = load(name, None)
    strip = lambda d: {k: v for k, v in (d or {}).items() if k != "updated_at"}
    if old is not None and strip(old) == strip(doc):
        return False
    _write(DATA / name, {"updated_at": stamp(), **{k: v for k, v in doc.items() if k != "updated_at"}})
    return True


def save_status(section, changed, sources, counts):
    """sources: {id: {"name", "ok", "records", "error"}}"""
    name = f"status/{section}.json"
    old = load(name, {})
    t = stamp()
    failed = sorted(k for k, s in sources.items() if not s["ok"])
    doc = {
        "section": section,
        "last_checked": t,
        "last_success": t if len(failed) < len(sources) else old.get("last_success"),
        "last_change": t if changed else old.get("last_change"),
        "counts": counts if changed or not old else {**counts, "new": old["counts"].get("new", 0)},
        "sources": {
            k: {**s, "last_ok": t if s["ok"] and not s.get("resting") else (old.get("sources", {}).get(k) or {}).get("last_ok")}
            for k, s in sources.items()
        },
    }
    old_failed = sorted(k for k, s in old.get("sources", {}).items() if not s["ok"])
    due = not old or (parse_iso(t) - parse_iso(old["last_checked"])).total_seconds() >= STATUS_EVERY * 3600 - 600
    if changed or due or failed != old_failed:
        _write(DATA / name, doc)
    print(f"[{section}] changed={changed} counts={counts} failed={failed or 'none'}")
    for k in failed:
        print(f"::warning::{section}: {sources[k]['name']} unavailable ({sources[k]['error']}); last valid records kept")
    return doc


def upcoming(days, skip=("service",)):
    """City events that start within `days`, in the record shape of data/events.json (radar, weekly picks)."""
    today = now().date()
    last = (today + dt.timedelta(days=days)).isoformat()
    shape = {"music": "culture", "culture": "culture", "community": "dating"}
    for e in load("city_events.json", {"events": []})["events"]:
        if e["status"] == "scheduled" and today.isoformat() <= e["start"][:10] <= last and not set(e["topics"]) & set(skip):
            price = "Free" if e["free"] else f"{e['price']['min']:.0f} DKK" if e["price"] else None
            yield {"id": e["id"], "title": e["title"], "category": next((shape[t] for t in e["topics"] if t in shape), "copenhagen"),
                   "city": e["city"], "area": e["venue"], "date": e["start"], "evergreen": False, "summary": e["summary"] or e["venue"],
                   "source_url": e["url"], "last_verified": e["last_verified"], "price": price, "is_free": e["free"],
                   "tags": [{"music": "concerts", "culture": "art", "workshop": "workshops"}.get(t, t) for t in e["topics"]]}
