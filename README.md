# Sefkan Arıkan — Autonomous GitHub Ecosystem

A unified, white/light-themed web application and automated data ecosystem for Copenhagen discovery, traditional Kung Fu research, concerts, cinema, video art, social activities, and transparent dataset search.

Live URL (once deployed): `https://fenerhotspur.github.io/sefkan-arikan/`

## Structure

```text
├── index.html                  # Main dashboard & unified search
├── assets/favicon.svg          # Minimalist brand mark
├── css/theme.css               # White/light editorial design system
├── js/app.js                   # Frontend data loader, filters & dataset search
├── data/                       # Public JSON datasets (source_url + last_verified)
│   ├── sources.json
│   ├── events.json
│   ├── kungfu.json
│   └── recommendations.json
├── kung-fu/index.html          # Kung Fu, mindfulness & philosophy library
├── dating/index.html           # Dating & social discovery
├── culture/index.html          # Concerts, cinema & video art
├── copenhagen/index.html       # Copenhagen activity directory
├── mind.html                   # Human Mind library, exercises & private journal
├── wellbeing.html              # Well-being guides & weekly review
├── toolbox.html                # Mental Værktøjskasse (Danish): journals, thought tools, mentors, qigong
├── helium.html                # Helium (Danish): voice companion, guided sessions, local conversations
├── prompts/                    # Helium system prompt
├── worker/                     # Private Cloudflare Worker for Gemini, ChatGPT & Claude (see worker/README.md)
├── js/live.js, css/live.css   # World Live Bar, city & social programmes, weather, themes
├── tests/                      # Offline tests of the collection rules
├── ai/index.html               # Dataset search & AI backend activation guide
├── scripts/                    # Discovery, validation, cleanup & link-check scripts
├── .github/workflows/          # 6 autonomous GitHub Actions workflows
└── docs/ARCHITECTURE.md        # Technical, security & AI documentation
```

## Quick Setup on GitHub

1. Upload/push all contents of this folder into **`FenerHotspur/sefkan-arikan`** (`main` branch).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. In **Settings → Actions → General**, ensure workflow permissions allow **Read and write permissions** so scheduled data workflows can commit validated JSON updates.
4. Optionally trigger any workflow manually from the **Actions** tab using **Run workflow**.

## Privacy & Security

- Zero API keys, tokens, health records, or private personal memory in public files.
- See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for optional local Ollama or serverless AI backend setup.

## Live system

Every page carries the World Live Bar: verified good news, Copenhagen events and the weather. GitHub Actions collects the data from official event APIs, venue calendars, publisher feeds and Open-Meteo, commits it only when it changed, and audits twice a day that the website really shows it. Sources, schedules, rules, limits and maintenance: [docs/LIVE_SYSTEM.md](docs/LIVE_SYSTEM.md).

Themes: Original white (default), Sand and Night.
