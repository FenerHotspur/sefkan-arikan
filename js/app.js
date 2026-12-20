// SEFKAN ARIKAN — Autonomous Ecosystem Frontend
(() => {
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function fetchJson(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
    return res.json();
  }

  function isExpired(item) {
    if (!item.date || item.evergreen) return false;
    const d = new Date(item.date);
    if (Number.isNaN(d.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  }

  function renderEventCard(item) {
    const cat = esc(item.category || "copenhagen");
    const dateLabel = item.date ? esc(item.date) : "Evergreen";
    const badgeClass = cat === "kung-fu" ? "gold" : (cat === "dating" ? "neutral" : "");
    return `
      <article class="card">
        <div>
          <div class="badge-row">
            <span class="badge ${badgeClass}">${cat}</span>
            <span style="font-family:var(--mono);font-size:0.68rem;color:var(--ink-muted)">${dateLabel}</span>
          </div>
          <h3 style="margin-top:10px">${esc(item.title)}</h3>
          <p style="margin-top:8px">${esc(item.summary)}</p>
        </div>
        <div class="card-foot">
          <span>Verified: ${esc(item.last_verified || "—")}</span>
          <a href="${esc(item.source_url)}" target="_blank" rel="noopener noreferrer">Kilde ↗</a>
        </div>
      </article>
    `;
  }

  function renderKungFuCard(item) {
    const tags = (item.tags || []).map((t) => `<span class="badge neutral">${esc(t)}</span>`).join(" ");
    return `
      <article class="card">
        <div>
          <div class="badge-row">
            <span class="badge gold">${esc(item.category)}</span>
            <span style="font-family:var(--mono);font-size:0.68rem;color:var(--ink-muted)">${esc(item.last_verified)}</span>
          </div>
          <h3 style="margin-top:10px">${esc(item.title)}</h3>
          <p style="margin-top:8px">${esc(item.summary)}</p>
          <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">${tags}</div>
        </div>
        <div class="card-foot">
          <span>Knowledge Library</span>
          <a href="${esc(item.source_url)}" target="_blank" rel="noopener noreferrer">Reference ↗</a>
        </div>
      </article>
    `;
  }

  function tokenizeQuery(q) {
    return String(q || "").toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
  }

  function scoreRecord(rec, tokens) {
    if (!tokens.length) return 1;
    const hay = `${rec.title} ${rec.summary} ${rec.category} ${(rec.tags || []).join(" ")} ${rec.city || ""}`.toLowerCase();
    return tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
  }

  window.EcosystemApp = {
    async init({ basePath = "./", defaultCategory = "all", mode = "home" } = {}) {
      const [eventsData, kungfuData, recsData] = await Promise.all([
        fetchJson(`${basePath}data/events.json`).catch(() => ({ events: [], archived: [] })),
        fetchJson(`${basePath}data/kungfu.json`).catch(() => ({ items: [] })),
        fetchJson(`${basePath}data/recommendations.json`).catch(() => ({ generated_at: null, picks: [] }))
      ]);

      const activeEvents = (eventsData.events || []).filter((e) => !isExpired(e));
      const kungfuItems = kungfuData.items || [];

      const statEvents = document.getElementById("stat-events");
      const statKf = document.getElementById("stat-kungfu");
      const statUpdated = document.getElementById("stat-updated");
      const statArchived = document.getElementById("stat-archived");
      if (statEvents) statEvents.textContent = String(activeEvents.length);
      if (statKf) statKf.textContent = String(kungfuItems.length);
      if (statUpdated) statUpdated.textContent = (eventsData.updated_at || "—").slice(0, 10);
      if (statArchived) statArchived.textContent = String((eventsData.archived || []).length);

      const grid = document.getElementById("events-grid");
      const kfGrid = document.getElementById("kungfu-grid");
      const recGrid = document.getElementById("recs-grid");
      const searchInput = document.getElementById("search-input");
      const pills = document.querySelectorAll(".pill[data-cat]");
      let currentCat = defaultCategory;

      const drawEvents = () => {
        if (!grid) return;
        const tokens = tokenizeQuery(searchInput ? searchInput.value : "");
        const filtered = activeEvents.filter((e) => {
          const catOk = currentCat === "all" || e.category === currentCat;
          return catOk && scoreRecord(e, tokens) > 0;
        });
        grid.innerHTML = filtered.length
          ? filtered.map(renderEventCard).join("")
          : `<div class="notice">Ingen poster matchede søgningen. Prøv et andet nøgleord eller vælg "Alle".</div>`;
      };

      const drawKungFu = () => {
        if (!kfGrid) return;
        const tokens = tokenizeQuery(searchInput ? searchInput.value : "");
        const filtered = kungfuItems.filter((k) => scoreRecord(k, tokens) > 0);
        kfGrid.innerHTML = filtered.length
          ? filtered.map(renderKungFuCard).join("")
          : `<div class="notice">Ingen Kung Fu-ressourcer matchede søgningen.</div>`;
      };

      const drawRecs = () => {
        if (!recGrid) return;
        const picks = recsData.picks || [];
        recGrid.innerHTML = picks.length
          ? picks.map(renderEventCard).join("")
          : `<div class="notice">Ingen ugentlige anbefalinger genereret endnu.</div>`;
        const recMeta = document.getElementById("recs-meta");
        if (recMeta && recsData.generated_at) recMeta.textContent = `Sidst opdateret: ${recsData.generated_at.slice(0, 10)}`;
      };

      pills.forEach((p) => p.addEventListener("click", () => {
        currentCat = p.dataset.cat;
        pills.forEach((x) => x.classList.toggle("active", x === p));
        drawEvents();
      }));

      if (searchInput) {
        searchInput.addEventListener("input", () => {
          drawEvents();
          drawKungFu();
        });
      }

      // Dataset Query Assistant (transparent client-side search — not a fake LLM)
      const aiForm = document.getElementById("ai-query-form");
      const aiInput = document.getElementById("ai-query-input");
      const aiResults = document.getElementById("ai-query-results");
      if (aiForm && aiInput && aiResults) {
        aiForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const q = aiInput.value.trim();
          const tokens = tokenizeQuery(q);
          const pool = [
            ...activeEvents.map((x) => ({ ...x, _kind: "Event/Directory" })),
            ...kungfuItems.map((x) => ({ ...x, _kind: "Knowledge" }))
          ];
          const ranked = pool
            .map((rec) => ({ rec, score: scoreRecord(rec, tokens) }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 6);

          aiResults.innerHTML = ranked.length
            ? ranked.map(({ rec }) => renderEventCard({ ...rec, summary: `[${rec._kind}] ${rec.summary}` })).join("")
            : `<div class="notice">Ingen direkte match i det offentlige datasæt for "${esc(q)}". Prøv fx: <em>Copenhagen</em>, <em>Wing Chun</em>, <em>Louisiana</em>, <em>VEGA</em>, <em>Meetup</em> eller <em>MBSR</em>.</div>`;
        });
      }

      if (mode === "kungfu") drawKungFu();
      else { drawEvents(); drawKungFu(); drawRecs(); }
    }
  };
})();
