/* "Your day" on the home page — a personal summary that needs no account.
   City, interests and saved events are read from the same local settings as daily.html
   (sefkan_daily_prefs, sefkan_daily_favs). Only published, verified data is shown; ended events never are.
   Loads after the page is idle so it never delays the first paint. */
(function () {
  "use strict";
  var root = document.getElementById("my-day");
  if (!root) return;

  var S = {
    en: { kicker: "Your day", morning: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good night",
      interests: "Your interests", int_help: "Choose what you'd like to see first. Saved only on this device.", loading: "Loading…",
      q_wx: "Weather", q_ev: "Today near you", q_sv: "Saved", q_dc: "Daily discovery",
      full: "Open the full “My day” →", privacy: "City, interests and saved items stay on this device. No account needed.",
      now: "now", wind: "wind", rain: "rain", today: "Today", tomorrow: "Tomorrow", nothing_today: "No more verified events today — here's tomorrow.",
      none: "No verified events match right now.", not_collected: "We don't collect events for {c} yet, so we show none rather than guess. Official calendars:",
      all_events: "All events today →", for_you: "Matching your interests", saved_none: "Nothing saved yet. Tap ☆ on an event in “My day” to keep it here.",
      saved_n: "upcoming", saved_more: "See all saved →", ongoing: "ongoing", free: "free", src: "Source",
      dc_mind: "A mind to meet", dc_well: "A calm guide", dc_guide: "Useful in {c}", dc_pick: "A cultural pick", read: "Read more →", en_only: "In English",
      wx_none: "No current forecast is stored for this city.", updated: "updated", at: "at", failed: "This could not be loaded. Check your connection and", retry: "try again",
      t_music: "Music", t_culture: "Culture", t_community: "Community", t_outdoor: "Outdoor", t_family: "Family", t_workshop: "Workshops", t_sports: "Sports", t_service: "Services" },
    da: { kicker: "Din dag", morning: "Godmorgen", day: "God eftermiddag", evening: "Godaften", night: "Godnat",
      interests: "Dine interesser", int_help: "Vælg, hvad du helst vil se først. Gemmes kun på denne enhed.", loading: "Henter…",
      q_wx: "Vejr", q_ev: "I dag tæt på dig", q_sv: "Gemt", q_dc: "Dagens opdagelse",
      full: "Åbn hele “Min dag” →", privacy: "By, interesser og gemte ting bliver på denne enhed. Ingen konto nødvendig.",
      now: "nu", wind: "vind", rain: "regn", today: "I dag", tomorrow: "I morgen", nothing_today: "Ikke flere verificerede begivenheder i dag — her er i morgen.",
      none: "Ingen verificerede begivenheder passer lige nu.", not_collected: "Vi indsamler endnu ikke begivenheder for {c}, så vi viser ingen frem for at gætte. Officielle kalendere:",
      all_events: "Alle dagens begivenheder →", for_you: "Passer til dine interesser", saved_none: "Intet gemt endnu. Tryk ☆ ved en begivenhed i “Min dag” for at gemme den her.",
      saved_n: "kommende", saved_more: "Se alle gemte →", ongoing: "i gang", free: "gratis", src: "Kilde",
      dc_mind: "En tænker at møde", dc_well: "En rolig guide", dc_guide: "Nyttigt i {c}", dc_pick: "Et kulturtip", read: "Læs mere →", en_only: "På engelsk",
      wx_none: "Der er ingen aktuel prognose for denne by.", updated: "opdateret", at: "kl.", failed: "Det kunne ikke hentes. Tjek forbindelsen, og", retry: "prøv igen",
      t_music: "Musik", t_culture: "Kultur", t_community: "Fællesskab", t_outdoor: "Udendørs", t_family: "Familie", t_workshop: "Værksteder", t_sports: "Sport", t_service: "Service" },
    tr: { kicker: "Günün", morning: "Günaydın", day: "İyi günler", evening: "İyi akşamlar", night: "İyi geceler",
      interests: "İlgi alanların", int_help: "Önce ne görmek istediğini seç. Yalnızca bu cihazda saklanır.", loading: "Yükleniyor…",
      q_wx: "Hava", q_ev: "Bugün yakınında", q_sv: "Kaydedilenler", q_dc: "Günün keşfi",
      full: "“Günüm” sayfasının tamamı →", privacy: "Şehir, ilgi alanları ve kaydedilenler bu cihazda kalır. Hesap gerekmez.",
      now: "şimdi", wind: "rüzgâr", rain: "yağış", today: "Bugün", tomorrow: "Yarın", nothing_today: "Bugün başka doğrulanmış etkinlik yok — işte yarın.",
      none: "Şu an eşleşen doğrulanmış etkinlik yok.", not_collected: "{c} için henüz etkinlik toplamıyoruz; tahmin etmek yerine hiçbirini göstermiyoruz. Resmi takvimler:",
      all_events: "Bugünün tüm etkinlikleri →", for_you: "İlgi alanlarına uygun", saved_none: "Henüz bir şey kaydedilmedi. “Günüm”de bir etkinliğe ☆ ile dokun, burada görünsün.",
      saved_n: "yaklaşan", saved_more: "Tüm kaydedilenler →", ongoing: "sürüyor", free: "ücretsiz", src: "Kaynak",
      dc_mind: "Tanışılacak bir düşünür", dc_well: "Sakin bir rehber", dc_guide: "{c} için faydalı", dc_pick: "Bir kültür önerisi", read: "Devamı →", en_only: "İngilizce",
      wx_none: "Bu şehir için güncel tahmin yok.", updated: "güncellendi", at: "saat", failed: "Yüklenemedi. Bağlantını kontrol et ve", retry: "yeniden dene",
      t_music: "Müzik", t_culture: "Kültür", t_community: "Topluluk", t_outdoor: "Açık hava", t_family: "Aile", t_workshop: "Atölyeler", t_sports: "Spor", t_service: "Hizmetler" }
  };
  var TOPICS = ["music", "culture", "community", "outdoor", "family", "workshop", "sports"];
  var LOC = { en: "en-GB", da: "da-DK", tr: "tr-TR" };
  var WMO = { 0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️", 51: "🌦️", 53: "🌦️", 55: "🌧️", 61: "🌧️", 63: "🌧️", 65: "🌧️", 71: "🌨️", 73: "🌨️", 75: "❄️", 80: "🌦️", 81: "🌧️", 82: "⛈️", 95: "⛈️" };

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function lang() { var l = document.documentElement.lang; return S[l] ? l : "en"; }
  function t(k) { return S[lang()][k] || S.en[k] || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safe(u) { return /^https:\/\//.test(u || "") || /^\.\//.test(u || "") ? u : "#"; }
  function $(id) { return document.getElementById(id); }

  var prefs = store("sefkan_daily_prefs") || {};
  var D = {};
  function city() { var c = ((D.cities && D.cities.cities) || []).filter(function (x) { return x.id === (prefs.city || "copenhagen"); })[0]; return c || ((D.cities && D.cities.cities) || [])[0]; }
  function tz() { var c = city(); return (c && c.tz) || "Europe/Copenhagen"; }
  function cname(c) { return c ? (c.name[lang()] || c.name.en) : ""; }
  function ymd(d) { return new Intl.DateTimeFormat("en-CA", { timeZone: tz(), year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
  function hour() { return +new Intl.DateTimeFormat("en-GB", { timeZone: tz(), hour: "2-digit", hourCycle: "h23" }).format(new Date()); }
  function plus(s, n) { var d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function fday(s) { return new Intl.DateTimeFormat(LOC[lang()], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(s.slice(0, 10) + "T12:00:00Z")); }
  function dayIndex(n) { return n ? parseInt(ymd(new Date()).replace(/-/g, ""), 10) % n : 0; }
  function ended(e) { var end = Date.parse(e.end || e.start); if (isNaN(end)) return false; if (!e.end && e.start && e.start.length > 10) end += 3 * 3600e3; if (!e.end && e.start && e.start.length <= 10) end += 24 * 3600e3; return end < Date.now(); }
  function price(p) { if (!p) return ""; if (typeof p === "string") return p; if (p.min != null) return (p.max != null && p.max !== p.min ? Math.round(p.min) + "–" + Math.round(p.max) : Math.round(p.min)) + " " + (p.currency || ""); return ""; }

  function head() {
    root.querySelectorAll("[data-yd]").forEach(function (el) { if (el.id !== "yd-title") el.textContent = t(el.getAttribute("data-yd")); });
    document.querySelectorAll(".sl [data-yd]").forEach(function (el) { el.textContent = t(el.getAttribute("data-yd")); });
    var h = hour(); $("yd-title").textContent = t(h < 5 ? "night" : h < 11 ? "morning" : h < 17 ? "day" : h < 23 ? "evening" : "night");
    $("yd-date").textContent = new Intl.DateTimeFormat(LOC[lang()], { weekday: "long", day: "numeric", month: "long", timeZone: tz() }).format(new Date()) + " · " + cname(city());
    $("yd-cities").innerHTML = ((D.cities && D.cities.cities) || []).map(function (c) { return '<button type="button" class="yd-chip" data-yd-city="' + c.id + '" aria-pressed="' + (city() && city().id === c.id) + '">' + esc(cname(c)) + "</button>"; }).join("");
    $("yd-cities").setAttribute("aria-label", { en: "City", da: "By", tr: "Şehir" }[lang()]);
    var ints = prefs.interests || [];
    $("yd-int-list").innerHTML = TOPICS.map(function (x) { return '<button type="button" class="yd-chip" data-yd-int="' + x + '" aria-pressed="' + (ints.indexOf(x) >= 0) + '">' + esc(t("t_" + x)) + "</button>"; }).join("");
  }

  function weather() {
    var c = city(), w = D.ewx && D.ewx.cities && c && D.ewx.cities[c.id], box = $("yd-wx");
    if (!w) { box.innerHTML = '<p class="yd-empty">' + esc(t("wx_none")) + "</p>"; return; }
    var today = ymd(new Date()), days = w.days.filter(function (d) { return d.date >= today; }).slice(0, 3);
    if (!days.length || days[0].date !== today) { box.innerHTML = '<p class="yd-empty">' + esc(t("wx_none")) + "</p>"; return; } // never an outdated forecast
    var fresh = Date.now() - Date.parse(D.ewx.updated_at) < 90 * 60e3;
    box.innerHTML = '<div class="yd-wx-now"><span class="yd-big">' + esc(w.now.temp) + "°</span><span>" + (WMO[w.now.code] || "") + " " + esc(fresh ? t("now") : t("at") + " " + w.now.time.slice(11, 16)) + " · " + esc(t("wind")) + " " + esc(w.now.wind) + " m/s</span></div>" +
      '<div class="yd-wx-days">' + days.map(function (d) { return "<div><b>" + esc(fday(d.date)) + "</b>" + (WMO[d.code] || "") + " " + esc(d.min) + "°/" + esc(d.max) + "°<br>" + esc(t("rain")) + " " + esc(d.rain) + "%</div>"; }).join("") + "</div>" +
      '<p class="yd-meta">Open-Meteo · ' + esc(t("updated")) + " " + new Intl.DateTimeFormat(LOC[lang()], { hour: "2-digit", minute: "2-digit", timeZone: tz() }).format(new Date(D.ewx.updated_at)) + "</p>";
  }

  function events() {
    var c = city(), box = $("yd-ev");
    if (!c) return;
    if (c.events_source !== "collected") {
      box.innerHTML = '<p class="yd-empty">' + esc(t("not_collected").replace("{c}", cname(c))) + '</p><ul class="yd-list">' +
        (c.calendars || []).map(function (k) { return '<li><span class="yd-when">↗</span><div><a href="' + esc(safe(k.url)) + '" target="_blank" rel="noopener">' + esc(k.name) + "</a></div></li>"; }).join("") + "</ul>";
      return;
    }
    if (!D.ev) { box.innerHTML = '<p class="yd-empty" role="status">' + esc(t("failed")) + ' <button type="button" class="yd-retry" data-yd-retry>' + esc(t("retry")) + "</button>.</p>"; return; }
    var ints = prefs.interests || [], today = ymd(new Date()), label = "", list;
    function on(day) {
      return ((D.ev && D.ev.events) || []).filter(function (e) {
        if (!e.start || /cancel/i.test(e.status || "") || ended(e)) return false;
        var s = e.start.slice(0, 10), en = (e.end || e.start).slice(0, 10);
        return day >= s && day <= en && !(en > s && (Date.parse(e.end) - Date.parse(e.start)) > 14 * 864e5);
      });
    }
    list = on(today);
    if (!list.length) { list = on(plus(today, 1)); label = t("nothing_today"); }
    var mine = ints.length ? list.filter(function (e) { return (e.topics || []).some(function (x) { return ints.indexOf(x) >= 0; }); }) : [];
    var show = (mine.length ? mine : list).sort(function (a, b) { return a.start.localeCompare(b.start); }).slice(0, 4);
    if (!show.length) { box.innerHTML = '<p class="yd-empty">' + esc(t("none")) + "</p>"; return; }
    box.innerHTML = (label ? '<p class="yd-empty">' + esc(label) + "</p>" : "") + (mine.length ? '<p class="yd-meta" style="margin:0 0 8px;padding:0">' + esc(t("for_you")) + "</p>" : "") +
      '<ul class="yd-list">' + show.map(function (e) {
        var multi = e.end && e.end.slice(0, 10) > e.start.slice(0, 10) && e.start.slice(0, 10) < today;
        var when = multi ? t("ongoing") : (e.start.length > 10 ? e.start.slice(11, 16) : (label ? t("tomorrow") : t("today")));
        var meta = [e.venue, e.free === true ? t("free") : price(e.price), t("src") + ": " + (e.source_name || e.source)].filter(Boolean).join(" · ");
        return '<li><span class="yd-when">' + esc(when) + '</span><div><a href="' + esc(safe(e.url)) + '" target="_blank" rel="noopener">' + esc(e.title) + "</a><small>" + esc(meta) + "</small></div></li>";
      }).join("") + '</ul><p class="yd-meta"><a href="./daily.html">' + esc(t("all_events")) + "</a></p>";
  }

  function saved() {
    var favs = store("sefkan_daily_favs") || {}, up = Object.keys(favs).map(function (k) { return favs[k]; }).filter(function (e) { return e && e.start && !ended(e); })
      .sort(function (a, b) { return a.start.localeCompare(b.start); });
    var box = $("yd-sv");
    if (!up.length) { box.innerHTML = '<p class="yd-empty">' + esc(t("saved_none")) + "</p>"; return; }
    box.innerHTML = '<p><span class="yd-count">' + up.length + "</span> " + esc(t("saved_n")) + '</p><ul class="yd-list" style="margin-top:10px">' + up.slice(0, 2).map(function (e) {
      return '<li><span class="yd-when">' + esc(fday(e.start)) + '</span><div><a href="' + esc(safe(e.url)) + '" target="_blank" rel="noopener">' + esc(e.title) + "</a><small>" + esc(e.venue || "") + "</small></div></li>";
    }).join("") + '</ul><p class="yd-meta"><a href="./daily.html">' + esc(t("saved_more")) + "</a></p>";
  }

  function discovery() {
    var l = lang(), c = city(), opts = [];
    var minds = (D.mind && D.mind.minds) || [];
    if (minds.length) { var m = minds[dayIndex(minds.length)]; opts.push({ k: t("dc_mind"), title: m.name, text: m["summary_" + l] || m.summary_en, fb: !m["summary_" + l], url: "./mind.html#" + m.id }); }
    var secs = (D.well && D.well.sections) || [];
    if (secs.length) { var s = secs[dayIndex(secs.length)]; opts.push({ k: t("dc_well"), title: s["title_" + l] || s.title_en, text: s["summary_" + l] || s.summary_en, fb: !s["title_" + l], url: "./wellbeing.html#" + s.id }); }
    var dir = ((D.dir && D.dir.entries) || []).filter(function (e) { return c && (e.scope === c.id || e.scope === c.country); });
    if (dir.length) { var g = dir[dayIndex(dir.length)]; opts.push({ k: t("dc_guide").replace("{c}", cname(c)), title: g.name, text: (g.desc && (g.desc[l] || g.desc.en)) || "", url: g.url, ext: true }); }
    var picks = ((D.picks && D.picks.events) || []).filter(function (p) { return /^https:/.test(p.source_url) && (p.evergreen || !p.date || p.date.slice(0, 10) >= ymd(new Date())); });
    if (picks.length) { var p = picks[dayIndex(picks.length)]; opts.push({ k: t("dc_pick"), title: p.title, text: p.summary, url: p.source_url, ext: true }); }
    if (!opts.length) { $("yd-dc").innerHTML = ""; return; }
    var o = opts[dayIndex(opts.length * 7) % opts.length];
    $("yd-dc").innerHTML = '<div class="yd-dc"><span class="yd-dc-k">' + esc(o.k) + '</span><p class="yd-dc-t"><a href="' + esc(safe(o.url)) + '"' + (o.ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(o.title) + "</a></p><p" + (o.fb && l !== "en" ? ' lang="en"' : "") + ">" + esc(o.text) + "</p></div>" +
      '<p class="yd-meta">' + (o.fb && l !== "en" ? esc(t("en_only")) + " · " : "") + '<a href="' + esc(safe(o.url)) + '"' + (o.ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(t("read")) + "</a></p>";
  }

  function render() { head(); weather(); events(); saved(); discovery(); }
  // Nothing arrived: say so in every box and offer a retry instead of "Loading…" for ever.
  function failed() {
    head(); saved();
    ["yd-wx", "yd-ev", "yd-dc"].forEach(function (id) { $(id).innerHTML = '<p class="yd-empty" role="status">' + esc(t("failed")) + ' <button type="button" class="yd-retry" data-yd-retry>' + esc(t("retry")) + "</button>.</p>"; });
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if ("ydRetry" in b.dataset) { load(); return; }
    if (b.dataset.ydCity) { prefs.city = b.dataset.ydCity; store("sefkan_daily_prefs", prefs); render(); }
    else if (b.dataset.ydInt) {
      var ints = prefs.interests || [], i = ints.indexOf(b.dataset.ydInt);
      if (i >= 0) ints.splice(i, 1); else ints.push(b.dataset.ydInt);
      prefs.interests = ints; store("sefkan_daily_prefs", prefs); head(); events();
    }
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-lang]")) setTimeout(function () { if (D.cities) render(); else head(); }, 0);
    var d = $("yd-int"); if (d && d.open && !e.target.closest("#yd-int")) d.open = false;
  });
  document.addEventListener("keydown", function (e) { var d = $("yd-int"); if (e.key === "Escape" && d && d.open) { d.open = false; d.querySelector("summary").focus(); } });
  window.addEventListener("storage", function (e) { if (/^sefkan_daily_|^sefkan_lang/.test(e.key || "")) { prefs = store("sefkan_daily_prefs") || {}; if (D.cities) render(); } });

  // Share live.js's downloads (same file, same cache) instead of fetching city_events.json twice.
  function get(p) {
    var name = p.replace(/\.json$/, "");
    if (window.SefkanLive && window.SefkanLive.load) return window.SefkanLive.load(name).catch(function () { return null; });
    return fetch("./data/" + p, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function load() {
    Promise.all([get("europe/cities.json"), get("europe/weather.json"), get("city_events.json"), get("human_mind_library.json"), get("wellbeing_library.json"), get("europe/directory.json"), get("events.json")])
      .then(function (r) { D = { cities: r[0], ewx: r[1], ev: r[2], mind: r[3], well: r[4], dir: r[5], picks: r[6] }; if (D.cities) render(); else failed(); });
  }
  head();
  (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(load, { timeout: 1500 });
})();
