/* Browser tests for the whole site: three languages, links, modules, failures, mobile widths, basics of accessibility.
   Local:  cd tests/e2e && npm install && npx playwright install chromium && npm test
   Live:   BASE=https://sefkanarikan.dk/ npm test   (the fault tests work there too: requests are blocked in the browser) */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright");

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PAGES = ["index.html", "daily.html", "mind.html", "wellbeing.html", "toolbox.html", "helium.html", "kung-fu/", "dating/", "culture/", "copenhagen/", "radar/", "ai/"];
const LANGS = ["da", "en", "tr"], LOCALE = { da: "da-DK", en: "en-GB", tr: "tr-TR" };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".md": "text/markdown", ".webmanifest": "application/manifest+json" };
let base = process.env.BASE, server, browser;

before(async () => {
  if (!base) {
    server = createServer(async (req, res) => {
      let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)); if (p.endsWith("/")) p += "index.html";
      try { const body = await readFile(join(ROOT, p)); res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" }); res.end(body); }
      catch { res.writeHead(404); res.end(); }
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${server.address().port}/`;
  }
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

async function open(path, { width = 390, height = 844, locale = "da-DK", block, storage = true, settle = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale, serviceWorkers: "block", reducedMotion: "reduce" });
  if (block) await ctx.route(block, (r) => r.abort());
  if (!storage) await ctx.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }));
  const page = await ctx.newPage(), errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !(block && /ERR_FAILED/.test(m.text()))) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("uncaught: " + e.message));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(settle);
  return { page, errors, close: () => ctx.close() };
}
/* Every interface text on the page. Event and news texts stay in their source language and are marked with lang=. */
const texts = (page) => page.evaluate(() => {
  const out = [], skip = "script,style,noscript,svg,textarea,body [lang],[translate=no],[data-lang],.wl-view,.lv-event,.lv-news,#world-live,.yd-list,.yd-dc-t,.body small";
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const e = n.parentElement, s = n.textContent.replace(/\s+/g, " ").trim(); if (s.length > 3 && e && !e.closest(skip)) out.push(s); }
  document.querySelectorAll("[aria-label],[placeholder],[title],img[alt]").forEach((e) => { if (!e.closest(skip)) for (const a of ["aria-label", "placeholder", "title", "alt"]) { const v = e.getAttribute(a); if (v && v.length > 3) out.push("@" + v); } });
  return [...new Set(out)];
});

for (const path of PAGES) test(`${path}: three complete languages, no errors`, async () => {
  const seen = {};
  for (const l of LANGS) {
    const { page, errors, close } = await open(`${path}?lang=${l}`, { locale: LOCALE[l] });
    assert.equal(await page.evaluate(() => document.documentElement.lang), l);
    assert.deepEqual(errors, [], `${path} ${l}`);
    assert.equal(await page.evaluate(() => document.querySelectorAll("h1").length), 1, "one h1");
    const broken = await page.evaluate(async () => { const bad = []; for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => bad.push(i.src)); } return bad; });
    assert.deepEqual(broken, [], "broken images");
    assert.deepEqual(await page.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); }), [], "duplicate ids");
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea")].filter((e) => e.offsetParent && !(e.getAttribute("aria-label") || e.title || e.textContent.trim() || e.labels?.length || e.placeholder || e.querySelector("img[alt]:not([alt=''])"))).map((e) => e.outerHTML.slice(0, 120))), [], "controls without a name");
    seen[l] = await texts(page);
    await close();
  }
  // A sentence that is identical in two languages is a missing translation, unless it is a name.
  const NAMES = /^@?\W*(Sefkan|SEFKAN|Global Journeys|BA\. |Teddy Vera|GitHub|Digital Universe|Kung[- ]Fu|Wing (Tsun|Chun)|Copenhagen Contemporary|Meetup|Frivilligjob|Københavns Bib|Language cafés|Dansk Vandrelaug|International House|New to Denmark|borger\.dk|DOT|Rejseplanen|Life in Denmark|Your Europe|EURES|Marcus Aur|Epictetus|Seneca|Socrates|Aristotle|Laozi|Zhuangzi|Confucius|Gautama|Thich|Viktor|Aaron|Jon Kabat|Daniel K|Mihaly|Jigoro|Gichin|Bruce|Ip Man|988|Kim Boye|Ahmet Demir|Freja Clausen|EmpowerMind|The Accountability|The 40|Callusing|The Cookie|David Goggins|Coach Pain|Shi Heng|Gemini|ChatGPT|Claude|Copilot|Helium|https?:|Open-Meteo|docs\/|data\/|Unreal|Java|HTML|TypeScript|Kotlin|Unity|Louisiana|VEGA|K\.B\. Hallen|Royal Arena|Pumpehuset|Amager Bio|DR Koncerthuset|Den Grå Hal|Loppen|Jazzhouse|Operaen|Tivoli|Parken|On Belonging|Inside Other|The Shaolin|Mindfulness-Based|Siu Nim|Chum Kiu|Biu Jee|Muk Yan|Stockholm|Helsinki|Aarhus|Malmö|Oslo|Indre By|Nørrebro|Vesterbro|Refshale|Orientkaj|Christianshavn|Humlebæk|Livslinien|VisitCopenhagen|\d)/;
  const WORDS = new Set(["Mindfulness", "Qigong", "Weekend", "Workshop", "Workshops", "Radio", "Menu", "Profil", "Shaolin", "MBSR", "Guangdong", "Stop", "Start", "Pause", "Web", "Service", "Link", "Balance", "Sport", "Filter", "Data", "Forum", "Site", "Send", "Status", "Social", "Motivation", "Kategori", "Hong Kong", "Türkiye", "Start qigong", "YouTube, GitHub, Teddy Vera", "Transport · DK", "Motto", "Mental", "YouTube, Teddy Vera"]);
  const same = (a, b) => seen[a].filter((s) => seen[b].includes(s) && /[a-zæøåçğışöü]{4}/i.test(s) && !NAMES.test(s) && !WORDS.has(s.replace(/^@/, "")));
  assert.deepEqual({ "da=en": same("da", "en"), "en=tr": same("en", "tr"), "da=tr": same("da", "tr") }, { "da=en": [], "en=tr": [], "da=tr": [] }, "untranslated");
});

test("language: detected from the browser, kept by refresh, kept by links, address wins", async () => {
  for (const l of LANGS) { const { page, close } = await open("index.html", { locale: LOCALE[l] }); assert.equal(await page.evaluate(() => document.documentElement.lang), l, "detected " + l); await close(); }
  { const { page, close } = await open("index.html", { locale: "fr-FR" }); assert.equal(await page.evaluate(() => document.documentElement.lang), "en", "other languages get English"); await close(); }
  for (const path of ["index.html", "mind.html", "toolbox.html", "daily.html", "dating/"]) {
    const { page, close } = await open(`${path}?lang=da`, { width: 1280 });
    await page.locator('button[data-lang="tr"]:visible').first().click();
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.documentElement.lang), "tr");
    assert.match(page.url(), /lang=tr/, "address follows");
    await page.reload(); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(() => document.documentElement.lang), "tr", path + " after refresh");
    assert.equal(await page.locator('button[data-lang="tr"]').first().getAttribute("aria-pressed"), "true");
    await page.goto(base + "wellbeing.html"); await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.documentElement.lang), "tr", "next page");
    await close();
  }
});

test("changing language keeps the reader's place", async () => {
  const { page, close } = await open("index.html?lang=da#social", { width: 1280, settle: 2500 });
  await page.locator('button[data-lang="en"]:visible').first().click();
  await page.waitForTimeout(1800);
  const top = await page.evaluate(() => document.getElementById("social").getBoundingClientRect().top);
  assert.ok(top > -40 && top < 200, "social is at " + top);
  assert.match(page.url(), /lang=en#social$/);
  await close();
});

for (const width of [390, 1280]) test(`direct links land on their section at ${width}px`, async () => {
  for (const id of ["social", "copenhagen", "kungfu", "notebook", "mental", "today"]) {
    const { page, close } = await open(`index.html?lang=da#${id}`, { width, settle: 3000 });
    const top = await page.evaluate((x) => document.getElementById(x).getBoundingClientRect().top, id);
    assert.ok(top >= 0 && top <= 130, `#${id} is at ${Math.round(top)}px`);
    if (id !== "mental") assert.ok(await page.evaluate((x) => document.querySelector(`#${x} > details`).open, id), `#${id} is open`);
    await close();
  }
});

test("Social is complete and its controls work", async () => {
  for (const l of LANGS) {
    const { page, close } = await open(`index.html?lang=${l}#social`, { locale: LOCALE[l], settle: 2500 });
    const n = await page.evaluate(() => ({ q: document.getElementById("soc-question").textContent, all: document.querySelectorAll("#soc-starters li").length, ideas: document.querySelectorAll("#soc-ideas li").length, rules: document.querySelectorAll("#soc-principles dt").length, res: document.querySelectorAll("#soc-resources a").length, empty: [...document.querySelectorAll("#social li, #social dd, #social p")].filter((e) => !e.textContent.trim()).length, live: document.querySelectorAll("#social .lv-event").length + document.querySelectorAll("#social .lv-note").length }));
    assert.ok(n.q.length > 10 && n.all >= 10 && n.ideas >= 7 && n.rules === 4 && n.res >= 5 && n.live > 0, JSON.stringify(n));
    assert.equal(n.empty, 0, "empty elements");
    await page.click("#soc-next");
    assert.notEqual(await page.textContent("#soc-question"), n.q, "a new question");
    await page.click(".so-all summary"); assert.ok(await page.isVisible("#soc-starters li"));
    await close();
  }
});

test("mental training leads the home page", async () => {
  const data = JSON.parse(readFileSync(join(ROOT, "data/mottos.json"), "utf8")).mottos;
  for (const m of data) for (const l of LANGS) assert.ok(m.text[l] && m.try[l], m.text.en);
  for (const l of LANGS) {
    const { page, close } = await open(`index.html?lang=${l}`, { locale: LOCALE[l] });
    const order = await page.evaluate(() => [...document.querySelectorAll("main > section[id]")].map((s) => s.id));
    assert.deepEqual(order.slice(0, 7), ["top", "mental", "exercises", "social", "today", "my-day", "copenhagen"]);
    const calm = await page.evaluate(() => ({ open: document.querySelectorAll("main > section > details[open]").length, lines: [...document.querySelectorAll("[data-now]")].map((e) => e.textContent.trim().length), h: document.documentElement.scrollHeight / innerHeight }));
    assert.equal(calm.open, 0, "the home page starts folded"); assert.ok(calm.h < 2, `home page is ${calm.h} screens long`);
    assert.ok(calm.lines.length === 5 && calm.lines.every((n) => n > 1), "every line of the index says something: " + calm.lines);
    await page.click("#exercises > details > summary");
    const first = await page.textContent("#mt-text"); assert.ok(data.some((m) => m.text[l] === first));
    await page.click("#mt-next"); assert.notEqual(await page.textContent("#mt-text"), first);
    assert.equal(await page.locator(".mx-i").count(), 4);
    await page.click(".mx-i summary"); assert.ok(await page.isVisible(".mx-i li"));
    assert.equal(await page.locator('main a[href*="github.com/FenerHotspur"]').count(), 0, "no repositories on the home page");
    await close();
  }
});

test("internal links lead to pages and sections that exist", async () => {
  const bad = new Set();
  for (const path of PAGES) {
    const { page, close } = await open(path);
    const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.href).filter((h) => h.startsWith(location.origin)));
    for (const h of new Set(links)) {
      const u = new URL(h); let f = decodeURIComponent(u.pathname.slice(new URL(base).pathname.length)); if (!f || f.endsWith("/")) f += "index.html";
      if (!existsSync(join(ROOT, f))) { bad.add(`${path} -> ${h}`); continue; }
      const id = u.hash.slice(1);
      if (id && f.endsWith(".html") && !readFileSync(join(ROOT, f), "utf8").includes(`id="${id}"`) && !JSON.stringify([readFileSync(join(ROOT, "data/human_mind_library.json"), "utf8"), readFileSync(join(ROOT, "data/wellbeing_library.json"), "utf8")]).includes(id)) bad.add(`${path} -> ${h}`);
    }
    await close();
  }
  assert.deepEqual([...bad], []);
});

test("data unavailable: every page explains itself and nothing loads for ever", async () => {
  for (const path of PAGES) {
    const { page, errors, close } = await open(`${path}?lang=en`, { block: /\/data\/(?!l10n)/, locale: "en-GB", settle: 1800 });
    assert.deepEqual(errors.filter((e) => /uncaught/.test(e)), [], path);
    const text = await page.evaluate(() => document.querySelector("main").innerText);
    assert.doesNotMatch(text, /Loading(…|\.\.\.| )/, path + " still loading");
    await close();
  }
  const { page, close } = await open("index.html?lang=da", { block: /\/data\/(?!l10n)/, settle: 1800 });
  assert.match(await page.textContent("#yd-wx"), /kunne ikke hentes/);
  assert.equal(await page.locator("[data-yd-retry]").count(), 3);
  assert.match(await page.textContent("#mx-list"), /kunne ikke hentes/);
  assert.match(await page.textContent("#soc-ideas"), /kunne ikke hentes/);
  await close();
});

test("an outdated forecast is never shown as now", async () => {
  const ctx = await browser.newContext({ locale: "en-GB", serviceWorkers: "block" }), page = await ctx.newPage();
  const cities = JSON.parse(readFileSync(join(ROOT, "data/europe/cities.json"), "utf8")).cities;
  const fake = (age) => { const at = new Date(Date.now() - age * 36e5), day = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(at.getTime() + n * 864e5)); const time = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Copenhagen", dateStyle: "short", timeStyle: "short" }).format(at).replace(" ", "T"); return { updated_at: at.toISOString(), cities: Object.fromEntries(cities.map((c) => [c.id, { now: { time, temp: 6, code: 3, wind: 4, day: 1 }, days: [0, 1, 2, 3].map((n) => ({ date: day(n), code: 3, max: 6, min: 1, rain: 5, sunrise: "08:00", sunset: "16:00" })) }])) }; };
  let age = 0;
  await page.route(/europe\/weather\.json/, (r) => r.fulfill({ json: fake(age) }));
  for (const [hours, want, not] of [[0.2, /\bnow\b/, /at \d/], [8, /at \d\d:\d\d|No current/, /\bnow\b/], [24 * 9, /No current/, /6°/]]) {
    age = hours; await page.goto(base + "index.html?lang=en"); await page.waitForTimeout(1500);
    const s = await page.textContent("#yd-wx"); assert.match(s, want, hours + "h"); assert.doesNotMatch(s, not, hours + "h");
  }
  await ctx.close();
});

test("notes and journal survive refresh and stay as written in every language", async () => {
  const { page, close } = await open("index.html?lang=da");
  await page.click("#notebook > details > summary"); await page.click("#kungfu > details > summary");
  await page.fill("#n-title", "Mindfulness"); await page.fill("#n-body", "<b>Helium</b> & te"); await page.click('#note-form button[type="submit"]');
  await page.fill("#j-focus", "Siu Nim Tau"); await page.click('#journal-form button[type="submit"]');
  await page.goto(base + "index.html?lang=tr"); await page.waitForTimeout(900);
  assert.equal(await page.textContent("#note-list strong"), "Mindfulness");
  assert.equal(await page.textContent("#note-list .note-body"), "<b>Helium</b> & te");
  assert.equal(await page.textContent("#journal-list strong"), "Siu Nim Tau");
  await page.click("#notebook > details > summary"); await page.click("#note-list .log-del"); assert.equal(await page.locator("#note-list strong").count(), 0);
  await close();
});

test("works when the browser blocks storage", async () => {
  for (const path of ["index.html", "daily.html", "mind.html", "toolbox.html", "dating/"]) {
    const { page, errors, close } = await open(`${path}?lang=tr`, { storage: false });
    assert.deepEqual(errors, [], path); assert.equal(await page.evaluate(() => document.documentElement.lang), "tr"); await close();
  }
});

for (const path of [...PAGES, "offline.html"]) test(`${path}: fits every width`, async () => {
  const { page, close } = await open(`${path}?lang=da`, { width: 360 });
  await page.evaluate(() => document.querySelectorAll("details.ix").forEach((d) => { d.open = true; }));
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 }); await page.waitForTimeout(150);
    const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: [...document.querySelectorAll("button,select,input:not([type=checkbox]):not([type=radio]):not([type=range]),summary")].filter((e) => { const b = e.getBoundingClientRect(); return e.offsetParent && b.width && b.height < 24; }).map((e) => (e.id || e.className) + ":" + Math.round(e.getBoundingClientRect().height)) }));
    assert.ok(r.over <= 0, `${width}px: ${r.over}px too wide`);
    assert.deepEqual(r.small, [], `${width}px: targets under 24px`);
  }
  await close();
});

test("keyboard: skip link, menu opens and closes, focus is visible", async () => {
  const { page, close } = await open("index.html?lang=da");
  await page.keyboard.press("Tab");
  assert.match(await page.evaluate(() => document.activeElement.className), /skip-link/);
  await page.focus("#menu-toggle"); await page.keyboard.press("Enter"); assert.ok(await page.isVisible("#mobile-drawer.open"));
  assert.notEqual(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle; }), "none");
  await page.keyboard.press("Escape"); assert.ok(!(await page.isVisible("#mobile-drawer")));
  await close();
});

test("the menu is inside the window at every width and holds every page", async () => {
  for (const [path, width] of [["mind.html", 360], ["copenhagen/", 390], ["daily.html", 768], ["mind.html", 1100], ["index.html", 1440]]) {
    const { page, close } = await open(`${path}?lang=da`, { width });
    await page.click(".sn-m > summary");
    const r = await page.evaluate(() => { const e = [...document.querySelectorAll(".sn-sheet")].find((x) => x.offsetParent), b = e.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, w: innerWidth, links: e.querySelectorAll("a").length }; });
    assert.ok(r.left >= 0 && r.right <= r.w && r.top > 0 && r.top < 260 && r.links >= 15, path + " " + JSON.stringify(r));
    await close();
  }
});

test("text is readable in all three colour themes", async () => {
  for (const theme of ["", "sand", "night"]) for (const path of ["index.html", "daily.html", "copenhagen/", "wellbeing.html", "toolbox.html", "helium.html"]) {
    const { page, close } = await open(`${path}?lang=da`, { width: 1280 });
    await page.evaluate((t) => { if (t) document.documentElement.dataset.theme = t; document.querySelectorAll("details.ix").forEach((d) => { d.open = true; }); }, theme); await page.waitForTimeout(700);
    const bad = await page.evaluate(() => {
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const lum = (c) => c.slice(0, 3).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const out = [];
      for (const e of document.querySelectorAll("body *")) {
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest("svg,option,[aria-hidden=true],:disabled,.skip-link,.lv-skip,.sr-only,.sr,.lv-sr")) continue;
        let bg = null; for (let p = e; p && !bg; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c[3] > 0.9) bg = c; }
        const a = lum(rgba(getComputedStyle(e).color)), b = lum(bg || [255, 255, 255]), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (r < 4.5) out.push(`${e.className || e.tagName} "${e.textContent.trim().slice(0, 24)}" ${r.toFixed(1)}`);
      }
      return [...new Set(out)].slice(0, 12);
    });
    assert.deepEqual(bad, [], `${path} ${theme || "white"}`);
    await close();
  }
});
