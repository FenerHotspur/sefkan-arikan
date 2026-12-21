#!/usr/bin/env python3
"""Generate SEFKAN DAILY RADAR report from verified public datasets.

Outputs:
  - data/radar_latest.json   (structured report for website & search)
  - data/radar_latest.md     (notification-ready summary)
  - data/radar_archive.json  (deduplicated daily report history)
"""
from datetime import datetime, date, timedelta, timezone
import json
from itertools import islice
from pathlib import Path

from livelib import upcoming

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def load_json(path: Path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def parse_date(val):
    if not val:
        return None
    try:
        return date.fromisoformat(str(val)[:10])
    except ValueError:
        return None


def main():
    now = datetime.now(timezone.utc)
    today = now.date()
    week_end = today + timedelta(days=7)

    events_doc = load_json(DATA / "events.json", {"events": [], "archived": []})
    kungfu_doc = load_json(DATA / "kungfu.json", {"items": []})
    archive_doc = load_json(DATA / "radar_archive.json", {"reports": []})

    # Curated directories plus the dated programme that the city collector verified.
    events = events_doc.get("events", []) + list(islice(upcoming(14), 60))
    kungfu = kungfu_doc.get("items", [])

    # Previous report IDs for distinguishing "new" vs "previously known"
    prev_reports = archive_doc.get("reports", [])
    prev_ids = set()
    if prev_reports:
        last = prev_reports[0]
        prev_ids.update(last.get("seen_ids", []))

    active_ids = [e["id"] for e in events]
    new_discoveries = [e for e in events if e["id"] not in prev_ids]
    previously_known = [e for e in events if e["id"] in prev_ids]

    happening_today = []
    next_7_days = []
    plan_ahead = []
    evergreen_refs = []

    for e in events:
        d = parse_date(e.get("date"))
        if e.get("evergreen") or not d:
            evergreen_refs.append(e)
        elif d == today:
            happening_today.append(e)
        elif today < d <= week_end:
            next_7_days.append(e)
        elif d > week_end:
            plan_ahead.append(e)

    def by_tag_or_cat(cats=(), tags=()):
        out = []
        for e in events:
            etags = {t.lower() for t in e.get("tags", [])}
            if e.get("category") in cats or etags.intersection(tags):
                out.append(e)
        return out

    sections = {
        "copenhagen_highlights": (sorted((e for e in events if parse_date(e.get("date")) and "concerts" in e.get("tags", [])), key=lambda e: e["date"])[:4] + by_tag_or_cat(cats=("copenhagen", "culture", "dating")))[:6],
        "concerts_and_music": by_tag_or_cat(tags=("concerts", "alternative music", "underground"))[:12],
        "exhibitions_and_art": by_tag_or_cat(tags=("museum", "exhibition", "video art", "installation art", "art"))[:12],
        "cinema_and_video_art": by_tag_or_cat(tags=("video art", "film", "cinema")) or [e for e in events if "cinemateket" in e.get("id", "")],
        "kung_fu_and_mind": kungfu[:5],
        "workshops_and_learning": by_tag_or_cat(tags=("workshops", "community"))[:12],
        "social_and_meet_people": by_tag_or_cat(cats=("dating",), tags=("community", "social café", "board games"))[:12],
        "dating_friendly": by_tag_or_cat(tags=("dating-friendly",)),
        "free_or_affordable": [e for e in events if e.get("is_free") or "affordable" in str(e.get("price", "")).lower() or "free" in str(e.get("summary", "")).lower()],
        "plan_ahead": plan_ahead,
    }

    report = {
        "title": "SEFKAN DAILY RADAR",
        "date": today.isoformat(),
        "generated_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "timezone": "Europe/Copenhagen",
        "counts": {
            "total_active": len(events),
            "new_discoveries": len(new_discoveries),
            "previously_known": len(previously_known),
            "happening_today": len(happening_today),
            "next_7_days": len(next_7_days),
            "plan_ahead": len(plan_ahead),
            "evergreen_directories": len(evergreen_refs),
            "kung_fu_entries": len(kungfu),
        },
        "classification": {
            "new_discoveries": [{"id": e["id"], "title": e["title"], "source_url": e["source_url"]} for e in new_discoveries],
            "previously_known": [{"id": e["id"], "title": e["title"], "source_url": e["source_url"]} for e in previously_known],
            "happening_today": [{"id": e["id"], "title": e["title"], "date": e.get("date"), "source_url": e["source_url"]} for e in happening_today],
            "next_7_days": [{"id": e["id"], "title": e["title"], "date": e.get("date"), "source_url": e["source_url"]} for e in next_7_days],
            "plan_ahead": [{"id": e["id"], "title": e["title"], "date": e.get("date"), "source_url": e["source_url"]} for e in plan_ahead],
        },
        "sections": {
            k: [
                {
                    "id": item["id"],
                    "title": item["title"],
                    "category": item.get("category"),
                    "area": item.get("area") or item.get("city", ""),
                    "date": item.get("date"),
                    "price": item.get("price"),
                    "source_url": item["source_url"],
                }
                for item in v
            ]
            for k, v in sections.items()
        },
        "notification_status": "ready_no_external_channel_connected",
        "seen_ids": active_ids,
    }

    (DATA / "radar_latest.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    # Notification-ready Markdown summary
    lines = [
        f"# SEFKAN DAILY RADAR — {today.isoformat()}",
        f"Generated: {report['generated_at']} (UTC)",
        "",
        f"- Active verified records: {report['counts']['total_active']}",
        f"- New discoveries: {report['counts']['new_discoveries']}",
        f"- Happening today: {report['counts']['happening_today']}",
        f"- Next 7 days: {report['counts']['next_7_days']}",
        f"- Plan ahead: {report['counts']['plan_ahead']}",
        "",
        "## Highlights",
    ]
    for item in report["sections"]["copenhagen_highlights"]:
        area = f" ({item['area']})" if item.get("area") else ""
        lines.append(f"- {item['title']}{area} — {item['source_url']}")
    if plan_ahead:
        lines.append("")
        lines.append("## Plan Ahead")
        for item in plan_ahead:
            lines.append(f"- {item.get('date')}: {item['title']} — {item['source_url']}")
    lines.append("")
    lines.append("Notification delivery: No external channel connected yet. See docs/NOTIFICATION_SETUP.md.")
    (DATA / "radar_latest.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    # Deduplicated archive (newest first, keep last 30 days)
    archive_entry = {
        "date": report["date"],
        "generated_at": report["generated_at"],
        "counts": report["counts"],
        "seen_ids": active_ids,
        "highlights": report["sections"]["copenhagen_highlights"][:4],
    }
    remaining = [r for r in prev_reports if r.get("date") != report["date"]]
    archive_doc["reports"] = ([archive_entry] + remaining)[:30]
    (DATA / "radar_archive.json").write_text(
        json.dumps(archive_doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    print(
        f"Generated SEFKAN DAILY RADAR for {today.isoformat()}: "
        f"{len(events)} active, {len(new_discoveries)} new, {len(plan_ahead)} plan-ahead."
    )


if __name__ == "__main__":
    main()
