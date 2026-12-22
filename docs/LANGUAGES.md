# Languages: Danish, English, Turkish

One rule: **`<html lang>` is the truth.** A small script in every page head (written by `scripts/link_live_assets.py`) sets it before anything is drawn, in this order:

1. `?lang=da|en|tr` in the address
2. the visitor's saved choice (`localStorage.sefkan_lang`)
3. the browser's languages (a Danish browser gets Danish)
4. English

`js/l10n.js` runs on every page. It handles the language buttons, keeps the address in step (so refresh and shared links work), keeps the reader's place when the language changes, and lands on `#section` links while content above is still loading.

## Where texts live

| Kind of text | Place |
|---|---|
| Headings, buttons, fixed texts | the page's own dictionary: `js/editorial.js` (home), `js/i18n.js` (subpages), `js/daily.js`, inline in `mind.html` and `wellbeing.html` |
| Mind and well-being libraries | `_da`, `_en`, `_tr` fields in `data/*_library.json` |
| Social content, projects | `data/dating_intelligence.json` (`i18n`), `data/projects.json` (`{da,en,tr}`) |
| Cards from `events.json` and `kungfu.json`, labels, alt texts, status messages | `data/l10n/site.<lang>.json` |
| Mental toolbox and Helium (written in Danish) | `data/l10n/toolbox.<lang>.json`, `data/l10n/helium.<lang>.json` |

The `data/l10n` files map the **source sentence** to its translation, like gettext, so the automatic data jobs can rewrite their files without losing translations. `{n}` matches a number, other names match text: `"Trin {n} af {m}"`.

Event titles and news headlines stay in the language of the source and carry a `lang` attribute. Mark anything a visitor wrote with `translate="no"`.

## After a change

```
python3 scripts/link_live_assets.py     # versions, head script, menu, sitemap
cd tests/e2e && npm install && npx playwright install chromium && npm test
```

The tests fail when a sentence is identical in two languages and is not a known name.
