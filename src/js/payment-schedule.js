(function () {
  var root = document.getElementById("ps"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    client: "Client name", project: "Project name", price: "Project price", cur: "Currency", dep: "Deposit (%)", fin: "Final payment (%)", ms: "Milestone payments in between", start: "Start date", gap: "Days between payments",
    rh: "Your schedule", lbl: "Payment", dl: "Due", am: "Amount", pc: "%", deposit: "Deposit", mile: "Milestone", final: "Final payment", total: "Total", none: "Enter the price to see the schedule.",
    bad: "Deposit and final payment add up to more than 100%.", sumh: "Summary to send", copy: "Copy summary", copied: "Copied", dlt: "Download .txt", lf: "Late fee", toInc: "Add to income tracker", incDone: "Added. Open the income tracker", incHref: "/en/income-tracker/", tip: "Tip: tie the final payment to delivery of the final files.",
    hi: function (c) { return "Hi" + (c ? " " + c : "") + ","; }, intro: function (p) { return "Here is the payment schedule for " + (p || "the project") + ":"; }, tot: "Total", out: "Please confirm and I will send the first invoice details.", due: "due", lc: "en-GB"
  } : {
    client: "اسم العميل", project: "اسم المشروع", price: "سعر المشروع", cur: "العملة", dep: "العربون (%)", fin: "الدفعة النهائية (%)", ms: "عدد الدفعات بينهما", start: "تاريخ البدء", gap: "الأيام بين الدفعات",
    rh: "جدولك", lbl: "الدفعة", dl: "الاستحقاق", am: "المبلغ", pc: "%", deposit: "العربون", mile: "دفعة", final: "الدفعة النهائية", total: "الإجمالي", none: "أدخل السعر لتظهر الدفعات.",
    bad: "العربون والدفعة النهائية مجموعهما أكثر من 100%.", sumh: "الملخص لإرساله", copy: "انسخ الملخص", copied: "تم النسخ", dlt: "تحميل .txt", lf: "غرامة التأخير", toInc: "أضف إلى كشف الدخل", incDone: "تمت الإضافة. افتح كشف الدخل", incHref: "/income-tracker/", tip: "نصيحة: اربط الدفعة النهائية بتسليم الملفات النهائية.",
    hi: function (c) { return "أهلاً" + (c ? " " + c : "") + "،"; }, intro: function (p) { return "هذا جدول دفعات " + (p || "المشروع") + ":"; }, tot: "الإجمالي", out: "أرجو التأكيد لأرسل لك تفاصيل الدفعة الأولى.", due: "الاستحقاق", lc: "ar-EG-u-nu-latn"
  };
  var today = new Date(); function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var S = { client: "", project: "", price: "", cur: "USD", dep: "40", fin: "30", ms: "1", start: iso(today), gap: "14" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function rows() {
    var price = n(S.price), d = Math.min(100, n(S.dep)), fi = Math.min(100, n(S.fin)), k = Math.max(0, Math.min(8, Math.round(n(S.ms)))), rest = 100 - d - fi;
    if (rest < 0) return null; if (k === 0 && rest > 0) { fi += rest; rest = 0; }
    var out = [], base = new Date(S.start + "T12:00:00"); if (isNaN(base)) base = new Date(); var gp = Math.max(0, n(S.gap));
    function dt(i) { var x = new Date(base.getTime() + i * gp * 86400000); return x.toLocaleDateString(T.lc, { day: "numeric", month: "short", year: "numeric" }); }
    function dtISO(i) { return iso(new Date(base.getTime() + i * gp * 86400000)); }
    var i = 0; if (d > 0) { out.push({ l: T.deposit, p: d, d: dt(i), iso: dtISO(i) }); i++; }
    for (var j = 1; j <= k; j++) { out.push({ l: T.mile + " " + j, p: rest / k, d: dt(i), iso: dtISO(i) }); i++; }
    if (fi > 0) { out.push({ l: T.final, p: fi, d: dt(i), iso: dtISO(i) }); i++; }
    var sum = 0; out.forEach(function (r) { r.a = Math.round(price * r.p) / 100; sum += r.a; });
    if (out.length) out[out.length - 1].a = Math.round((price - (sum - out[out.length - 1].a)) * 100) / 100;
    return out;
  }
  var box = el("div", "pc-c"), res = el("div"), cur;
  function field(label, key, type) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } i.value = S[key]; i.maxLength = 40; i.oninput = function () { S[key] = i.value; update(); }; w.appendChild(i); return w; }
  function text(r) {
    var L = [T.hi(S.client.trim()), "", T.intro(S.project.trim()), ""];
    r.forEach(function (x) { L.push((en ? "" : "\u200F") + "- " + x.l + ": " + f(x.a) + " " + S.cur + (en ? ", " : "\u200F، ") + T.due + " " + x.d); });
    L.push("", (en ? "" : "\u200F") + T.tot + ": " + f(n(S.price)) + " " + S.cur, "", T.out); return L.join("\n");
  }
  function update() {
    res.textContent = ""; var r = rows();
    if (!(n(S.price) > 0)) { res.appendChild(el("p", "pc-pn", T.none)); return; }
    if (!r) { res.appendChild(el("p", "mg-msg bad", T.bad)); return; }
    var tb = el("table", "ps-t"), th = el("tr"); [T.lbl, T.dl, T.am, T.pc].forEach(function (h) { th.appendChild(el("th", "", h)); }); tb.appendChild(th);
    var cols = [100, 74, 56, 42, 32, 24, 18, 13, 9, 6].map(function (o) { return "color-mix(in srgb, var(--tk-ink) " + o + "%, var(--tk-surface-3))"; }), bar = el("div", "ps-bar");
    r.forEach(function (x, i) { var tr = el("tr"); tr.appendChild(el("td", "", x.l)); tr.appendChild(el("td", "", x.d)); tr.appendChild(el("td", "", f(x.a) + " " + S.cur)); tr.appendChild(el("td", "", f(x.p) + "%")); tb.appendChild(tr); var b = el("i"); b.style.width = x.p + "%"; b.style.background = cols[i % cols.length]; bar.appendChild(b); });
    res.appendChild(bar); res.appendChild(tb);
    var todayISO = iso(new Date()), od = r.filter(function (x) { return x.iso && x.iso < todayISO; });
    if (od.length && window.BZP && BZP.sendData) {
      var lw = el("div", "ps-btns");
      od.forEach(function (x) {
        var lb = el("button", "pc-t", T.lf + ": " + x.l); lb.type = "button";
        lb.onclick = function () { BZP.sendData("late-fee", { t: "late", c: S.client.trim(), amt: x.a, u: (S.cur || "").trim(), due: x.iso }); };
        lw.appendChild(lb);
      });
      res.appendChild(lw);
    }
    res.appendChild(el("h2", "", T.sumh)); var pre = el("pre", "ps-sum", text(r)); pre.setAttribute("dir", "auto"); res.appendChild(pre);
    var bt = el("div", "ps-btns"), c = el("button", "pc-t", T.copy); c.type = "button"; c.onclick = function () { var t = pre.textContent; var done = function () { c.textContent = T.copied; setTimeout(function () { c.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else { var ta = el("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); } };
    var d = el("button", "pc-t", T.dlt); d.type = "button"; d.onclick = function () { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([pre.textContent], { type: "text/plain;charset=utf-8" })); a.download = "payment-schedule.txt"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); };
    var ib = el("button", "pc-t", T.toInc); ib.type = "button"; ib.onclick = function () {
      var P = []; try { P = JSON.parse(localStorage.getItem("mk_income_v1") || "[]"); if (!Array.isArray(P)) P = []; } catch (e) { P = []; }
      var base = new Date(S.start + "T12:00:00"); if (isNaN(base)) base = new Date(); var gp = Math.max(0, n(S.gap));
      r.forEach(function (x, i) { if (!(x.a > 0)) return; P.unshift({ id: Date.now() + "p" + i, c: (S.client.trim() || S.project.trim() || "-").slice(0, 60), a: x.a, cur: (S.cur.trim().toUpperCase().replace(/[^A-Z0-9\u0600-\u06FF.]/g, "").slice(0, 8)) || "EGP", d: iso(new Date(base.getTime() + i * gp * 86400000)), s: "pending", n: (x.l + (S.project.trim() ? " - " + S.project.trim() : "")).slice(0, 80) }); });
      try { localStorage.setItem("mk_income_v1", JSON.stringify(P)); } catch (e) {}
      ib.replaceWith(Object.assign(document.createElement("a"), { href: T.incHref, className: "pc-t", textContent: T.incDone }));
    };
    bt.appendChild(c); bt.appendChild(d); bt.appendChild(ib); res.appendChild(bt);
  }
  var g = el("div", "mg-in"); [["client", "text"], ["project", "text"], ["price", "number"], ["cur", "text"], ["dep", "number"], ["fin", "number"], ["ms", "number"], ["start", "date"], ["gap", "number"]].forEach(function (k) { g.appendChild(field(T[k[0]], k[0], k[1])); });
  box.appendChild(g); box.appendChild(el("p", "pc-pn", T.tip)); box.appendChild(el("h2", "", T.rh)); box.appendChild(res); root.appendChild(box); update();
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || rec.t !== "quote") return;
    if (rec.c) S.client = rec.c;
    if (rec.p) S.project = rec.p;
    if (rec.price) S.price = String(rec.price);
    if (rec.u) S.cur = rec.u;
    var ins = g.querySelectorAll("input"), keys = ["client", "project", "price", "cur", "dep", "fin", "ms", "start", "gap"];
    keys.forEach(function (k, i) { if (ins[i]) ins[i].value = S[k]; });
    update();
  });
})();
