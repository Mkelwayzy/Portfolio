(function () {
  var root = document.getElementById("hub"); if (!root) return;
  var base = root.getAttribute("data-base"), V = root.getAttribute("data-v"), en = root.getAttribute("data-ui") === "en";
  var tabs = Array.prototype.slice.call(root.querySelectorAll("[role=tab]")), panels = Array.prototype.slice.call(root.querySelectorAll(".hub-panel")), loaded = {};
  function load(id) {
    if (loaded[id]) return; loaded[id] = 1;
    var p = document.getElementById("hp-" + id), src = p.getAttribute("data-js"); if (!src) return;
    var s = document.createElement("script"); s.src = src + "?v=" + V;
    s.onerror = function () { var m = document.createElement("p"); m.className = "hub-load"; m.textContent = en ? "Could not load this tool. Check your connection." : "تعذّر تحميل الأداة. تحقق من الاتصال."; p.appendChild(m); loaded[id] = 0; };
    document.body.appendChild(s);
  }
  function show(id, push) {
    if (!document.getElementById("hp-" + id)) id = tabs[0].getAttribute("data-t");
    tabs.forEach(function (t) { var on = t.getAttribute("data-t") === id; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p) { p.hidden = p.id !== "hp-" + id; });
    load(id); try { localStorage.setItem("mk-hub-tab", id); } catch (e) {}
    if (push) history.replaceState(null, "", "#" + id);
  }
  tabs.forEach(function (t, i) {
    t.onclick = function () { show(t.getAttribute("data-t"), true); };
    t.onkeydown = function (e) { var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (en === false) n = -n; if (n) { var x = tabs[(i + n + tabs.length) % tabs.length]; x.focus(); x.click(); } };
  });
  var h = location.hash.replace("#", ""), last = ""; try { last = localStorage.getItem("mk-hub-tab") || ""; } catch (e) {}
  show(h || last || tabs[0].getAttribute("data-t"), false);
  window.addEventListener("hashchange", function () { var x = location.hash.replace("#", ""); if (x) show(x, false); });
  /* offline + install */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(base + "sw.js", { scope: base }).catch(function () {});
  var ib = document.getElementById("hubInstall"), dp = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); dp = e; if (ib) ib.hidden = false; });
  if (ib) ib.onclick = function () { if (dp) { dp.prompt(); dp.userChoice.then(function () { dp = null; ib.hidden = true; }); } };
  window.addEventListener("appinstalled", function () { if (ib) ib.hidden = true; });
})();
