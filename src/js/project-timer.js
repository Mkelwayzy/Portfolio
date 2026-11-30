(function () {
  var root = document.getElementById("pt"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_ptimer_v1";
  var T = en ? {
    name: "Project name", rate: "Hourly rate", cur: "Currency", add: "Add project", start: "Start", stop: "Stop", del: "Delete", reset: "Reset", plus: "+15 min", minus: "-15 min", earned: "Earned", total: "Total tracked", tot2: "Total earned",
    none: "No projects yet. Add one above.", conf: "Delete this project?", tip: "Tip: when the project is done, enter its price and these hours in the real hourly rate calculator.", rel: "Check your real hourly rate", href: "/en/hourly-rate/", rl: "Rate", ph: "e.g. Logo for Acme", noname: "Project"
  } : {
    name: "اسم المشروع", rate: "سعر الساعة", cur: "العملة", add: "أضف مشروعاً", start: "ابدأ", stop: "إيقاف", del: "حذف", reset: "تصفير", plus: "+15 دقيقة", minus: "-15 دقيقة", earned: "المكتسب", total: "إجمالي الوقت", tot2: "إجمالي المكتسب",
    none: "لا توجد مشاريع بعد. أضف مشروعاً بالأعلى.", conf: "حذف هذا المشروع؟", tip: "نصيحة: بعد انتهاء المشروع أدخل سعره وهذه الساعات في حاسبة سعر الساعة الحقيقي.", rel: "افحص سعر ساعتك الحقيقي", href: "/hourly-rate/", rl: "السعر", ph: "مثال: شعار شركة النور", noname: "مشروع"
  };
  var P = []; try { P = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(P)) P = []; } catch (e) { P = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ms(p) { return Math.max(0, (p.ms || 0) + (p.t0 ? Date.now() - p.t0 : 0)); }
  function clock(x) { var s = Math.floor(x / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; function z(v) { return (v < 10 ? "0" : "") + v; } return z(h) + ":" + z(m) + ":" + z(s); }
  function money(v, cur) { return (Math.round(v * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + cur; }
  function num(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  var form = el("div", "pc-c"), g = el("div", "mg-in"), list = el("div"), totals = el("div", "mg-grid"), vals = {};
  [["name", "text", ""], ["rate", "number", ""], ["cur", "text", "USD"]].forEach(function (k) { var w = el("label", "ql-f"); w.appendChild(el("span", "", T[k[0]])); var i = el("input"); i.type = k[1]; i.value = k[2]; i.maxLength = 50; if (k[0] === "name") i.placeholder = T.ph; if (k[1] === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } vals[k[0]] = i; w.appendChild(i); g.appendChild(w); });
  var ab = el("button", "pc-t", T.add); ab.type = "button"; ab.style.marginTop = "10px";
  ab.onclick = function () { P.unshift({ id: Date.now(), name: vals.name.value.trim() || T.noname, rate: num(vals.rate.value), cur: (vals.cur.value.trim() || "USD").slice(0, 8), ms: 0, t0: 0 }); vals.name.value = ""; save(); draw(); };
  form.appendChild(g); form.appendChild(ab); root.appendChild(form); root.appendChild(totals); root.appendChild(list);
  var tp = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = T.href; tp.appendChild(a); root.appendChild(tp);
  var live = [];
  function btn(label, cls, fn) { var b = el("button", cls || "", label); b.type = "button"; b.onclick = fn; return b; }
  function draw() {
    list.textContent = ""; live = []; if (!P.length) list.appendChild(el("p", "pc-pn", T.none));
    P.forEach(function (p) {
      var w = el("div", "pt-p" + (p.t0 ? " pt-run" : "")), h = el("div", "pt-h"); h.appendChild(el("b", "", p.name)); h.appendChild(el("small", "pc-pn", T.rl + ": " + money(p.rate, p.cur) + "/h")); w.appendChild(h);
      var c = el("div", "pt-clk"), e = el("p", "pt-e"); w.appendChild(c); w.appendChild(e); live.push(function () { var m = ms(p); c.textContent = clock(m); e.textContent = T.earned + ": " + money(m / 3600000 * p.rate, p.cur); });
      var bs = el("div", "pt-b");
      bs.appendChild(btn(p.t0 ? T.stop : T.start, "go", function () { if (p.t0) { p.ms = ms(p); p.t0 = 0; } else p.t0 = Date.now(); save(); draw(); }));
      bs.appendChild(btn(T.plus, "", function () { p.ms = ms(p) + 900000; if (p.t0) p.t0 = Date.now(); save(); tick(); }));
      bs.appendChild(btn(T.minus, "", function () { p.ms = Math.max(0, ms(p) - 900000); if (p.t0) p.t0 = Date.now(); save(); tick(); }));
      bs.appendChild(btn(T.reset, "", function () { p.ms = 0; if (p.t0) p.t0 = Date.now(); save(); tick(); }));
      bs.appendChild(btn(T.del, "", function () { if (confirm(T.conf)) { P = P.filter(function (x) { return x !== p; }); save(); draw(); } }));
      w.appendChild(bs); list.appendChild(w);
    }); tick();
  }
  function tick() {
    live.forEach(function (f) { f(); }); totals.textContent = ""; if (!P.length) return;
    var t = 0, by = {}; P.forEach(function (p) { var m = ms(p); t += m; by[p.cur] = (by[p.cur] || 0) + m / 3600000 * p.rate; });
    function card(l, v) { var c = el("div", "mg-c"); c.appendChild(el("small", "", l)); c.appendChild(el("b", "", v)); totals.appendChild(c); }
    card(T.total, clock(t)); card(T.tot2, Object.keys(by).map(function (k) { return money(by[k], k); }).join(" + "));
  }
  setInterval(tick, 1000); draw();
})();
