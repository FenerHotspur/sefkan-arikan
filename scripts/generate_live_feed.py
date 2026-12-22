#!/usr/bin/env python3
"""Choose the headlines and events for the World Live Bar and write data/live_feed.json.

The browser adds the weather, hides what has passed since, and shows how old the feed is.
"""
import datetime as dt
from itertools import zip_longest

from livelib import load, now, parse_iso, save

SCORE = {"music": 3, "culture": 3, "outdoor": 2, "sports": 2, "community": 1, "workshop": 1, "family": 1}


def spread(items, limit, per_source):
    used, out = {}, []
    for x in items:
        if used.get(x["source"], 0) < per_source:
            used[x["source"]] = used.get(x["source"], 0) + 1
            out.append(x)
        if len(out) == limit:
            break
    return out


def main():
    news = load("news.json", {"items": []})["items"]
    today = now().date()
    week = (today + dt.timedelta(days=9)).isoformat()
    events = [e for e in load("city_events.json", {"events": []})["events"]
              if e["status"] == "scheduled" and today.isoformat() <= e["start"][:10] <= week and "service" not in e["topics"]]
    # Soonest first, but a concert or exhibition may pass a routine meeting within the same three days.
    rank = lambda e: ((dt.date.fromisoformat(e["start"][:10]) - today).days // 3, -max(SCORE.get(t, 0) for t in e["topics"] or ["x"]) - bool(e["free"]), e["start"])
    events = sorted(events, key=rank)
    news_item = lambda x: {"type": "news", **{k: x[k] for k in ("id", "title", "url", "source_name", "lang", "region", "topic", "kind", "published")}, "stype": x.get("stype", "journalism")}
    event_item = lambda e: {"type": "event", **{k: e[k] for k in ("id", "title", "url", "source_name", "venue", "city", "start", "end", "free", "topics")}, "lang": "da"}
    world = [news_item(x) for x in spread([x for x in news if x["region"] == "world"], 9, 2)]
    denmark = [news_item(x) for x in spread([x for x in news if x["region"] == "denmark"], 8, 3)]
    city = [event_item(e) for e in spread(events, 14, 2)]
    half = (len(city) + 1) // 2
    items = [x for row in zip_longest(world, city[:half], denmark, city[half:]) for x in row if x]
    if items:
        print("live feed changed:", save("live_feed.json", {"items": items}), len(items), "items")
    else:
        print("::warning::No live items; the previous feed is kept")


if __name__ == "__main__":
    main()
