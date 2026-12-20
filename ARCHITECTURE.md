# SEFKAN AI — Technical Architecture & Security Blueprint

## 1. Core Security Principle
**Public GitHub repositories must NEVER contain personal notes, health information, private conversations, or API keys.**

GitHub hosts **only** the non-sensitive frontend UI and open-source application code. All personal data stays strictly local in the user's browser (`localStorage`) or on a self-hosted private backend.

## 2. Recommended Zero-Cost Architecture

| Layer | Technology | Cost | Privacy Guarantee |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | Single-file HTML / CSS / JS (`index.html`) | Free (GitHub Pages / local file) | Zero tracking, zero hardcoded API keys |
| **Local Storage** | Browser `localStorage` + JSON backup export | Free | Data never leaves device |
| **Optional Private LLM** | [Ollama](https://ollama.com) (`http://localhost:11434/api/chat`) | Free / Open Source | Runs 100% offline on local hardware |
| **Future Private Backend** | FastAPI + SQLite (SQLCipher) + reverse proxy (HTTPS) | Free (self-hosted) | Encryption at rest & in transit + auth |

## 3. Five-Tier Context Engine
Every saved item inside **Privat Hukommelse** is explicitly classified to prevent assumptions from being treated as facts:
1. **Verificeret fakta** (Verified facts)
2. **Selvrapporteret** (User-reported details)
3. **Midlertidig tilstand** (Temporary emotional or physical states)
4. **AI-fortolkning** (AI interpretations)
5. **Uverificeret antagelse** (Unverified assumptions)

## 4. Safety Guardrails (Mental Wellbeing Module)
- Never diagnoses or alters medication/treatment plans.
- Never reinforces suspicious beliefs, delusions, or paranoia as established facts.
- Encourages calm reality-testing (*Fakta vs. Fortolkning*) and trusted human / professional support.
- Provides direct crisis resources for Denmark (**112**, **Livslinien 70 201 201**, **1813 / Psykiatrisk Skadestue**).
