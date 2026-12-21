/* Small radio: a pill in the corner that opens a tuning dial with 20 stations (data/radio.json).
   The sound comes straight from the station and starts only when the visitor asks for it. */
(function () {
  "use strict";
  const ROOT = new URL("../", document.currentScript.src);
  const box = document.getElementById("radio");
  if (!box) return;
  const WORDS = {
    en: { radio: "Radio", open: "Open the radio", close: "Close the radio", play: "Play {s}", stop: "Stop the radio", prev: "Previous station", next: "Next station", dk: "Denmark", world: "World", dial: "Stations. Swipe or use the arrow keys.", volume: "Volume", off: "Swipe to tune in", wait: "Connecting…", live: "Live", fail: "No answer right now", site: "Station website", here: "{t} in {c}",
      talk: "Talk and society", classical: "Classical", new: "New music", local: "Local news and music", indie: "Indie and alternative", jazz: "Jazz", pop: "Pop hits", rock: "Rock", news: "World news", discover: "Music discovery", soul: "Soul, jazz and global grooves", eclectic: "Eclectic mix", community: "Community radio", turkish: "Turkish pop", neworleans: "New Orleans jazz and blues" },
    tr: { radio: "Radyo", open: "Radyoyu aç", close: "Radyoyu kapat", play: "{s} çal", stop: "Radyoyu durdur", prev: "Önceki istasyon", next: "Sonraki istasyon", dk: "Danimarka", world: "Dünya", dial: "İstasyonlar. Kaydır veya ok tuşlarını kullan.", volume: "Ses", off: "Kaydırarak istasyon seç", wait: "Bağlanıyor…", live: "Canlı", fail: "Şu anda yanıt yok", site: "İstasyonun sitesi", here: "{c}: {t}",
      talk: "Söyleşi ve toplum", classical: "Klasik müzik", new: "Yeni müzik", local: "Yerel haber ve müzik", indie: "Indie ve alternatif", jazz: "Caz", pop: "Pop", rock: "Rock", news: "Dünya haberleri", discover: "Müzik keşfi", soul: "Soul, caz ve dünya ritimleri", eclectic: "Karışık seçki", community: "Topluluk radyosu", turkish: "Türkçe pop", neworleans: "New Orleans caz ve blues" },
    da: { radio: "Radio", open: "Åbn radioen", close: "Luk radioen", play: "Afspil {s}", stop: "Stop radioen", prev: "Forrige station", next: "Næste station", dk: "Danmark", world: "Verden", dial: "Stationer. Swipe eller brug piletasterne.", volume: "Lydstyrke", off: "Swipe for at vælge station", wait: "Forbinder…", live: "Live", fail: "Svarer ikke lige nu", site: "Stationens side", here: "{t} i {c}",
      talk: "Samtale og samfund", classical: "Klassisk", new: "Ny musik", local: "Lokale nyheder og musik", indie: "Indie og alternativt", jazz: "Jazz", pop: "Pophits", rock: "Rock", news: "Verdensnyheder", discover: "Musikopdagelser", soul: "Soul, jazz og globale rytmer", eclectic: "Blandet musik", community: "Fællesskabsradio", turkish: "Tyrkisk pop", neworleans: "Jazz og blues fra New Orleans" },
  };
  const CITIES = {
    en: { København: "Copenhagen", Bruxelles: "Brussels", İstanbul: "Istanbul" },
    tr: { København: "Kopenhag", London: "Londra", Bruxelles: "Brüksel", Bethlehem: "Beytüllahim", California: "Kaliforniya" },
    da: { İstanbul: "Istanbul", Bethlehem: "Betlehem", California: "Californien" },
  };
  const lang = () => (WORDS[document.documentElement.lang] ? document.documentElement.lang : "en");
  const t = (k, v = {}) => WORDS[lang()][k].replace(/\{(\w)\}/g, (_, x) => v[x]);
  const city = s => CITIES[lang()][s.city] || s.city;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mem = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* private mode */ } } };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.5-6.500z" fill="currentColor"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z" fill="currentColor"/></svg>';
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const BARS = '<i class="rd-eq" aria-hidden="true"><b></b><b></b><b></b><b></b></i>';
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  let list = [], at = 0, state = "off", open = false, audio = null, timer = 0;
  const $ = s => box.querySelector(s);

  /* ---------- Sound ---------- */
  function stop(next = "off") {
    clearTimeout(timer);
    if (audio) { audio.onplaying = audio.onerror = audio.onwaiting = audio.onpause = null; audio.pause(); audio.removeAttribute("src"); audio.load(); }
    state = next;
    paint();
  }
  function play() {
    stop("wait");
    const a = audio = audio || new Audio();
    const lost = () => { if (a === audio && state !== "off") stop("fail"); };
    const patience = () => { clearTimeout(timer); timer = setTimeout(lost, 15000); };
    a.volume = Math.min(1, Math.max(0, +(mem.get("sefkan_radio_volume") ?? 0.8) || 0));
    a.onplaying = () => { clearTimeout(timer); state = "live"; paint(); };
    a.onwaiting = () => { if (state === "live") { state = "wait"; paint(); patience(); } };
    a.onerror = lost;
    a.onpause = () => { if (state === "live") stop(); }; // paused from the lock screen or a headset
    a.src = list[at].stream;
    patience();
    a.play().catch(e => { if (e.name !== "AbortError") lost(); });
    if ("mediaSession" in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: list[at].name, artist: `${t(list[at].style)} · ${city(list[at])}` });
      const on = (k, f) => { try { navigator.mediaSession.setActionHandler(k, f); } catch (_) { /* not supported */ } };
      on("play", play); on("pause", () => stop()); on("stop", () => stop());
      on("previoustrack", () => tune(at - 1, { play: true })); on("nexttrack", () => tune(at + 1, { play: true }));
    }
  }
  function tune(i, { play: start = false, scroll = true } = {}) {
    i = (i + list.length) % list.length;
    const changed = i !== at, on = state !== "off"; // after a silent station the next one plays on
    at = i;
    mem.set("sefkan_radio", list[at].id);
    if (scroll) centre(smooth());
    if (start || (changed && on)) play(); else { if (changed) state = "off"; paint(); }
  }

  /* ---------- Dial ---------- */
  function centre(behavior) {
    const d = $(".rd-dial"), s = d?.children[at];
    if (d && s) d.scrollTo({ left: s.offsetLeft - (d.clientWidth - s.offsetWidth) / 2, behavior });
  }
  const nearest = d => { const mid = d.scrollLeft + d.clientWidth / 2; let best = 0, gap = Infinity; [...d.children].forEach((c, i) => { const g = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (g < gap) { gap = g; best = i; } }); return best; };

  function paint() {
    const s = list[at], on = state === "live" || state === "wait";
    box.dataset.state = state;
    $(".rd-name").textContent = on || open || state === "fail" ? s.name : t("radio");
    const btn = $(".rd-play");
    btn.innerHTML = on ? STOP : PLAY;
    btn.setAttribute("aria-label", on ? t("stop") : t("play", { s: s.name }));
    if (!open) return;
    const clock = new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : lang(), { hour: "2-digit", minute: "2-digit", timeZone: s.tz }).format(new Date());
    $(".rd-title").textContent = s.name;
    $(".rd-info").textContent = `${t(s.style)} · ${t("here", { t: clock, c: city(s) })}`;
    $(".rd-state").textContent = t(state);
    const site = $(".rd-site");
    site.href = s.site; site.textContent = `${t("site")} ↗`;
    box.querySelectorAll(".rd-stop").forEach((x, i) => { x.setAttribute("aria-pressed", String(i === at)); x.tabIndex = i === at ? 0 : -1; });
    box.querySelectorAll("[data-region]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.region === s.region)));
  }
  function draw() {
    box.dataset.open = open;
    box.setAttribute("aria-label", t("radio"));
    box.innerHTML = `${open ? `<div class="rd-panel" id="rd-panel">
        <div class="rd-top"><div class="rd-regions">${["dk", "world"].map(r => `<button type="button" data-region="${r}">${esc(t(r))}</button>`).join("")}</div><span class="rd-state" role="status"></span></div>
        <strong class="rd-title"></strong><span class="rd-info"></span>
        <div class="rd-tuner"><div class="rd-dial" role="group" aria-label="${esc(t("dial"))}">${list.map((s, i) => `<button class="rd-stop" type="button" data-i="${i}">${esc(s.name.replace(/^(DR P\d).*/, "$1"))}</button>`).join("")}</div></div>
        <div class="rd-foot"><button type="button" class="rd-step" data-step="-1" aria-label="${esc(t("prev"))}">${arrow("M14.5 6l-6 6 6 6")}</button><button type="button" class="rd-step" data-step="1" aria-label="${esc(t("next"))}">${arrow("M9.5 6l6 6-6 6")}</button>
          <input type="range" min="0" max="1" step="0.05" value="${+(mem.get("sefkan_radio_volume") ?? 0.8)}" aria-label="${esc(t("volume"))}"><a class="rd-site" target="_blank" rel="noopener noreferrer"></a></div>
      </div>` : ""}
      <div class="rd-pill"><button type="button" class="rd-play"></button><button type="button" class="rd-toggle" aria-expanded="${open}"${open ? ' aria-controls="rd-panel"' : ""} aria-label="${esc(t(open ? "close" : "open"))}">${BARS}<span class="rd-name"></span>${arrow(open ? "M7 10l5 5 5-5" : "M7 14l5-5 5 5")}</button></div>`;
    paint();
    if (!open) return;
    centre("auto");
    const dial = $(".rd-dial");
    let settle = 0, user = false;
    // Only a scroll the visitor makes changes the station; scrolling done by centre() does not.
    for (const e of ["pointerdown", "touchstart", "wheel"]) dial.addEventListener(e, () => { user = true; }, { passive: true });
    dial.onscroll = () => { clearTimeout(settle); settle = setTimeout(() => { if (user) { user = false; const i = nearest(dial); if (i !== at) tune(i, { scroll: false }); } }, 220); };
    dial.onkeydown = e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      tune(at + step);
      dial.children[at].focus({ preventScroll: true });
    };
    const volume = $("input");
    volume.oninput = () => { mem.set("sefkan_radio_volume", volume.value); if (audio) audio.volume = +volume.value; };
  }
  function toggle(to) { open = to; draw(); $(".rd-toggle").focus({ preventScroll: true }); }

  box.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.matches(".rd-play")) state === "live" || state === "wait" ? stop() : play();
    else if (b.matches(".rd-toggle")) toggle(!open);
    else if (b.dataset.i) tune(+b.dataset.i, { play: true });
    else if (b.dataset.step) tune(at + +b.dataset.step);
    else if (b.dataset.region && b.dataset.region !== list[at].region) tune(list.findIndex(s => s.region === b.dataset.region));
  });
  box.addEventListener("keydown", e => { if (e.key === "Escape" && open) toggle(false); });

  fetch(new URL("data/radio.json", ROOT)).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(d => {
    list = d.stations;
    at = Math.max(0, list.findIndex(s => s.id === mem.get("sefkan_radio")));
    draw();
    box.hidden = false;
    let shown = lang();
    new MutationObserver(() => { if (lang() !== shown) { shown = lang(); draw(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    setInterval(() => { if (open) paint(); }, 30000);
  }).catch(() => { /* without the station list the page is shown without the radio */ });
})();
