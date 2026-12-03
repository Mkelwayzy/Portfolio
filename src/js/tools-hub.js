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
  /* search + category filter */
  (function () {
    var q = document.getElementById("hubSearch"), chips = Array.prototype.slice.call(document.querySelectorAll(".hub-chips button")), emptyEl = document.getElementById("hubEmpty");
    if (!cardsEl) return;
    var cards = Array.prototype.slice.call(cardsEl.querySelectorAll("a[data-t]")), cat = "all";
    function norm(v) {
      return String(v || "").toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
        .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
        .replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647")
        .replace(/\s+/g, " ").trim();
    }
    function apply() {
      var term = norm(q ? q.value : ""), shown = 0;
      cards.forEach(function (a) {
        var ok = (cat === "all" || a.getAttribute("data-cat") === cat) && (!term || norm(a.getAttribute("data-name") || "").indexOf(term) >= 0 || norm(a.getAttribute("data-t") || "").indexOf(term) >= 0);
        a.hidden = !ok; if (ok) shown++;
      });
      Array.prototype.forEach.call(cardsEl.querySelectorAll(".hub-cat"), function (h) {
        var ck = h.getAttribute("data-for"), any = false;
        cards.forEach(function (a) { if (!a.hidden && a.getAttribute("data-cat") === ck) any = true; });
        h.hidden = !any || (cat !== "all" && cat !== ck);
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
      cardsEl.hidden = shown === 0;
    }
    if (q) q.addEventListener("input", apply);
    chips.forEach(function (b) {
      b.addEventListener("click", function () {
        cat = b.getAttribute("data-cat");
        chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        apply();
      });
    });
  })();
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
/* Hub: a private line about what the browser already holds (quotes, installments due) */
(function () {
  var box = document.getElementById("hubMine"); if (!box) return;
  var en = (document.documentElement.lang || "ar").slice(0, 2) === "en";
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addM(d, k) { var y = d.getFullYear(), m = d.getMonth() + k, dim = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(d.getDate(), dim)); }
  var parts = [], quotes = rd("mk-pricing-quotes-v1");
  if (Array.isArray(quotes) && quotes.length) {
    var n = quotes.length, qAr = n === 1 ? "عرض محفوظ واحد" : n === 2 ? "عرضان محفوظان" : n <= 10 ? "<b>" + n + "</b> عروض محفوظة" : "<b>" + n + "</b> عرضاً محفوظاً";
    var qEn = "<b>" + n + "</b> " + (n === 1 ? "saved quote" : "saved quotes");
    parts.push('<a href="' + (en ? "/en/pricing/" : "/pricing/") + '">' + (en ? qEn : qAr) + "</a>");
  }
  var inst = rd("mk-inst-v1");
  if (Array.isArray(inst) && inst.length) {
    var now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate()), soon = 0;
    inst.forEach(function (x) {
      if (!x || !x.s || !(x.m >= 1)) return;
      var st = pd(x.s), paid = 0;
      for (var k = 0; k < x.m; k++) if (addM(st, k) <= t) paid++;
      if (paid < x.m) { var nx = addM(st, paid); if (Math.round((nx - t) / 86400000) <= 7) soon++; }
    });
    if (soon) {
      var iAr = soon === 1 ? "دفعة واحدة مستحقة هذا الأسبوع" : soon === 2 ? "دفعتان مستحقتان هذا الأسبوع" : soon <= 10 ? "<b>" + soon + "</b> دفعات مستحقة هذا الأسبوع" : "<b>" + soon + "</b> دفعة مستحقة هذا الأسبوع";
      var iEn = "<b>" + soon + "</b> " + (soon === 1 ? "payment due this week" : "payments due this week");
      parts.push('<a href="' + (en ? "/en/installments-tracker/" : "/installments-tracker/") + '">' + (en ? iEn : iAr) + "</a>");
    }
  }
  if (!parts.length) return;
  box.innerHTML = "<span>" + (en ? "On this device:" : "على هذا الجهاز:") + "</span> " + parts.join('<span class="sep">·</span>');
  box.hidden = false;
})();
