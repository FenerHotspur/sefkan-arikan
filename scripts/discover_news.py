#!/usr/bin/env python3
"""Collect good news from the world and Denmark into data/news.json.

Only headline, date and link are stored, from feeds the publishers offer for this purpose.
A headline has to pass its source's rules and a shared block list; what is unclear is left out.
"""
import datetime as dt
import re
import sys
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

from livelib import CPH, fetch, key, load, now, parse_iso, save, save_status, text

# Conflict, crime, politics, fear, adult themes, health promises and formats that are not news.
BLOCK = re.compile(r"""\b(kill|dead(?!line)|death|die[sd]?\b|dying|murder|war\b|wars\b|attack|terror|abus|rape|assault|gun|shoot|prison|jail|crime|victim
|crisis|crash|disaster|threat|scandal|lawsuit|sued|trump|biden|putin|israel|gaza|palestin|ukrain|russia|election|congress|minister|sex|stripper|drug\b|suicid
|horoscope|good\ news\ in\ history|what\ we.re\ reading|commentary|podcast|sponsored|quiz\w*|sale\b|deal\b|can\ lower|cures?\b|performance\ data|apod|webinar|extinct|pollut|cancer|estrang|illegal|cop\d\d|imagined|partnerships\ released
|død|julequiz|eksploder|arktis|politisk|datingprogram|dræb|krig|angreb|vold|misbrug|fængsl|kriminal|terror|krise|trussel|truer|skandal|minister|politiker|valg\b|folketing|regering|kritik|kritis|fejl|risik
|advar|frygt|skræm|undskyld|aflys|aflyst|forsinke|droppe|graven|på\ vej\ ned|gået\ glip|problem|hug\b|lukke|konkurs|hacker|analyse|live\b|debat|kræft|syg\b|sygdom|spændt|forsvar|ulv\b)""", re.I | re.X)

WORLD = {
    "gnn": ("Good News Network", "https://www.goodnewsnetwork.org/feed/", "en", "people", None),
    "cheerful": ("Reasons to be Cheerful", "https://reasonstobecheerful.world/feed/", "en", "society", None),
    "goodgoodgood": ("Good Good Good", "https://www.goodgoodgood.co/articles/rss.xml", "en", "people", None),
    "mongabay": ("Mongabay", "https://news.mongabay.com/feed/?post_type=post&feedtype=bulletpoints&topic=happy-upbeat-environmental", "en", "nature", None),
    "nasa": ("NASA", "https://www.nasa.gov/news-release/feed/", "en", "science", r"nasa|hubble|webb|space|telescope"),
    "mit": ("MIT News", "https://news.mit.edu/rss/feed", "en", "science",
            r"study (opens|finds|shows)|sustainab|promise|enables?|from waste|therapy|breakthrough|new (material|method|way|sensor)|clean|efficien"),
}
DENMARK = {
    "magasinetkbh": ("Magasinet KBH", "https://www.magasinetkbh.dk/rss.xml", "da", "city",
                     r"\bnyt?\b|\bnye\b|grøn|træ(er|kron)|\bpark|plads|åbner|havnebad|fordoble|genåbn|bilfri|cykel|bolig"),
    "videnskab": ("Videnskab.dk", "https://videnskab.dk/feed/", "da", "science", r"dansk|danmark|københavn|aarhus|aalborg|odense|dtu\b"),
    "stateofgreen": ("State of Green", "https://stateofgreen.com/en/feed/", "en", "nature", r"denmark|danish|copenhagen|aarhus|odense"),
    "dr-viden": ("DR Viden", "https://www.dr.dk/nyheder/service/feeds/viden", "da", "science", r"redde|tilbage i|forskere|gennembrud|rekord|succes|opdage|for første gang"),
    "dr-kultur": ("DR Kultur", "https://www.dr.dk/nyheder/service/feeds/kultur", "da", "culture", r"rekord|vinder|pris(en|er)?\b|succes|genåbn|åbner|hædre|jubilæum|hyld"),
}
MAX_AGE = {"world": 14, "denmark": 45}
PER_SOURCE = {"world": 6, "denmark": 7}


# What kind of publisher each source is, so readers can tell reporting from an institution's own news.
#   journalism     editorially independent newsroom doing its own reporting
#   press_release  an institution announcing its own work (primary source, not independent)
#   advocacy       an organisation that promotes a cause or an industry
#   curated        positive-news site that often retells reporting first published elsewhere
SOURCE_TYPE = {
    "gnn": "curated", "goodgoodgood": "curated", "cheerful": "journalism", "mongabay": "journalism",
    "nasa": "press_release", "mit": "press_release",
    "magasinetkbh": "journalism", "videnskab": "journalism", "dr-viden": "journalism", "dr-kultur": "journalism",
    "stateofgreen": "advocacy",
}


def collect(region, sid, conf):
    name, url, lang, topic, want = conf
    root = ET.fromstring(fetch(url))
    out, oldest = [], now() - dt.timedelta(days=MAX_AGE[region])
    for item in root.iter("item"):
        title, link = text(item.findtext("title")), (item.findtext("link") or "").strip()
        try:
            when = parsedate_to_datetime(item.findtext("pubDate"))
        except (TypeError, ValueError):
            continue  # an undated headline cannot be shown as current
        when = when if when.tzinfo else when.replace(tzinfo=CPH)
        if not (12 <= len(title) <= 170 and link.startswith("https://") and oldest <= when <= now() + dt.timedelta(hours=2)):
            continue
        if BLOCK.search(title) or (want and not re.search(want, title, re.I)):
            continue
        # City planning is useful, but not automatically good news. It is labelled as city news.
        out.append({"id": key(link), "title": title, "url": link, "source": sid, "source_name": name, "lang": lang,
                    "region": region, "topic": topic, "kind": "city_news" if topic == "city" else "good_news", "stype": SOURCE_TYPE.get(sid, "unknown"),  # validate_live.py rejects "unknown"
                    "published": when.astimezone(CPH).isoformat(timespec="minutes")})
    out.sort(key=lambda x: x["published"], reverse=True)
    return out[:PER_SOURCE[region]], sum(1 for _ in root.iter("item"))


def main():
    old = load("news.json", {"items": []})["items"]
    items, sources = [], {}
    for region, group in (("world", WORLD), ("denmark", DENMARK)):
        oldest = (now() - dt.timedelta(days=MAX_AGE[region]))
        for sid, conf in group.items():
            try:
                got, total = collect(region, sid, conf)
                if not total:
                    raise RuntimeError("feed is empty")
                items += got
                sources[sid] = {"name": conf[0], "ok": True, "records": len(got), "error": None}
            except Exception as e:
                kept = [x for x in old if x["source"] == sid and parse_iso(x["published"]) >= oldest]
                items += kept
                sources[sid] = {"name": conf[0], "ok": False, "records": len(kept), "error": f"{type(e).__name__}: {e}"[:160]}
    seen, unique = set(), []
    for x in sorted(items, key=lambda x: x["published"], reverse=True):
        k = re.sub(r"\W", "", x["title"].casefold())[:60]
        if k not in seen:
            seen.add(k)
            unique.append(x)
    if not unique:
        print("::error::No news from any source; the previous dataset is left untouched")
        sys.exit(1)
    ids, before = {x["id"] for x in unique}, {x["id"] for x in old}
    changed = save("news.json", {"items": unique})
    save_status("news", changed, sources, {"total": len(unique), "world": sum(x["region"] == "world" for x in unique),
                                           "denmark": sum(x["region"] == "denmark" for x in unique), "new": len(ids - before),
                                           "expired_removed": len(before - ids), "duplicates_merged": len(items) - len(unique)})


if __name__ == "__main__":
    main()
