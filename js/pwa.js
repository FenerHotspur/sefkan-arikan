/* Registers the service worker and offers a reload when a new version of the site is ready.
   Shows a small notice when the visitor is offline. */
(function () {
  "use strict";
  if (!("serviceWorker" in navigator) || location.protocol !== "https:" && location.hostname !== "localhost") return;
  var root = /\/(radar|copenhagen|culture|kung-fu|dating|ai)\//.test(location.pathname) ? "../" : "./";
  var T = { en: ["A new version is available.", "Update", "You're offline — showing saved pages. Events need a connection."],
            da: ["En ny version er klar.", "Opdatér", "Du er offline — viser gemte sider. Begivenheder kræver forbindelse."],
            tr: ["Yeni bir sürüm hazır.", "Güncelle", "Çevrimdışısınız — kayıtlı sayfalar gösteriliyor. Etkinlikler bağlantı gerektirir."] };
  function t(i) { var l; try { l = localStorage.getItem("sefkan_lang"); } catch (e) {} return (T[l] || T[document.documentElement.lang] || T.en)[i]; }
  function toast(msg, action) {
    var el = document.getElementById("pwa-toast") || document.createElement("div");
    el.id = "pwa-toast"; el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:70;max-width:calc(100% - 120px);background:#1E1D1B;color:#fff;padding:10px 14px;font:500 .85rem/1.4 Inter,system-ui,sans-serif;display:flex;gap:12px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.2)";
    el.textContent = msg;
    if (action) { var b = document.createElement("button"); b.textContent = action[0]; b.style.cssText = "min-height:36px;padding:0 12px;border:1px solid #fff;background:transparent;color:#fff;font:inherit;cursor:pointer"; b.onclick = action[1]; el.appendChild(b); }
    document.body.appendChild(el); return el;
  }
  var wanted = false;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register(root + "sw.js", { scope: root }).then(function (reg) {
      function offer(w) { toast(t(0), [t(1), function () { wanted = true; w.postMessage("skipWaiting"); }]); }
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener("updatefound", function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener("statechange", function () { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
    }).catch(function () {});
    // Reload only when the visitor chose "Update". On a first visit the worker takes control
    // (clients.claim) and also fires controllerchange — reloading then would load the page twice.
    var reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (wanted && !reloaded) { reloaded = true; location.reload(); } });
  });
  function net() { var el = document.getElementById("pwa-toast"); if (!navigator.onLine) toast(t(2)); else if (el && el.textContent === t(2)) el.remove(); }
  window.addEventListener("offline", net); window.addEventListener("online", net); if (!navigator.onLine) window.addEventListener("load", net);
})();
