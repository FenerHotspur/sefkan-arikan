# AI handoff — sefkan-arikan

Static, light-themed website with Copenhagen discovery, Kung Fu research, culture, well-being tools and a "World Live" bar (news, city events, weather). Data is collected by GitHub Actions. Planned domain per README: `https://sefkanarikan.dk/`.

## Layout
- Pages: `index.html`, `daily.html`, `mind.html`, `wellbeing.html`, `toolbox.html`, `helium.html`, `offline.html`, and folders `kung-fu/`, `dating/`, `culture/`, `copenhagen/`, `radar/`, `ai/`.
- Front end: `css/`, `js/` (`app.js`, `live.js`), `sw.js`, `manifest.webmanifest`.
- Data: `data/*.json` (each record keeps `source_url` + `last_verified`).
- Scripts: `scripts/` (discovery, validation, cleanup, link check, weather, search index). Tests: `tests/test_live.py`.
- `worker/`: optional Cloudflare Worker for AI backends (see `worker/README.md`); no keys are stored in the repo.
- Workflows (`.github/workflows/`): data collection (city, news/world-live, weather, recommendations, research), validators, `site-health.yml`, `verify-and-cleanup.yml`, `deploy-pages.yml`.

## Rules for agents
- Bots commit data many times a day: always `git pull` before committing and never overwrite newer bot commits.
- Never put API keys or personal data in the repo; content rules are in `CONTENT_GOVERNANCE.md`.
- More detail: `ARCHITECTURE.md`, `docs/ARCHITECTURE.md`, `docs/LIVE_SYSTEM.md`, `docs/SOURCE_REGISTRY.md`.
