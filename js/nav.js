/* Behaviour for the shared navigation (markup: scripts/site_nav.py, styles: css/nav.css).
   The menu already works without this file; here we add:
   - the visitor's language (sefkan_lang), switched instantly with the page's own language buttons
   - one menu open at a time, closing on Escape, outside click or after choosing a link
   - "you are here" highlighting in the "On this page" bar while scrolling */
(function () {
  "use strict";
  var LANGS = ["en", "da", "tr"];
  document.documentElement.classList.add("has-sn");

  function lang() {
    var l = null;
    try { l = localStorage.getItem("sefkan_lang"); } catch (e) {}
    if (LANGS.indexOf(l) < 0) l = document.documentElement.lang;
    return LANGS.indexOf(l) >= 0 ? l : "en";
  }
  function setMeta(desc) {
    [['meta[name="description"]', desc], ['meta[property="og:description"]', desc], ['meta[name="twitter:description"]', desc]].forEach(function (x) {
      var m = document.querySelector(x[0]); if (m) m.setAttribute("content", x[1]);
    });
  }
  function syncTitle() {  // page scripts translate document.title; previews follow it
    ['meta[property="og:title"]', 'meta[name="twitter:title"]'].forEach(function (q) { var m = document.querySelector(q); if (m && document.title) m.setAttribute("content", document.title); });
  }
  function applyLang() {
    var l = lang();
    document.querySelectorAll(".sn [data-en]").forEach(function (el) { var v = el.getAttribute("data-" + l); if (v && el.textContent !== v) el.textContent = v; });
    document.querySelectorAll(".sn-q[data-al-en]").forEach(function (b) { b.setAttribute("aria-label", b.getAttribute("data-al-" + l)); });
    // Pages without their own title translation can declare one: <meta name="title-i18n" content='{"da":"…","tr":"…"}'>
    var tm = document.querySelector('meta[name="title-i18n"]');
    if (tm) { try { var map = JSON.parse(tm.content); if (map[l]) document.title = map[l] + " — Sefkan Arıkan"; } catch (e) {} }
    // Search results and link previews in the visitor's language: <meta name="description-i18n" content='{"da":"…","en":"…","tr":"…"}'>
    var dm = document.querySelector('meta[name="description-i18n"]');
    if (dm) { try { var dmap = JSON.parse(dm.content); if (dmap[l]) setMeta(dmap[l]); } catch (e) {} }
    var site = { en: "Site", da: "Hjemmeside", tr: "Site" }[l];
    document.querySelectorAll("nav.sn").forEach(function (n) { n.setAttribute("aria-label", site); });
  }
  function closeAll(except) {
    document.querySelectorAll(".sn details[open]").forEach(function (d) { if (d !== except && !d.contains(except)) d.removeAttribute("open"); });
  }

  function init() {
    applyLang();
    syncTitle();
    // Previews follow later title changes made by the page's own scripts.
    if ("MutationObserver" in window) {
      var ti = document.querySelector("title"); if (ti) new MutationObserver(syncTitle).observe(ti, { childList: true, characterData: true, subtree: true });
    }
    document.querySelectorAll(".sn details").forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) closeAll(d); });
    });
    document.addEventListener("click", function (e) {
      var sum = e.target.closest(".sn summary");
      if (sum) closeAll(sum.parentElement);
      else if (!e.target.closest(".sn details")) closeAll(null);
      if (e.target.closest(".sn-i")) closeAll(null);
      if (e.target.closest("[data-lang]")) setTimeout(applyLang, 0);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var open = document.querySelector(".sn details[open]");
      if (open) { open.removeAttribute("open"); var s = open.querySelector("summary"); if (s) s.focus(); }
    });
    // Other scripts may change the language without a click (e.g. ?lang=): follow html[lang].
    new MutationObserver(applyLang).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    var links = [].slice.call(document.querySelectorAll(".sl a[href^='#']"));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    if (links.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var i = targets.indexOf(en.target);
          links.forEach(function (a, j) { a.classList.toggle("is-here", j === i); if (j === i) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      targets.forEach(function (t) { if (t) io.observe(t); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
