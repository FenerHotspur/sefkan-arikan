# Architecture — Sefkan Arıkan Autonomous GitHub Ecosystem

One repository (`FenerHotspur/sefkan-arikan`), one light-themed web application, automated data pipelines via GitHub Actions, and a strict separation between public discovery data and private personal context.

## Directory Layout

- `/index.html` — Main light-themed dashboard and unified search
- `/assets/favicon.svg` — Minimalist brand mark
- `/css/theme.css` — White/light editorial design system (`#FFFFFF`, `#F6F6F3`, `#111312`, `#1B5A46`, `#8C6E32`)
- `/js/app.js` — Modular frontend loader, expiry filter, search, and transparent client-side dataset query tool
- `/data/` — Structured JSON datasets (`sources.json`, `events.json`, `kungfu.json`, `recommendations.json`)
- `/kung-fu/index.html` — Searchable martial arts, mindfulness, and philosophy library
- `/dating/index.html` — Respectful dating and social discovery directory
- `/culture/index.html` — Concerts, cinema, and video-art discovery
- `/copenhagen/index.html` — Copenhagen activity directory
- `/ai/index.html` — Transparent dataset search interface & non-sensitive AI activation guide
- `/.github/workflows/` — 6 least-privilege autonomous workflows
- `/scripts/` — Python 3 scripts (discovery, validation, cleanup, link checking, weekly picks)
- `/docs/ARCHITECTURE.md` — Technical and security documentation

## Autonomous Workflows (GitHub Actions)

All cron schedules run in UTC with `Europe/Copenhagen` equivalents noted in each workflow file. Every workflow supports `workflow_dispatch` for manual runs.

| Workflow | Schedule (UTC) | Permissions | Purpose |
| --- | --- | --- | --- |
| `discover-events.yml` | Every 6 hours (`0 */6 * * *`) | `contents: write` | Runs `discover_events.py`, validates schema, commits only changed verified data |
| `verify-and-cleanup.yml` | Daily `04:00` | `contents: write` | Archives expired dated events via `cleanup_expired.py`, preserves evergreen records |
| `check-links.yml` | Daily `05:00` | `contents: read` | Checks external `source_url` availability via `check_links.py` |
| `kungfu-research.yml` | Daily `06:00` | `contents: read` | Validates `kungfu.json` and `sources.json` schema and source URLs |
| `weekly-recommendations.yml` | Sunday `07:00` | `contents: write` | Rebuilds `data/recommendations.json` for the homepage |
| `deploy-pages.yml` | Push to `main` | `contents: read`, `pages: write`, `id-token: write` | Publishes the static site to GitHub Pages |

## Data Safety & Integrity Guarantees

1. **Preserve on failure**: `discover_events.py` never replaces existing verified data with empty or failed responses.
2. **Validate before commit**: Data-writing workflows run `scripts/validate_data.py` before committing.
3. **Provenance on every record**: Every record carries `source_url` and `last_verified`.
4. **Least privilege**: Workflows only request `contents: write` when committing `data/*.json`.
5. **No secrets in public files**: No API keys, tokens, health data, or private personal memory are stored in JS, JSON, HTML, or commits.

## Activating Conversational AI (Optional)

The included `/ai/index.html` performs transparent keyword search over the public JSON datasets. It does **not** pretend to be a live LLM. To enable natural-language conversational AI:

- **Option A — Local Ollama (Free & Private)**: Run `ollama serve` on your own machine with a local model (e.g. Llama 3 / Mistral) and a lightweight local proxy (FastAPI) that reads `data/events.json` and `data/kungfu.json`. Keep all personal memory on disk outside Git.
- **Option B — Serverless Backend**: Deploy a Cloudflare Worker, Vercel Function, or Cloud Run service holding your LLM provider API key in encrypted server secrets, with CORS restricted to `https://fenerhotspur.github.io`.

## Known Limitations

- Public Facebook (`sefkan.arikan`) and Instagram (`sjourneydk`) pages are login-walled and cannot be automatically scraped without authorized API tokens.
- Live GitHub Actions runs begin only after uploading/pushing this repository to `FenerHotspur/sefkan-arikan` and enabling **Settings → Pages → Source: GitHub Actions**.
- Bot-protected websites may return `403`/`429` during automated HEAD requests; `check_links.py` reports these as warnings rather than false-positive deletions.
