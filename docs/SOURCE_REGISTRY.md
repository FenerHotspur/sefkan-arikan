# Source registry — sefkanarikan.dk

Every data source the site shows, where it comes from and how fresh it is. Nothing is invented. When something can't be verified, it isn't shown.

| Data | File | Source | Refresh | Licence / terms |
|---|---|---|---|---|
| Copenhagen events | `data/city_events.json` | Official venue/organiser feeds (see `data/sources.json`), each event links to its source and carries `last_verified` | every 2 h (`city-discovery.yml`), expired events removed daily (`verify-and-cleanup.yml`) | links only, short summaries |
| Good & city news | `data/news.json` | RSS from public broadcasters, science agencies, city sites (`data/sources.json`) | every 3 h (`world-live-update.yml`) | headline + link to original |
| Copenhagen weather | `data/weather.json` | Open-Meteo | every 6 h (`weather-update.yml`) | CC BY 4.0 |
| Nordic weather (6 cities) | `data/europe/weather.json` | Open-Meteo, one request | every 6 h (`weather-update.yml`) | CC BY 4.0 |
| City registry | `data/europe/cities.json` | Editorial; official tourism and library calendars | manual, links checked 2× daily | — |
| City guide (everyday / learning / repair & reuse / meet) | `data/europe/directory.json` | Official authorities, public libraries, municipal reuse services, national sport/outdoor/volunteer federations | manual (`verified` date per entry), links checked 2× daily by `scripts/check_links.py` → `data/status/links.json` | descriptions are our summaries |
| Well-being & mind content | `data/wellbeing_library.json`, `data/human_mind_library.json` | Cited per item (`source_url`) | weekly validation | — |

## Rules
- **Every news source has a publisher type** (`stype` in `data/news.json`, set in `SOURCE_TYPE` in `scripts/discover_news.py`). The site shows it next to the source name, so an institution's own announcement is never presented as independent reporting:
  - `journalism`: an editorially independent newsroom doing its own reporting (DR, Videnskab.dk, Magasinet KBH, Mongabay, Reasons to be Cheerful). No label.
  - `press_release`: an institution about its own work (NASA, MIT News). A primary source, but not independent. Label "Pressemeddelelse / Press release".
  - `advocacy`: promotes a cause or an industry (State of Green). Label "Interesseorganisation / Advocacy group".
  - `curated`: positive-news sites that often retell reporting first published elsewhere (Good News Network, Good Good Good). Label "Genfortalt / Retold"; the original report should be read before relying on it.
- A new source cannot be added without a type: `validate_live.py` fails and `tests/test_live.py` checks that every source in `WORLD` and `DENMARK` has one.
- Only headline, date and link are stored. Headlines without a publication date are skipped, and a shared block list keeps out conflict, crime, politics and health promises (`BLOCK`).
- Events in other cities than Copenhagen are **not** collected yet. The dashboard links each city's official calendars instead of guessing.
- Administrative information is never machine-translated. Untranslated text is shown in English and labelled as such.
- Personal choices (city, favourites) stay in the visitor's `localStorage`. There are no accounts.
