#!/usr/bin/env python3
"""Decide, from the data itself, whether each section is really being updated.

A green workflow is not proof. This reads the collected datasets and their status files, and with
--live compares them with what the public website serves. Result: data/status/health.json.
Exit code 1 when a section needs attention, so that GitHub notifies the owner.
"""
import argparse
import json
import os
import sys
import time

from livelib import DATA, _write, fetch, load, now, parse_iso, stamp

SOCIAL = {"community", "workshop", "sports"}
EXPECTED = ("music", "culture", "workshop", "community", "family", "sports", "outdoor")
RECENT, LATE = 24, 24  # hours


def age(value):
    return (now() - parse_iso(value)).total_seconds() / 3600 if value else 1e9


def state(status):
    failed = [s["name"] for s in status.get("sources", {}).values() if not s["ok"]]
    total = len(status.get("sources", {}))
    if not total or len(failed) == total:
        return "unavailable", failed
    if age(status.get("last_success")) > LATE or len(failed) * 2 >= total:
        return "attention", failed
    return ("updated" if age(status.get("last_change")) <= RECENT else "monitoring"), failed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", help="address of the published website")
    args = ap.parse_args()
    today = now().date().isoformat()
    events = load("city_events.json", {"events": []})["events"]
    links = load("status/links.json", {})
    last_day = lambda e: (e["dates"] or [e])[-1]["start"][:10]
    upcoming = [e for e in events if last_day(e) >= today]
    social = [e for e in upcoming if set(e["topics"]) & SOCIAL]
    titles = [(e["title"].casefold(), e["start"], e.get("venue")) for e in upcoming]  # two libraries may hold the same event
    city_status = load("status/city.json", {})

    sections = {}
    for name in ("city", "news", "weather"):
        st = load(f"status/{name}.json", {})
        s, failed = state(st)
        sections[name] = {"state": s, "last_checked": st.get("last_checked"), "last_success": st.get("last_success"),
                          "last_change": st.get("last_change"), "failed_sources": failed, "counts": st.get("counts", {}), "problems": []}
    sections["city"]["counts"] |= {"upcoming": len(upcoming), "today": sum(any(d["start"][:10] == today for d in e["dates"] or [e]) for e in upcoming)}
    sections["city"]["missing_categories"] = [t for t in EXPECTED if not any(t in e["topics"] for e in upcoming)]
    if len(titles) != len(set(titles)):
        sections["city"]["problems"].append(f"{len(titles) - len(set(titles))} duplicate events")
    if len(events) - len(upcoming) > 25:
        sections["city"]["problems"].append(f"{len(events) - len(upcoming)} expired events still in the dataset")
    if links.get("broken_curated"):
        sections["city"]["problems"].append(f"{len(links['broken_curated'])} broken directory links")

    # Social is a view of the same collection, so its freshness is judged by its own newest records.
    newest = max((e["first_seen"] for e in social), default=None)
    sections["social"] = {**{k: sections["city"][k] for k in ("last_checked", "last_success", "last_change", "failed_sources")},
                          "state": sections["city"]["state"] if social else "attention", "problems": [] if social else ["no upcoming social events"],
                          "counts": {"upcoming": len(social), "new": sum(e["first_seen"] == today for e in social)}, "newest_record": newest}

    live = {}
    if args.live:
        for name in ("city_events.json", "news.json", "weather.json", "live_feed.json"):
            try:
                served = json.loads(fetch(f"{args.live.rstrip('/')}/data/{name}?t={int(time.time())}")).get("updated_at")
                here = load(name, {}).get("updated_at")
                live[name] = {"served": served, "repository": here, "ok": served == here or age(here) < 1}
            except Exception as e:
                live[name] = {"served": None, "repository": None, "ok": False, "error": str(e)[:120]}
        for name, section in (("city_events.json", "city"), ("city_events.json", "social"), ("news.json", "news"), ("weather.json", "weather")):
            if not live[name]["ok"]:
                sections[section]["problems"].append("newer data exists but the website does not show it")
    for s in sections.values():
        if s["problems"] and s["state"] in ("updated", "monitoring"):
            s["state"] = "attention"

    health = {"checked_at": stamp(), "sections": sections, "website": live,
              "links": {k: links.get(k) for k in ("last_checked", "checked", "ok")} | {"broken": len(links.get("broken_curated", [])) + len(links.get("broken_events", []))}}
    _write(DATA / "status" / "health.json", health)

    rows = ["## Site health", "", "| Section | State | Last check | Last new content | New | Updated | Expired removed | Failed sources | Problems |", "|---|---|---|---|---|---|---|---|---|"]
    for n, s in sections.items():
        c = s["counts"]
        rows.append(f"| {n} | **{s['state']}** | {s['last_checked']} | {s['last_change']} | {c.get('new', '–')} | {c.get('updated', '–')} | {c.get('expired_removed', '–')} | {', '.join(s['failed_sources']) or 'none'} | {'; '.join(s['problems']) or 'none'} |")
    rows += ["", f"Upcoming events: {len(upcoming)} · social: {len(social)} · missing categories: {', '.join(sections['city']['missing_categories']) or 'none'}"]
    print("\n".join(rows))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("\n".join(rows) + "\n")
    if any(s["state"] in ("attention", "unavailable") for s in sections.values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
