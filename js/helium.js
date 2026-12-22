/* Helium: stemmesamtale, guidede øvelser, profiler og lokale samtaler.
   Gemini og Claude: tale -> tekst (browser) -> AI -> oplæsning. ChatGPT: live-stemme over WebRTC. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const T = (s, v) => (window.L10N ? window.L10N.t(s, v) : s); // tale, filer og confirm(); selve siden oversættes af js/l10n.js
  const pageLang = () => (/^(da|en|tr)$/.test(document.documentElement.lang) ? document.documentElement.lang : "da");
  const LANGUAGE = { da: "dansk", en: "engelsk", tr: "tyrkisk" };
  const KEY = "helium_";
  const read = (name, empty) => { try { return JSON.parse(localStorage.getItem(KEY + name)) ?? empty; } catch (_) { return empty; } };
  const write = (name, value) => { try { localStorage.setItem(KEY + name, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
  const LOCALE = { da: "da-DK", tr: "tr-TR", en: "en-GB" };
  const GREETING = { tr: "Merhaba, seni duymak güzel. Bugün nasılsın?", en: "Hi, it is lovely to hear from you. How are you today?" };
  const NAMES = { gemini: "Gemini", chatgpt: "ChatGPT", claude: "Claude" };
  const APPS = [["Gemini", "https://gemini.google.com/app"], ["ChatGPT", "https://chatgpt.com/"], ["Claude", "https://claude.ai/new"], ["Copilot", "https://copilot.microsoft.com/"]];
  const CRISIS = /selvmord|selvskade|tage mit (eget )?liv|gøre skade på mig selv|skade(r)? mig selv|(vil|orker|gider) ikke (at )?leve|(vil|ønsker) (bare |gerne |at )*dø\b|intihar|kendime zarar|ölmek isti|yaşamak istemi|suicid|kill myself|end my life|hurt myself|want to die/i;
  const LIVE_LIMIT = 20 * 60 * 1000;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  let data, run = 0, messages = [], savedId = null, answer = null, connection = null;
  let exercise = false; // Øvelserne læses op på sidens sprog.
  let cancelSound = () => {}, cancelWait = () => {}, wakeLock = null;
  let user = { name: "", language: pageLang(), energy: "", about: "", voice: "device", ...read("user", {}) };
  const server = { url: read("server", "") || document.querySelector('meta[name="helium-server"]').content, code: read("code", ""), providers: null };

  const picked = name => document.querySelector(`input[name="${name}"]:checked`)?.value;
  const profile = () => data.profiles.find(p => p.id === picked("profile")) ?? data.profiles[0];
  const say = (id, text, bad = false) => { $(id).textContent = text; $(id).classList.toggle("bad", bad); };
  const orb = (state, text) => { $("orb").dataset.state = state; $("orbText").textContent = text; };

  /* ---------- Server ---------- */
  async function api(path, body) {
    let res;
    try {
      res = await fetch(server.url.replace(/\/+$/, "") + path, { method: "POST", headers: { "content-type": "application/json", "x-access-code": server.code }, body: JSON.stringify(body) });
    } catch (_) { throw new Error("Kunne ikke nå serveren. Tjek adressen og din internetforbindelse."); }
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Serveren gav en fejl (${res.status}).`);
    return res;
  }
  const context = () => ({ profile: profile().id, user: { name: user.name, language: user.language, energy: user.energy, about: user.about } });

  async function connect() {
    say("serverStatus", "Forbinder …");
    try {
      server.providers = (await (await api("/status", {})).json()).providers;
      const names = Object.keys(NAMES).filter(k => server.providers[k]).map(k => NAMES[k]);
      say("serverStatus", names.length ? `Forbundet. Klar: ${names.join(", ")}.` : "Forbundet, men serveren har ingen AI-nøgler endnu.", !names.length);
    } catch (e) { server.providers = null; say("serverStatus", e.message, true); }
    drawProviders();
  }

  /* ---------- Lyd ud ---------- */
  function deviceSpeak(text) {
    if (!("speechSynthesis" in window)) return Promise.resolve();
    speechSynthesis.cancel();
    const code = exercise ? pageLang() : user.language, lang = LOCALE[code];
    const voices = speechSynthesis.getVoices().filter(v => v.lang.replace("_", "-").toLowerCase().startsWith(code));
    const voice = voices.find(v => /natural|premium|enhanced|google|siri/i.test(v.name)) ?? voices[0];
    // Korte bidder: nogle browsere afbryder lange oplæsninger.
    const parts = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
    return new Promise(done => {
      let stopped = false;
      cancelSound = () => { stopped = true; speechSynthesis.cancel(); done(); };
      const next = i => {
        if (stopped || i >= parts.length) return done();
        const u = new SpeechSynthesisUtterance(parts[i].trim());
        u.lang = lang; u.rate = 0.92; if (voice) u.voice = voice;
        u.onend = () => next(i + 1);
        u.onerror = () => next(i + 1);
        speechSynthesis.speak(u);
      };
      next(0);
    });
  }

  async function speak(text, id) {
    if (user.voice === "natural" && server.providers?.gemini) {
      try {
        const blob = await (await api("/speech", { text, profile: profile().id })).blob();
        if (id !== run) return;
        const audio = $("audio"), url = URL.createObjectURL(blob);
        audio.src = url;
        await new Promise((done, fail) => {
          cancelSound = () => { audio.pause(); done(); };
          audio.onended = done; audio.onerror = fail;
          audio.play().catch(fail);
        }).finally(() => URL.revokeObjectURL(url));
        return;
      } catch (_) { if (id !== run) return; say("status", "Den naturlige stemme virkede ikke. Bruger enhedens stemme."); }
    }
    if (id === run) await deviceSpeak(text);
  }

  /* iPhone tillader kun lyd, der er startet af et tryk. Åbn begge lydveje, mens trykket er gyldigt. */
  function unlockSound() {
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(" "));
    const audio = $("audio");
    audio.onended = audio.onerror = null;
    audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    audio.play().catch(() => {});
  }

  /* ---------- Lyd ind ---------- */
  function listen(id) {
    return new Promise(resolve => {
      let rec = null, quiet = 0, finished = false;
      const finish = text => { if (finished) return; finished = true; answer = null; rec?.abort(); resolve(text); };
      answer = finish;
      if (!Recognition) { say("status", "Denne browser kan ikke skrive tale ned. Skriv i feltet, eller vælg ChatGPT."); return; }
      const begin = () => {
        if (finished || id !== run) return;
        let heard = "", failed = null;
        rec = new Recognition();
        rec.lang = LOCALE[user.language]; rec.interimResults = true; rec.continuous = false;
        rec.onresult = e => {
          const all = [...e.results];
          heard = all.filter(r => r.isFinal).map(r => r[0].transcript).join(" ").trim();
          say("status", all.map(r => r[0].transcript).join(" "));
        };
        rec.onerror = e => { failed = e.error; };
        rec.onend = () => {
          if (finished) return;
          if (heard) return finish(heard);
          if (failed === "not-allowed" || failed === "service-not-allowed") return say("status", "Mikrofonen er ikke tilladt. Giv adgang i browseren, eller skriv i feltet.", true);
          if (failed && failed !== "no-speech" && failed !== "aborted") return say("status", "Talegenkendelsen virker ikke lige nu. Skriv i feltet i stedet.", true);
          if (++quiet < 4) return begin();
          finish("");
        };
        try { rec.start(); } catch (_) { say("status", "Kunne ikke starte mikrofonen. Skriv i feltet i stedet.", true); }
      };
      begin();
    });
  }

  /* ---------- Samtale ---------- */
  function add(role, text, extra = {}) {
    const m = { role, text, ...extra };
    messages.push(m);
    drawLog();
    if (role === "user") checkCrisis(text);
    return m;
  }
  const checkCrisis = text => { if (CRISIS.test(text)) $("crisis").hidden = false; };
  const spoken = () => messages.filter(m => m.text.trim()).map(({ role, text }) => ({ role, text: text.trim() }));

  function drawLog() {
    $("log").replaceChildren(...messages.filter(m => m.text).map(m => make("li", { className: m.role === "user" ? "user" : "" }, make("span", { className: "sr", textContent: m.role === "user" ? "Dig: " : "Helium: " }), make("span", { translate: false, textContent: m.text }))));
    $("log").scrollTop = $("log").scrollHeight;
  }

  function busy(on) {
    $("stop").hidden = !on; $("start").hidden = on;
    const offline = !server.providers;
    $("providers").closest("fieldset").hidden = $("write").hidden = offline; // Virker kun med forbindelse.
    $("appsNow").hidden = $("appsHint").hidden = on || !offline;
    $("start").classList.toggle("secondary", offline);
    $("text").disabled = $("send").disabled = !on;
    const some = messages.some(m => m.role === "user" && m.text);
    $("save").hidden = $("fresh").hidden = on || !some;
    $("start").textContent = some ? "Fortsæt samtale" : offline ? "Forbind egen AI" : "Start samtale";
    document.querySelectorAll('input[name="profile"], input[name="provider"]').forEach(i => { i.disabled = on || (i.name === "provider" && !server.providers?.[i.value]); });
  }

  function halt() {
    run += 1; exercise = false;
    answer?.(""); answer = null;
    cancelSound(); cancelWait();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (connection) { const c = connection; connection = null; clearTimeout(c.timer); c.stream?.getTracks().forEach(t => t.stop()); c.pc?.close(); $("audio").srcObject = null; }
    wakeLock?.release().catch(() => {}); wakeLock = null;
    messages = messages.filter(m => m.text.trim());
    $("player").hidden = true;
    orb("idle", "Klar"); busy(false);
  }
  async function begin() { halt(); try { wakeLock = await navigator.wakeLock?.request("screen"); } catch (_) { /* valgfrit */ } }

  async function turns(provider) {
    const id = run;
    try {
      if (!messages.length) {
        const hello = add("assistant", GREETING[user.language] ?? profile().greeting);
        orb("speak", "Taler"); await speak(hello.text, id);
      }
      while (id === run) {
        if (messages.at(-1).role === "assistant") {
          orb("listen", "Lytter"); say("status", "Jeg lytter. Tag dig god tid.");
          const text = await listen(id);
          if (id !== run) return;
          if (!text) { halt(); say("status", "Vi holder en pause. Tryk på Fortsæt, når du er klar."); return; }
          add("user", text);
        }
        orb("think", "Tænker"); say("status", "");
        const { text } = await (await api("/chat", { provider, ...context(), messages: spoken() })).json();
        if (id !== run) return;
        add("assistant", text);
        orb("speak", "Taler"); await speak(text, id);
      }
    } catch (e) { if (id === run) { halt(); say("status", e.message, true); } }
  }

  async function live() {
    const id = run;
    const c = connection = {};
    orb("think", "Forbinder"); say("status", "");
    try {
      c.stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => { throw new Error("Mikrofonen er ikke tilladt. Giv adgang i browseren, og prøv igen."); });
      if (id !== run) return c.stream.getTracks().forEach(t => t.stop());
      const pc = c.pc = new RTCPeerConnection();
      const audio = $("audio");
      audio.onended = audio.onerror = null;
      pc.ontrack = e => { audio.removeAttribute("src"); audio.srcObject = e.streams[0]; audio.play().catch(() => say("status", "Tryk på Stop, og start igen for at få lyd.", true)); };
      c.stream.getTracks().forEach(t => pc.addTrack(t, c.stream));
      const channel = c.channel = pc.createDataChannel("oai-events");
      const send = event => channel.send(JSON.stringify(event));
      const item = (role, text) => ({ type: "conversation.item.create", item: { type: "message", role, content: [{ type: role === "user" ? "input_text" : "output_text", text }] } });
      c.write = text => { add("user", text); send(item("user", text)); send({ type: "response.create" }); };
      channel.onopen = () => {
        if (messages.length) spoken().forEach(m => send(item(m.role, m.text)));
        send({ type: "response.create" });
        orb("listen", "Lytter"); say("status", "Du kan tale og afbryde, som du vil.");
      };
      const waiting = {}; let reply = null;
      channel.onmessage = ({ data: raw }) => {
        if (id !== run) return;
        const e = JSON.parse(raw);
        if (e.type === "input_audio_buffer.committed") waiting[e.item_id] = add("user", "");
        else if (e.type === "conversation.item.input_audio_transcription.completed") {
          const m = waiting[e.item_id] ?? add("user", "");
          m.text = e.transcript ?? ""; checkCrisis(m.text); drawLog();
        } else if (e.type === "response.output_audio_transcript.delta") { reply ??= add("assistant", ""); reply.text += e.delta; drawLog(); }
        else if (e.type === "response.output_audio_transcript.done") reply = null;
        else if (e.type === "output_audio_buffer.started") orb("speak", "Taler");
        else if (e.type === "output_audio_buffer.stopped" || e.type === "output_audio_buffer.cleared" || e.type === "input_audio_buffer.speech_started") orb("listen", "Lytter");
        else if (e.type === "error") say("status", "ChatGPT meldte en fejl. Stop, og start igen, hvis samtalen går i stå.", true);
      };
      pc.onconnectionstatechange = () => { if (id === run && ["failed", "disconnected"].includes(pc.connectionState)) { halt(); say("status", "Forbindelsen blev afbrudt. Tryk på Fortsæt for at prøve igen.", true); } };
      await pc.setLocalDescription(await pc.createOffer());
      const { sdp } = await (await api("/live", { sdp: pc.localDescription.sdp, ...context() })).json();
      if (id !== run) return;
      await pc.setRemoteDescription({ type: "answer", sdp });
      c.timer = setTimeout(() => { halt(); say("status", "Samtalen stopper efter 20 minutter for at styre forbruget. Du kan fortsætte."); }, LIVE_LIMIT);
    } catch (e) { if (id === run) { halt(); say("status", e.message, true); } }
  }

  /* ---------- Guidede øvelser ---------- */
  const minutes = s => Math.max(1, Math.round(s.steps.reduce((sum, [text, pause]) => sum + pause + text.length / 13, 0) / 60));
  const pauseFor = (seconds, id) => new Promise(done => {
    let left = seconds;
    const tick = () => { $("playInfo").textContent = `Pause · ${left} sek.`; };
    const timer = setInterval(() => { left -= 1; if (left <= 0) end(); else tick(); }, 1000);
    const end = () => { clearInterval(timer); cancelWait = () => {}; done(); };
    cancelWait = end; if (id === run) tick(); else end();
  });
  async function play(session) {
    unlockSound(); await begin();
    const id = run;
    $("player").hidden = false; $("stop").hidden = false; $("appsNow").hidden = $("appsHint").hidden = $("start").hidden = $("save").hidden = $("fresh").hidden = true;
    $("playTitle").textContent = session.title;
    $("player").scrollIntoView({ block: "center" });
    exercise = true;
    try {
      for (const [i, [text, seconds]] of session.steps.entries()) {
        $("playLine").textContent = text; $("playInfo").textContent = `Trin ${i + 1} af ${session.steps.length}`;
        orb("speak", "Taler"); await speak(T(text), id);
        if (id !== run) return;
        orb("listen", "Pause"); await pauseFor(seconds, id);
        if (id !== run) return;
      }
      $("playLine").textContent = session.after; $("playInfo").textContent = "Øvelsen er slut.";
      orb("speak", "Taler"); await speak(T(session.after), id);
      if (id === run) { orb("idle", "Klar"); busy(false); }
    } finally { if (id === run) exercise = false; }
  }

  /* ---------- Filer ---------- */
  const when = iso => new Date(iso).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" });
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    make("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const asText = c => `Helium · ${c.profile} · ${c.ai}\n${when(c.date)}\n\n${c.messages.map(m => `${m.role === "user" ? T("Mig:") : "Helium:"} ${m.text}`).join("\n\n")}\n`;
  function drawSaved() {
    const all = read("saved", []);
    $("savedEmpty").hidden = all.length > 0;
    $("backup").disabled = !all.length;
    $("saved").replaceChildren(...all.map(c => {
      const del = make("button", { type: "button", className: "link danger", textContent: "Slet" });
      const get = make("button", { type: "button", className: "link", textContent: "Hent som tekst" });
      get.onclick = () => download(`helium-${c.date.slice(0, 10)}.txt`, asText(c), "text/plain;charset=utf-8");
      del.onclick = () => { if (!confirm(T("Slet denne samtale? Det kan ikke fortrydes."))) return; write("saved", read("saved", []).filter(x => x.id !== c.id)); if (savedId === c.id) savedId = null; drawSaved(); say("savedStatus", "Samtalen er slettet."); };
      return make("li", {}, make("details", {}, make("summary", { textContent: `${when(c.date)} · ${c.profile} · ${c.ai}` }),
        ...c.messages.map(m => make("p", {}, make("strong", { textContent: m.role === "user" ? "Mig: " : "Helium: " }), make("span", { translate: false, textContent: m.text }))), get, del));
    }));
  }
  function saveTalk() {
    const all = read("saved", []);
    const old = all.find(c => c.id === savedId);
    savedId ??= crypto.randomUUID();
    const talk = { id: savedId, date: old?.date ?? new Date().toISOString(), profile: profile().title, ai: NAMES[picked("provider")] ?? "AI", messages: spoken() };
    const ok = write("saved", [talk, ...all.filter(c => c.id !== savedId)]);
    say("status", ok ? "Samtalen er gemt i denne browser." : "Kunne ikke gemme. Browserens lager er fuldt eller blokeret.", !ok);
    drawSaved();
  }
  const valid = c => c && typeof c.id === "string" && !Number.isNaN(Date.parse(c.date)) && Array.isArray(c.messages) && c.messages.every(m => ["user", "assistant"].includes(m?.role) && typeof m.text === "string");
  async function restore(file) {
    try {
      const found = JSON.parse(await file.text()).conversations.filter(valid)
        .map(c => ({ id: c.id, date: new Date(c.date).toISOString(), profile: String(c.profile), ai: String(c.ai), messages: c.messages.map(({ role, text }) => ({ role, text })) }));
      const mine = read("saved", []), fresh = found.filter(c => !mine.some(m => m.id === c.id));
      if (!write("saved", [...fresh, ...mine].sort((a, b) => b.date.localeCompare(a.date)))) throw new Error();
      drawSaved(); say("savedStatus", `${fresh.length} samtaler er indlæst.`);
    } catch (_) { say("savedStatus", "Filen kunne ikke indlæses. Vælg en sikkerhedskopi fra Helium.", true); }
  }

  /* ---------- Opsætning ---------- */
  function drawProviders() {
    const chosen = picked("provider") ?? read("provider", "gemini");
    const usable = k => Boolean(server.providers?.[k]);
    const current = usable(chosen) ? chosen : Object.keys(NAMES).find(usable) ?? chosen;
    $("providers").replaceChildren(...Object.entries(NAMES).map(([k, name]) => make("label", { className: "choice" }, make("input", { type: "radio", name: "provider", value: k, checked: k === current, disabled: !usable(k) }), name)));
    $("providerNote").textContent = "ChatGPT taler live, og du kan afbryde. Gemini og Claude svarer på skift.";
    busy(!$("stop").hidden);
  }

  function setup(d) {
    data = d;
    const chosen = read("profile", "helium");
    $("profiles").replaceChildren(...d.profiles.map((p, i) => make("label", { className: "choice" }, make("input", { type: "radio", name: "profile", value: p.id, checked: d.profiles.some(x => x.id === chosen) ? p.id === chosen : i === 0 }), p.title, make("small", { textContent: p.text }))));
    $("profiles").onchange = () => write("profile", picked("profile"));
    $("providers").onchange = () => write("provider", picked("provider"));
    $("sessions").replaceChildren(...d.sessions.map(s => {
      const b = make("button", { type: "button" }, make("strong", { textContent: s.title }), make("span", { textContent: s.goal }), make("span", { className: "min", textContent: `ca. ${minutes(s)} min.` }));
      b.onclick = () => play(s);
      return make("li", {}, b);
    }));
    $("start").onclick = async () => {
      if (!server.providers?.[picked("provider")]) { $("profil").scrollIntoView(); say("serverStatus", "Forbind først til din server her.", true); $("serverForm").elements.server.focus({ preventScroll: true }); return; }
      const provider = picked("provider");
      if (provider !== "chatgpt") unlockSound();
      await begin(); busy(true);
      return provider === "chatgpt" ? live() : turns(provider);
    };
    $("stop").onclick = $("playStop").onclick = () => { halt(); say("status", "Stoppet."); };
    $("playNext").onclick = () => { cancelSound(); cancelWait(); };
    $("save").onclick = saveTalk;
    $("fresh").onclick = () => { if (!savedId && !confirm(T("Samtalen er ikke gemt. Vil du starte en ny?"))) return; messages = []; savedId = null; $("crisis").hidden = true; drawLog(); busy(false); say("status", ""); };
    $("write").onsubmit = e => {
      e.preventDefault();
      const text = $("text").value.trim();
      if (!text) return;
      if (connection?.channel?.readyState === "open") connection.write(text);
      else if (answer) answer(text);
      else return say("status", "Vent, til Helium er færdig med at tale.");
      $("text").value = "";
    };
    drawProviders(); drawSaved();
    if (server.url && server.code) connect();
  }

  /* Teksten hentes på forhånd: mobilbrowsere tillader kun kopiering lige efter et tryk. */
  let instruction = "";
  fetch("./prompts/helium-system-prompt.da.md").then(r => r.ok ? r.text() : "").then(t => { instruction = t; }).catch(() => {});
  async function openApp(name, url, statusId) {
    if (!instruction || !data) return say(statusId, "Instruktionen er ikke hentet endnu. Prøv igen om et øjeblik.", true);
    try { await navigator.clipboard.writeText(`${instruction}\n## Valgt profil\n\n${profile().instructions}\n\nTal ${LANGUAGE[pageLang()]} med mig. Begynd med en kort, venlig hilsen.`); }
    catch (_) { return say(statusId, "Kunne ikke kopiere. Giv browseren adgang til udklipsholderen.", true); }
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    say(statusId, tab ? `Kopieret. Sæt teksten ind i ${name}, og send den.` : `Kopieret, men browseren blokerede fanen. Åbn selv ${name}, og sæt teksten ind.`);
  }
  $("apps").replaceChildren(...APPS.map(([name, url]) => {
    const b = make("button", { type: "button", className: "btn secondary", textContent: `Kopiér og åbn ${name}` });
    b.onclick = () => openApp(name, url, "appStatus");
    return b;
  }));
  $("appsNow").replaceChildren(...APPS.slice(0, 3).map(([name, url]) => {
    const b = make("button", { type: "button", className: "btn", textContent: name, ariaLabel: `Tal med ${name}` });
    b.onclick = () => openApp(name, url, "status");
    return b;
  }));

  const userForm = $("userForm").elements;
  for (const k of Object.keys(user)) if (userForm[k]) userForm[k].value = user[k];
  $("userForm").onsubmit = e => { e.preventDefault(); user = Object.fromEntries(new FormData(e.target)); say("userStatus", write("user", user) ? "Profilen er gemt i denne browser." : "Kunne ikke gemme i denne browser."); };

  const serverForm = $("serverForm").elements;
  serverForm.server.value = server.url; serverForm.code.value = server.code; serverForm.remember.checked = Boolean(server.code);
  $("serverForm").onsubmit = e => {
    e.preventDefault();
    const url = serverForm.server.value.trim();
    if (!/^https:\/\/|^http:\/\/localhost(:|\/|$)/.test(url)) return say("serverStatus", "Adressen skal begynde med https://", true);
    server.url = url; server.code = serverForm.code.value;
    write("server", url); write("code", serverForm.remember.checked ? server.code : "");
    connect();
  };
  $("forget").onclick = () => {
    if (!confirm(T("Slet profil, adgangskode og alle gemte samtaler på denne enhed? Det kan ikke fortrydes."))) return;
    Object.keys(localStorage).filter(k => k.startsWith(KEY)).forEach(k => localStorage.removeItem(k));
    location.reload();
  };
  $("backup").onclick = () => download(`helium-samtaler-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: "helium", version: 1, conversations: read("saved", []) }, null, 2), "application/json");
  $("restore").onchange = e => { const [file] = e.target.files; if (file) restore(file); e.target.value = ""; };
  window.addEventListener("pagehide", halt);

  fetch("./data/helium.json").then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setup)
    .catch(() => say("status", "Siden kunne ikke hente sine data. Prøv at genindlæse.", true));
})();
