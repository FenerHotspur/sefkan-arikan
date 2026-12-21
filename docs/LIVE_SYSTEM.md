# Live system

The World Live Bar, "The World Today", the city and social programmes and the weather are filled by GitHub Actions. There is no server, no paid service and no API key.

## How data flows

```text
official sources → collector (Python) → data/*.json → commit only if changed → GitHub Pages → js/live.js
                                      ↘ data/status/*.json → site-health audit → status shown on the website
```

| Script | Result |
| --- | --- |
| `scripts/discover_city_events.py` | `data/city_events.json`: dated events with place, time, price if stated, organiser link, status, `last_verified` |
| `scripts/discover_news.py` | `data/news.json`: headline, date, source and link only |
| `scripts/update_weather.py` | `data/weather.json`: hourly for 3 days, daily for 6 |
| `scripts/generate_live_feed.py` | `data/live_feed.json`: the selection for the bar |
| `scripts/check_links.py` | `data/status/links.json`: a city event whose page is gone is hidden |
| `scripts/verify_city_updates.py` | `data/status/health.json` and the table in the run summary |
| `scripts/cleanup_expired.py`, `generate_daily_radar.py`, `weekly_recommendations.py` | Existing jobs, now fed with the real city programme |

## Schedule (UTC)

| Workflow | When | |
| --- | --- | --- |
| `world-live-update.yml` | every 3 hours, :17 | news and bar |
| `city-discovery.yml` | every 2 hours, :41 | city, concerts, social and bar |
| `weather-update.yml` | every 6 hours, :07 | forecast |
| `site-health.yml` | 05:23 and 17:23 | links, full audit against the live website |
| `verify-and-cleanup.yml` | daily 04:00 | expiry, archive pruning, Daily Radar |
| `weekly-recommendations.yml` | Sunday 07:00 | weekly picks |

GitHub starts scheduled runs when it has capacity. Delays of hours happen, and a run can be skipped. All data jobs share one queue (`data-write`) and are started by the clock or by hand, never by a commit, so they cannot loop.

## Rules

- A failing source is retried, recorded and skipped. Its last valid records stay until they expire. Empty answers count as failures.
- The library API is read every run. Venue pages are read again only 10 hours after a successful visit. A browser check ("One moment, please") is respected, never bypassed. An event nobody could confirm for 14 days is removed.
- Unchanged data is not written. A status file is refreshed at most every 6 hours when nothing changed.
- Midnight in a source means "time not announced", so only the date is shown. A price or "free" is shown only when the organiser states it.
- Headlines pass a block list (conflict, crime, politics, fear, health promises). City planning is labelled "City news", not good news. Headlines are not translated or rewritten.
- Status on the website: **Updated recently** (new content within 24 h), **Monitoring** (sources answer, nothing new), **Needs attention** (no successful check for 24 h, half of the sources failing, or the audit found a problem), **Data source unavailable**. The browser recalculates the age, so an old status can never look fresh.

## Sources and limits

`data/sources.json` lists every source and the reason why some are links only. Collected pages are allowed by the sites' robots.txt. No images or article texts are copied. Private accounts and pages behind a login are not read. Meetup, VisitCopenhagen and Louisiana are linked, not collected.

Outdoor and sports: guided walks from Dansk Vandrelaug (only those whose coordinates lie in Greater Copenhagen, 60 days ahead), home matches from the calendar feed F.C. København publishes for subscription (no clock time until the club confirms kick-off), and running events from Sparta.

**Before earning money with the website:** Open-Meteo's free service is for non-commercial use. Then change to a paid plan or another provider, and ask the news sources about their terms.

## Themes

Original white is the default and has no overrides. Sand and Night are sets of variables in `css/live.css`, chosen in the bar and stored in the browser (`sefkan_theme`).

## Maintenance

```bash
python3 -m unittest discover tests      # collection rules, offline
python3 scripts/link_live_assets.py     # after editing css/ or js/: new versions on every page
python3 scripts/validate_live.py        # datasets and pages
```

To add a source: write a generator in `discover_city_events.py` that yields `record(...)`, add it to `SOURCES`, and list it in `data/sources.json`. If a venue changes its page, only that source fails and the status table names it.

## Radio

The front page has a small radio (`js/radio.js`, `css/radio.css`). `data/radio.json` lists 20 stations: 8 Danish and 12 from the rest of the world. The browser plays the station's own public stream; the website relays and records nothing, and no sound starts by itself. A station that does not answer within 15 seconds is shown as such, with a link to its website. SomaFM is left out because it refuses playback from other websites. To change a station, edit the file and run `scripts/validate_live.py`.
