/* World Live Bar, theme choice and live sections (news, weather, city, social, status).
   Everything shown comes from data/*.json, which GitHub Actions collects from the listed sources. */
(function () {
  "use strict";
  const ROOT = new URL("../", document.currentScript.src);
  const THEMES = [["", "#FFFFFF", "#B53528"], ["sand", "#F0E8D9", "#2E5D4B"], ["night", "#151411", "#EE7B69"]];
  const WORDS = {
    en: { live: "World Live", updated: "updated {t}", pause: "Pause the news bar", play: "Start the news bar", theme: "Choose theme", t0: "Original white", t1: "Sand", t2: "Night",
      none: "The news bar has no verified items right now.", now: "Copenhagen", rain: "rain", wind: "wind", forecast: "Forecast for {t}", free: "Free", soldout: "Sold out", cancelled: "Cancelled", from: "from {p} DKK", price: "{p} DKK",
      world: "Good news from the world", denmark: "Good news from Denmark", citynews: "City news", st_press_release: "Press release", st_advocacy: "Advocacy group", st_curated: "Retold", st_help: "Press release: an institution about its own work. Advocacy group: promotes a cause or industry. Retold: retells reporting first published elsewhere.", weather: "Weather in Copenhagen", city: "What is on in Copenhagen", social: "Meet people and join in", today: "Today", tomorrow: "Tomorrow",
      week: "7 days", weekend: "Weekend", all: "All upcoming", any: "Everything", music: "Music", culture: "Culture", workshop: "Workshops", community: "Community", family: "Family", outdoor: "Outdoor", sports: "Sports", service: "Help and advice",
      find: "Search events, venues, places", more: "Show more", every: "See all events", dates: "+{n} more dates", verified: "checked {d}", empty: "No verified events match this choice. Try another day or category.", results: "{n} events", result1: "1 event",
      error: "The live data could not be loaded. Try reloading the page.", s_updated: "Updated recently", s_monitoring: "Monitoring", s_attention: "Needs attention", s_unavailable: "Data source unavailable", checked: "checked {t}", sources: "{a} of {b} sources",
      health: "Update status", section: "Section", state: "Status", last: "Last check", change: "Last new content", fresh: "New", failed: "Failed sources", nofail: "None", h_city: "City", h_social: "Social", h_news: "News", h_weather: "Weather", when: "When", what: "Category", day: "Pick a day",
      w0: "Clear", w1: "Partly cloudy", w3: "Cloudy", w45: "Fog", w61: "Rain", w71: "Snow", w95: "Thunder", srcnote: "Forecast: {s}, refreshed {t}" },
    tr: { live: "Dünya Canlı", updated: "güncellendi {t}", pause: "Haber şeridini durdur", play: "Haber şeridini başlat", theme: "Tema seç", t0: "Orijinal beyaz", t1: "Kum", t2: "Gece",
      none: "Haber şeridinde şu an doğrulanmış içerik yok.", now: "Kopenhag", rain: "yağış", wind: "rüzgâr", forecast: "{t} için tahmin", free: "Ücretsiz", soldout: "Tükendi", cancelled: "İptal", from: "{p} DKK'dan", price: "{p} DKK",
      world: "Dünyadan iyi haberler", denmark: "Danimarka'dan iyi haberler", citynews: "Şehir haberi", st_press_release: "Basın bülteni", st_advocacy: "Savunu kuruluşu", st_curated: "Derleme", st_help: "Basın bülteni: bir kurumun kendi çalışması hakkında. Savunu kuruluşu: bir amacı ya da sektörü tanıtır. Derleme: başka yerde yayımlanan haberi yeniden anlatır.", weather: "Kopenhag'da hava", city: "Kopenhag'da neler var", social: "İnsanlarla tanış, katıl", today: "Bugün", tomorrow: "Yarın",
      week: "7 gün", weekend: "Hafta sonu", all: "Tüm yaklaşanlar", any: "Hepsi", music: "Müzik", culture: "Kültür", workshop: "Atölye", community: "Topluluk", family: "Aile", outdoor: "Açık hava", sports: "Spor", service: "Yardım ve danışma",
      find: "Etkinlik, mekân veya semt ara", more: "Daha fazla göster", every: "Tüm etkinlikleri gör", dates: "+{n} tarih daha", verified: "kontrol {d}", empty: "Bu seçime uyan doğrulanmış etkinlik yok. Başka bir gün veya kategori dene.", results: "{n} etkinlik", result1: "1 etkinlik",
      error: "Canlı veriler yüklenemedi. Sayfayı yenilemeyi dene.", s_updated: "Yakın zamanda güncellendi", s_monitoring: "İzleniyor", s_attention: "Dikkat gerekiyor", s_unavailable: "Veri kaynağına ulaşılamıyor", checked: "kontrol {t}", sources: "{b} kaynaktan {a}'i açık",
      health: "Güncelleme durumu", section: "Bölüm", state: "Durum", last: "Son kontrol", change: "Son yeni içerik", fresh: "Yeni", failed: "Ulaşılamayan kaynaklar", nofail: "Yok", h_city: "Şehir", h_social: "Sosyal", h_news: "Haberler", h_weather: "Hava", when: "Ne zaman", what: "Kategori", day: "Gün seç",
      w0: "Açık", w1: "Parçalı bulutlu", w3: "Bulutlu", w45: "Sisli", w61: "Yağmurlu", w71: "Karlı", w95: "Gök gürültülü", srcnote: "Tahmin: {s}, yenilendi {t}" },
    da: { live: "Verden Live", updated: "opdateret {t}", pause: "Sæt nyhedsbåndet på pause", play: "Start nyhedsbåndet", theme: "Vælg tema", t0: "Original hvid", t1: "Sand", t2: "Nat",
      none: "Nyhedsbåndet har ingen bekræftede indslag lige nu.", now: "København", rain: "regn", wind: "vind", forecast: "Prognose for {t}", free: "Gratis", soldout: "Udsolgt", cancelled: "Aflyst", from: "fra {p} kr.", price: "{p} kr.",
      world: "Gode nyheder fra verden", denmark: "Gode nyheder fra Danmark", citynews: "Bynyt", st_press_release: "Pressemeddelelse", st_advocacy: "Interesseorganisation", st_curated: "Genfortalt", st_help: "Pressemeddelelse: en institution om sit eget arbejde. Interesseorganisation: fremmer en sag eller en branche. Genfortalt: genfortæller nyheder, der først er bragt andre steder.", weather: "Vejret i København", city: "Det sker i København", social: "Mød andre, og vær med", today: "I dag", tomorrow: "I morgen",
      week: "7 dage", weekend: "Weekend", all: "Alle kommende", any: "Alt", music: "Musik", culture: "Kultur", workshop: "Workshops", community: "Fællesskab", family: "Familie", outdoor: "Udendørs", sports: "Sport", service: "Hjælp og råd",
      find: "Søg efter arrangement, sted eller bydel", more: "Vis flere", every: "Se alle arrangementer", dates: "+{n} datoer", verified: "tjekket {d}", empty: "Ingen bekræftede arrangementer passer til valget. Prøv en anden dag eller kategori.", results: "{n} arrangementer", result1: "1 arrangement",
      error: "Live-data kunne ikke hentes. Prøv at genindlæse siden.", s_updated: "Opdateret for nylig", s_monitoring: "Overvåges", s_attention: "Kræver opmærksomhed", s_unavailable: "Datakilde utilgængelig", checked: "tjekket {t}", sources: "{a} af {b} kilder",
      health: "Opdateringsstatus", section: "Sektion", state: "Status", last: "Seneste tjek", change: "Seneste nye indhold", fresh: "Nye", failed: "Fejlede kilder", nofail: "Ingen", h_city: "Byen", h_social: "Socialt", h_news: "Nyheder", h_weather: "Vejr", when: "Hvornår", what: "Kategori", day: "Vælg en dag",
      w0: "Klart", w1: "Let skyet", w3: "Skyet", w45: "Tåge", w61: "Regn", w71: "Sne", w95: "Torden", srcnote: "Prognose: {s}, opdateret {t}" }
  };
  const A = 'class="a"', D = 'class="d"';
  const ICONS = {
    world: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.600 4 5.600 4 9s-1 6.400-4 9c-3-2.600-4-5.600-4-9s1-6.400 4-9"/><circle ${D} cx="16" cy="12" r="1.800"/>`,
    denmark: `<path d="M3 5.500h18v13H3z"/><path ${A} d="M9 5.500v13M3 12h18"/>`, city: `<path d="M3 20.500h18M5 20.500V10l4-3 4 3v10.500M13 13h6v7.500M16 13V8l1.500-4L19 8v5"/><path ${A} d="M9 20.500V16"/>`,
    people: `<circle cx="9" cy="8.500" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6"/><path ${A} d="M16 5.500a3.300 3.300 0 0 1 0 6M18 14.500c2 .8 3 2.700 3 5.500"/>`, community: `<circle cx="8.500" cy="12" r="6"/><circle cx="15.500" cy="12" r="6"/><circle ${D} cx="12" cy="12" r="1.700"/>`,
    science: `<path d="M9.500 3h5M10.500 3v6L5 18.500c-.6 1.200 0 2.500 1.500 2.500h11c1.500 0 2.100-1.300 1.500-2.500L13.500 9V3"/><path ${A} d="M8 15.500h8"/>`, nature: `<path d="M5 19C4 10 9 4.500 20 4c.5 10-4.500 15.500-13 14.500"/><path ${A} d="M4 21c2.500-5.500 6-9 11-12"/>`,
    culture: `<path d="M4 4.500h16v12H4zM8 20.500l4-4 4 4"/><path ${A} d="M7 13.500l3.500-4 2.500 2.500 1.500-1.500 2.500 3"/>`, music: `<path d="M9 18V5.500l10-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle ${D} cx="16.500" cy="16" r="2.500"/>`,
    workshop: `<path d="M4 20l9.500-9.500M12 5l7 7M14 3l7 7-3.500 3.500-7-7z"/><path ${A} d="M4 20l3-3"/>`, family: `<circle cx="8" cy="6.500" r="3"/><path d="M3.500 20v-3.500C3.500 13 5 11.500 8 11.500s4.500 1.500 4.500 5V20"/><circle ${D} cx="17" cy="12" r="2"/><path ${A} d="M14.500 20v-1.500c0-2 .8-3 2.500-3s2.500 1 2.500 3V20"/>`,
    outdoor: `<path d="M12 3l5.500 8H15l4 6H5l4-6H6.500z"/><path ${A} d="M12 17v4"/>`, sports: `<circle cx="12" cy="12" r="9"/><path d="M5.500 6c3.500 3 3.500 9 0 12M18.500 6c-3.500 3-3.500 9 0 12"/><path ${A} d="M12 3v18"/>`, service: `<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500c0-3.500 5-3.500 5 0 0 2-2.500 2-2.500 4.500"/><circle ${D} cx="12" cy="17" r="1.200"/>`,
    pause: '<path d="M8.500 6v12M15.500 6v12"/>', play: '<path d="M8 5.500l10 6.500-10 6.500z"/>', theme: `<path d="M12 3a9 9 0 1 0 0 18c1.800 0 2-1.200 1.400-2.300-.8-1.500.1-2.700 1.800-2.700H18c2 0 3-1.500 3-4 0-5-4-9-9-9z"/><circle ${D} cx="8" cy="10" r="1.500"/><circle cx="12.500" cy="7.500" r=".8"/><circle cx="16.500" cy="10.500" r=".8"/>`,
    w0: `<circle ${A} cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>`, w0n: `<path d="M19.500 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9.500 10z"/><circle ${D} cx="17.500" cy="6" r="1.200"/>`,
    w1: `<path ${A} d="M8 9.500a4 4 0 1 1 7.500-2M4 9l-1.500-.5M6.500 4.500l-1-1.500M11.500 2.500V1"/><path d="M8 20h9.500a3.700 3.700 0 0 0 .3-7.400A5.500 5.500 0 0 0 7.300 13 3.500 3.500 0 0 0 8 20z"/>`, w3: `<path d="M7 18.500h10.500a4 4 0 0 0 .3-8A6 6 0 0 0 6.300 11 3.800 3.800 0 0 0 7 18.500z"/><path ${A} d="M9 15h5"/>`,
    w45: `<path d="M4 8h13M7 12h13M4 16h10"/><path ${A} d="M17 16h3"/>`, w61: `<path d="M7 14.500h10.500a3.800 3.800 0 0 0 .3-7.600A6 6 0 0 0 6.300 7.500 3.600 3.600 0 0 0 7 14.500z"/><path ${A} d="M8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>`,
    w71: `<path d="M7 14.500h10.500a3.800 3.800 0 0 0 .3-7.600A6 6 0 0 0 6.300 7.500 3.600 3.600 0 0 0 7 14.500z"/><circle ${D} cx="8" cy="18.500" r="1.200"/><circle ${D} cx="12" cy="20.500" r="1.200"/><circle ${D} cx="16" cy="18.500" r="1.200"/>`, w95: `<path d="M7 14.500h10.500a3.800 3.800 0 0 0 .3-7.600A6 6 0 0 0 6.300 7.500 3.600 3.600 0 0 0 7 14.500z"/><path ${A} d="M12.500 12l-2.500 4.500h3L10.500 21"/>`
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const safe = u => /^https:\/\//.test(u) ? esc(u) : "#";
  const icon = k => `<svg class="lv-ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.world}</svg>`;
  const lang = () => WORDS[document.documentElement.lang] ? document.documentElement.lang : "en";
  const t = (k, v = {}) => k === "results" && v.n === 1 ? WORDS[lang()].result1 : WORDS[lang()][k].replace(/\{(\w)\}/g, (_, x) => v[x]);
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* optional */ } } };
  const cache = {};
  const load = name => cache[name] ??= fetch(new URL(`data/${name}.json?t=${Math.floor(Date.now() / 3e5)}`, ROOT), { signal: window.AbortSignal?.timeout?.(12000) })
    .then(r => { if (!r.ok) throw new Error(name); return r.json(); })
    .catch(e => { delete cache[name]; throw e; }); // the next attempt may succeed

  /* ---------- Copenhagen time ---------- */
  const ZONE = "Europe/Copenhagen";
  const stampOf = d => new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE, dateStyle: "short", timeStyle: "short" }).format(d).replace(" ", "T"); // 2026-12-21T18:05
  const today = () => stampOf(new Date()).slice(0, 10);
  const plus = (day, n) => new Date(Date.parse(day + "T12:00Z") + n * 864e5).toISOString().slice(0, 10);
  const locale = () => ({ en: "en-GB", tr: "tr-TR", da: "da-DK" })[lang()];
  const fmt = (day, o) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...o }).format(new Date(day + "T12:00Z"));
  const clock = iso => iso.length > 10 ? iso.slice(11, 16) : "";
  const dayName = day => day === today() ? t("today") : day === plus(today(), 1) ? t("tomorrow") : fmt(day, { weekday: "short", day: "numeric", month: "short" });
  const moment = iso => { const s = stampOf(new Date(iso)); return s.slice(0, 10) === today() ? s.slice(11) : `${fmt(s.slice(0, 10), { day: "numeric", month: "short" })} ${s.slice(11)}`; };
  const hoursSince = iso => iso ? (Date.now() - Date.parse(iso)) / 36e5 : Infinity;
  const over = d => d.start.length > 10 ? Date.now() > (d.end ? Date.parse(d.end) : Date.parse(d.start) + 3 * 36e5) : d.start < today();

  /* ---------- Themes: the original white is the default ---------- */
  const theme = () => document.documentElement.dataset.theme || "";
  function setTheme(name) {
    if (name) document.documentElement.dataset.theme = name; else delete document.documentElement.dataset.theme;
    store.set("sefkan_theme", name);
  }

  /* ---------- World Live Bar ---------- */
  const weatherKind = c => c === 0 ? "w0" : c < 3 ? "w1" : c === 3 ? "w3" : c < 50 ? "w45" : c >= 95 ? "w95" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "w71" : "w61";
  const weatherIcon = h => icon(weatherKind(h.code) === "w0" && h.day === 0 ? "w0n" : weatherKind(h.code));
  const hoursFromNow = w => { const now = stampOf(new Date()).slice(0, 13); return w.hours.filter(h => h.time.slice(0, 13) >= now); };
  const link = (href, inner) => `<li><a class="wl-item" href="${href}"${/^https/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a></li>`;

  function barItems(feed, weather) {
    const out = [];
    const h = weather && hoursFromNow(weather)[0];
    const w = h && link(new URL("index.html#today", ROOT).href.replace(/^https:/, "https:"), `${weatherIcon(h)}<b>${esc(t("now"))} ${h.temp}°, ${esc(t(weatherKind(h.code)).toLowerCase())}</b><span>${esc(t("rain"))} ${h.rain}% · ${esc(t("wind"))} ${h.wind} m/s · ${esc(t("forecast", { t: clock(h.time) }))}</span>`).replace(' target="_blank" rel="noopener noreferrer"', "");
    for (const x of feed.items) {
      if (x.type === "event") {
        if (over(x)) continue;
        out.push(link(safe(x.url), `${icon(x.topics[0] || "city")}<b lang="${esc(x.lang)}">${esc(x.title)}</b><span>${esc([x.venue, `${dayName(x.start.slice(0, 10))} ${clock(x.start)}`.trim(), x.free ? t("free") : ""].filter(Boolean).join(" · "))}</span>`));
      } else {
        const k = x.kind === "city_news" ? "city" : x.region === "denmark" ? "denmark" : { science: "science", nature: "nature" }[x.topic] || "world";
        out.push(link(safe(x.url), `${icon(k)}<b lang="${esc(x.lang)}">${esc(x.title)}</b><span>${x.kind === "city_news" ? esc(t("citynews")) + " · " : ""}${esc(x.source_name)}${stype(x)}</span>`));
      }
    }
    if (w) { out.unshift(w); if (out.length > 14) out.splice(Math.ceil(out.length / 2), 0, w); }
    return out;
  }

  async function bar() {
    const el = document.getElementById("world-live");
    if (!el) return;
    const [feed, weather] = await Promise.all([load("live_feed").catch(() => null), load("weather").catch(() => null)]);
    const items = barItems(feed || { items: [] }, weather);
    const fresh = feed && hoursSince(feed.updated_at) < 24;
    const paused = store.get("sefkan_live_paused") === "1";
    el.dataset.fresh = fresh ? "yes" : "no"; el.dataset.paused = paused ? "yes" : "no";
    el.setAttribute("aria-label", t("live"));
    const list = `<ul>${items.join("")}</ul>`;
    el.innerHTML = `<div class="wl-flag"><i class="wl-dot"></i><span>${fresh ? `<span class="wl-long">${esc(t("live").split(" ")[0])} </span>${esc(t("live").split(" ")[1])}` : esc(t("live"))}</span>${feed ? `<small>${esc(t("updated", { t: moment(feed.updated_at) }))}</small>` : ""}</div>
      <div class="wl-view">${items.length ? `<div class="wl-track">${list}${list.replace("<ul>", '<ul aria-hidden="true" inert>')}</div>` : `<p class="wl-none">${esc(t("none"))}</p>`}</div>
      <div class="wl-tools"><button class="wl-pause" type="button"></button><button class="wl-theme" type="button" aria-haspopup="true" aria-expanded="false" aria-label="${esc(t("theme"))}" title="${esc(t("theme"))}">${icon("theme")}</button></div>
      <div class="wl-themes" role="menu" aria-label="${esc(t("theme"))}" hidden>${THEMES.map(([id, a, b], i) => `<button type="button" role="menuitemradio" data-t="${id}" aria-checked="${theme() === id}"><i class="wl-swatch" style="--a:${a};--b:${b}"></i>${esc(t("t" + i))}</button>`).join("")}</div>`;
    const track = el.querySelector(".wl-track");
    if (track) track.style.setProperty("--wl-time", `${Math.round(track.scrollWidth / 2 / 62)}s`); // 62 px a second: calm enough to read
    const pause = el.querySelector(".wl-pause"), menu = el.querySelector(".wl-themes"), open = el.querySelector(".wl-theme");
    const label = () => { const p = el.dataset.paused === "yes"; pause.innerHTML = icon(p ? "play" : "pause"); pause.setAttribute("aria-label", t(p ? "play" : "pause")); pause.title = t(p ? "play" : "pause"); };
    label(); pause.hidden = !track;
    pause.onclick = () => { el.dataset.paused = el.dataset.paused === "yes" ? "no" : "yes"; store.set("sefkan_live_paused", el.dataset.paused === "yes" ? "1" : "0"); label(); };
    const show = on => { menu.hidden = !on; open.setAttribute("aria-expanded", String(on)); if (on) menu.querySelector('[aria-checked="true"]').focus(); };
    open.onclick = e => { e.stopPropagation(); show(menu.hidden); };
    menu.onclick = e => { const b = e.target.closest("[data-t]"); if (!b) return; setTheme(b.dataset.t); menu.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-checked", String(x === b))); show(false); open.focus(); };
    menu.onkeydown = e => {
      const all = [...menu.querySelectorAll("button")], i = all.indexOf(document.activeElement);
      if (e.key === "Escape") { show(false); open.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); }
    };
    document.onclick = e => { if (!menu.hidden && !menu.contains(e.target)) show(false); };
  }

  /* ---------- Update status, decided by age and result, never assumed ---------- */
  function judge(section, st, health) {
    const all = Object.values(st.sources), ok = all.filter(s => s.ok).length;
    const h = health?.sections?.[section];
    let state = !ok ? "unavailable" : hoursSince(st.last_success) > 24 || ok * 2 <= all.length ? "attention" : hoursSince(st.last_change) <= 24 ? "updated" : "monitoring";
    if (h?.problems?.length && hoursSince(health.checked_at) < 24 && state !== "unavailable") state = "attention";
    return { state, ok, total: all.length, checked: st.last_checked };
  }
  async function status(section) {
    try {
      const [st, health] = await Promise.all([load(`status/${section === "social" ? "city" : section}`), load("status/health").catch(() => null)]);
      const j = judge(section, st, health);
      return `<span class="lv-status" data-state="${j.state}"><strong>${esc(t("s_" + j.state))}</strong> ${esc(t("checked", { t: moment(j.checked) }))} · ${esc(t("sources", { a: j.ok, b: j.total }))}</span>`;
    } catch (_) { return `<span class="lv-status" data-state="unavailable"><strong>${esc(t("s_unavailable"))}</strong></span>`; }
  }

  /* ---------- Events ---------- */
  const datesOf = e => (e.dates || [e]).filter(d => !over(d));
  function priceOf(e) {
    if (e.status === "cancelled") return `<span class="lv-tag off">${esc(t("cancelled"))}</span>`;
    if (e.status === "sold_out") return `<span class="lv-tag off">${esc(t("soldout"))}</span>`;
    if (e.free) return `<span class="lv-tag">${esc(t("free"))}</span>`;
    return e.price ? `<span>${esc(t(e.price.min === e.price.max ? "price" : "from", { p: Math.round(e.price.min) }))}</span>` : "";
  }
  function card(e, d, rest) {
    const day = d.start.slice(0, 10), time = clock(d.start);
    return `<a class="lv-event" href="${safe(d.url)}" target="_blank" rel="noopener noreferrer"><div class="lv-date">${esc(fmt(day, { weekday: "short" }))}<b>${+day.slice(8)}</b>${esc(fmt(day, { month: "short" }))}</div>
      <div><h3 class="lv-et" lang="da">${esc(e.title)}</h3><div class="lv-meta"><span>${icon(e.topics[0])}${esc([e.venue, time].filter(Boolean).join(" · "))}</span>${priceOf(e)}${rest > 0 ? `<span>${esc(t("dates", { n: rest }))}</span>` : ""}</div>
      ${e.summary ? `<p lang="da">${esc(e.summary)}</p>` : ""}<div class="lv-src">${esc([e.address && `${e.address} ${e.city}`, e.source_name, t("verified", { d: fmt(e.last_verified, { day: "numeric", month: "short" }) })].filter(Boolean).join(" · "))}</div></div></a>`;
  }
  const TOPICS = ["music", "culture", "workshop", "community", "family", "outdoor", "sports"];
  const inRange = (day, w) => {
    const n = today(), dow = new Date(n + "T12:00Z").getUTCDay(), sat = plus(n, dow === 0 ? -1 : 6 - dow);
    return w === "today" ? day === n : w === "week" ? day <= plus(n, 6) : w === "weekend" ? day === sat || day === plus(sat, 1) : w === "all" || day === w;
  };
  const skeleton = n => `<div class="lv-grid" aria-hidden="true">${'<div class="lv-skel"></div>'.repeat(n)}</div>`;

  async function events(el) {
    const section = el.dataset.live, full = el.hasAttribute("data-full"), preset = (el.dataset.topics || "").split(",").filter(Boolean);
    const view = el._view ??= { when: "all", topic: "", free: false, q: "", n: full ? 24 : +el.dataset.limit || 6 };
    const head = async () => `<div class="lv-head"><h2 class="lv-h">${esc(t(section === "social" ? "social" : "city"))}</h2>${await status(section)}</div>`;
    if (!el.innerHTML) el.innerHTML = skeleton(full ? 6 : 3);
    let data;
    try { data = (await load("city_events")).events; } catch (_) { el.innerHTML = `${await head()}<p class="lv-note" role="alert">${esc(t("error"))}</p>`; return; }
    const base = data.filter(e => (!preset.length || e.topics.some(x => preset.includes(x))) && (full || (!e.topics.includes("service") && e.status === "scheduled")) && datesOf(e).length);
    const chip = (name, value, text, on) => `<button class="lv-chip" type="button" data-set="${name}" data-v="${value}" aria-pressed="${on}">${text}</button>`;
    const tools = full ? `<div class="lv-tools">
      <div class="lv-chips" role="group" aria-label="${esc(t("when"))}">${["all", "today", "week", "weekend"].map(w => chip("when", w, esc(t(w)), view.when === w)).join("")}</div>
      <div class="lv-days" role="group" aria-label="${esc(t("day"))}">${Array.from({ length: 14 }, (_, i) => { const d = plus(today(), i), n = base.filter(e => datesOf(e).some(x => x.start.slice(0, 10) === d)).length; return `<button class="lv-day" type="button" data-set="when" data-v="${d}" aria-pressed="${view.when === d}"${n ? "" : " disabled"}><span>${esc(fmt(d, { weekday: "short" }))}</span><b>${+d.slice(8)}</b><span>${n || "–"}</span><span class="lv-sr">: ${esc(fmt(d, { weekday: "long", day: "numeric", month: "long" }))}, ${esc(t("results", { n }))}</span></button>`; }).join("")}</div>
      <div class="lv-chips" role="group" aria-label="${esc(t("what"))}">${chip("topic", "", esc(t("any")), !view.topic)}${TOPICS.filter(x => !preset.length || preset.includes(x) || base.some(e => e.topics.includes(x))).map(x => chip("topic", x, `${esc(t(x))} <small>${base.filter(e => e.topics.includes(x)).length}</small>`, view.topic === x)).join("")}${chip("free", "1", esc(t("free")), view.free)}</div>
      <input class="lv-find" type="search" placeholder="${esc(t("find"))}" aria-label="${esc(t("find"))}" value="${esc(view.q)}" /></div>` : "";
    el.innerHTML = `${await head()}${tools}<div class="lv-out"></div>`;
    const out = el.querySelector(".lv-out");
    const draw = () => {
      const q = view.q.trim().toLocaleLowerCase("da-DK");
      const hits = base.filter(e => (!view.topic || e.topics.includes(view.topic)) && (!view.free || e.free) && (!q || `${e.title} ${e.venue} ${e.city} ${e.summary} ${e.source_name}`.toLocaleLowerCase("da-DK").includes(q)))
        .map(e => { const ds = datesOf(e), d = ds.find(x => inRange(x.start.slice(0, 10), view.when)); return d && { e, d, rest: ds.length - 1 }; }).filter(Boolean)
        .sort((a, b) => a.d.start.localeCompare(b.d.start));
      // On short lists no organiser takes more than a third of the places.
      const used = {}, few = full ? hits : hits.filter(h => (used[h.e.source] = (used[h.e.source] || 0) + 1) <= Math.ceil(view.n / 3));
      out.innerHTML = few.length ? `${full ? `<p class="lv-src" role="status" style="margin:0 0 10px">${esc(t("results", { n: hits.length }))}</p>` : ""}<div class="lv-grid">${few.slice(0, view.n).map(h => card(h.e, h.d, h.rest)).join("")}</div>
        ${full && hits.length > view.n ? `<button class="lv-chip lv-more" type="button">${esc(t("more"))}</button>` : ""}${full ? "" : `<a class="lv-link" href="${new URL(section === "social" ? "dating/" : "copenhagen/", ROOT).href}">${esc(t("every"))}</a>`}` : `<p class="lv-note" role="status">${esc(t("empty"))}</p>`;
      const more = out.querySelector(".lv-more");
      if (more) more.onclick = () => { const at = view.n; view.n += 24; draw(); out.querySelectorAll(".lv-event")[at]?.focus(); };
    };
    el.onclick = e => {
      const b = e.target.closest("[data-set]");
      if (!b) return;
      if (b.dataset.set === "free") view.free = !view.free; else view[b.dataset.set] = b.dataset.v;
      view.n = 24;
      el.querySelectorAll("[data-set]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.set === "free" ? view.free : view[x.dataset.set] === x.dataset.v)));
      draw();
    };
    const find = el.querySelector(".lv-find");
    if (find) find.oninput = () => { view.q = find.value; view.n = 24; draw(); };
    draw();
  }

  /* ---------- News and weather ---------- */
  // Publisher type next to the name, so a press release is never mistaken for independent reporting.
  const stype = x => x.stype && x.stype !== "journalism" && WORDS[lang()]["st_" + x.stype] ? ` · <em class="lv-st">${esc(t("st_" + x.stype))}</em>` : "";
  const newsList = items => `<ul class="lv-news">${items.map(x => `<li><a href="${safe(x.url)}" target="_blank" rel="noopener noreferrer">${icon({ science: "science", nature: "nature", culture: "culture", city: "city", people: "people" }[x.topic] || "world")}<div><strong lang="${esc(x.lang)}">${esc(x.title)}</strong><span>${x.kind === "city_news" ? esc(t("citynews")) + " · " : ""}${esc(x.source_name)}${stype(x)} · ${esc(fmt(x.published.slice(0, 10), { day: "numeric", month: "short" }))}</span></div></a></li>`).join("")}</ul>`;
  const mix = (items, n, each) => { const used = {}; return items.filter(x => (used[x.source] = (used[x.source] || 0) + 1) <= each).slice(0, n); };
  function weatherPanel(w) {
    const hours = hoursFromNow(w), now = hours[0];
    if (!now) return `<div class="lv-weather"><h3>${esc(t("weather"))}</h3><p>${esc(t("s_unavailable"))}</p></div>`;
    const next = [2, 4, 6, 9, 12, 15].map(i => hours[i]).filter(Boolean);
    return `<div class="lv-weather"><h3>${esc(t("weather"))}</h3><div class="lv-now">${weatherIcon(now)}<b>${now.temp}°</b><div>${esc(t(weatherKind(now.code)))}<br>${esc(t("rain"))} ${now.rain}%<br>${esc(t("wind"))} ${now.wind} m/s</div></div>
      <p class="lv-src">${esc(t("forecast", { t: `${dayName(now.time.slice(0, 10))} ${clock(now.time)}` }))}</p>
      <div class="lv-hours">${next.map(h => `<div><span>${clock(h.time)}</span>${weatherIcon(h)}<b>${h.temp}°</b><span>${h.rain}%</span></div>`).join("")}</div>
      <table class="lv-week"><tbody>${w.days.filter(d => d.date > today()).slice(0, 5).map(d => `<tr><th scope="row">${esc(dayName(d.date))}</th><td>${icon(weatherKind(d.code))} ${esc(t(weatherKind(d.code)))} <span>${d.rain}%</span></td><td>${d.max}° <span>${d.min}°</span></td></tr>`).join("")}</tbody></table>
      <p class="lv-src">${t("srcnote", { s: `<a href="${safe(w.source_url)}" target="_blank" rel="noopener noreferrer">${esc(w.source_name)}</a> (CC BY 4.0)`, t: esc(moment(w.updated_at)) })}</p></div>`;
  }
  async function world(el) {
    if (!el.innerHTML) el.innerHTML = skeleton(3);
    const [news, weather, s] = await Promise.all([load("news").catch(() => null), load("weather").catch(() => null), status("news")]);
    const pick = r => mix((news?.items || []).filter(x => x.region === r), 6, 2);
    const col = (k, r) => { const list = pick(r); return `<section><h3>${esc(t(k))}</h3>${list.length ? newsList(list) : `<p class="lv-note">${esc(t("none"))}</p>`}</section>`; };
    el.innerHTML = `<div class="lv-today"><div><div class="lv-head">${s}</div>${news ? `<div class="lv-cols">${col("world", "world")}${col("denmark", "denmark")}</div><p class="lv-note lv-sthelp">${esc(t("st_help"))}</p>` : `<p class="lv-note" role="alert">${esc(t("error"))}</p>`}</div>${weather ? weatherPanel(weather) : `<div class="lv-weather"><h3>${esc(t("weather"))}</h3><p>${esc(t("s_unavailable"))}</p></div>`}</div>`;
  }
  async function health(el) {
    const h = await load("status/health").catch(() => null);
    const rows = await Promise.all(["city", "social", "news", "weather"].map(async k => {
      const st = await load(`status/${k === "social" ? "city" : k}`).catch(() => null);
      if (!st) return `<tr><th scope="row">${esc(t("h_" + k))}</th><td colspan="5">${esc(t("s_unavailable"))}</td></tr>`;
      const j = judge(k, st, h), bad = Object.values(st.sources).filter(s => !s.ok).map(s => s.name);
      const n = k === "weather" ? "–" : k === "social" ? h?.sections?.social?.counts?.new ?? "–" : st.counts.new;
      return `<tr><th scope="row">${esc(t("h_" + k))}</th><td><span class="lv-status" data-state="${j.state}"><strong>${esc(t("s_" + j.state))}</strong></span></td><td>${esc(moment(st.last_checked))}</td><td>${esc(st.last_change ? moment(st.last_change) : "–")}</td><td>${esc(n)}</td><td>${esc(bad.join(", ") || t("nofail"))}</td></tr>`;
    }));
    el.innerHTML = `<h2 class="lv-title" style="margin-bottom:16px">${esc(t("health"))}</h2><div class="lv-scroll" tabindex="0" role="region" aria-label="${esc(t("health"))}"><table class="lv-health"><thead><tr>${["section", "state", "last", "change", "fresh", "failed"].map(k => `<th scope="col">${esc(t(k))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  }

  /* ---------- Home index: one living line for news, weather and activities ---------- */
  async function lines() {
    const at = k => document.querySelector(`[data-now="${k}"]`);
    if (!at("news")) return;
    const [feed, weather] = await Promise.all([load("live_feed").catch(() => null), load("weather").catch(() => null)]);
    const items = feed?.items || [], put = (k, html) => { at(k).innerHTML = html; };
    const says = x => `<span lang="${esc(x.lang)}" translate="no">${esc(x.title)}</span>`;
    const news = items.filter(x => x.type !== "event"), near = news.find(x => x.region === (lang() === "da" ? "denmark" : "world")) || news[0];
    put("news", near ? says(near) : "");
    const e = items.find(x => x.type === "event" && !over(x));
    put("event", e ? `${says(e)}<span class="ix-when">${esc(`${dayName(e.start.slice(0, 10))} ${clock(e.start)}`.trim())}</span>` : "");
    const h = weather && hoursFromNow(weather)[0];
    put("weather", h ? esc(`${h.temp}°, ${t(weatherKind(h.code)).toLowerCase()}`) : "");
  }

  const DRAW = { city: events, social: events, world, health };
  // Blocks far down the page are drawn when they come near the viewport, so their data never delays the first screen.
  const drawn = new WeakSet();
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); drawn.add(e.target); DRAW[e.target.dataset.live]?.(e.target);
  }), { rootMargin: "700px 0px" }) : null;
  const render = () => { bar(); lines(); document.querySelectorAll("[data-live]").forEach(el => { if (!io || drawn.has(el)) DRAW[el.dataset.live]?.(el); else io.observe(el); }); };
  window.SefkanLive = { load };
  let shown = lang();
  new MutationObserver(() => { if (lang() !== shown) { shown = lang(); render(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
})();
