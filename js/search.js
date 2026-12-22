/* Site-wide search for sefkanarikan.dk — local, free, no AI required.
   Opens with "/", Ctrl/Cmd+K, the floating search button or any link to #search marked data-gsearch.
   The index (data/search_index.json) is built at deploy time and loaded only when search is first opened.
   Understands simple natural language in DA/EN/TR ("free concerts in copenhagen this weekend",
   "gratis koncert i weekenden", "bugün ücretsiz etkinlik"), tolerates typos and never lists an
   event that has ended. */
(function () {
  "use strict";
  if (window.__gsearch) return; window.__gsearch = true;
  var root = /\/(radar|copenhagen|culture|kung-fu|dating|ai)\//.test(location.pathname) ? "../" : "./";

  var L = {
    en: { ph: "Search events, news, guides, pages…", btn: "Search", close: "Close", hint: "Try: “free concerts this weekend”, “library Oslo”, “repair café”, “breathing exercise”",
      all: "All", event: "Events", news: "News", guide: "City guide", project: "Project", page: "Pages", learn: "Learn", well: "Well-being",
      any: "Any time", today: "Today", weekend: "Weekend", week: "Next 7 days", free: "Free only", city: "City", anyc: "All cities",
      none: "Nothing found. Check the spelling or try fewer words.", nonef: "Nothing matches that date or price right now — we only list verified, upcoming events.", widen: "Show {n} results for any date and price", res: "results", src: "Source", ver: "verified", built: "Index updated",
      voice: "Search by voice", listening: "Listening…", notebook: "Search my private notebook", helium: "Ask Helium (optional AI)", understood: "Understood",
      ask: "Ask Helium about these results", asking: "Helium is reading {n} results…", ai_note: "Answered only from the results below. AI can be wrong — check the source.", ai_err: "Helium couldn't answer right now", ai_setup: "Set up Helium to ask questions in your own words (optional)", ai_old: "Your Helium server needs an update to answer search questions.", from: "Sources",
      ended: "", ongoing: "ongoing", freeL: "free" },
    da: { ph: "Søg i begivenheder, nyheder, guider, sider…", btn: "Søg", close: "Luk", hint: "Prøv: “gratis koncert i weekenden”, “bibliotek Oslo”, “repair café”, “åndedrætsøvelse”",
      all: "Alt", event: "Begivenheder", news: "Nyheder", guide: "Byguide", project: "Projekt", page: "Sider", learn: "Lær", well: "Trivsel",
      any: "Når som helst", today: "I dag", weekend: "Weekend", week: "Næste 7 dage", free: "Kun gratis", city: "By", anyc: "Alle byer",
      none: "Intet fundet. Tjek stavningen eller prøv færre ord.", nonef: "Intet passer til den dato eller pris lige nu — vi viser kun verificerede, kommende begivenheder.", widen: "Vis {n} resultater for alle datoer og priser", res: "resultater", src: "Kilde", ver: "verificeret", built: "Indeks opdateret",
      voice: "Søg med stemmen", listening: "Lytter…", notebook: "Søg i min private notesbog", helium: "Spørg Helium (valgfri AI)", understood: "Forstået",
      ask: "Spørg Helium om resultaterne", asking: "Helium læser {n} resultater…", ai_note: "Svaret bygger kun på resultaterne nedenfor. AI kan tage fejl — tjek kilden.", ai_err: "Helium kunne ikke svare lige nu", ai_setup: "Opsæt Helium for at spørge med dine egne ord (valgfrit)", ai_old: "Din Helium-server skal opdateres for at kunne svare på søgninger.", from: "Kilder",
      ongoing: "i gang", freeL: "gratis" },
    tr: { ph: "Etkinlik, haber, rehber, sayfa ara…", btn: "Ara", close: "Kapat", hint: "Deneyin: “hafta sonu ücretsiz konser”, “kütüphane Oslo”, “tamir kafe”, “nefes egzersizi”",
      all: "Tümü", event: "Etkinlikler", news: "Haberler", guide: "Şehir rehberi", project: "Proje", page: "Sayfalar", learn: "Öğren", well: "İyi Oluş",
      any: "Her zaman", today: "Bugün", weekend: "Hafta sonu", week: "Önümüzdeki 7 gün", free: "Yalnızca ücretsiz", city: "Şehir", anyc: "Tüm şehirler",
      none: "Sonuç yok. Yazımı kontrol edin veya daha az kelime deneyin.", nonef: "Şu an bu tarih veya fiyata uyan bir şey yok — yalnızca doğrulanmış, yaklaşan etkinlikleri gösteriyoruz.", widen: "Tüm tarih ve fiyatlar için {n} sonucu göster", res: "sonuç", src: "Kaynak", ver: "doğrulandı", built: "Dizin güncellendi",
      voice: "Sesle ara", listening: "Dinliyor…", notebook: "Özel not defterimde ara", helium: "Helium'a sor (isteğe bağlı YZ)", understood: "Anlaşılan",
      ask: "Bu sonuçlar hakkında Helium'a sor", asking: "Helium {n} sonucu okuyor…", ai_note: "Yalnızca aşağıdaki sonuçlara dayanır. YZ yanılabilir — kaynağı kontrol et.", ai_err: "Helium şu an cevap veremedi", ai_setup: "Kendi cümlelerinle sormak için Helium'u kur (isteğe bağlı)", ai_old: "Helium sunucunun arama sorularını yanıtlamak için güncellenmesi gerekiyor.", from: "Kaynaklar",
      ongoing: "sürüyor", freeL: "ücretsiz" }
  };
  function lang() { var l = document.documentElement.lang; return L[l] ? l : "en"; }
  function t(k) { var l = lang(); return (L[l][k] != null ? L[l][k] : L.en[k]) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---- text normalisation, synonyms and intent words (DA/EN/TR) ----------------
  function norm(s) {
    return String(s || "").toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "aa").replace(/ı/g, "i").replace(/ß/g, "ss")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9#]+/g, " ").trim();
  }
  var STOP = "the a an of in on at to for and or is are me my i what whats where when which who how show find near me som er en et og i pa paa til for med der hvad hvor hvornar jeg mig min mit vis find bir ve ile icin ne nerede nedir bu su da de mi neler var olan".split(" ");
  var SYN = [
    ["music", "concert", "koncert", "konser", "musik", "muzik", "gig", "live"],
    ["exhibition", "udstilling", "sergi", "museum", "muze", "museer", "art", "kunst", "sanat", "gallery", "galleri", "culture", "kultur"],
    ["cinema", "film", "movie", "biograf", "sinema"],
    ["festival", "festivaller"],
    ["workshop", "kursus", "course", "kurs", "atolye", "class"],
    ["community", "faellesskab", "fallesskab", "topluluk", "social", "meet", "mod", "tanis", "meetup"],
    ["outdoor", "nature", "natur", "doga", "walk", "walking", "gaatur", "vandring", "hike", "hiking", "yuruyus", "tur"],
    ["family", "familie", "aile", "kids", "born", "cocuk", "children"],
    ["sports", "sport", "idraet", "spor", "martial", "kampsport", "wing", "tsun", "kungfu", "kung"],
    ["library", "bibliotek", "biblioteket", "kutuphane", "books", "boger", "kitap"],
    ["repair", "reparation", "reparere", "tamir", "fix", "repaircafe", "reuse", "genbrug", "second", "hand", "secondhand", "ikinci", "el", "ombruk", "aterbruk"],
    ["transport", "bus", "metro", "train", "tog", "tren", "otobus", "ticket", "billet", "bilet"],
    ["tax", "skat", "vergi", "cpr", "id", "residence", "opholdstilladelse", "oturum", "newcomer", "ny", "yeni", "gelen", "immigration"],
    ["volunteer", "frivillig", "gonullu", "volunteering"],
    ["language", "sprog", "dil", "sprogcafe", "exchange", "tandem"],
    ["breathing", "aandedraet", "andedraet", "nefes", "breath", "calm", "ro", "sakin", "stress"],
    ["sleep", "sovn", "uyku"],
    ["meditation", "meditasyon", "mindfulness", "farkindalik"],
    ["news", "nyheder", "haber", "haberler", "good", "gode", "iyi", "positive", "positiv", "olumlu"],
    ["weather", "vejr", "hava", "vejret"],
    ["radio", "radyo"]
  ];
  var SYNMAP = {}; SYN.forEach(function (g, i) { g.forEach(function (w) { SYNMAP[w] = i; }); });
  var CITY = { copenhagen: "copenhagen", kobenhavn: "copenhagen", kbh: "copenhagen", kopenhag: "copenhagen", cph: "copenhagen", aarhus: "aarhus", arhus: "aarhus",
    malmo: "malmo", malmoe: "malmo", stockholm: "stockholm", oslo: "oslo", helsinki: "helsinki", helsingfors: "helsinki" };
  var CITYCC = { copenhagen: "DK", aarhus: "DK", malmo: "SE", stockholm: "SE", oslo: "NO", helsinki: "FI" };
  var WHEN = { today: "today", idag: "today", "i dag": "today", "i weekenden": "weekend", "i naeste uge": "week", bugun: "today", tonight: "today", "i aften": "today", "bu aksam": "today", aften: "today",
    weekend: "weekend", weekenden: "weekend", "hafta sonu": "weekend", haftasonu: "weekend", tomorrow: "tomorrow", imorgen: "tomorrow", "i morgen": "tomorrow", yarin: "tomorrow",
    "this week": "week", "denne uge": "week", "bu hafta": "week" };
  var FREE = ["free", "gratis", "ucretsiz", "bedava", "freeentry", "fri"];
  var KIND = { event: "event", events: "event", begivenhed: "event", begivenheder: "event", arrangement: "event", arrangementer: "event", etkinlik: "event", etkinlikler: "event",
    news: "news", nyheder: "news", haber: "news", haberler: "news" };

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var best = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // ---- parsing ------------------------------------------------------------------
  function parse(q) {
    var n = " " + norm(q) + " ", out = { when: null, city: null, free: false, kind: null, terms: [] };
    Object.keys(WHEN).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) {
      if (n.indexOf(" " + k + " ") >= 0) { out.when = out.when || WHEN[k]; n = n.replace(" " + k + " ", " "); }
    });
    n.split(" ").forEach(function (w) {
      if (!w) return;
      if (CITY[w]) { out.city = CITY[w]; return; }
      if (FREE.indexOf(w) >= 0) { out.free = true; return; }
      if (KIND[w]) { out.kind = KIND[w]; return; }
      if (STOP.indexOf(w) >= 0) return;
      out.terms.push(w);
    });
    return out;
  }

  // ---- index --------------------------------------------------------------------
  var IDX = null, loading = null;
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    if (loading) return loading;
    loading = fetch(root + "data/search_index.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      j.docs.forEach(function (d) {
        var dl = d.dl ? Object.keys(d.dl).map(function (k) { return d.dl[k]; }).join(" ") : "";
        var tl = d.tl ? Object.keys(d.tl).map(function (k) { return d.tl[k]; }).join(" ") : "";
        d._t = norm([d.t, d.ttr, tl].join(" ")); d._b = norm([d.d, d.dtr, dl, d.s, (d.tp || []).join(" ")].join(" "));
        d._w = (d._t + " " + d._b).split(" ").filter(function (w) { return w.length > 1; });
        d._c = d._t.replace(/ /g, ""); d._cb = d._b.replace(/ /g, "");  // "wingtsun" finds "Wing Tsun"
        d._groups = {}; d._w.forEach(function (w) { if (SYNMAP[w] != null) d._groups[SYNMAP[w]] = 1; });
      });
      IDX = j; return j;
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }

  function cph(date) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen", year: "numeric", month: "2-digit", day: "2-digit" }).format(date); }
  function plus(s, n) { var d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function windowFor(w) {
    var today = cph(new Date()), dow = new Date(today + "T12:00:00Z").getUTCDay();
    if (w === "today") return [today, today];
    if (w === "tomorrow") return [plus(today, 1), plus(today, 1)];
    if (w === "week") return [today, plus(today, 6)];
    if (w === "weekend") { if (dow === 0) return [today, today]; if (dow === 6) return [today, plus(today, 1)]; return [plus(today, 5 - dow), plus(today, 7 - dow)]; }
    return null;
  }

  function group(w) {
    if (SYNMAP[w] != null) return SYNMAP[w];
    var cut = ["ler", "lar", "ene", "er", "en", "es", "s", "e"];
    for (var i = 0; i < cut.length; i++) { var c = cut[i]; if (w.length > c.length + 3 && w.slice(-c.length) === c && SYNMAP[w.slice(0, -c.length)] != null) return SYNMAP[w.slice(0, -c.length)]; }
    return null;
  }
  function termScore(term, d) {
    var best = 0;
    if (d._t.indexOf(term) >= 0) best = 6; else if (d._b.indexOf(term) >= 0) best = 3;
    else if (term.length >= 6 && d._c.indexOf(term) >= 0) best = 5;
    else if (term.length >= 6 && d._cb.indexOf(term) >= 0) best = 3;
    if (best < 3 && term.length >= 4) {
      var max = term.length >= 7 ? 2 : 1;
      for (var i = 0; i < d._w.length; i++) {
        var w = d._w[i]; if (w.length < 3) continue;
        if (w.indexOf(term.slice(0, Math.max(3, term.length - 1))) === 0) { best = Math.max(best, 2.5); break; }
        if (lev(term, w.slice(0, term.length + max), max) <= max) { best = Math.max(best, 2); break; }
      }
    }
    var g = group(term); if (best < 2 && g != null && d._groups[g]) best = 2;
    return best;
  }

  var F = { kind: "all", when: null, city: null, free: false };
  var KINDGROUP = { event: ["event", "pick"], news: ["news"], guide: ["guide"], page: ["page", "section", "project"], learn: ["mind", "kungfu", "radio"], well: ["wellbeing"] };

  function search(q, relax) {
    var p = parse(q), when = relax ? null : F.when || p.when, city = F.city || p.city, free = relax ? false : F.free || p.free, kind = F.kind !== "all" ? F.kind : p.kind;
    var win = windowFor(when), now = Date.now(), res = [];
    IDX.docs.forEach(function (d) {
      if (kind && KINDGROUP[kind].indexOf(d.k) < 0) return;
      var timed = d.k === "event" || (d.k === "pick" && d.dt);
      if (timed) {
        var end = Date.parse(d.de || d.dt); if (!isNaN(end) && !d.de && d.dt.length > 10) end += 3 * 3600e3;
        if (!isNaN(end) && end < now) return;               // never show an ended event
      }
      if ((win || free) && !timed) { if (!(free && !win && d.k === "guide")) return; }
      if (win && timed) { var s = d.dt.slice(0, 10), e = (d.de || d.dt).slice(0, 10); if (e < win[0] || s > win[1]) return; }
      if (free && timed && d.f !== true) return;
      if (city) { if (d.c && d.c !== city) return; if (d.cc && d.cc !== city && d.cc !== CITYCC[city] && d.cc !== "EU") return; if (!d.c && !d.cc && timed) return; }
      var sc = 0;
      if (p.terms.length) {
        for (var i = 0; i < p.terms.length; i++) { var s1 = termScore(p.terms[i], d); if (!s1) return; sc += s1; }
      } else if (!win && !free && !city && !kind) return;
      if (city && (d.c === city || d.cc === city)) sc += 4; else if (city && d.cc === CITYCC[city]) sc += 2;
      if (d.k === "page") sc += 1.5; if (d.k === "section") sc += .8;
      if (timed && d.dt) sc += Math.max(0, 2 - (Date.parse(d.dt) - now) / 864e5 / 7);
      res.push([sc, d]);
    });
    res.sort(function (a, b) { return b[0] - a[0] || String(a[1].dt || "").localeCompare(String(b[1].dt || "")); });
    return { p: p, when: when, city: city, free: free, kind: kind, items: res.slice(0, 40).map(function (r) { return r[1]; }), total: res.length };
  }

  // ---- Helium (optional) ----------------------------------------------------------
  // Uses the visitor's own Helium server (set up on helium.html; address and code stay in this browser).
  // The server holds a fixed, grounded prompt: it may answer only from the results sent here.
  function hel(k) { try { return JSON.parse(localStorage.getItem("helium_" + k)); } catch (e) { return null; } }
  var helState = null;
  function helium() {
    var url = hel("server"), code = hel("code");
    if (!url || !code || !/^https:\/\//.test(url)) return Promise.resolve({ on: false });
    if (helState) return helState;
    var base = url.replace(/\/+$/, "");
    helState = fetch(base + "/status", { method: "POST", headers: { "content-type": "application/json", "x-access-code": code }, body: "{}" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { var p = (j && j.providers) || {}; return { on: !!(j && j.discover && (p.gemini || p.claude)), old: !!(j && !j.discover), base: base, code: code }; })
      .catch(function () { helState = null; return { on: false }; });
    return helState;
  }
  var aiBox, aiFor = "";
  function aiRender(r) {
    if (!aiBox) return;
    var q = input.value.trim();
    if (aiFor && aiFor !== q) { aiBox.innerHTML = ""; aiFor = ""; }
    if (!q || !r || !r.items.length) { if (!aiFor) aiBox.innerHTML = ""; return; }
    helium().then(function (h) {
      if (aiFor) return;
      if (h.on) aiBox.innerHTML = '<button type="button" class="gs-ask"><span aria-hidden="true">✦</span> ' + esc(t("ask")) + "</button>";
      else if (h.old) aiBox.innerHTML = '<p class="gs-ai-note">' + esc(t("ai_old")) + "</p>";
      else aiBox.innerHTML = "";
    });
  }
  function ask() {
    var r = last, q = input.value.trim(); if (!r || !q) return;
    var items = r.items.slice(0, 8);
    helium().then(function (h) {
      if (!h.on) return;
      aiFor = q;
      aiBox.innerHTML = '<p class="gs-ai-note">' + esc(t("asking").replace("{n}", items.length)) + "</p>";
      var prov = hel("provider"); prov = prov === "claude" ? "claude" : "gemini";
      var l = lang();
      var payload = { provider: prov, lang: l, today: cph(new Date()), question: q, items: items.map(function (d) {
        return { title: (l === "tr" && d.ttr) || (d.tl && d.tl[l]) || d.t, text: (l === "tr" && d.dtr) || (d.dl && d.dl[l]) || d.d || "", kind: d.k, date: d.dt || "", source: d.s || "", verified: d.v || "", url: d.u };
      }) };
      fetch(h.base + "/discover", { method: "POST", headers: { "content-type": "application/json", "x-access-code": h.code }, body: JSON.stringify(payload) })
        .then(function (res) { return res.json().then(function (j) { if (!res.ok) throw new Error(j.error || res.status); return j; }); })
        .then(function (j) {
          if (aiFor !== q) return;
          var cite = function (n) { var d = items[n - 1]; return d ? '<a class="gs-cite" href="' + esc(href(d.u)) + '"' + (/^https:/.test(d.u) ? ' target="_blank" rel="noopener"' : "") + ' title="' + esc(d.t) + '">' + n + "</a>" : ""; };
          var body = esc(j.text).replace(/\[(\d{1,2})\]/g, function (m, n) { return cite(+n) || ""; }).replace(/\n/g, "<br>");
          var src = (j.cited || []).map(function (n) { var d = items[n - 1]; return d ? '<li><a href="' + esc(href(d.u)) + '"' + (/^https:/.test(d.u) ? ' target="_blank" rel="noopener"' : "") + '><span class="gs-cite">' + n + "</span> " + esc(d.t) + "</a>" + (d.s ? " <small>" + esc(d.s) + "</small>" : "") + "</li>" : ""; }).join("");
          aiBox.innerHTML = '<div class="gs-answer"><p class="gs-ai-h"><span aria-hidden="true">✦</span> Helium</p><p>' + body + "</p>" + (src ? '<p class="gs-ai-h">' + esc(t("from")) + '</p><ol class="gs-src">' + src + "</ol>" : "") + '<p class="gs-ai-note">' + esc(t("ai_note")) + "</p></div>";
        })
        .catch(function (e) { if (aiFor === q) aiBox.innerHTML = '<p class="gs-ai-note">' + esc(t("ai_err")) + ": " + esc(e.message) + "</p>"; });
    });
  }

  // ---- UI -----------------------------------------------------------------------
  var dlg, input, list, status, chips, sel = -1, last = null;
  var LOC = { en: "en-GB", da: "da-DK", tr: "tr-TR" };
  function fmt(iso) { if (!iso) return ""; var d = new Date(iso); if (isNaN(d)) return ""; var o = { day: "numeric", month: "short", timeZone: "Europe/Copenhagen" }; if (iso.length > 10) { o.hour = "2-digit"; o.minute = "2-digit"; } return new Intl.DateTimeFormat(LOC[lang()], o).format(d); }
  function href(u) { return /^https:\/\//.test(u) ? u : /^\.\//.test(u) ? root + u.slice(2) : "#"; }
  var KLABEL = { event: "event", pick: "event", news: "news", guide: "guide", page: "page", section: "page", project: "project", mind: "learn", kungfu: "learn", radio: "learn", wellbeing: "well" };

  function build() {
    dlg = document.createElement("div");
    dlg.className = "gs"; dlg.hidden = true;
    dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", "gs-label");
    dlg.innerHTML = '<div class="gs-panel"><div class="gs-top"><label id="gs-label" for="gs-q" class="gs-sr"></label>' +
      '<svg class="gs-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="M15.7 15.7l5.3 5.3"/></svg>' +
      '<input id="gs-q" type="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="gs-list" aria-autocomplete="list" />' +
      '<button type="button" class="gs-mic" hidden></button><button type="button" class="gs-x"></button></div>' +
      '<div class="gs-chips" role="group"></div><p class="gs-status" aria-live="polite"></p><div class="gs-ai" aria-live="polite"></div><ul class="gs-list" id="gs-list" role="listbox"></ul>' +
      '<div class="gs-foot"><a data-nb></a><a data-he></a><span class="gs-built"></span></div></div>';
    document.body.appendChild(dlg);
    input = dlg.querySelector("#gs-q"); list = dlg.querySelector(".gs-list"); aiBox = dlg.querySelector(".gs-ai");
    aiBox.addEventListener("click", function (e) { if (e.target.closest(".gs-ask")) ask(); }); status = dlg.querySelector(".gs-status"); chips = dlg.querySelector(".gs-chips");
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.querySelector(".gs-x").addEventListener("click", close);
    var qt; input.addEventListener("input", function () { clearTimeout(qt); qt = setTimeout(run, 80); });
    input.addEventListener("keydown", keys);
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var k = b.dataset.f, v = b.dataset.v;
      if (k === "kind") F.kind = v; else if (k === "when") F.when = v === "any" ? null : v; else if (k === "free") F.free = !F.free;
      chipsRender(); run();
    });
    chips.addEventListener("change", function (e) { if (e.target.name === "city") { F.city = e.target.value || null; run(); } });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = dlg.querySelector(".gs-mic");
    if (SR) {
      mic.hidden = false;
      mic.addEventListener("click", function () {
        var r = new SR(); r.lang = { da: "da-DK", tr: "tr-TR", en: "en-GB" }[lang()]; r.interimResults = false;
        status.textContent = t("listening"); mic.classList.add("on");
        r.onresult = function (ev) { input.value = ev.results[0][0].transcript; run(); };
        r.onend = function () { mic.classList.remove("on"); };
        r.onerror = function () { mic.classList.remove("on"); status.textContent = ""; };
        try { r.start(); } catch (e) { mic.classList.remove("on"); }
      });
    }
  }
  function texts() {
    dlg.querySelector("#gs-label").textContent = t("btn");
    input.placeholder = t("ph");
    dlg.querySelector(".gs-x").textContent = t("close");
    var mic = dlg.querySelector(".gs-mic"); mic.setAttribute("aria-label", t("voice")); mic.title = t("voice");
    mic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    var nb = dlg.querySelector("[data-nb]"); nb.textContent = t("notebook"); nb.href = root + "index.html#search"; nb.setAttribute("data-gsearch-skip", "");
    var he = dlg.querySelector("[data-he]"); he.textContent = hel("server") ? t("helium") : t("ai_setup"); he.href = root + "helium.html" + (hel("server") ? "" : "#profil");
    chipsRender();
  }
  function chipsRender() {
    var k = ["all", "event", "news", "guide", "page", "learn", "well"].map(function (x) { return '<button type="button" data-f="kind" data-v="' + x + '" aria-pressed="' + (F.kind === x) + '">' + esc(t(x)) + "</button>"; }).join("");
    var w = ["any", "today", "weekend", "week"].map(function (x) { return '<button type="button" data-f="when" data-v="' + x + '" aria-pressed="' + ((F.when || "any") === x) + '">' + esc(t(x)) + "</button>"; }).join("");
    var cities = [["", t("anyc")], ["copenhagen", "København"], ["aarhus", "Aarhus"], ["malmo", "Malmö"], ["stockholm", "Stockholm"], ["oslo", "Oslo"], ["helsinki", "Helsinki"]];
    var c = '<label class="gs-sr" for="gs-city">' + esc(t("city")) + '</label><select id="gs-city" name="city">' + cities.map(function (x) { return '<option value="' + x[0] + '"' + ((F.city || "") === x[0] ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>";
    chips.innerHTML = '<div class="gs-row">' + k + '</div><div class="gs-row">' + w + '<button type="button" data-f="free" aria-pressed="' + F.free + '">' + esc(t("free")) + "</button>" + c + "</div>";
  }
  function run() {
    var q = input.value.trim();
    loadIndex().then(function () {
      dlg.querySelector(".gs-built").textContent = t("built") + " " + fmt(IDX.built);
      if (!q && F.kind === "all" && !F.when && !F.city && !F.free) { list.innerHTML = ""; status.textContent = t("hint"); sel = -1; aiRender(null); return; }
      var r = search(q); last = r; sel = r.items.length ? 0 : -1;
      var und = [];
      if (r.p.when) und.push(t(r.p.when === "tomorrow" ? "week" : r.p.when) || r.p.when);
      if (r.p.city) und.push(r.p.city.charAt(0).toUpperCase() + r.p.city.slice(1));
      if (r.p.free) und.push(t("freeL"));
      status.textContent = r.total + " " + t("res") + (und.length ? " · " + t("understood") + ": " + und.join(", ") : "");
      if (!r.items.length) {
        aiRender(null);
        var wide = (r.when || r.free) ? search(q, true).total : 0;
        list.innerHTML = '<li class="gs-empty">' + esc(wide ? t("nonef") : t("none")) + (wide ? ' <button type="button" class="gs-wide">' + esc(t("widen").replace("{n}", wide)) + "</button>" : "") + "</li>";
        var wb = list.querySelector(".gs-wide");
        if (wb) wb.addEventListener("click", function () { F.when = null; F.free = false; input.value = parse(input.value).terms.concat(r.p.city ? [r.p.city] : []).join(" "); chipsRender(); run(); input.focus(); });
        return;
      }
      var l = lang();
      list.innerHTML = r.items.map(function (d, i) {
        var title = (l === "tr" && d.ttr) || (d.tl && d.tl[l]) || d.t, body = (l === "tr" && d.dtr) || (d.dl && d.dl[l]) || d.d || "";
        var ext = /^https:/.test(d.u), meta = [];
        if (d.dt && (d.k === "event" || d.k === "pick")) meta.push((d.de && d.de.slice(0, 10) > d.dt.slice(0, 10) && Date.parse(d.dt) < Date.now()) ? t("ongoing") : fmt(d.dt));
        if (d.k === "news" && d.dt) meta.push(fmt(d.dt.slice(0, 10)));
        if (d.f === true) meta.push(t("freeL"));
        if (d.s) meta.push(t("src") + ": " + d.s);
        if (d.v) meta.push("✓ " + t("ver") + " " + d.v);
        return '<li role="option" id="gs-o' + i + '" aria-selected="' + (i === sel) + '"><a href="' + esc(href(d.u)) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
          '<span class="gs-k">' + esc(t(KLABEL[d.k] || "page")) + (ext ? " ↗" : "") + "</span><b>" + esc(title) + "</b>" +
          (body ? "<span>" + esc(body) + "</span>" : "") + (meta.length ? '<small>' + esc(meta.join(" · ")) + "</small>" : "") + "</a></li>";
      }).join("");
      input.setAttribute("aria-activedescendant", "gs-o0");
      aiRender(r);
    }).catch(function () { status.textContent = t("none"); });
  }
  function keys(e) {
    var items = list.querySelectorAll("li[role=option]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return; e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel); });
      items[sel].scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", "gs-o" + sel);
    } else if (e.key === "Enter" && sel >= 0 && items[sel]) { e.preventDefault(); items[sel].querySelector("a").click(); }
  }
  var opener = null;
  function open(q) {
    if (!dlg) build();
    texts(); opener = document.activeElement;
    dlg.hidden = false; document.documentElement.classList.add("gs-open");
    if (q != null) input.value = q;
    input.focus(); input.select(); run();
  }
  function close() { if (!dlg || dlg.hidden) return; dlg.hidden = true; document.documentElement.classList.remove("gs-open"); if (opener && opener.focus) opener.focus(); }
  window.siteSearch = { open: open, close: close };

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); }
    else if (e.key === "/" && !typing) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && dlg && !dlg.hidden) close();
    else if (e.key === "Tab" && dlg && !dlg.hidden) {
      var f = dlg.querySelectorAll("input,button:not([hidden]),select,a[href]"), first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-gsearch]"); if (!a) return;
    e.preventDefault(); open();
  });

  // Floating button on every page (large touch target, hidden when printing).
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "gs-fab"; fab.setAttribute("data-gsearch", "");
  fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="M15.7 15.7l5.3 5.3"/></svg><span></span><kbd>/</kbd>';
  function fabText() { fab.querySelector("span").textContent = t("btn"); fab.setAttribute("aria-label", t("btn") + " (/)"); }
  fabText();
  document.addEventListener("click", function (e) { if (e.target.closest("[data-lang],.lang-btn,[data-set-lang]")) setTimeout(fabText, 0); });
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); })).then(function () { document.body.appendChild(fab); });
  var m = location.search.match(/[?&]q=([^&]+)/); if (m) setTimeout(function () { open(decodeURIComponent(m[1].replace(/\+/g, " "))); }, 0);
})();
