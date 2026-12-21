/* Project agreement: a plain-language design agreement built from the same facts
   as the quote. Runs in the browser, no upload, no account. */
(function () {
  var root = document.getElementById("ag"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    sec: "The two sides", from: "Your name or studio", client: "Client name", project: "Project name", date: "Agreement date",
    sec2: "Scope", scope: "What you will deliver", scopePh: "One deliverable per line", scopeHint: "Each line becomes a numbered item in the scope. Keep it to what you are actually delivering.",
    sec3: "Money", price: "Price", cur: "Currency", dep: "Deposit (%)", extra: "Extra revision round price", rev: "Revision rounds included", late: "Late payment fee (% per month)", grace: "Grace days", kill: "Cancellation fee after work starts (%)",
    depAmt: "Deposit now", depAmtTax: "Deposit now (before tax)", finAmt: "On final delivery",
    sec4: "Dates", due: "Delivery date", feedback: "Days the client has to send feedback",
    print: "Print or save as PDF", copy: "Copy the text", copied: "Copied",
    need: "Add your name, the client, at least one deliverable and a price above zero.",
    badDate: "The delivery date is before today. Check the date before you send this.",
    warnRev: "No revision rounds set, so the agreement says revisions are not included.",
    warnLate: "No late payment fee set, so the agreement asks for payment on time without a fee.",
    h: "The agreement", docTitle: "Design services agreement",
    c: {
      parties: function (a, b, p, d) { return "This agreement is between " + a + " (the designer) and " + b + " (the client) for " + p + ", dated " + d + "."; },
      scope: "The designer will deliver the following:",
      scopeEmpty: "No deliverables listed yet.",
      fee: function (v, c) { return "The fee for this work is " + v + ", as set out in the quote."; },
      tax: function (t) { return "The fee is before tax: the invoice adds " + t + "% tax on top."; },
      pay: function (d, dv, fv, c, dvT) { return "A deposit of " + d + "% of the price" + (dvT ? " before tax" : "") + " (" + dv + ")" + (dvT ? ", which is " + dvT + " with tax," : "") + " is due before work starts. The remaining " + (100 - d) + "% (" + fv + ") is due on final delivery, or on the payment schedule agreed in writing."; },
      payNote: "Work on the next stage starts once the previous payment arrives.",
      revs: function (n, x, c) { return "The fee includes " + n + (n === 1 ? " round" : " rounds") + " of revisions. Further rounds cost " + x + " each and are agreed in writing before the work continues."; },
      revsNone: "Revision rounds are not included in the fee and are quoted separately.",
      revsNoPrice: function (n) { return "The fee includes " + n + (n === 1 ? " round" : " rounds") + " of revisions. Any further round is agreed in writing before the work continues."; },
      due: function (d, n) { return "Delivery is planned for " + d + ". The client sends feedback within " + n + (n === 1 ? " day" : " days") + " of receiving each stage; later feedback can move the delivery date."; },
      own: "Copyright in the delivered work passes to the client when the final payment arrives. Until then the work stays the designer's. The designer may show the work in a portfolio and on social media unless the client asks otherwise in writing.",
      cancel: function (k) { return "If the client cancels after work has started, the deposit is not refunded, the work completed so far is billed at its full value, and a cancellation fee of " + k + "% of the project price is added to it."; },
      late: function (r, g) { return "Payments more than " + g + (g === 1 ? " day" : " days") + " late carry a fee of " + r + "% per month on the unpaid amount."; },
      lateNone: "Invoices are payable by the date written on them.",
      note: "This is a plain-language agreement, not legal advice. Read it, change what does not fit your project, and have a lawyer look at it if the amount or the client calls for that."
    }
  } : {
    sec: "الطرفان", from: "اسمك أو اسم الاستوديو", client: "اسم العميل", project: "اسم المشروع", date: "تاريخ الاتفاق",
    sec2: "نطاق العمل", scope: "اللي هتسلّمه", scopePh: "مخرج واحد في كل سطر", scopeHint: "كل سطر يظهر كبند مرقّم في نطاق العمل. اكتب اللي هتسلّمه فعلاً وبس.",
    sec3: "الفلوس", price: "السعر", cur: "العملة", dep: "العربون (%)", extra: "سعر جولة التعديل الإضافية", rev: "جولات التعديل المشمولة", late: "غرامة التأخير (% في الشهر)", grace: "أيام السماح", kill: "غرامة الإلغاء بعد بدء الشغل (%)",
    depAmt: "العربون الآن", depAmtTax: "العربون الآن (قبل الضريبة)", finAmt: "عند التسليم النهائي",
    sec4: "التواريخ", due: "تاريخ التسليم", feedback: "أيام يرد فيها العميل بالملاحظات",
    print: "اطبع أو احفظ PDF", copy: "انسخ النص", copied: "تم النسخ",
    need: "اكتب اسمك واسم العميل ومخرجاً واحداً على الأقل وسعراً أكبر من صفر.",
    badDate: "تاريخ التسليم قبل النهارده. راجع التاريخ قبل ما تبعت الاتفاق.",
    warnRev: "عدد جولات التعديل صفر، فالاتفاق هيقول إن التعديلات غير مشمولة.",
    warnLate: "مفيش غرامة تأخير محددة، فالاتفاق هيطلب السداد في الموعد بدون غرامة.",
    h: "الاتفاق", docTitle: "اتفاق تقديم خدمات تصميم",
    c: {
      parties: function (a, b, p, d) { return "هذا اتفاق بين " + a + " (المصمم) و" + b + " (العميل) بشأن " + p + "، بتاريخ " + d + "."; },
      scope: "يسلّم المصمم ما يلي:",
      scopeEmpty: "لا توجد مخرجات مكتوبة بعد.",
      fee: function (v, c) { return "قيمة العمل " + v + "، حسب عرض السعر المرفق."; },
      tax: function (t) { return "المبلغ ده قبل الضريبة، والفاتورة بتضيف " + t + "% ضريبة."; },
      pay: function (d, dv, fv, c, dvT) { return "يُدفع عربون " + d + "% من السعر" + (dvT ? " قبل الضريبة" : "") + " (" + dv + ")" + (dvT ? "، يعني " + dvT + " بالضريبة،" : "") + " قبل بدء الشغل، ويُدفع الباقي " + (100 - d) + "% (" + fv + ") عند التسليم النهائي، أو حسب جدول الدفعات المتفق عليه كتابةً."; },
      payNote: "لا يبدأ العمل في المرحلة التالية قبل وصول الدفعة السابقة.",
      revs: function (n, x, c) { return "السعر يشمل " + (n === 1 ? "جولة تعديل واحدة" : n === 2 ? "جولتي تعديل" : n <= 10 ? n + " جولات تعديل" : n + " جولة تعديل") + "، وأي جولة زيادة بـ " + x + " تُتفق كتابةً قبل استكمال الشغل."; },
      revsNone: "جولات التعديل غير مشمولة في السعر وتُسعَّر منفصلة.",
      revsNoPrice: function (n) { return "السعر يشمل " + (n === 1 ? "جولة تعديل واحدة" : n === 2 ? "جولتي تعديل" : n <= 10 ? n + " جولات تعديل" : n + " جولة تعديل") + "، وأي جولة زيادة تُتفق كتابةً قبل استكمال الشغل."; },
      due: function (d, n) { return "التسليم المخطط له " + d + ". يرسل العميل ملاحظاته خلال " + (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? n + " أيام" : n + " يوماً") + " من استلام كل مرحلة، والملاحظات المتأخرة قد تُحرّك تاريخ التسليم."; },
      own: "تنتقل حقوق استخدام العمل للعميل عند وصول الدفعة النهائية، وإلى ذلك الحين يبقى العمل ملكاً للمصمم. ويجوز للمصمم عرض العمل في البورتفوليو وعلى السوشيال ميديا إلا لو طلب العميل غير ذلك كتابةً.",
      cancel: function (k) { return "لو ألغى العميل بعد بدء الشغل، لا يُرد العربون، ويُحسب الشغل المنفَّذ بقيمته الكاملة، وتُضاف عليها غرامة إلغاء بنسبة " + k + "% من سعر المشروع."; },
      late: function (r, g) { return "أي دفعة تتأخر أكثر من " + (g === 1 ? "يوم واحد" : g === 2 ? "يومين" : g <= 10 ? g + " أيام" : g + " يوماً") + " عليها غرامة " + r + "% شهرياً على المبلغ غير المسدد."; },
      lateNone: "تُسدد الفواتير في التاريخ المكتوب عليها.",
      note: "هذا اتفاق بصياغة واضحة وليس استشارة قانونية. اقرأه، وعدّل ما لا يناسب مشروعك، وراجعه مع محامٍ لو المبلغ أو العميل يستدعي ذلك."
    }
  };
  var C = T.c;
  var XL = en ? { toCancel: "Work out a cancellation" } : { toCancel: "احسب الإلغاء" };
  function isoOf(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var TODAY = isoOf(new Date());
  var S = { from: "", client: "", project: "", date: TODAY, scope: "", price: "", cur: "SAR", tax: "", dep: "40", extra: "", rev: "2", late: "", grace: "7", kill: "50", due: "", feedback: "5" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x > 0 ? x : 0; }
  function num(x, dec) { return (Math.round(x * Math.pow(10, dec || 2)) / Math.pow(10, dec || 2)).toLocaleString("en-US", { maximumFractionDigits: dec == null ? 2 : dec }); }
  function amt(x, cur) { return "\u2066" + num(x) + " " + cur + "\u2069"; }
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return ""; var d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function scopes() { return String(S.scope || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20); }
  function amounts() {
    var price = n(S.price), dep = Math.min(100, Math.max(0, Math.round(n(S.dep))));
    var dAmt = Math.round(price * dep) / 100, fAmt = Math.round((price - dAmt) * 100) / 100;
    return { price: price, dep: dep, dAmt: dAmt, fAmt: fAmt, cur: (String(S.cur).trim() || "SAR").slice(0, 8) };
  }
  function ready() { return !!(String(S.from).trim() && String(S.client).trim() && scopes().length && n(S.price) > 0); }

  function clauses() {
    var a = amounts(), L = [], rev = Math.round(n(S.rev)), extra = n(S.extra);
    L.push({ h: C.parties(String(S.from).trim(), String(S.client).trim(), String(S.project).trim() || (en ? "the project" : "المشروع"), fd(S.date) || TODAY) });
    L.push({ h: C.scope, list: scopes() });
    L.push({ h: C.fee(amt(a.price, a.cur), a.cur) });
    if (n(S.tax) > 0) L.push({ h: C.tax(num(Math.round(n(S.tax) * 100) / 100)) });
    var tPct = n(S.tax), dvT = "";
    /* the payment schedule works its deposit from the total with tax, so the same deposit has to read
       the same amount in both documents, or the client sees two different 40% figures */
    if (tPct > 0) dvT = amt(Math.round(a.price * (1 + tPct / 100) * a.dep) / 100, a.cur);
    L.push({ h: C.pay(a.dep, amt(a.dAmt, a.cur), amt(a.fAmt, a.cur), a.cur, dvT) + " " + C.payNote });
    L.push({ h: rev > 0 ? (extra > 0 ? C.revs(rev, amt(extra, a.cur), a.cur) : C.revsNoPrice(rev)) : C.revsNone });
    L.push({ h: C.due(fd(S.due) || (en ? "the date agreed in writing" : "التاريخ المتفق عليه كتابةً"), Math.max(1, Math.round(n(S.feedback)) || 5)) });
    L.push({ h: C.own });
    L.push({ h: C.cancel(Math.round(n(S.kill))) });
    var late = n(S.late);
    L.push({ h: late > 0 ? C.late(num(late), Math.max(0, Math.round(n(S.grace)))) : C.lateNone });
    return L;
  }
  function textOut() {
    var L = [T.docTitle, ""];
    clauses().forEach(function (c, i) {
      L.push((i + 1) + ". " + c.h);
      if (c.list) { if (!c.list.length) L.push("   - " + C.scopeEmpty); else c.list.forEach(function (x, k) { L.push("   " + (k + 1) + ") " + x); }); }
      L.push("");
    });
    L.push(C.note);
    return L.join("\n");
  }
  function docHtml() {
    var body = clauses().map(function (c, i) {
      var head = "<h2>" + (i + 1) + ". " + esc(c.h) + "</h2>";
      var body = c.list ? (c.list.length ? "<ol>" + c.list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "<p>" + esc(C.scopeEmpty) + "</p>") : "";
      return head + body;
    }).join("");
    return "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + esc(T.docTitle) + "</title>" +
      "<style>@page{size:A4;margin:18mm}body{font:14px/1.75 system-ui,'Segoe UI',Arial;color:#111;max-width:170mm}h1{font-size:20px;margin:0 0 4px}h2{font-size:14px;font-weight:600;margin:16px 0 4px}ol{margin:0;padding-inline-start:22px}p{margin:0 0 8px}.meta{color:#555;font-size:12px;margin-bottom:14px}.note{margin-top:22px;color:#555;font-size:12px;border-top:1px solid #ddd;padding-top:8px}</style></head><body>" +
      "<h1>" + esc(T.docTitle) + "</h1><p class='meta'>" + esc(String(S.project).trim()) + " · " + esc(fd(S.date) || TODAY) + "</p>" + body + "<p class='note'>" + esc(C.note) + "</p></body></html>";
  }

  var box = el("div", "pc-c");
  function field(label, key, type, ph) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = document.createElement("input"); i.type = type; i.value = S[key]; if (ph) i.placeholder = ph;
    if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; }
    i.maxLength = 80;
    i.addEventListener("input", function () { S[key] = i.value; update(); });
    i.addEventListener("change", function () { S[key] = i.value; update(); });
    w.appendChild(i); return w;
  }
  var g1 = el("div", "mg-in");
  g1.appendChild(field(T.from, "from", "text"));
  g1.appendChild(field(T.client, "client", "text"));
  g1.appendChild(field(T.project, "project", "text"));
  g1.appendChild(field(T.date, "date"));
  box.appendChild(el("h2", "", T.sec)); box.appendChild(g1);

  box.appendChild(el("h2", "", T.sec2));
  var sl = el("label", "ql-f"); sl.appendChild(el("span", "", T.scope));
  var ta = document.createElement("textarea"); ta.value = S.scope; ta.placeholder = T.scopePh; ta.rows = 4; ta.maxLength = 1200;
  ta.style.width = "100%"; ta.style.minHeight = "96px";
  ta.addEventListener("input", function () { S.scope = ta.value; update(); });
  sl.appendChild(ta); box.appendChild(sl); box.appendChild(el("p", "pc-pn", T.scopeHint));

  box.appendChild(el("h2", "", T.sec3));
  var g2 = el("div", "mg-in");
  g2.appendChild(field(T.price, "price", "number"));
  g2.appendChild(field(T.cur, "cur", "text"));
  g2.appendChild(field(T.dep, "dep", "number"));
  g2.appendChild(field(T.extra, "extra", "number"));
  g2.appendChild(field(T.rev, "rev", "number"));
  g2.appendChild(field(T.kill, "kill", "number"));
  g2.appendChild(field(T.late, "late", "number"));
  g2.appendChild(field(T.grace, "grace", "number"));
  box.appendChild(g2);

  box.appendChild(el("h2", "", T.sec4));
  var g3 = el("div", "mg-in");
  g3.appendChild(field(T.due, "due", "date"));
  g3.appendChild(field(T.feedback, "feedback", "number"));
  box.appendChild(g3);

  var sums = el("div", "mg-in"), dCell = el("div", "rv-n over"), fCell = el("div", "rv-n over");
  var dLab = el("div", "pc-pn", T.depAmt), fLab = el("div", "pc-pn", T.finAmt), dVal = el("div", "", "…"), fVal = el("div", "", "…");
  dCell.appendChild(dLab); dCell.appendChild(dVal); fCell.appendChild(fLab); fCell.appendChild(fVal);
  sums.appendChild(dCell); sums.appendChild(fCell); box.appendChild(sums);

  var note = el("p", "pc-pn", ""); note.setAttribute("role", "status"); box.appendChild(note);
  root.appendChild(box);
  var out = el("div", "pc-c"); out.id = "agOut"; out.setAttribute("aria-live", "polite"); root.appendChild(out);

  function update() {
    var a = amounts(), ok = ready();
    /* the schedule shows the deposit with tax, so the figure here says which one it is */
    dLab.textContent = n(S.tax) > 0 ? T.depAmtTax : T.depAmt;
    dVal.textContent = num(a.dAmt) + " " + a.cur;
    fVal.textContent = num(a.fAmt) + " " + a.cur;
    var msg = "";
    if (!ok) msg = T.need;
    else if (S.due && S.due < TODAY) msg = T.badDate;
    else if (!(Math.round(n(S.rev)) > 0)) msg = T.warnRev;
    else if (!(n(S.late) > 0)) msg = T.warnLate;
    note.textContent = msg;

    out.textContent = "";
    if (!ok) return;
    out.appendChild(el("h2", "", T.h));
    clauses().forEach(function (c, i) {
      var wrap = el("div", "ag-cl");
      var h = el("p", "ag-cl-h"); h.appendChild(el("b", "", (i + 1) + ". ")); h.appendChild(document.createTextNode(c.h));
      wrap.appendChild(h);
      if (c.list) {
        if (!c.list.length) wrap.appendChild(el("p", "pc-pn", C.scopeEmpty));
        else { var ol = el("ol", "ag-ol"); c.list.forEach(function (x) { ol.appendChild(el("li", "", x)); }); wrap.appendChild(ol); }
      }
      out.appendChild(wrap);
    });
    out.appendChild(el("p", "pc-pn", C.note));
    var row = el("div", "pc-row");
    var pb = el("button", "pc-t", T.print); pb.type = "button";
    pb.onclick = function () {
      var w = window.open("", "_blank"); if (!w) return;
      w.document.write(docHtml()); w.document.close(); w.focus();
      setTimeout(function () { try { w.print(); } catch (e) {} }, 350);
    };
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () {
      var t = textOut(), done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { done(); });
      else { var t2 = el("textarea"); t2.value = t; document.body.appendChild(t2); t2.select(); try { document.execCommand("copy"); } catch (e) {} t2.remove(); done(); }
    };
    row.appendChild(pb); row.appendChild(cb);
    if (window.BZP && BZP.sendData) {
      var xb = el("button", "pc-t", XL.toCancel); xb.type = "button";
      xb.onclick = function () {
        var a2 = amounts();
        BZP.sendData("cancel-calc", { t: "agr", c: S.client.trim(), p: S.project.trim(), price: a2.price, u: a2.cur, kill: Math.round(n(S.kill)), dep: a2.dAmt });
      };
      row.appendChild(xb);
    }
    out.appendChild(row);
  }
  /* a quote hands in its numbers: the studio, the client, the project, the line items and the fee before tax */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || (rec.t !== "quote" && rec.t !== "cancel")) return;
    if (rec.f) S.from = String(rec.f).slice(0, 80);
    if (rec.c) S.client = String(rec.c).slice(0, 80);
    if (rec.p) S.project = String(rec.p).slice(0, 80);
    if (rec.u) S.cur = String(rec.u).slice(0, 8);
    if (Number(rec.price) > 0) S.price = String(Math.round(Number(rec.price) * 100) / 100);
    if (rec.scope) S.scope = String(rec.scope).slice(0, 600);
    /* a taxed quote hands in its fee before tax, so the agreement has to say so: the payment schedule
       works from the total with tax, and without this line the two documents look like they disagree */
    S.tax = Number(rec.tax) > 0 ? Math.min(100, Number(rec.tax)) : "";
    /* the cancellation calculator hands in the fee it was tuned to, and the deposit as a share */
    if (rec.t === "cancel") {
      if (Number(rec.kill) > 0) S.kill = String(Math.round(Number(rec.kill)));
      if (rec.dep !== "" && rec.dep != null && Number(rec.dep) >= 0) S.dep = String(Math.round(Number(rec.dep)));
    }
    var order = ["from", "client", "project", "date", "scope", "price", "cur", "dep", "extra", "rev", "kill", "late", "grace", "due", "feedback"];
    var ins = box.querySelectorAll("input, textarea");
    for (var i = 0; i < order.length && i < ins.length; i++) { if (S[order[i]] != null) ins[i].value = S[order[i]]; }
    update();
  });
  update();
})();
