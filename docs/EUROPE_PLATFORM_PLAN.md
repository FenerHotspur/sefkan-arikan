# European Digital Discovery Platform — plan & status

The goal is that every visitor can answer five daily questions: *What's the weather? What's happening today? What's good to know? Who can I meet / where do I find help? How am I doing?*

## Shipped (Dec 2026)
- `daily.html` + `js/daily.js` — "My day in the Nordics" dashboard covering Copenhagen, Aarhus, Malmö, Stockholm, Oslo and Helsinki: weather, today and weekend events (verified, never expired), free filter, favourites, `.ics` export, good news, a daily practice, a city guide, search, and DA/EN/TR (prepared for sv/no/fi/de/nl).
- `data/europe/cities.json`, `data/europe/directory.json` (54 official/non-profit links), `scripts/update_europe_weather.py`, `scripts/validate_europe.py`. The directory links are now included in the link checker.

## Next
1. Collect events for Aarhus/Malmö/Stockholm/Oslo/Helsinki from official open feeds (e.g. Helsinki Linked Events API) — only where licence and data quality allow.
2. Planned cities: Berlin, Hamburg, Amsterdam, Paris, Vienna, Prague, Barcelona.
3. Weekly digest from saved favourites (local only).
