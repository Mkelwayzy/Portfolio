(function () {
  var root = document.getElementById("ps"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    client: "Client name", project: "Project name", price: "Project price", cur: "Currency", dep: "Deposit (% of the project price)", fin: "Final payment (% of the project price)", ms: "Milestone payments in between", start: "Start date", gap: "Days between payments",
    qpsNote: "The quote you came from already says:", rh: "Your schedule", lbl: "Payment", dl: "Due", am: "Amount", pc: "% of the price", deposit: "Deposit", mile: "Milestone", final: "Final payment", total: "Total", none: "Enter the price to see the schedule.",
    bad: "Deposit and final payment add up to more than 100%.", sumh: "Summary to send", taxIn: "This price includes", taxWord: "tax", taxPre: "Before tax", sumTax: "Tax", sumIncl: "Total (tax included)", copy: "Copy summary", copied: "Copied", dlt: "Download .txt", lf: "Late fee", lfBtn: "Add a late fee", odNote: "These rows are past their due date. This tool does not know whether they were paid, so only add a late fee to one that has not arrived.", toInc: "Add to income tracker", incDone: "Open the income tracker", rcBtn: "Make a receipt", rcNote: "A payment that arrived can go into a receipt with the client, the project and the agreed total already in it. Add a late fee only to a row that has not arrived.",
    incN: function (n) { return n + (n === 1 ? " payment added to the income tracker" : " payments added to the income tracker"); }, incDup: function (n) { return n === 1 ? "One was already there." : n + " were already there."; }, incHref: "/en/income-tracker/", tip: "Tip: tie the final payment to delivery of the final files.",
    hi: function (c) { return "Hi" + (c ? " " + c : "") + ","; }, intro: function (p) { return "Here is the payment schedule for " + (p || "the project") + ":"; }, tot: "Total", out: "Please confirm and I will send the first invoice details.", due: "due", lc: "en-GB"
  } : {
    client: "اسم العميل", project: "اسم المشروع", price: "سعر المشروع", cur: "العملة", dep: "العربون (% من سعر المشروع)", fin: "الدفعة النهائية (% من سعر المشروع)", ms: "عدد الدفعات بينهما", start: "تاريخ البدء", gap: "الأيام بين الدفعات",
    qpsNote: "عرض السعر اللي جاي منه مكتوب فيه:", rh: "جدولك", lbl: "الدفعة", dl: "الاستحقاق", am: "المبلغ", pc: "% من السعر", deposit: "العربون", mile: "دفعة", final: "الدفعة النهائية", total: "الإجمالي", none: "أدخل السعر لتظهر الدفعات.",
    bad: "العربون والدفعة النهائية مجموعهما أكثر من 100%.", sumh: "الملخص لإرساله", taxIn: "السعر شامل ضريبة", taxWord: "", taxPre: "قبل الضريبة", sumTax: "ضريبة", sumIncl: "الإجمالي شامل الضريبة", copy: "انسخ الملخص", copied: "تم النسخ", dlt: "تحميل .txt", lf: "غرامة التأخير", lfBtn: "أضف غرامة تأخير", odNote: "دي الدفعات اللي فات تاريخ استحقاقها. الأداة مش عارفة إذا كانت اتقبضت ولا لأ، فحُط غرامة تأخير على اللي لسه مجاش بس.", toInc: "أضف إلى كشف الدخل", incDone: "افتح كشف الدخل", rcBtn: "اعمل إيصال", rcNote: "أي دفعة وصلت تقدر تطلع لها إيصال باسم العميل والمشروع والإجمالي جاهزين. وغرامة التأخير حُطها على الدفعة اللي لسه مجاتش بس.",
    incN: function (n) { return n === 1 ? "أُضيفت دفعة واحدة إلى كشف الدخل" : n === 2 ? "أُضيفت دفعتان إلى كشف الدخل" : n >= 3 && n <= 10 ? "أُضيفت " + n + " دفعات إلى كشف الدخل" : "أُضيفت " + n + " دفعة إلى كشف الدخل"; }, incDup: function (n) { return n === 1 ? "وواحدة كانت موجودة بالفعل." : "و" + n + " كانت موجودة بالفعل."; }, incHref: "/income-tracker/", tip: "نصيحة: اربط الدفعة النهائية بتسليم الملفات النهائية.",
    hi: function (c) { return "أهلاً" + (c ? " " + c : "") + "،"; }, intro: function (p) { return "هذا جدول دفعات " + (p || "المشروع") + ":"; }, tot: "الإجمالي", out: "أرجو التأكيد لأرسل لك تفاصيل الدفعة الأولى.", due: "الاستحقاق", lc: "ar-EG-u-nu-latn"
  };
  var today = new Date(); function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var S = { client: "", project: "", price: "", cur: "SAR", dep: "40", fin: "30", ms: "1", start: iso(today), gap: "14", tax: 0, sub: 0, qps: "" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  /* an amount is one left-to-right unit inside an Arabic sentence, or the currency jumps in front */
  function fm(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function m2(x, cur) { var t = fm(x) + " " + cur; return en ? t : "\u2066" + t + "\u2069"; }
  function mp(x, cur) { var t = fm(x) + "\u00A0" + cur; return en ? t : "\u2066" + t + "\u2069"; }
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
    r.forEach(function (x) { L.push((en ? "" : "\u200F") + "- " + x.l + ": " + m2(x.a, S.cur) + (en ? ", " : "\u200F، ") + T.due + " " + x.d); });
    if (S.tax > 0 && S.sub > 0) L.push("", (en ? "" : "\u200F") + T.taxPre + ": " + mp(S.sub, S.cur) + " \u00B7 " + T.sumTax + " (" + f(S.tax) + "%): " + mp(n(S.price) - S.sub, S.cur));
    L.push("", (en ? "" : "\u200F") + (S.tax > 0 && S.sub > 0 ? T.sumIncl : T.tot) + ": " + mp(n(S.price), S.cur), "", T.out); return L.join("\n");
  }
  function update() {
    res.textContent = ""; var r = rows();
    if (!(n(S.price) > 0)) { res.appendChild(el("p", "pc-pn", T.none)); return; }
    if (!r) { res.appendChild(el("p", "mg-msg bad", T.bad)); return; }
    var tb = el("table", "ps-t"), th = el("tr"); [T.lbl, T.dl, T.am, T.pc].forEach(function (h) { th.appendChild(el("th", "", h)); }); tb.appendChild(th);
    var cols = [100, 74, 56, 42, 32, 24, 18, 13, 9, 6].map(function (o) { return "color-mix(in srgb, var(--tk-ink) " + o + "%, var(--tk-surface-3))"; }), bar = el("div", "ps-bar");
    r.forEach(function (x, i) { var tr = el("tr"); tr.appendChild(el("td", "", x.l)); tr.appendChild(el("td", "", x.d)); tr.appendChild(el("td", "", m2(x.a, S.cur))); tr.appendChild(el("td", "", f(x.p) + "%")); tb.appendChild(tr); var b = el("i"); b.style.width = x.p + "%"; b.style.background = cols[i % cols.length]; bar.appendChild(b); });
    res.appendChild(bar); res.appendChild(tb);
    if (S.tax > 0 && S.sub > 0) res.appendChild(el("p", "pc-pn", T.taxIn + " " + f(S.tax) + "%" + (T.taxWord ? " " + T.taxWord : "") + " (" + mp(n(S.price) - S.sub, S.cur) + "). " + T.taxPre + ": " + mp(S.sub, S.cur)));
    if (window.BZP && BZP.sendData) {
      var rw = el("div", "ps-btns"); res.appendChild(el("p", "pc-pn", T.rcNote));
      r.forEach(function (x) {
        var rb = el("button", "pc-t", T.rcBtn + " (" + x.l + ")"); rb.type = "button";
        rb.onclick = function () { BZP.sendData("receipt", { t: "sch", c: S.client.trim(), p: S.project.trim(), cur: (S.cur || "").trim(), amt: x.a, total: n(S.price), note: x.l, rate: S.tax > 0 ? S.tax : "" }); };
        rw.appendChild(rb);
      });
      res.appendChild(rw);
    }
    var todayISO = iso(new Date()), od = r.filter(function (x) { return x.iso && x.iso < todayISO; });
    if (od.length && window.BZP && BZP.sendData) {
      var lw = el("div", "ps-btns"); res.appendChild(el("p", "pc-pn", T.odNote));
      od.forEach(function (x) {
        var lb = el("button", "pc-t", T.lfBtn + " (" + x.l + ")"); lb.type = "button";
        lb.onclick = function () { BZP.sendData("late-fee", { t: "late", c: S.client.trim(), amt: x.a, u: (S.cur || "").trim(), due: x.iso }); };
        lw.appendChild(lb);
      });
      res.appendChild(lw);
    }
    res.appendChild(el("h2", "", T.sumh)); var pre = el("pre", "ps-sum", text(r)); pre.setAttribute("dir", "auto"); res.appendChild(pre);
    var bt = el("div", "ps-btns"), c = el("button", "pc-t", T.copy); c.type = "button"; c.onclick = function () { var t = pre.textContent; var done = function () { c.textContent = T.copied; setTimeout(function () { c.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else { var ta = el("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); } };
    var d = el("button", "pc-t", T.dlt); d.type = "button"; d.onclick = function () { var cr = window.BZCREDIT ? "\n\n" + BZCREDIT.line() + "\n" + BZCREDIT.arLine : ""; var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([pre.textContent + cr], { type: "text/plain;charset=utf-8" })); a.download = "payment-schedule.txt"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); };
    var ib = el("button", "pc-t", T.toInc); ib.type = "button"; ib.onclick = function () {
      var P = []; try { P = JSON.parse(localStorage.getItem("mk_income_v1") || "[]"); if (!Array.isArray(P)) P = []; } catch (e) { P = []; }
      var base = new Date(S.start + "T12:00:00"); if (isNaN(base)) base = new Date(); var gp = Math.max(0, n(S.gap));
      var cl = (S.client.trim() || S.project.trim() || "-").slice(0, 60), cu = (S.cur.trim().toUpperCase().replace(/[^A-Z0-9\u0600-\u06FF.]/g, "").slice(0, 8)) || "SAR";
      var added = 0, dup = 0, seen = {};
      r.forEach(function (x, i) {
        if (!(x.a > 0)) return;
        var d = iso(new Date(base.getTime() + i * gp * 86400000));
        var note = (x.l + (S.project.trim() ? " - " + S.project.trim() : "")).slice(0, 80);
        var key = "plan|" + cl + "|" + d + "|" + x.a + "|" + Math.round((Number(x.p) || 0) * 100);
        if (seen[key]) { dup++; return; }
        seen[key] = 1;
        var there = P.some(function (y) { return y && (y.k === key || (!y.k && y.c === cl && y.d === d && Math.abs((Number(y.a) || 0) - x.a) < 0.005)); });
        if (there) { dup++; return; }
        var rec2 = { id: Date.now() + "p" + i + Math.floor(Math.random() * 1000), c: cl, a: x.a, cur: cu, d: d, s: "pending", n: note, src: "plan", k: key };
        if (S.tax > 0) { rec2.tx = S.tax; rec2.nt = Math.round((x.a / (1 + S.tax / 100)) * 100) / 100; }
        P.unshift(rec2);
        added++;
      });
      try { localStorage.setItem("mk_income_v1", JSON.stringify(P)); } catch (e) {}
      var wrap = el("div");
      var msg = el("p", "pc-pn", added ? T.incN(added) + (dup ? " " + T.incDup(dup) : "") : T.incDup(dup || 1));
      msg.style.fontWeight = "600"; wrap.appendChild(msg);
      var ln = el("a", "pc-t", T.incDone); ln.href = T.incHref; ln.style.marginTop = "8px"; wrap.appendChild(ln);
      ib.replaceWith(wrap);
    };
    bt.appendChild(c); bt.appendChild(d); bt.appendChild(ib); res.appendChild(bt);
  }
  var g = el("div", "mg-in"); [["client", "text"], ["project", "text"], ["price", "number"], ["cur", "text"], ["dep", "number"], ["fin", "number"], ["ms", "number"], ["start", "date"], ["gap", "number"]].forEach(function (k) { g.appendChild(field(T[k[0]], k[0], k[1])); });
  box.appendChild(g);
  var qpsNote = el("p", "pc-pn", ""); qpsNote.style.display = "none"; box.appendChild(qpsNote);
  box.appendChild(el("p", "pc-pn", T.tip)); box.appendChild(el("h2", "", T.rh)); box.appendChild(res); root.appendChild(box);
  /* the quote's own split, shown where he sets the percentages, so the two documents agree */
  var rawUpdate = update;
  update = function () {
    rawUpdate();
    if (!S.qps) { qpsNote.style.display = "none"; return; }
    qpsNote.style.display = "";
    qpsNote.textContent = T.qpsNote + " " + S.qps.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).join(" · ");
  };
  update();
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || rec.t !== "quote") return;
    if (rec.c) S.client = rec.c;
    if (rec.p) S.project = rec.p;
    if (rec.price) S.price = String(rec.price);
    if (rec.u) S.cur = rec.u;
    S.tax = Number(rec.tax) > 0 ? Math.min(100, Number(rec.tax)) : 0;
    /* a project in the studio keeps a tax-inclusive price and the rate, so the base has to be
       worked out here: without it the schedule drops the tax the quote and the invoice both state */
    S.sub = Number(rec.sub) > 0 ? Number(rec.sub) : (S.tax > 0 && Number(S.price) > 0 ? Math.round(Number(S.price) / (1 + S.tax / 100) * 100) / 100 : 0);
    /* The quote may already promise a split in words. Showing it here is what stops him sending
       the client a quote that says 50/50 and a schedule that says 40/30/30. */
    if (rec.ps) S.qps = String(rec.ps).slice(0, 300);
    var ins = g.querySelectorAll("input"), keys = ["client", "project", "price", "cur", "dep", "fin", "ms", "start", "gap"];
    keys.forEach(function (k, i) { if (ins[i]) ins[i].value = S[k]; });
    update();
  });
})();
