#!/usr/bin/env python3
"""Collect dated events in Copenhagen from official organisers into data/city_events.json.

Sources publish their programme openly: the public library event API, a club's calendar feed and
structured data that venues embed in their own calendar pages. All are allowed by robots.txt. No accounts, no scraping
behind logins, no images copied. Each record links to the organiser's own page.
"""
import datetime as dt
import json
import re
import sys

from livelib import CPH, fetch, html, key, load, now, parse_iso, save, save_status, text

LIBRARIES = {
    "kk-bibliotek": ("Københavns Biblioteker", "https://bibliotek.kk.dk"),
    "frb-bibliotek": ("Frederiksberg Bibliotek", "https://fkb.dk"),
    "hvidovre-bibliotek": ("Hvidovre Bibliotekerne", "https://hvidovrebib.dk"),
    "roedovre-bibliotek": ("Rødovre Bibliotek", "https://rdb.dk"),
    "taarnby-bibliotek": ("Tårnby Kommunebiblioteker", "https://taarnbybib.dk"),
    "gentofte-bibliotek": ("Gentofte Bibliotekerne", "https://genbib.dk"),
    "gladsaxe-bibliotek": ("Gladsaxe Bibliotekerne", "https://www.gladbib.dk"),
    "lyngby-bibliotek": ("Lyngby-Taarbæk Bibliotekerne", "https://www.lyngbybib.dk"),
}
HORIZON = {"library": 45, "club": 60, "venue": 240}  # days ahead
# Venue programmes change slowly, so their pages are read about twice a day. The library API is made for frequent use.
REST = {"library": 0, "club": 10, "venue": 10}  # hours after a successful visit
MAX_UNVERIFIED = 14  # days: an event nobody has confirmed for this long is no longer shown
TOPICS = {
    "music": r"musik|koncert|jazz|\bkor\b|fællessang|morgensang|synger|\bdj\b|opera|orkester|symfoni|concert|music",
    "culture": r"kunst|udstilling|film|teater|forestilling|litteratur|forfatter|digt|poesi|performance|show|art\b|exhibition|omvisning|guided tour|historie|museum|foredrag|debat",
    "workshop": r"værksted|workshop|kursus|krea|strik|nørkle|håndværk|broderi|\bsy|skriv|tegn|maling|male-|vævning|linoleum|origami|repair|collage",
    "community": r"fællesskab|spisning|caf[eé]|klub|snakke|sprog|brætspil|rollespil|bordrolle|mød |sammen|meetup|netværk|læsegruppe|fælleslæsning|gamelab|fællessang|morgensang|repair",
    "family": r"børn|familie|baby|barsel|legestue|\bleg\b|0-4 år|2-6 år|ramasjang|tweens|kids|children",
    "outdoor": r"byvandring|gåtur|vandretur|natur|\bhave\b|udendørs|outdoor|\bpark\b|cykeltur|badstue",
    "sports": r"yoga|dans(?!k)|løb\b|boksning|gymnastik|motion|håndbold|badminton|skak|fodbold|træning|afspænding|kampsport|mma\b|darts",
}
SERVICE = r"it-caf|it-hjælp|lektie|advokatvagt|borgerservice|vejledning|retshjælp|computerhjælp|jobsøg|hjælp til it|juridisk|rådgivning"
OUTSIDE = r"online|webinar|zoom"


def topics(*words):
    s = " ".join(w for w in words if w).casefold()
    return [t for t, rx in TOPICS.items() if re.search(rx, s)]


def price_of(values):
    v = [float(x) for x in values if x is not None]
    return {"min": min(v), "max": max(v), "currency": "DKK"} if v else None


def record(source, source_name, title, url, start, *, end=None, venue="", address="", city="", summary="",
           price=None, kinds=(), status="scheduled", all_day=False, tz=True):
    """`start` is a timezone-aware datetime, or a date when the organiser gives no reliable time."""
    # Several organisers write midnight when they mean "time not announced".
    has_time = isinstance(start, dt.datetime) and not all_day and (start.hour, start.minute) != (0, 0)
    return {
        "title": text(title, 110), "url": url, "source": source, "source_name": source_name,
        "summary": text(summary, 170).lstrip("-–•· "), "venue": text(venue, 60), "address": text(address, 80), "city": text(city, 40),
        "start": start.astimezone(CPH).isoformat(timespec="minutes") if has_time else str(start)[:10],
        "end": end.astimezone(CPH).isoformat(timespec="minutes") if has_time and end else None,
        "price": price, "free": None if price is None else price["max"] == 0,
        "topics": sorted(set(kinds)), "status": status,
    }


def libraries(source):
    name, base = LIBRARIES[source]
    for e in json.loads(fetch(f"{base}/api/v1/events", timeout=60)):
        if e["state"] not in ("Active", "TicketSaleNotOpen", "SoldOut", "Cancelled"):
            continue
        cats, aud = e.get("categories") or [], e.get("audiences") or []
        a = e.get("address") or {}
        if re.search(OUTSIDE, f"{e['title']} {a.get('locationType')}", re.I) or not e["title"].strip():
            continue
        kinds = topics(e["title"], *cats, *(["børn"] if set(aud) & {"Børn", "Familier"} and "Voksne" not in aud else []))
        if re.search(SERVICE, e["title"], re.I) or (cats == ["Hjælp og rådgivning"] and not topics(e["title"])):
            kinds = ["service"]
        place = text((e.get("branches") or [""])[0].replace("\\", " · "))
        yield record(source, name, e["title"], e["url"], parse_iso(e["date_time"]["start"]),
                     end=parse_iso(e["date_time"]["end"]) if e["date_time"].get("end") else None,
                     venue=place or name, address=", ".join(filter(None, [a.get("street"), str(a.get("zip_code") or "")])),
                     city=a.get("city") or "", summary=e.get("description"), all_day=e.get("all_day"),
                     price=price_of([(t.get("price") or {}).get("value") for t in e.get("ticket_categories") or []]),
                     kinds=kinds or ["community"],
                     status={"SoldOut": "sold_out", "Cancelled": "cancelled"}.get(e["state"], "scheduled"))


def vega():
    page = fetch("https://vega.dk/kalender").decode("utf-8", "replace")
    doc = json.loads(re.search(r'__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)[1])
    for e in doc["props"]["pageProps"]["initialEvents"]["data"]:
        if e.get("expired") or e.get("_status") != "published" or not e.get("dates"):
            continue
        for d in e["dates"]:
            # `time` carries the clock time on an unrelated calendar day; VEGA's own page shows it in local time.
            day = parse_iso(d["date"]).astimezone(CPH).date()
            start = day
            if d.get("time"):
                start = dt.datetime.combine(day, parse_iso(d["time"]).astimezone(CPH).time(), CPH)
            state = ((d.get("state") or {}).get("name") or "").casefold()
            yield record("vega", "VEGA", e["title"], f"https://vega.dk/event/{e['slug']}", start,
                         venue=(e.get("venue") or {}).get("name") or "VEGA", address="Enghavevej 40, 1674", city="København V",
                         summary=" · ".join(filter(None, [text(e.get("subtitle")).replace("Ingen support", ""), (e.get("genre") or {}).get("name")])),
                         price=price_of([e.get("price")]) if e.get("price") else None, kinds=["music"],
                         status="cancelled" if "aflyst" in state else "sold_out" if re.search("udsolgt|venteliste", state) else "scheduled")


def json_ld(url):
    page = fetch(url).decode("utf-8", "replace")
    for block in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', page, re.S):
        try:
            doc = json.loads(block, strict=False)
        except ValueError:
            continue
        for e in doc if isinstance(doc, list) else [doc]:
            if str(e.get("@type", "")).endswith("Event") and e.get("startDate"):
                yield e, page


def kbhallen():
    for e, _ in json_ld("https://kbhallen.dk/kalender/"):
        offers = e.get("offers") or {}
        offers = offers if isinstance(offers, list) else [offers]
        name = html.unescape(e["name"])
        kinds = [k for k in topics(name) if k in ("sports", "family", "music")]
        yield record("kbhallen", "K.B. Hallen", name, e["url"], parse_iso(e["startDate"]), venue="K.B. Hallen",
                     address="Peter Bangs Vej 147, 2000", city="Frederiksberg", summary=text(e.get("description")).removeprefix(name).strip(),
                     price=price_of([o.get("price") for o in offers if re.fullmatch(r"\d+(\.\d+)?", str(o.get("price") or ""))]),
                     kinds=kinds or ["music"], status="cancelled" if "Cancelled" in str(e.get("eventStatus")) else "scheduled")


def loppen():
    links = None
    for e, page in json_ld("https://loppen.dk/"):
        if links is None:
            # The structured data has no page address, so match on the date and time shown in each teaser.
            links = dict(re.findall(r'class="date">([^<]+)</div>.*?<a href="(https://loppen\.dk/kalender/[^"]+)" class="event-link"', page, re.S))
            months = {m: i for i, m in enumerate("JAN FEB MAR APR MAJ JUN JUL AUG SEP OKT NOV DEC".split(), 1)}
            found = {}
            for label, link in links.items():
                m = re.search(r"(\d\d)\. (\w{3})\w* (\d{4})", label)
                if m and m[2].upper() in months:
                    found[f"{m[3]}-{months[m[2].upper()]:02d}-{m[1]}"] = link
            links = found
        name = re.sub(r"^\s*(FÅ BILLETTER!|UDSOLGT!?|AFLYST!?)\s*\+?\s*", "", html.unescape(e["name"]))
        yield record("loppen", "Loppen", name, links.get(e["startDate"][:10], "https://loppen.dk/"), parse_iso(e["startDate"]),
                     venue="Loppen", address="Sydområdet 4B, 1440", city="København K", summary="Live på Loppen, Christiania",
                     price=price_of([(e.get("offers") or {}).get("price") or None]), kinds=["music"],
                     status="cancelled" if "AFLYST" in e["name"].upper() else "sold_out" if "UDSOLGT" in e["name"].upper() else "scheduled")


def drkoncerthuset():
    page = fetch("https://drkoncerthuset.dk/kalender/", timeout=60).decode("utf-8", "replace")
    args = re.search(r'data-vue-component="vue-events-list"\s+data-component-args="([^"]*)"', page)[1]
    doc = json.loads(html.unescape(args), strict=False)
    stack, items = [doc.get("dynamicResults")], []
    while stack:
        x = stack.pop()
        if isinstance(x, list):
            stack += x
        elif isinstance(x, dict) and x.get("orderDate") and x.get("title") and x.get("url"):
            items.append(x)
    for e in items:
        cats = e.get("allCategoriesNames") or []
        room = text(e.get("venue"))
        # DR's choirs also tour: outside the concert house only the stated venue is known.
        home = not room or re.search(r"koncertsal|studie|foyer|koncerthus", room, re.I)
        spoken = re.search(r"comedy|show|viden|talk|foredrag|debat", " ".join(cats), re.I) and not re.search(r"pop|rock|jazz|klassisk", " ".join(cats), re.I)
        yield record("drkoncerthuset", "DR Koncerthuset", e["title"], "https://drkoncerthuset.dk" + e["url"], parse_iso(e["orderDate"]),
                     venue=" · ".join(filter(None, ["DR Koncerthuset", room])) if home else room,
                     address="Ørestads Boulevard 13, 2300" if home else "", city="København S" if home else "",
                     summary=" · ".join(filter(None, [text(e.get("subTitle")), text((e.get("info") or {}).get("description"))])),
                     kinds={"culture" if spoken else "music", *topics(*[c for c in cats if "børn" in c.casefold()])} - {"community"},
                     status="sold_out" if "udsolgt" in f"{e.get('ctaLabel')} {json.dumps(e.get('badge'), ensure_ascii=False)}".casefold() else "scheduled")


def amagerbio():
    page = fetch("https://ab-b.dk/").decode("utf-8", "replace")
    months = {m: i for i, m in enumerate("jan feb mar apr maj jun jul aug sep okt nov dec".split(), 1)}
    today, seen_month = now().date(), 0
    year = today.year
    for part in re.split(r'(?=<div class="[^"]*type-concert)', page)[1:]:
        g = lambda rx: (re.search(rx, part, re.S) or [None, None])[1]
        day, month, url, title = g(r'class="day">(\d+)<'), g(r'class="month">(\w{3})'), g(r'href="(https://ab-b\.dk/k/[^"]+)"'), g(r"<h4>(.*?)</h4>")
        if not (day and month and url and title and month in months):
            continue
        # The list is chronological and has no year: a smaller month means the next year has begun.
        m = months[month]
        if m < seen_month or (not seen_month and m < today.month - 1):
            year += 1
        seen_month = m
        date, clock = dt.date(year, m, int(day)), g(r'class="time">(\d\d:\d\d)<')
        start = dt.datetime.combine(date, dt.time.fromisoformat(clock), CPH) if clock else date
        status = g(r'data-status="([^"]*)"') or ""
        yield record("amagerbio", "Amager Bio & BETA", title, url, start, venue=g(r'data-scene="([^"]*)"') or "Amager Bio",
                     address="Øresundsvej 6, 2300", city="København S", summary=" · ".join(filter(None, [html.unescape(g(r'data-genres="([^"]*)"') or ""), "Koncert"])),
                     kinds=["music"], status="cancelled" if "aflyst" in status else "sold_out" if "udsolgt" in status else "scheduled")


def smk():
    page = fetch("https://www.smk.dk/kalender/").decode("utf-8", "replace")
    doc, _ = json.JSONDecoder(strict=False).raw_decode(page.split("smkPageData =", 1)[1].lstrip())
    for e in doc["list"]["items"]:
        if e["url"].startswith("/en/"):
            continue  # English copy of a Danish record
        for day, slots in (e.get("recurrences") or {}).items():
            clock = lambda k: dt.datetime.combine(dt.date.fromisoformat(day), dt.time.fromisoformat(slots[0][k]), CPH) if slots and slots[0].get(k) else None
            tags = [t["title"] for t in (e.get("tags") or []) + (e.get("categories") or [])]
            yield record("smk", "SMK – Statens Museum for Kunst", e["title"], "https://www.smk.dk" + e["url"],
                         clock("start_time") or dt.date.fromisoformat(day), end=clock("end_time"), venue="SMK", address="Sølvgade 48-50, 1307",
                         city="København K", summary=" · ".join(filter(None, [text(e.get("header_light")), text(e.get("excerpt"))])),
                         kinds={"culture", *topics(e["title"], *tags)})


GREATER_CPH = (55.55, 55.85, 12.25, 12.72)  # south, north, west, east


def vandrelaug():
    """Guided walks by local branches of the Danish hiking association, limited to Greater Copenhagen by coordinates."""
    page = fetch("https://www.dvl.dk/ture/soeg", timeout=60).decode("utf-8", "replace")
    south, north, west, east = GREATER_CPH
    for e in json.loads(re.search(r'id="dvl-tour-search-embed"[^>]*>(.*?)</script>', page, re.S)[1]):
        if not (e.get("lat") and e.get("lng") and south <= e["lat"] <= north and west <= e["lng"] <= east):
            continue
        day, clock = dt.date.fromisoformat(e["dateYmd"]), e.get("tidspunkt") or ""
        start = dt.datetime.combine(day, dt.time.fromisoformat(clock), CPH) if re.fullmatch(r"\d\d:\d\d", clock) else day
        yield record("vandrelaug", "Dansk Vandrelaug", e["title"], f"https://www.dvl.dk/ture/{e['id']}/{e['slug']}", start,
                     venue=f"Dansk Vandrelaug {e.get('afdeling') or ''}".strip(), city="Storkøbenhavn",
                     summary=" · ".join(filter(None, [e.get("typeLabel"), f"{e['km']:g} km" if e.get("km") else "", text(e.get("excerpt"))])),
                     kinds=["outdoor", "sports", "community"], status="sold_out" if e.get("ledigePladser") == 0 else "scheduled")


def fck():
    """Home matches from the calendar feed F.C. København publishes for subscription. Away matches are skipped."""
    feed = fetch("https://fck.dk/fck-kalender.ics?teams=men,women&types=match").decode("utf-8", "replace")
    feed = re.sub(r"\r?\n[ \t]", "", feed)  # unfold long lines
    for block in feed.split("BEGIN:VEVENT")[1:]:
        f = {m[1]: m[2].strip() for m in re.finditer(r"^([A-Z-]+)(?:;[^:\n]*)?:(.*)$", block, re.M)}
        title = re.sub(r"\\([,;\\])", r"\1", f.get("SUMMARY", ""))
        if not re.match(r"F\.C\. København( Kvinder)? –", title) or not f.get("LOCATION"):
            continue
        # A bare date means the kick-off time is not confirmed yet.
        clock = lambda v: dt.datetime.strptime(v, "%Y%m%dT%H%M%SZ").replace(tzinfo=dt.timezone.utc) if "T" in v else dt.datetime.strptime(v, "%Y%m%d").date()
        yield record("fck", "F.C. København", title, f["URL"], clock(f["DTSTART"]), venue=re.sub(r" - connected by 3$", "", f["LOCATION"]),
                     city="København", summary=f"{f.get('CATEGORIES', '').split(',')[-1]} · Hjemmekamp", kinds=["sports"],
                     status="cancelled" if f.get("STATUS") == "CANCELLED" else "scheduled")


def sparta():
    """Running events from the overview page: teasers that state a full date, and the list headed "Events i <year>"."""
    overview = "https://sparta.dk/event-oversigt/"
    page = fetch(overview).decode("utf-8", "replace")
    months = {m: i for i, m in enumerate("jan feb mar apr maj jun jul aug sep okt nov dec".split(), 1)}
    seen = set()

    def run(title, link, day, note, state):
        seen.add(day)
        return record("sparta", "Sparta Atletik & Løb", title, html.unescape(link or overview).split("?")[0], day, venue="Sparta Atletik & Løb",
                      city="København", summary=note, kinds=["sports", "outdoor"], status="sold_out" if "udsolgt" in state.casefold() else "scheduled")

    blocks = [b.split("</h4>", 1) for b in re.split(r"<h4[^>]*>", page)[1:] if "</h4>" in b]
    for title, body in blocks:
        m = re.search(r"den (\d{1,2})\. (\w{3})\w* (20\d\d)", text(body, 400))
        link = re.search(r'href="(https://[^"]+)"', body)
        if m and m[2] in months and link:
            yield run(title, link[1], dt.date(int(m[3]), months[m[2]], int(m[1])), "Løb", "")
    for title, body in blocks:
        year = re.search(r"Events i (20\d\d)", title)
        if not year:
            continue
        for line in re.split(r"<br\s*/?>|</p>", body.split("multiple-buttons-row")[0]):
            m = re.match(r"(\d{1,2})\. (\w{3})[^:]*: ([^(]{3,60})\((.*)\)", re.sub(r"<(?!a |/a)[^>]+>", "", line).strip(), re.S)
            if m and m[2] in months and (day := dt.date(int(year[1]), months[m[2]], int(m[1]))) not in seen:
                link = re.search(r'href="(https://[^"]+)"', m[4])
                yield run(m[3], link and link[1], day, f"Løb · {text(m[4])}", m[4])


SOURCES = {
    **{k: (v[0], "library", lambda k=k: libraries(k)) for k, v in LIBRARIES.items()},
    "vega": ("VEGA", "venue", vega), "kbhallen": ("K.B. Hallen", "venue", kbhallen), "loppen": ("Loppen", "venue", loppen),
    "drkoncerthuset": ("DR Koncerthuset", "venue", drkoncerthuset), "amagerbio": ("Amager Bio & BETA", "venue", amagerbio),
    "smk": ("SMK", "venue", smk), "vandrelaug": ("Dansk Vandrelaug", "club", vandrelaug),
    "fck": ("F.C. København", "venue", fck), "sparta": ("Sparta Atletik & Løb", "venue", sparta),
}


def occurrences(e):
    return e.get("dates") or [{"start": e["start"], "end": e["end"], "url": e["url"]}]


def merge(records, today):
    """Remove duplicates and fold a repeated event (same title and place) into one record with several dates."""
    groups, dupes = {}, 0
    for r in records:
        k = (r["source"], r["title"].casefold(), r["venue"].casefold(), r["status"] == "cancelled")
        g = groups.setdefault(k, {**r, "_d": {}})
        for d in occurrences(r):
            if d["start"][:10] < today:
                continue
            dupes += d["start"] in g["_d"]
            g["_d"][d["start"]] = d
    out = []
    for g in groups.values():
        by_start = g.pop("_d")
        dates = [by_start[x] for x in sorted(by_start)][:12]
        if not dates:
            continue
        g.update(start=dates[0]["start"], end=dates[0]["end"], url=dates[0]["url"], dates=dates if len(dates) > 1 else None)
        g["id"] = f"{g['source']}-{key(g['title'], g['venue'])}"
        out.append(g)
    # The same concert can be listed by two organisers: keep the record with most dates.
    # Libraries often use the same plain title ("Strikkecafé") for separate events, so there the place counts too.
    unique = {}
    for g in out:
        local = SOURCES.get(g["source"], ("", "venue"))[1] == "library"
        k = (re.sub(r"\W", "", g["title"].casefold()), g["start"][:10], g["source"] + g["venue"] if local else "")
        if k in unique:
            dupes += 1
        if k not in unique or len(g["dates"] or []) > len(unique[k]["dates"] or []):
            unique[k] = g
    return sorted(unique.values(), key=lambda g: (g["start"], g["title"])), dupes


def main():
    t = now()
    today = t.date().isoformat()
    old = load("city_events.json", {"events": []})["events"]
    broken = set(load("status/links.json", {}).get("broken_events", []))
    visited = load("status/city.json", {}).get("sources", {})
    oldest = (t.date() - dt.timedelta(days=MAX_UNVERIFIED)).isoformat()
    fresh, sources = [], {}
    for sid, (name, kind, fn) in SOURCES.items():
        limit = (t.date() + dt.timedelta(days=HORIZON[kind])).isoformat()
        kept = [r for r in old if r["source"] == sid and r["last_verified"] >= oldest]
        seen = visited.get(sid, {})
        if kept and seen.get("ok") and seen.get("last_ok") and (t - parse_iso(seen["last_ok"])).total_seconds() < REST[kind] * 3600:
            fresh += kept
            sources[sid] = {"name": name, "ok": True, "records": len(kept), "error": None, "resting": True}
            continue
        try:
            got = [r for r in fn() if today <= r["start"][:10] <= limit and r["title"] and r["url"].startswith("https://")]
            if not got:
                raise RuntimeError("source answered without any upcoming events")
            fresh += got
            sources[sid] = {"name": name, "ok": True, "records": len(got), "error": None}
        except Exception as e:
            fresh += kept
            sources[sid] = {"name": name, "ok": False, "records": len(kept), "error": f"{type(e).__name__}: {e}"[:160]}

    events, dupes = merge(fresh, today)
    events = [e for e in events if e["url"] not in broken]
    before = {e["id"]: e for e in old}
    verified = {sid for sid, s in sources.items() if s["ok"] and not s.get("resting")}
    for e in events:
        prev = before.get(e["id"])
        e["last_verified"] = today if e["source"] in verified else (prev or {}).get("last_verified", today)
        e["first_seen"] = (prev or {}).get("first_seen", today)
    ids = {e["id"] for e in events}
    bare = lambda e: {k: v for k, v in e.items() if k != "last_verified"}
    counts = {
        "total": len(events), "new": sum(e["id"] not in before for e in events),
        "updated": sum(e["id"] in before and bare(e) != bare(before[e["id"]]) for e in events),
        "expired_removed": sum(i not in ids and occurrences(e)[-1]["start"][:10] < today for i, e in before.items()),
        "duplicates_merged": dupes, "broken_links_hidden": len(broken),
    }
    if not events:
        print("::error::No events from any source; the previous dataset is left untouched")
        sys.exit(1)
    changed = save("city_events.json", {"timezone": "Europe/Copenhagen", "events": events})
    save_status("city", changed, sources, counts)


if __name__ == "__main__":
    main()
