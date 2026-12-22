#!/usr/bin/env python3
"""Build data/search_index.json — one small local index for the site-wide search.

Runs at deploy time (deploy-pages.yml), so the index always matches the data that is published.
It is not committed. It covers pages and their sections, upcoming verified events, news, the city
guide, the curated picks, Kung-Fu research, the Human Mind and Well-being libraries, and radio stations.
Past events are left out: the index never offers an expired event.

Each record has: t title, d short text, u url, k kind, plus optional c city, s source, dt date (ISO),
de end date, f free, tp topics, l language.
"""
import html
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def load(name, default=None):
    try:
        return json.loads((DATA / name).read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default if default is not None else {}


def clean(s, n=180):
    s = re.sub(r"<[^>]+>", " ", html.unescape(str(s or "")))
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[: n - 1].rsplit(" ", 1)[0] + "…"


def https(u):
    return isinstance(u, str) and u.startswith("https://")


CPH_CITIES = {"københavn", "storkøbenhavn", "copenhagen", "frederiksberg", "valby", "hvidovre", "rødovre", "gentofte", "lyngby", "holte"}


def city_of(raw):
    r = (raw or "").lower()
    if not r or any(x in r for x in CPH_CITIES):
        return "copenhagen"
    for c in ("aarhus", "malmö", "stockholm", "oslo", "helsinki"):
        if c in r:
            return {"malmö": "malmo"}.get(c, c)
    return r


def pages():
    out = []
    files = sorted([*ROOT.glob("*.html"), *ROOT.glob("*/index.html")])
    for p in files:
        s = p.read_text(encoding="utf-8")
        if 'content="noindex"' in s or p.name.startswith("google") or "<title>" not in s:
            continue
        rel = p.relative_to(ROOT).as_posix()
        url = "./" + rel.removesuffix("index.html")
        title = clean(re.search(r"<title>(.*?)</title>", s, re.S)[1]).split(" — ")[0]
        desc = re.search(r'name="description" content="([^"]*)"', s)
        lang = re.search(r'<html lang="(\w+)"', s)
        out.append({"t": title, "d": clean(desc[1] if desc else ""), "u": url, "k": "page", "l": lang[1] if lang else "en"})
        # Sections with an id and a heading become deep links.
        for m in re.finditer(r'<section[^>]*\bid="([\w-]+)"[^>]*>(.*?)</section>', s, re.S):
            h = re.search(r"<h2[^>]*>(.*?)</h2>", m[2], re.S)
            if not h:
                continue
            ht = clean(h[1], 90)
            # First real paragraph: skip loading/empty placeholders such as "Henter…".
            para = next((x for x in re.finditer(r"<p([^>]*)>(.*?)</p>", m[2], re.S)
                         if not re.search(r'class="[^"]*\b(empty|notice|sr)\b', x[1]) and 'data-t="loading"' not in x[1]), None)
            para = para and [None, para[2]]
            if ht and ht.lower() != title.lower():
                out.append({"t": ht, "d": " · ".join(x for x in (title, clean(para[1] if para else "", 120)) if x), "u": f"{url}#{m[1]}", "k": "section"})
    return out


def main():
    now = datetime.now(timezone.utc)
    recs = pages()

    ev = load("city_events.json", {"events": []})
    for e in ev.get("events", []):
        if not https(e.get("url")) or not e.get("start") or re.search("cancel", e.get("status") or "", re.I):
            continue
        end = e.get("end") or e["start"]
        try:
            endt = datetime.fromisoformat(end if len(end) > 10 else end + "T23:59+01:00")
        except ValueError:
            continue
        if endt.tzinfo is None:
            endt = endt.replace(tzinfo=timezone.utc)
        if endt < now or endt > now + timedelta(days=120):
            continue
        recs.append({"t": clean(e["title"], 120), "d": clean(" · ".join(x for x in (e.get("venue"), e.get("summary")) if x), 160),
                     "u": e["url"], "k": "event", "c": city_of(e.get("city")), "s": e.get("source_name") or e.get("source"),
                     "dt": e["start"], "de": e.get("end"), "f": e.get("free"), "tp": e.get("topics") or [], "v": e.get("last_verified")})

    for e in load("events.json").get("events", []) + load("recommendations.json").get("picks", []):
        if https(e.get("source_url")):
            recs.append({"t": clean(e["title"], 120), "d": clean(e.get("summary"), 160), "u": e["source_url"], "k": "pick",
                         "c": city_of(e.get("city")), "dt": None if e.get("evergreen") else e.get("date"), "tp": [e.get("category") or ""], "v": e.get("last_verified")})

    for n in load("news.json").get("items", []):
        if https(n.get("url")):
            recs.append({"t": clean(n["title"], 140), "d": " · ".join(x for x in (n.get("source_name"), {"press_release": "press release", "advocacy": "advocacy organisation", "curated": "retold from other outlets"}.get(n.get("stype")), n.get("topic")) if x), "u": n["url"], "k": "news",
                         "s": n.get("source_name"), "dt": n.get("published"), "l": n.get("lang"), "tp": [n.get("kind", ""), n.get("topic", "")]})

    for e in load("europe/directory.json").get("entries", []):
        recs.append({"t": e["name"], "d": e["desc"].get("en", ""), "dl": {k: v for k, v in e["desc"].items() if k != "en"}, "u": e["url"],
                     "k": "guide", "c": e["scope"] if e["scope"] not in ("EU",) and len(e["scope"]) > 2 else None, "cc": e["scope"],
                     "tp": [e["section"], e["kind"]], "v": e.get("verified")})

    for i in load("kungfu.json").get("items", []):
        if https(i.get("source_url")):
            recs.append({"t": clean(i["title"], 120), "d": clean(i.get("summary"), 160), "u": i["source_url"], "k": "kungfu", "tp": i.get("tags") or []})

    mind = load("human_mind_library.json")
    for m in mind.get("minds", []):
        recs.append({"t": m["name"], "d": clean(m.get("summary_en"), 160), "dtr": clean(m.get("summary_tr"), 160), "u": f"./mind.html#{m['id']}", "k": "mind", "tp": [m.get("tradition", ""), m.get("focus", "")]})
    for x in mind.get("exercises", []):
        recs.append({"t": x["title_en"], "ttr": x.get("title_tr"), "d": f"{x.get('category', '')} · {x.get('duration', '')}", "u": "./mind.html#exercises", "k": "mind"})
    for s in load("wellbeing_library.json").get("sections", []):
        recs.append({"t": s["title_en"], "ttr": s.get("title_tr"), "d": clean(s.get("summary_en"), 160), "dtr": clean(s.get("summary_tr"), 160), "u": f"./wellbeing.html#{s['id']}", "k": "wellbeing"})

    # Mental Værktøjskasse (Danish): every diary, thought tool, mentor, motivation tool and the qigong routine.
    box = load("mental_toolbox.json")
    for group, anchor in (("diaries", "dagboger"), ("thinking", "tanker"), ("mentors", "mentorer"), ("drive", "motivation")):
        for x in box.get(group, []):
            recs.append({"t": x.get("title") or x.get("name"), "d": clean(x.get("intro") or x.get("text") or x.get("background"), 160),
                         "u": f"./toolbox.html#{anchor}", "k": "wellbeing", "l": "da", "tp": [x.get("role") or x.get("by") or "", "værktøjskasse"]})
    for key, anchor in (("cookie_jar", "motivation"), ("qigong", "krop")):
        x = box.get(key)
        if x:
            recs.append({"t": x["title"], "d": clean(x.get("text"), 160), "u": f"./toolbox.html#{anchor}", "k": "wellbeing", "l": "da", "tp": ["værktøjskasse", "qigong" if key == "qigong" else ""]})

    for r in load("radio.json").get("stations", []):
        if https(r.get("site")):
            recs.append({"t": r["name"], "d": f"Radio · {r.get('style', '')} · {r.get('city') or r.get('region', '')}", "u": r["site"], "k": "radio", "c": city_of(r.get("city")) if r.get("city") else None})

    seen, uniq = set(), []
    for r in recs:
        key = (r["u"], r["t"].lower())
        if key not in seen:
            seen.add(key); uniq.append(r)
    recs = uniq
    for r in recs:
        for k in [k for k, v in r.items() if v in (None, "", [], {})]:
            del r[k]
    doc = {"built": now.isoformat(timespec="minutes"), "sources": {"events": ev.get("updated_at"), "news": load("news.json").get("updated_at")}, "n": len(recs), "docs": recs}
    (DATA / "search_index.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    kinds = {}
    for r in recs:
        kinds[r["k"]] = kinds.get(r["k"], 0) + 1
    print(f"search index: {len(recs)} records {kinds}, {(DATA / 'search_index.json').stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
