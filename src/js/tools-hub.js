(function () {
  var root = document.getElementById("hub"); if (!root) return;
  var base = root.getAttribute("data-base"), V = root.getAttribute("data-v"), en = root.getAttribute("data-ui") === "en";
  var tabs = Array.prototype.slice.call(root.querySelectorAll("[role=tab]")), panels = Array.prototype.slice.call(root.querySelectorAll(".hub-panel")), loaded = {};
  var pickerLabel = document.createElement("label"); pickerLabel.className = "ql-f";
  var pickerText = document.createElement("span"); pickerText.textContent = en ? "Choose a tool" : "اختر أداة";
  var picker = document.createElement("select"); picker.id = "hubToolPicker"; picker.style.cssText = "display:block;width:100%;min-height:48px;margin-top:8px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit";
  tabs.forEach(function (t) { var o = document.createElement("option"); o.value = t.getAttribute("data-t"); o.textContent = t.textContent; picker.appendChild(o); });
  pickerLabel.appendChild(pickerText); pickerLabel.appendChild(picker); root.insertBefore(pickerLabel, root.firstChild);
  picker.onchange = function () { show(picker.value, true); };
  function load(id) {
    if (loaded[id]) return; loaded[id] = 1;
    var p = document.getElementById("hp-" + id), src = p.getAttribute("data-js"); if (!src) return;
    var s = document.createElement("script"); s.src = src + "?v=" + V;
    s.onerror = function () { var m = document.createElement("p"); m.className = "hub-load"; m.textContent = en ? "Could not load this tool. Check your connection." : "تعذّر تحميل الأداة. تحقق من الاتصال."; var retry = document.createElement("button"); retry.type = "button"; retry.className = "pc-t"; retry.textContent = en ? "Retry loading" : "إعادة المحاولة"; retry.onclick = function () { m.remove(); retry.remove(); load(id); }; p.appendChild(m); p.appendChild(retry); loaded[id] = 0; };
    document.body.appendChild(s);
  }
  function show(id, push) {
    if (!document.getElementById("hp-" + id)) id = tabs[0].getAttribute("data-t");
    tabs.forEach(function (t) { var on = t.getAttribute("data-t") === id; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; });
    picker.value = id;
    panels.forEach(function (p) { p.hidden = p.id !== "hp-" + id; });
    load(id); try { localStorage.setItem("mk-hub-tab", id); } catch (e) {}
    if (push) {
      history.replaceState(null, "", "#" + id);
      var selected = tabs.filter(function (t) { return t.getAttribute("data-t") === id; })[0];
      if (selected) selected.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  tabs.forEach(function (t, i) {
    t.onclick = function () { show(t.getAttribute("data-t"), true); };
    t.onkeydown = function (e) { var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!en) n = -n; var target = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : n ? (i + n + tabs.length) % tabs.length : -1; if (target >= 0) { e.preventDefault(); tabs[target].focus(); tabs[target].click(); } };
  });
  var cardsEl = document.getElementById("hubCards"), backEl = document.getElementById("hubBack");
  function view() {
    var x = location.hash.replace("#", ""), ok = x && document.getElementById("hp-" + x);
    root.hidden = !ok; if (cardsEl) cardsEl.hidden = !!ok; if (backEl) backEl.hidden = !ok;
    if (ok) { show(x, false); window.scrollTo(0, 0); }
  }
  if (cardsEl) Array.prototype.forEach.call(cardsEl.querySelectorAll("a[data-t]"), function (a) { a.addEventListener("click", function (e) { if (navigator.onLine === false) { e.preventDefault(); location.hash = a.getAttribute("data-t"); } }); });
  view();
  window.addEventListener("hashchange", view);
  /* offline + install */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(base + "sw.js", { scope: base }).catch(function () {});
  var ib = document.getElementById("hubInstall"), dp = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); dp = e; if (ib) ib.hidden = false; });
  if (ib) ib.onclick = function () { if (dp) { dp.prompt(); dp.userChoice.then(function () { dp = null; ib.hidden = true; }); } };
  window.addEventListener("appinstalled", function () { if (ib) ib.hidden = true; });
})();
