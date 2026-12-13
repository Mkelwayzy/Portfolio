(function () {
  var root = document.getElementById("pt"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_ptimer_v1";
  var T = en ? {
    name: "Project name", rate: "Hourly rate", cur: "Currency", add: "Add project", start: "Start", stop: "Stop", del: "Delete", reset: "Reset", plus: "+15 min", minus: "-15 min", earned: "Estimated value", total: "Total tracked", tot2: "Total estimated value",
    none: "No projects yet. Add one above.", conf: "Delete this project?", tip: "Tip: when the project is done, enter its price and these hours in the real hourly rate calculator.", rel: "Check your real hourly rate", href: "/en/hourly-rate/", rl: "Rate", ph: "e.g. Logo for Acme", noname: "Project", bill: "Invoice this time"
  } : {
    name: "اسم المشروع", rate: "سعر الساعة", cur: "العملة", add: "أضف مشروعاً", start: "ابدأ", stop: "إيقاف", del: "حذف", reset: "تصفير", plus: "+15 دقيقة", minus: "-15 دقيقة", earned: "القيمة التقديرية", total: "إجمالي الوقت", tot2: "إجمالي القيمة التقديرية",
    none: "لا توجد مشاريع بعد. أضف مشروعاً بالأعلى.", conf: "حذف هذا المشروع؟", tip: "نصيحة: بعد انتهاء المشروع أدخل سعره وهذه الساعات في حاسبة سعر الساعة الحقيقي.", rel: "افحص سعر ساعتك الحقيقي", href: "/hourly-rate/", rl: "السعر", ph: "مثال: شعار شركة النور", noname: "مشروع", bill: "فوتر الوقت ده"
  };
  var X = en ? { reset: "Reset all tracked time for this project? This cannot be undone.", minutes: "Manual adjustment (minutes)", add: "Add time", subtract: "Subtract time", invalid: "Enter a positive number of minutes (up to 100,000).", csv: "Export time report (CSV)", note: "Values are time × hourly rate, not payments received. CSV exports all projects at the moment you download it. Running timers keep running." } : { reset: "هل تريد تصفير كل الوقت المسجل لهذا المشروع؟ لا يمكن التراجع عن هذه الخطوة.", minutes: "تعديل الوقت يدوياً (بالدقائق)", add: "إضافة وقت", subtract: "خصم وقت", invalid: "أدخل عدداً موجباً من الدقائق (حتى 100,000).", csv: "تصدير تقرير الوقت (CSV)", note: "القيم تساوي الوقت × سعر الساعة، وليست دفعات مستلمة. يشمل CSV كل المشاريع لحظة التحميل. المؤقتات الجارية تستمر في العمل." };
  var P = []; try { P = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(P)) P = []; } catch (e) { P = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ms(p) { return Math.max(0, (p.ms || 0) + (p.t0 ? Date.now() - p.t0 : 0)); }
  function clock(x) { var s = Math.floor(x / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; function z(v) { return (v < 10 ? "0" : "") + v; } return z(h) + ":" + z(m) + ":" + z(s); }
  function money(v, cur) { return (Math.round(v * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + cur; }
  function num(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  var form = el("div", "pc-c"), g = el("div", "mg-in"), list = el("div"), totals = el("div", "mg-grid"), vals = {};
  [["name", "text", ""], ["rate", "number", ""], ["cur", "text", "SAR"]].forEach(function (k) { var w = el("label", "ql-f"); w.appendChild(el("span", "", T[k[0]])); var i = el("input"); i.type = k[1]; i.value = k[2]; i.maxLength = 50; if (k[0] === "name") i.placeholder = T.ph; if (k[1] === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } vals[k[0]] = i; w.appendChild(i); g.appendChild(w); });
  var ab = el("button", "pc-cta", T.add); ab.type = "button";
  ab.onclick = function () { P.unshift({ id: Date.now(), name: vals.name.value.trim() || T.noname, rate: num(vals.rate.value), cur: (vals.cur.value.trim() || "USD").slice(0, 8), ms: 0, t0: 0 }); vals.name.value = ""; save(); draw(); };
  form.appendChild(g); var acts = el("div", "pc-acts"); acts.appendChild(ab); form.appendChild(acts); root.appendChild(form); root.appendChild(totals); root.appendChild(list);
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
      bs.appendChild(btn(T.reset, "", function () { if (!confirm(X.reset)) return; p.ms = 0; if (p.t0) p.t0 = Date.now(); save(); tick(); }));
      bs.appendChild(btn(T.del, "", function () { if (confirm(T.conf)) { P = P.filter(function (x) { return x !== p; }); save(); draw(); } }));
      w.appendChild(bs);
      if (window.BZP && BZP.sendData && p.rate > 0) {
        var ib = btn(T.bill, "pc-t", function () {
          var hours = ms(p) / 3600000, amt = Math.round(hours * p.rate * 100) / 100;
          if (!(hours > 0)) return;
          var line = p.name + " (" + (Math.round(hours * 100) / 100) + (en ? " h at " : " ساعة × ") + p.rate + " " + p.cur + (en ? "/h" : "") + ") \u2014 " + amt;
          BZP.sendData("invoice", { t: "bill", c: "", p: p.name || "", u: p.cur || "", line: line });
        }); ib.style.marginTop = "8px"; w.appendChild(ib);
      }
      var manual = el("div", "pt-b"), label = el("label", "ql-f"), input = el("input"), error = el("p", "pc-pn");
      label.appendChild(el("span", "", X.minutes)); input.type = "number"; input.min = "0.01"; input.max = "100000"; input.step = "any"; input.inputMode = "decimal"; input.style.width = "100%"; label.appendChild(input); manual.appendChild(label);
      function adjust(sign) { var v = Number(input.value.replace(",", ".")); if (!isFinite(v) || v <= 0 || v > 100000) { error.textContent = X.invalid; return; } p.ms = Math.max(0, ms(p) + sign * v * 60000); if (p.t0) p.t0 = Date.now(); save(); input.value = ""; error.textContent = ""; tick(); }
      manual.appendChild(btn(X.add, "", function () { adjust(1); })); manual.appendChild(btn(X.subtract, "", function () { adjust(-1); })); error.setAttribute("role", "status"); w.appendChild(manual); w.appendChild(error); list.appendChild(w);
    }); tick();
  }
  function tick() {
    live.forEach(function (f) { f(); }); totals.textContent = ""; if (!P.length) return;
    var t = 0, by = {}; P.forEach(function (p) { var m = ms(p); t += m; by[p.cur] = (by[p.cur] || 0) + m / 3600000 * p.rate; });
    function card(l, v) { var c = el("div", "mg-c"); c.appendChild(el("small", "", l)); c.appendChild(el("b", "", v)); totals.appendChild(c); }
    card(T.total, clock(t)); card(T.tot2, Object.keys(by).map(function (k) { return money(by[k], k); }).join(" + "));
  }
  var exportButton = btn(X.csv, "pc-t", function () {
    var at = Date.now();
    function cell(v) { var t = String(v); if (/^[=+@\-\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; }
    var rows = [["project", "hours", "hourly_rate", "currency", "estimated_value", "timer_running"]];
    P.forEach(function (p) { var hours = Math.max(0, (p.ms || 0) + (p.t0 ? at - p.t0 : 0)) / 3600000; rows.push([p.name, hours.toFixed(6), p.rate, p.cur, (hours * p.rate).toFixed(2), p.t0 ? "yes" : "no"]); });
    var blob = new Blob(["\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = el("a"); a.href = URL.createObjectURL(blob); a.download = "project-time-" + new Date(at).toISOString().slice(0, 10) + ".csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }); root.appendChild(exportButton); root.appendChild(el("p", "pc-pn", X.note));
  setInterval(tick, 1000); draw();
})();
