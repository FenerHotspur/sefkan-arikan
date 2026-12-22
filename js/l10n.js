/* One translation layer for every page (Danish, English, Turkish).

   Interface texts live in each page's own dictionary (data-i18n). Everything else - cards built from
   data/*.json, status messages, labels, alt texts - is translated here by its source sentence, like
   gettext: data/l10n/<set>.<lang>.json maps the sentence written in the code or data to the visitor's
   language. The nightly data jobs can rewrite their files freely; translations are never overwritten.

   A key may hold placeholders: {n} matches a number, any other name matches text ("Trin {n} af {m}").
   Mark user-written text with translate="no" and it is left alone.

   This file also owns three things every page needs: remembering the language in the address bar,
   keeping the reader's place when the language changes, and landing on #section links even though
   content above them is still loading. */
(function () {
  "use strict";
  var LANGS = ["da", "en", "tr"], me = document.currentScript, ROOT = new URL("../", me.src);
  var SETS = ["site"].concat(me.getAttribute("data-set") || []);
  var VERSION = me.getAttribute("data-v") || "";
  var root = document.documentElement;
  var exact = {}, patterns = [], loaded = {}, texts = new WeakMap(), attrs = new WeakMap();
  var ATTRS = ["aria-label", "placeholder", "title", "alt"];
  var SKIP = "script,style,textarea,.sn,[translate=no],.wl-view,.lv-event,.lv-news";

  function lang() { return LANGS.indexOf(root.lang) >= 0 ? root.lang : "en"; }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] !== undefined ? v[k] : m; }); }

  function compile(dict) {
    exact = {}; patterns = [];
    Object.keys(dict).forEach(function (k) {
      if (!/\{\w+\}/.test(k)) { exact[k] = dict[k]; return; }
      var names = [];
      var re = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w+)\}/g, function (_, n) { names.push(n); return n === "n" || n === "m" ? "(\\d+)" : "(.+?)"; });
      patterns.push({ re: new RegExp("^" + re + "$"), names: names, to: dict[k] });
    });
  }
  function lookup(s) {
    if (own(exact, s)) return exact[s];
    if (s.length > 160) return null;
    for (var i = 0; i < patterns.length; i++) {
      var m = patterns[i].re.exec(s);
      if (!m) continue;
      var v = {};
      patterns[i].names.forEach(function (n, j) { v[n] = own(exact, m[j + 1]) ? exact[m[j + 1]] : m[j + 1]; });
      return fill(patterns[i].to, v);
    }
    return null;
  }
  /* For texts that never reach the page as such: confirm(), speech, files. */
  function T(source, vars) { var hit = lookup(source); return fill(hit === null ? source : hit, vars); }

  function doText(node) {
    var rec = texts.get(node), now = node.data;
    if (!rec || rec.out !== now) rec = { src: now, out: now };
    var core = rec.src.replace(/\s+/g, " ").trim();
    if (core.length < 2) return;
    var hit = lookup(core), out = hit === null ? rec.src : rec.src.match(/^\s*/)[0] + hit + rec.src.match(/\s*$/)[0];
    if (hit === null && rec.src === now) return;
    rec.out = out; texts.set(node, rec);
    if (now !== out) node.data = out;
  }
  function doAttrs(el) {
    var rec = attrs.get(el) || {}, used = false;
    ATTRS.forEach(function (a) {
      var now = el.getAttribute(a);
      if (!now) return;
      var r = rec[a];
      if (!r || r.out !== now) r = { src: now, out: now };
      var hit = lookup(r.src.trim()), out = hit === null ? r.src : hit;
      if (hit === null && r.src === now) return;
      r.out = out; rec[a] = r; used = true;
      if (now !== out) el.setAttribute(a, out);
    });
    if (used) attrs.set(el, rec);
  }
  function walk(node) {
    if (node.nodeType === 3) { if (node.parentElement && !node.parentElement.closest(SKIP)) doText(node); return; }
    if (node.nodeType !== 1 || node.closest(".sn,[translate=no],.wl-view,.lv-event,.lv-news")) return;
    if (node.hasAttributes()) doAttrs(node);
    if (node.matches("script,style,textarea")) return;
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function fetchSet(set, l) {
    // The tool sets are written in Danish, so Danish needs no file.
    if (set !== "site" && l === "da") return Promise.resolve({});
    return fetch(new URL("data/l10n/" + set + "." + l + ".json" + (VERSION ? "?v=" + VERSION : ""), ROOT)).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  }
  function use(l) {
    var key = l;
    return (loaded[key] = loaded[key] || Promise.all(SETS.map(function (s) { return fetchSet(s, l); })).then(function (all) { return Object.assign.apply(null, [{}].concat(all)); }))
      .then(function (dict) {
        if (lang() !== l) return;
        compile(dict);
        if (document.body) walk(document.body);
        document.dispatchEvent(new CustomEvent("l10n:ready", { detail: { lang: l } }));
      });
  }

  /* ---------- Language buttons ---------- */
  var KEY = "sefkan_lang";
  function markButtons() {
    document.querySelectorAll("button[data-lang]").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang();
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", String(on));
    });
  }
  function remember(l) {
    try { localStorage.setItem(KEY, l); } catch (e) { /* private mode: the address bar still holds it */ }
    try { var u = new URL(location.href); if (u.searchParams.get("lang") !== l) { u.searchParams.set("lang", l); history.replaceState(history.state, "", u); } } catch (e) { /* optional */ }
    var c = document.querySelector('link[rel="canonical"]'); if (c) c.href = c.href.split("?")[0] + "?lang=" + l;
  }
  var place = null;
  document.addEventListener("click", function (e) { // before the page's own handler redraws anything
    if (!e.target.closest || !e.target.closest("button[data-lang]")) return;
    place = null;
    var all = document.querySelectorAll("main section, main article, main h2, main h3");
    for (var i = 0; i < all.length; i++) { var top = all[i].getBoundingClientRect().top; if (top <= 160) place = { el: all[i], top: top }; else break; }
    if (scrollY < 80) place = null;
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-lang]");
    if (!b) return;
    var l = b.getAttribute("data-lang");
    if (LANGS.indexOf(l) < 0) return;
    if (root.lang !== l) root.lang = l;
    remember(l); markButtons();
    var keep = place;
    if (keep) hold(function () { return document.contains(keep.el) ? keep.el.getBoundingClientRect().top - keep.top : 0; }, 1500);
  });
  // Without storage the choice travels in the links instead.
  var stores = true; try { localStorage.setItem("sefkan_probe", "1"); localStorage.removeItem("sefkan_probe"); } catch (e) { stores = false; }
  if (!stores) document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (a && a.origin === location.origin && !a.hash) { var u = new URL(a.href); u.searchParams.set("lang", lang()); a.href = u; }
  }, true);

  /* ---------- Landing on #section while content above is still loading ---------- */
  var release = null;
  function hold(offset, ms) {
    if (release) release();
    var stop = false, end = Date.now() + ms;
    var EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];
    function quit() { stop = true; EVENTS.forEach(function (n) { removeEventListener(n, quit, true); }); release = null; }
    release = quit;
    EVENTS.forEach(function (n) { addEventListener(n, quit, { capture: true, passive: true }); });
    (function tick() {
      if (stop) return;
      var d = offset();
      if (Math.abs(d) > 2) scrollTo({ top: scrollY + d, behavior: "instant" });
      if (Date.now() < end) setTimeout(tick, 60); else quit();
    })();
  }
  function land() {
    var id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    var el = id && document.getElementById(id);
    if (!el) return;
    // A section that is folded away opens when someone is sent to it.
    for (var d = el.querySelector(":scope > details") || el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    var margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    hold(function () {
      if (!document.contains(el)) el = document.getElementById(id) || el;
      var d = el.getBoundingClientRect().top - margin, room = root.scrollHeight - innerHeight - scrollY;
      return d > 0 ? Math.min(d, Math.max(room, 0)) : d;
    }, 5000);
  }

  window.L10N = { t: T, lang: lang, land: land };

  function start() {
    markButtons();
    use(lang());
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === "childList") m.addedNodes.forEach(walk);
        else if (m.type === "characterData") walk(m.target);
        else if (m.target !== root && !m.target.closest(SKIP)) doAttrs(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    new MutationObserver(function () { markButtons(); use(lang()); }).observe(root, { attributes: true, attributeFilter: ["lang"] });
    if (location.hash) land();
    addEventListener("hashchange", land);
    // The same link again: the address does not change, but the section may have been folded since.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href*='#']");
      if (a && a.hash.length > 1 && a.href === location.href) land();
    });
  }
  if (document.body && document.readyState !== "loading") start(); else document.addEventListener("DOMContentLoaded", start);
})();
