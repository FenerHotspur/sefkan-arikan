/* Mental Værktøjskasse: viser data/mental_toolbox.json. Personlige noter gemmes kun i localStorage. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
  const T = (s, v) => (window.L10N ? window.L10N.t(s, v) : s); // for confirm() and files; the page itself is translated by js/l10n.js
  const KEY = "sefkan_toolbox_";
  const read = (name, empty) => { try { return JSON.parse(localStorage.getItem(KEY + name)) ?? empty; } catch (_) { return empty; } };
  const write = (name, value) => { try { localStorage.setItem(KEY + name, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const FAILED = "Kunne ikke gemme. Browseren blokerer lokal lagring.";
  const when = iso => new Date(iso).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" });
  const badge = e => `<span class="ev-badge ${"CDE".includes(e) ? "trad" : ""}">Evidens ${esc(e)}</span>`;
  const steps = list => `<ol class="steps">${list.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
  const links = x => [x.source_url, x.source2_url].filter(Boolean)
    .map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Kilde: ${esc(new URL(u).hostname.replace(/^www\./, ""))} ↗</a>`).join("");
  const foot = x => `<p class="limit-note"><strong>Vær opmærksom på:</strong> ${esc(x.limit)}</p><div class="links">${links(x)}</div>`;

  function toolCard(x) {
    return `<article class="card"><div class="meta-row"><span>${esc(x.by || "Øvelse")}</span>${badge(x.evidence)}</div>
      <h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>${steps(x.steps)}${foot(x)}</article>`;
  }

  function mentorCard(m) {
    return `<article class="card"><div class="meta-row"><span>${esc(m.role)}</span>${badge(m.evidence)}</div>
      <h3>${esc(m.name)}</h3><p>${esc(m.background)}</p>
      <h4>Kernetanker</h4><ul class="steps">${m.ideas.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
      <div class="detail-box"><strong>Prøv det selv</strong>${steps(m.practice)}</div>
      <section class="task" data-task="${esc(m.id)}" aria-label="Min opgave: ${esc(m.name)}"><h4>Min opgave</h4>
        <form></form><div class="status" role="status"></div><ul class="entries"></ul></section>${foot(m)}</article>`;
  }

  /* Skemaer med gemte notater, brugt til dagbøgerne og til opgaven hos hver mentor. */
  function notes({ name, title, fields, form, status, list }) {
    const entries = () => read(name, []);
    const field = f => {
      if (f.type === "choice") return `<label class="field">${esc(f.label)}<select name="${esc(f.id)}">${f.options.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select></label>`;
      if (f.type === "scale") return `<label class="field">${esc(f.label)}<input name="${esc(f.id)}" type="number" min="1" max="10" inputmode="numeric" /></label>`;
      return `<label class="field">${esc(f.label)}<textarea name="${esc(f.id)}"></textarea></label>`;
    };
    const drawEntries = () => {
      const all = entries();
      list.innerHTML = all.map((e, i) => `<li><strong>${esc(when(e.date))}</strong><dl>${fields.filter(f => e[f.id])
        .map(f => `<dt>${esc(f.label)}</dt><dd${f.type === "choice" ? "" : ' translate="no"'}>${esc(e[f.id])}</dd>`).join("")}</dl>
        <button class="link-btn" type="button" data-del="${i}">Slet<span style="position:absolute;left:-9999px"> notat fra ${esc(when(e.date))}</span></button></li>`).join("");
      form.querySelector("[data-export]").hidden = !all.length;
    };
    form.innerHTML = fields.map(field).join("") + `<div class="row"><button class="btn" type="submit">Gem notat</button><button class="btn secondary" type="button" data-export>Hent som tekst</button></div>`;
    status.textContent = "";
    form.onsubmit = ev => {
      ev.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      if (!fields.some(f => f.type !== "choice" && values[f.id].trim())) { status.textContent = "Skriv noget i mindst ét felt først."; return; }
      if (!write(name, [{ date: new Date().toISOString(), ...values }, ...entries()])) { status.textContent = FAILED; return; }
      form.reset();
      status.textContent = "Gemt i denne browser.";
      drawEntries();
    };
    form.onclick = ev => {
      if (!ev.target.closest("[data-export]")) return;
      const text = entries().map(e => [when(e.date), ...fields.filter(f => e[f.id]).map(f => `${T(f.label)}\n${T(e[f.id])}`)].join("\n\n")).join("\n\n----------\n\n");
      const url = URL.createObjectURL(new Blob([`${T(title)}\n\n${text}\n`], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = `${T(title).toLowerCase().replace(/[^\p{L}\d]+/gu, "-")}.txt`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    list.onclick = ev => {
      const btn = ev.target.closest("[data-del]");
      if (!btn || !confirm(T("Slet dette notat? Det kan ikke fortrydes."))) return;
      const all = entries();
      all.splice(Number(btn.dataset.del), 1);
      status.textContent = write(name, all) ? "Notatet er slettet." : FAILED;
      drawEntries();
    };
    drawEntries();
  }

  function diaries(list) {
    let current = list[0];
    const draw = () => {
      $("diaryTabs").innerHTML = list.map(d => `<button class="tab ${d === current ? "active" : ""}" type="button" aria-pressed="${d === current}" data-id="${esc(d.id)}">${esc(d.title)}</button>`).join("");
      $("diaryGuide").innerHTML = `<div class="meta-row"><span>Sådan gør du</span>${badge(current.evidence)}</div><h3>${esc(current.title)}</h3><p>${esc(current.intro)}</p>${steps(current.steps)}${foot(current)}`;
      notes({ name: "diary_" + current.id, title: current.title, fields: current.fields, form: $("diaryForm"), status: $("diaryStatus"), list: $("diaryEntries") });
    };
    $("diaryTabs").addEventListener("click", ev => {
      const id = ev.target.dataset.id;
      if (!id || id === current.id) return;
      const dirty = current.fields.some(f => f.type !== "choice" && $("diaryForm").elements[f.id].value.trim());
      if (dirty && !confirm(T("Du har et notat, der ikke er gemt. Vil du skifte alligevel?"))) return;
      current = list.find(d => d.id === id);
      draw();
      $("diaryTabs").querySelector(".active").focus();
    });
    draw();
  }

  /* Kort liste med "tilføj" og "fjern", brugt til Tankeparkering og Cookie Jar. */
  function shortList({ name, form, input, list, status, saved, remove }) {
    const draw = () => {
      $(list).innerHTML = read(name, []).map((x, i) => `<li><span translate="no">${esc(x)}</span><br><button class="link-btn" type="button" data-del="${i}">${esc(remove)}</button></li>`).join("");
    };
    $(form).addEventListener("submit", ev => {
      ev.preventDefault();
      const text = $(input).value.trim();
      if (!text) return;
      if (!write(name, [text, ...read(name, [])])) { $(status).textContent = FAILED; return; }
      $(input).value = "";
      $(status).textContent = saved();
      draw();
    });
    $(list).addEventListener("click", ev => {
      const i = ev.target.dataset.del;
      if (i === undefined) return;
      const all = read(name, []);
      all.splice(Number(i), 1);
      write(name, all);
      $(status).textContent = "Fjernet.";
      draw();
    });
    draw();
  }

  function qigong(q) {
    const TICKS = 10; // 4 sekunder ind, 6 sekunder ud
    let pos = 0, tick = 0, timer = null, done = false;
    $("qiTitle").textContent = q.title;
    $("qiText").innerHTML = `<span>${esc(q.text)}</span> <span>${esc(q.history)}</span>`;
    $("qiLimit").textContent = q.limit;
    $("qiLinks").innerHTML = badge(q.evidence) + links(q);
    const draw = () => {
      const p = q.positions[pos];
      const inhale = tick % TICKS < 4;
      $("qiName").textContent = done ? "Afslutning" : `${pos + 1}. ${p.da}`;
      $("qiCue").textContent = done ? q.closing : p.cue;
      const count = done ? "Alle otte stillinger er gennemført." : `Åndedrag ${Math.floor(tick / TICKS) + 1} af ${q.breaths}`;
      if ($("qiCount").textContent !== count) $("qiCount").textContent = count;
      $("breath").textContent = !timer ? (done ? "Færdig" : "Klar") : inhale ? "Ånd ind" : "Ånd ud";
      $("breath").className = "breath" + (timer ? (inhale ? " in" : " out") : "");
      $("qiToggle").textContent = timer ? "Pause" : done ? "Start forfra" : tick ? "Fortsæt" : "Start";
      $("qiPrev").disabled = !done && pos === 0;
      $("qiNext").disabled = done;
      document.querySelectorAll("#qiList button").forEach((b, i) => b.setAttribute("aria-current", String(!done && i === pos)));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const go = i => { done = i >= q.positions.length; pos = Math.max(0, Math.min(i, q.positions.length - 1)); tick = 0; if (done) stop(); draw(); };
    $("qiList").innerHTML = q.positions.map((p, i) => `<li><button type="button" data-i="${i}">${i + 1}. ${esc(p.da)}<small lang="en">${esc(p.en)}</small></button></li>`).join("");
    $("qiList").addEventListener("click", ev => { const b = ev.target.closest("[data-i]"); if (b) go(Number(b.dataset.i)); });
    $("qiPrev").addEventListener("click", () => go(done ? q.positions.length - 1 : pos - 1));
    $("qiNext").addEventListener("click", () => go(pos + 1));
    $("qiToggle").addEventListener("click", () => {
      if (timer) stop();
      else {
        if (done) go(0);
        timer = setInterval(() => { tick += 1; if (tick >= TICKS * q.breaths) go(pos + 1); else draw(); }, 1000);
      }
      draw();
    });
    draw();
  }

  function render(d) {
    $("safety").textContent = d.safety_notice;
    diaries(d.diaries);
    $("thinkingGrid").innerHTML = d.thinking.map(toolCard).join("");
    $("mentorGrid").innerHTML = d.mentors.map(mentorCard).join("");
    d.mentors.forEach(m => {
      const box = document.querySelector(`[data-task="${m.id}"]`);
      notes({ name: "mentor_" + m.id, title: `Min opgave: ${m.name}`, fields: m.fields, form: box.querySelector("form"), status: box.querySelector(".status"), list: box.querySelector(".entries") });
    });
    $("driveGrid").innerHTML = d.drive.map(toolCard).join("");
    const jar = d.cookie_jar;
    $("jarIntro").innerHTML = `<div class="meta-row"><span>${esc(jar.by)}</span>${badge(jar.evidence)}</div><h3>${esc(jar.title)}</h3><p><span>${esc(jar.text)}</span> <span>${esc(jar.limit)}</span></p><div class="links">${links(jar)}</div>`;
    $("parkTime").value = read("park_time", "17:00");
    $("parkTime").addEventListener("change", ev => write("park_time", ev.target.value));
    shortList({ name: "parked", form: "parkForm", input: "parkText", list: "parkList", status: "parkStatus", remove: "Færdig med den",
      saved: () => `Parkeret til kl. ${$("parkTime").value || "17:00"}. Vend tilbage til det, du var i gang med.` });
    shortList({ name: "jar", form: "jarForm", input: "jarText", list: "jarList", status: "jarStatus", remove: "Fjern", saved: () => "Lagt i krukken." });
    $("jarDraw").addEventListener("click", () => {
      const all = read("jar", []);
      $("jarStatus").textContent = all.length ? `Husk: ${all[Math.floor(Math.random() * all.length)]}` : "Krukken er tom. Læg den første sejr i.";
    });
    qigong(d.qigong);
  }

  fetch("./data/mental_toolbox.json")
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(() => { $("loadError").textContent = "Værktøjerne kunne ikke hentes. Prøv at genindlæse siden."; });
})();
