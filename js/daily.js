/* My Day in the Nordics — static, privacy-first dashboard.
   Reads only published JSON in /data. Nothing is invented: when a city has no
   verified listings we link its official calendars instead. Preferences and
   favourites live in localStorage only. */
(function () {
  "use strict";

  // ---- i18n ---------------------------------------------------------------
  // da/en/tr are complete. sv/no/fi/de/nl are prepared: they fall back to English
  // until a human-checked translation is added (no unverified machine translation).
  var STR = {
    en: {
      nav_home: "Home", nav_cph: "Copenhagen", nav_radar: "Radar", nav_well: "Well-being",
      kicker: "Europe & the Nordics · daily", title: "My day in the Nordics", skip: "Skip to content",
      lead: "The weather, what's on today and this weekend, good news, practical help and places to meet people — only from open sources, with links and timestamps. Nothing is invented.",
      city: "City", search: "Search", search_ph: "Search events, news and guides…",
      q_wx: "What's the weather like?", wx: "Weather", loading: "Loading…",
      q_ev: "What's happening today?", ev: "Today & this weekend",
      today_t: "Today", weekend_t: "Weekend", free_t: "Free", saved_t: "Saved",
      q_gn: "What's good to know?", gn: "Good news",
      q_me: "How am I doing today?", me: "Learn something · look after yourself",
      q_dir: "Who can I meet, and where do I find help?", dir: "City guide",
      dir_note: "Links go to official or established non-profit sources. Descriptions are short summaries — follow the link for current information. We do not replace any authority.",
      foot: "Sources and freshness:", registry: "Source registry", privacy: "Favourites and choices are stored only in your own browser.",
      all: "All", at: "at", now: "Now", wind: "wind", rain: "rain", updated: "updated",
      no_events: "No verified events match right now.",
      no_saved: "You haven't saved anything yet. Tap ☆ on an event.",
      not_collected: "We don't collect listings for {c} yet, so we show none rather than guess. Today's programme is on the official calendars:",
      cal: "Add to calendar", save: "Save", source: "Source",
      wx_none: "No forecast stored for this city yet. It is fetched from Open-Meteo every three hours.",
      gn_none: "No good-news items right now.",
      kind_title: "Small kindness for today", ex_title: "A practice to try",
      more_mind: "Human Mind library", more_well: "Well-being guide", more_tools: "Mental toolbox",
      lang_note: "Shown in English — not yet verified in this language.",
      sec_everyday: "Everyday Europe", sec_learn: "Libraries & learning", sec_repair: "Repair & reuse", sec_meet: "Meet your city",
      events_src: "events", news_src: "news", wx_src: "weather",
      ongoing: "ongoing", free: "free"
    },
    da: {
      nav_home: "Forside", nav_cph: "København", nav_radar: "Radar", nav_well: "Trivsel",
      kicker: "Europa & Norden · dagligt", title: "Min dag i Norden", skip: "Spring til indhold",
      lead: "Vejret, hvad der sker i dag og i weekenden, gode nyheder, praktisk hjælp og steder at møde mennesker — kun med åbne kilder, links og tidsstempler. Intet er opfundet.",
      city: "By", search: "Søg", search_ph: "Søg i begivenheder, nyheder og guider…",
      q_wx: "Hvordan bliver vejret?", wx: "Vejr", loading: "Henter…",
      q_ev: "Hvad sker der i dag?", ev: "I dag og i weekenden",
      today_t: "I dag", weekend_t: "Weekend", free_t: "Gratis", saved_t: "Gemte",
      q_gn: "Hvad er godt at vide?", gn: "Gode nyheder",
      q_me: "Hvordan har jeg det i dag?", me: "Lær noget · pas på dig selv",
      q_dir: "Hvem kan jeg møde, og hvor finder jeg hjælp?", dir: "Byens guide",
      dir_note: "Links går til officielle eller etablerede non-profit kilder. Beskrivelserne er korte resuméer — følg linket for den gældende information. Vi erstatter ingen myndighed.",
      foot: "Kilder og opdatering:", registry: "Kilderegister", privacy: "Favoritter og valg gemmes kun i din egen browser.",
      all: "Alle", at: "kl.", now: "Nu", wind: "vind", rain: "regn", updated: "opdateret",
      no_events: "Ingen verificerede begivenheder passer lige nu.",
      no_saved: "Du har ikke gemt noget endnu. Tryk ☆ ved en begivenhed.",
      not_collected: "Vi indsamler endnu ikke begivenheder for {c}, så vi viser ingen frem for at gætte. Dagens program findes i de officielle kalendere:",
      cal: "Føj til kalender", save: "Gem", source: "Kilde",
      wx_none: "Ingen prognose gemt for denne by endnu. Den hentes fra Open-Meteo hver tredje time.",
      gn_none: "Ingen gode nyheder lige nu.",
      kind_title: "Dagens lille venlighed", ex_title: "En øvelse at prøve",
      more_mind: "Human Mind-biblioteket", more_well: "Trivselsguide", more_tools: "Mental værktøjskasse",
      lang_note: "Vist på engelsk — endnu ikke verificeret på dansk.",
      sec_everyday: "Hverdag i Europa", sec_learn: "Biblioteker & læring", sec_repair: "Reparation & genbrug", sec_meet: "Mød din by",
      events_src: "begivenheder", news_src: "nyheder", wx_src: "vejr",
      ongoing: "i gang", free: "gratis"
    },
    tr: {
      nav_home: "Ana sayfa", nav_cph: "Kopenhag", nav_radar: "Radar", nav_well: "İyi Oluş",
      kicker: "Avrupa & İskandinavya · günlük", title: "Kuzey'de günüm", skip: "İçeriğe geç",
      lead: "Hava durumu, bugün ve hafta sonu neler var, iyi haberler, pratik yardım ve insanlarla tanışma yerleri — yalnızca açık kaynaklardan, bağlantı ve zaman damgasıyla. Hiçbir şey uydurulmaz.",
      city: "Şehir", search: "Ara", search_ph: "Etkinlik, haber ve rehberlerde ara…",
      q_wx: "Hava nasıl olacak?", wx: "Hava", loading: "Yükleniyor…",
      q_ev: "Bugün neler oluyor?", ev: "Bugün ve hafta sonu",
      today_t: "Bugün", weekend_t: "Hafta sonu", free_t: "Ücretsiz", saved_t: "Kaydedilenler",
      q_gn: "Bilmeye değer ne var?", gn: "İyi haberler",
      q_me: "Bugün nasılım?", me: "Bir şey öğren · kendine iyi bak",
      q_dir: "Kimlerle tanışabilirim, yardımı nerede bulurum?", dir: "Şehir rehberi",
      dir_note: "Bağlantılar resmi veya köklü kâr amacı gütmeyen kaynaklara gider. Açıklamalar kısa özetlerdir — güncel bilgi için bağlantıyı izleyin. Hiçbir resmi kurumun yerini tutmayız.",
      foot: "Kaynaklar ve güncellik:", registry: "Kaynak kaydı", privacy: "Favoriler ve seçimler yalnızca kendi tarayıcınızda saklanır.",
      all: "Tümü", at: "saat", now: "Şimdi", wind: "rüzgâr", rain: "yağış", updated: "güncellendi",
      no_events: "Şu an eşleşen doğrulanmış etkinlik yok.",
      no_saved: "Henüz bir şey kaydetmediniz. Bir etkinlikte ☆'a dokunun.",
      not_collected: "{c} için henüz etkinlik toplamıyoruz; tahmin etmek yerine hiçbirini göstermiyoruz. Günün programı resmi takvimlerde:",
      cal: "Takvime ekle", save: "Kaydet", source: "Kaynak",
      wx_none: "Bu şehir için henüz kayıtlı tahmin yok. Open-Meteo'dan üç saatte bir alınır.",
      gn_none: "Şu an iyi haber yok.",
      kind_title: "Bugünün küçük iyiliği", ex_title: "Denenecek bir alıştırma",
      more_mind: "İnsan Zihni kütüphanesi", more_well: "İyi Oluş rehberi", more_tools: "Zihinsel alet çantası",
      lang_note: "İngilizce gösteriliyor — bu dilde henüz doğrulanmadı.",
      sec_everyday: "Gündelik Avrupa", sec_learn: "Kütüphaneler & öğrenme", sec_repair: "Tamir & yeniden kullanım", sec_meet: "Şehrinle tanış",
      events_src: "etkinlik", news_src: "haber", wx_src: "hava",
      ongoing: "sürüyor", free: "ücretsiz"
    }
  };
  ["sv", "no", "fi", "de", "nl"].forEach(function (l) { STR[l] = {}; });
  var LOCALE = { da: "da-DK", en: "en-GB", tr: "tr-TR", sv: "sv-SE", no: "nb-NO", fi: "fi-FI", de: "de-DE", nl: "nl-NL" };

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function rawLang() { try { return localStorage.getItem("sefkan_lang"); } catch (e) { return null; } }
  var lang = STR[document.documentElement.lang] ? document.documentElement.lang : "en"; // settled in the page head
  function t(k) { return (STR[lang] && STR[lang][k]) || STR.en[k] || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : "#"; }
  function $(id) { return document.getElementById(id); }

  // ---- state --------------------------------------------------------------
  var prefs = store("sefkan_daily_prefs") || {};
  var state = { city: prefs.city || "copenhagen", when: "today", topic: "all", section: prefs.section || "everyday", q: "" };
  var favs = store("sefkan_daily_favs") || {};
  var D = {};

  function get(path) {
    return fetch("./data/" + path, { cache: "no-cache", signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  // ---- time helpers (city time zone) --------------------------------------
  function cityTz() { var c = curCity(); return (c && c.tz) || "Europe/Copenhagen"; }
  function ymd(d, tz) { return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
  function addDays(s, n) { var d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function weekendDays(today) {
    var dow = new Date(today + "T12:00:00Z").getUTCDay(); // 0 Sun
    if (dow === 0) return [today];
    if (dow === 6) return [today, addDays(today, 1)];
    var toSat = 6 - dow; return [addDays(today, toSat - 1), addDays(today, toSat), addDays(today, toSat + 1)]; // Fri–Sun
  }
  function fmtTime(iso) { return iso && iso.length > 10 ? iso.slice(11, 16) : ""; }
  function fmtDay(s) { return new Intl.DateTimeFormat(LOCALE[lang] || "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(s.slice(0, 10) + "T12:00:00Z")); }
  function fmtStamp(iso) { if (!iso) return "—"; var d = new Date(iso); if (isNaN(d)) return esc(iso); return new Intl.DateTimeFormat(LOCALE[lang] || "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Copenhagen" }).format(d); }

  function curCity() { return ((D.cities && D.cities.cities) || []).filter(function (c) { return c.id === state.city; })[0]; }
  function cityName(c) { return (c.name && (c.name[lang] || c.name.en)) || c.id; }

  // ---- weather ------------------------------------------------------------
  var WMO = { 0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️", 51: "🌦️", 53: "🌦️", 55: "🌧️", 56: "🌧️", 57: "🌧️", 61: "🌧️", 63: "🌧️", 65: "🌧️", 66: "🌧️", 67: "🌧️", 71: "🌨️", 73: "🌨️", 75: "❄️", 77: "🌨️", 80: "🌦️", 81: "🌧️", 82: "⛈️", 85: "🌨️", 86: "❄️", 95: "⛈️", 96: "⛈️", 99: "⛈️" };
  function icon(c) { return WMO[c] || "·"; }
  function renderWeather() {
    var box = $("wx"), w = D.ewx && D.ewx.cities && D.ewx.cities[state.city], days = null, now = null, stamp = D.ewx && D.ewx.updated_at;
    if (w) { now = w.now; days = w.days; }
    else if (state.city === "copenhagen" && D.cwx && D.cwx.days) { days = D.cwx.days.map(function (d) { return { date: d.date, code: d.code, max: Math.round(d.max), min: Math.round(d.min), rain: d.rain }; }); stamp = D.cwx.updated_at; }
    if (!days || !days.length) { box.innerHTML = '<p class="empty">' + esc(t("wx_none")) + "</p>"; return; }
    var today = ymd(new Date(), cityTz());
    days = days.filter(function (d) { return d.date >= today; }).slice(0, 4);
    if (!days.length || days[0].date !== today) { box.innerHTML = '<p class="empty">' + esc(t("wx_none")) + "</p>"; return; } // the stored forecast has run out
    if (now && now.time.slice(0, 10) !== today) now = null;
    var h = "";
    if (now) h += '<div class="wx-now"><span class="wx-temp">' + esc(now.temp) + '°</span><span>' + icon(now.code) + " " + esc(Date.now() - Date.parse(stamp) < 90 * 60e3 ? t("now") : t("at") + " " + fmtTime(now.time)) + " · " + esc(t("wind")) + " " + esc(now.wind) + " m/s</span></div>";
    else if (days[0]) h += '<div class="wx-now"><span class="wx-temp">' + esc(days[0].max) + '°</span><span>' + icon(days[0].code) + " " + esc(days[0].min) + "° / " + esc(days[0].max) + "°</span></div>";
    h += '<div class="wx-days">' + days.map(function (d) {
      return '<div class="wx-day"><b>' + esc(fmtDay(d.date)) + "</b>" + icon(d.code) + "<br>" + esc(d.min) + "° / " + esc(d.max) + "°" + (d.rain != null ? "<br><small>" + esc(t("rain")) + " " + esc(d.rain) + "%</small>" : "") + "</div>";
    }).join("") + "</div>";
    h += '<p class="meta">Open-Meteo (CC BY 4.0) · ' + esc(t("updated")) + " " + fmtStamp(stamp) + "</p>";
    box.innerHTML = h;
  }

  // ---- events -------------------------------------------------------------
  function evKey(e) { return e.id || e.url; }
  function matchesQ(txt) { return !state.q || txt.toLowerCase().indexOf(state.q) >= 0; }
  function eventsFor(days) {
    var now = new Date();
    return ((D.ev && D.ev.events) || []).filter(function (e) {
      if (!e.start || /cancel/i.test(e.status || "")) return false;
      var s = e.start.slice(0, 10), en = (e.end || e.start).slice(0, 10);
      if (e.end && new Date(e.end) < now) return false;
      if (!e.end && e.start.length > 10 && new Date(e.start) < new Date(now.getTime() - 3 * 3600e3)) return false;
      return days.some(function (d) { return d >= s && d <= en; });
    });
  }
  function ics(e) {
    function z(iso) { var d = new Date(iso); return isNaN(d) ? null : d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
    var st = z(e.start), en = e.end ? z(e.end) : null;
    if (!st) return;
    if (!en) en = z(new Date(new Date(e.start).getTime() + 2 * 3600e3).toISOString());
    var clean = function (s) { return String(s || "").replace(/[\\;,]/g, function (c) { return "\\" + c; }).replace(/\r?\n/g, " "); };
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//sefkanarikan.dk//daily//EN", "BEGIN:VEVENT",
      "UID:" + clean(evKey(e)) + "@sefkanarikan.dk", "DTSTAMP:" + z(new Date().toISOString()), "DTSTART:" + st, "DTEND:" + en,
      "SUMMARY:" + clean(e.title), "LOCATION:" + clean([e.venue, e.address].filter(Boolean).join(", ")), "URL:" + clean(e.url),
      "DESCRIPTION:" + clean((e.summary || "") + " — " + (e.source_name || "")), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    a.download = (e.title || "event").replace(/[^\w\- ]+/g, "").slice(0, 40).trim() + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function price(p) {
    if (!p) return "";
    if (typeof p === "string") return p;
    if (typeof p === "object" && p.min != null) { var c = p.currency || ""; return (p.max != null && p.max !== p.min ? Math.round(p.min) + "–" + Math.round(p.max) : Math.round(p.min)) + " " + c; }
    return "";
  }
  var shown = {};
  function renderEvents() {
    var box = $("ev"), c = curCity();
    $("topics").hidden = state.city !== "copenhagen";
    if (!c) { box.innerHTML = ""; return; }
    if (state.when !== "saved" && c.events_source !== "collected") {
      box.innerHTML = '<p class="note">' + esc(t("not_collected").replace("{c}", cityName(c))) + '</p><ul class="list">' +
        (c.calendars || []).map(function (k) { return '<li><span class="when">↗</span><div class="body"><a class="t" href="' + esc(safeUrl(k.url)) + '" target="_blank" rel="noopener">' + esc(k.name) + "</a></div></li>"; }).join("") + "</ul>";
      return;
    }
    var today = ymd(new Date(), cityTz()), list;
    if (state.when === "saved") list = Object.keys(favs).map(function (k) { return favs[k]; });
    else {
      list = eventsFor(state.when === "weekend" ? weekendDays(today) : [today]);
      if (state.when === "free") list = list.filter(function (e) { return e.free === true; });
      if (state.topic !== "all") list = list.filter(function (e) { return (e.topics || []).indexOf(state.topic) >= 0; });
    }
    list = list.filter(function (e) { return matchesQ([e.title, e.summary, e.venue, e.source_name].join(" ")); })
      .sort(function (a, b) { return (a.start || "").localeCompare(b.start || ""); }).slice(0, 25);
    if (!list.length) { box.innerHTML = '<p class="empty">' + esc(t(state.when === "saved" ? "no_saved" : "no_events")) + "</p>"; return; }
    shown = {};
    box.innerHTML = '<ul class="list">' + list.map(function (e) {
      var k = evKey(e); shown[k] = e;
      var day = e.start.slice(0, 10), multi = e.end && e.end.slice(0, 10) > day;
      var when = state.when === "today" ? (multi && day < today ? t("ongoing") : fmtTime(e.start) || t("today_t")) : fmtDay(e.start);
      return '<li><span class="when">' + esc(when) + '</span><div class="body"><a class="t" href="' + esc(safeUrl(e.url)) + '" target="_blank" rel="noopener" lang="da">' + esc(e.title) + "</a>" +
        "<small>" + esc([e.venue, e.free === true ? t("free") : price(e.price)].filter(Boolean).join(" · ")) + "</small>" +
        "<small>" + esc(t("source")) + ": " + esc(e.source_name || e.source) + (e.last_verified ? " · ✓ " + esc(e.last_verified) : "") + "</small>" +
        '<button class="ics" data-ics="' + esc(k) + '">' + esc(t("cal")) + "</button></div>" +
        '<button class="fav" data-fav="' + esc(k) + '" aria-pressed="' + (favs[k] ? "true" : "false") + '" aria-label="' + esc(t("save")) + '">' + (favs[k] ? "★" : "☆") + "</button></li>";
    }).join("") + "</ul>";
  }
  function renderTopics() {
    var counts = {};
    ((D.ev && D.ev.events) || []).forEach(function (e) { (e.topics || []).forEach(function (x) { counts[x] = (counts[x] || 0) + 1; }); });
    var tops = ["all"].concat(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 8));
    $("topics").innerHTML = tops.map(function (x) { return '<button class="chip small" data-topic="' + esc(x) + '" aria-pressed="' + (state.topic === x) + '">' + esc(x === "all" ? t("all") : x) + "</button>"; }).join("");
  }

  // ---- good news ----------------------------------------------------------
  function renderNews() {
    var c = curCity(), dk = c && c.country === "DK";
    var items = ((D.news && D.news.items) || []).filter(function (n) { return n.kind === "good_news" && /^https:/.test(n.url) && matchesQ(n.title + " " + n.source_name); });
    items.sort(function (a, b) { var ra = dk && a.region === "denmark" ? 1 : 0, rb = dk && b.region === "denmark" ? 1 : 0; return rb - ra || (b.published || "").localeCompare(a.published || ""); });
    items = items.slice(0, 6);
    $("gn").innerHTML = items.length ? '<ul class="list">' + items.map(function (n) {
      return '<li><span class="when">' + esc(fmtDay(n.published || "")) + '</span><div class="body"><a class="t" href="' + esc(n.url) + '" target="_blank" rel="noopener" lang="' + esc(n.lang || "en") + '">' + esc(n.title) + "</a><small>" + esc(n.source_name) + " · " + esc(n.topic || "") + "</small></div></li>";
    }).join("") + '</ul><p class="meta">' + esc(t("updated")) + " " + fmtStamp(D.news.updated_at) + "</p>" : '<p class="empty">' + esc(t("gn_none")) + "</p>";
  }

  // ---- learn & well-being -------------------------------------------------
  function dayIndex(n) { var d = ymd(new Date(), "Europe/Copenhagen").replace(/-/g, ""); return n ? parseInt(d, 10) % n : 0; }
  function pick(o, base) { var v = o[base + "_" + lang] || o[lang]; return v ? { v: v, fb: false } : { v: o[base + "_en"] || o.en, fb: true }; }
  function renderMe() {
    var h = "", note = false;
    var kp = (D.well && D.well.kindness_prompts) || [];
    if (kp.length) { var k = kp[dayIndex(kp.length)], kv = pick(k, ""); note = note || kv.fb; h += '<p class="q" style="margin-top:8px">' + esc(t("kind_title")) + '</p><p lang="' + (kv.fb ? "en" : lang) + '">' + esc(kv.v) + "</p>"; }
    var ex = (D.mind && D.mind.exercises) || [];
    if (ex.length) {
      var x = ex[dayIndex(ex.length)], xt = pick(x, "title"), xs = pick(x, "steps");
      note = note || xt.fb;
      var steps = Array.isArray(xs.v) ? xs.v : String(xs.v || "").match(/[^.]+[.]["”]?\s*/g) || [];
      h += '<p class="q" style="margin-top:14px">' + esc(t("ex_title")) + '</p><p lang="' + (xt.fb ? "en" : lang) + '"><b>' + esc(xt.v) + "</b> · " + esc(x.duration || "") + "</p>" +
        (steps.length ? '<ol style="margin:6px 0 0 18px;font-size:.9rem">' + steps.slice(0, 4).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" : "") +
        (x.source_url ? '<p class="meta"><a href="' + esc(safeUrl(x.source_url)) + '" target="_blank" rel="noopener">' + esc(t("source")) + "</a></p>" : "");
    }
    if (note && lang !== "en") h += '<p class="meta">' + esc(t("lang_note")) + "</p>";
    h += '<p class="meta"><a href="./mind.html">' + esc(t("more_mind")) + '</a> · <a href="./wellbeing.html">' + esc(t("more_well")) + '</a> · <a href="./toolbox.html">' + esc(t("more_tools")) + "</a></p>";
    $("me").innerHTML = h;
  }

  // ---- directory ----------------------------------------------------------
  function renderDir() {
    var c = curCity(), secs = (D.dir && D.dir.sections) || {};
    $("dir-tabs").innerHTML = Object.keys(secs).map(function (s) { return '<button class="chip small" data-sec="' + s + '" aria-pressed="' + (state.section === s) + '">' + esc(t("sec_" + s)) + "</button>"; }).join("");
    var scopes = c ? [c.id, c.country, "EU"] : ["EU"];
    var items = ((D.dir && D.dir.entries) || []).filter(function (e) { return (state.q ? true : e.section === state.section) && scopes.indexOf(e.scope) >= 0; })
      .filter(function (e) { var d = e.desc || {}; return matchesQ([e.name, d.en, d[lang]].join(" ")); })
      .sort(function (a, b) { return scopes.indexOf(a.scope) - scopes.indexOf(b.scope); });
    $("dir").innerHTML = items.map(function (e) {
      var d = e.desc || {}; return '<a href="' + esc(safeUrl(e.url)) + '" target="_blank" rel="noopener"><em>' + esc(e.kind) + " · " + esc(e.scope === "EU" ? "EU" : e.scope.length === 2 ? e.scope : cityName(c)) + "</em><b>" + esc(e.name) + "</b><span>" + esc(d[lang] || d.en) + "</span></a>";
    }).join("") || '<p class="empty">' + esc(t("no_events")) + "</p>";
  }

  // ---- chrome -------------------------------------------------------------
  function renderCities() {
    $("cities").innerHTML = ((D.cities && D.cities.cities) || []).map(function (c) { return '<button class="chip" data-city="' + c.id + '" aria-pressed="' + (state.city === c.id) + '">' + esc(cityName(c)) + "</button>"; }).join("");
  }
  function applyText() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    document.querySelectorAll("[data-tp]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-tp")); });
    document.querySelectorAll(".lang-btn").forEach(function (b) { var on = b.dataset.lang === lang; b.classList.toggle("active", on); b.setAttribute("aria-pressed", String(on)); });
    document.title = t("title") + " — Sefkan Arıkan";
    var c = curCity();
    $("today").textContent = new Intl.DateTimeFormat(LOCALE[lang] || "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: cityTz() }).format(new Date()) + (c ? " · " + cityName(c) : "");
    $("fresh").textContent = t("events_src") + " " + fmtStamp(D.ev && D.ev.updated_at) + " · " + t("news_src") + " " + fmtStamp(D.news && D.news.updated_at) + " · " + t("wx_src") + " " + fmtStamp((D.ewx && D.ewx.updated_at) || (D.cwx && D.cwx.updated_at));
  }
  function renderAll() { applyText(); renderCities(); renderTopics(); renderWeather(); renderEvents(); renderNews(); renderMe(); renderDir(); }
  function savePrefs() { store("sefkan_daily_prefs", { city: state.city, section: state.section }); }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.lang) { lang = b.dataset.lang; try { localStorage.setItem("sefkan_lang", lang); } catch (e) {} renderAll(); }
    else if (b.dataset.city) { state.city = b.dataset.city; savePrefs(); renderAll(); }
    else if (b.dataset.when) { state.when = b.dataset.when; document.querySelectorAll("#ev-tabs .chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderEvents(); }
    else if (b.dataset.topic) { state.topic = b.dataset.topic; renderTopics(); renderEvents(); }
    else if (b.dataset.sec) { state.section = b.dataset.sec; savePrefs(); renderDir(); }
    else if (b.dataset.fav) { var k = b.dataset.fav; if (favs[k]) delete favs[k]; else if (shown[k]) favs[k] = shown[k]; store("sefkan_daily_favs", favs); renderEvents(); }
    else if (b.dataset.ics) { var e = shown[b.dataset.ics]; if (e) ics(e); }
  });
  var qt; $("q").addEventListener("input", function (e) { clearTimeout(qt); qt = setTimeout(function () { state.q = e.target.value.trim().toLowerCase(); renderEvents(); renderNews(); renderDir(); }, 150); });

  Promise.all([get("europe/cities.json"), get("europe/directory.json"), get("europe/weather.json"), get("weather.json"), get("city_events.json"), get("news.json"), get("wellbeing_library.json"), get("human_mind_library.json")])
    .then(function (r) {
      D = { cities: r[0], dir: r[1], ewx: r[2], cwx: r[3], ev: r[4], news: r[5], well: r[6], mind: r[7] };
      if (!curCity()) state.city = "copenhagen";
      renderAll();
    });
})();
