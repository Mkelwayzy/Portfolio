(function () {
  var root = document.getElementById("lf"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    amt: "Invoice amount", cur: "Currency", paid: "Paid so far (optional)", due: "Due date", chk: "Check date (today by default)", type: "Late fee type", grace: "Grace days", rate: "Rate or fee", client: "Client name (optional)", inv: "Invoice number (optional)",
    ty: ["Percent per month", "Percent per day", "Flat fee"], late: "Days overdue", charge: "Days the fee is charged on", fee: "Late fee", openBal: "Outstanding", paidLbl: "Paid so far", total: "Total now due", none: "Enter the invoice amount and the due date.", ontime: "Not overdue yet. No late fee applies.", inGrace: function (n, g) { return T.daysAdv(n) + " overdue, still inside the " + g + "-day grace period, so no late fee yet."; },
    copy: "Copy reminder", copied: "Copied", print: "Print or save as PDF", title: "Late payment notice", vat: "Add the tax line with the VAT calculator", tip: "Tip: a late fee only works if it is written in your quote or contract before the project starts. Without that, use the reminder as a polite nudge and keep the fee for the next agreement.", href: "/en/quote-link/", rel: "Create a dated quote link", warn: "Check your local law: some countries cap late fees or require the fee to be agreed in writing.",
    days: function (n) { return n + (n === 1 ? " day" : " days"); },
    /* after a verb or as an adverb the dual is "يومين", not "يومان": "تأخرت يومين", "متأخرة يومين" */
    daysAdv: function (n) { return n + (n === 1 ? " day" : " days"); },
    msg: function (c, inv, amt, due, late, fee, tot, hasFee, open) { return "Hi" + (c ? " " + c : "") + ",\n\nA friendly reminder that " + (inv ? "invoice " + inv : "the invoice") + " for " + amt + " was due on " + due + " and is now " + late + " overdue. " + (open ? "With " + open + " still outstanding, " : "") + (hasFee ? (open ? "a late fee of " + fee + " applies as agreed, so the total now due is " + tot + ". " : "As agreed, a late fee of " + fee + " applies, so the total now due is " + tot + ". ") : "The total due is " + tot + ". ") + "Please let me know when I can expect the payment, or if anything is blocking it.\n\nThank you."; }
  } : {
    amt: "مبلغ الفاتورة", cur: "العملة", paid: "المدفوع من الفاتورة (اختياري)", due: "تاريخ الاستحقاق", chk: "تاريخ الفحص (اليوم افتراضياً)", type: "نوع غرامة التأخير", grace: "أيام السماح", rate: "النسبة أو المبلغ", client: "اسم العميل (اختياري)", inv: "رقم الفاتورة (اختياري)",
    ty: ["نسبة في الشهر", "نسبة في اليوم", "مبلغ ثابت"], late: "أيام التأخير", charge: "الأيام المحسوب عليها الغرامة", fee: "غرامة التأخير", openBal: "غير المسدد", paidLbl: "المدفوع", total: "الإجمالي المستحق الآن", none: "أدخل مبلغ الفاتورة وتاريخ الاستحقاق.", ontime: "لم تتأخر بعد. لا غرامة حالياً.", inGrace: function (n, g) { return "متأخرة " + T.daysAdv(n) + "، ولسه داخل أيام السماح (" + g + "). لا غرامة حالياً."; },
    copy: "انسخ التذكير", copied: "تم النسخ", print: "طباعة أو حفظ PDF", title: "إشعار تأخير السداد", vat: "أضف سطر الضريبة من حاسبة الضريبة", tip: "نصيحة: غرامة التأخير لا تنفع إلا إذا كانت مكتوبة في عرض السعر أو العقد قبل بدء المشروع. وإلا فاستخدم الرسالة كتذكير مهذب واحتفظ بالغرامة للاتفاق القادم.", href: "/quote-link/", rel: "أنشئ رابط عرض سعر مؤرخ", warn: "راجع القانون في بلدك: بعض الدول تحدد سقفاً للغرامة أو تشترط الاتفاق عليها كتابةً.",
    days: function (n) { return n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n >= 3 && n <= 10 ? n + " أيام" : n + " يوماً"; },
    /* after a verb or as an adverb the dual is "يومين", not "يومان": "تأخرت يومين", "متأخرة يومين" */
    daysAdv: function (n) { return n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? n + " أيام" : n + " يوماً"; },
    msg: function (c, inv, amt, due, late, fee, tot, hasFee, open) { return "أهلاً" + (c ? " " + c : "") + "،\n\nتذكير ودّي بأن الفاتورة" + (inv ? " " + inv : "") + " بمبلغ " + amt + " كان موعد استحقاقها " + due + " وقد تأخرت " + late + ". " + (open ? "والباقي غير المسدد " + open + "، " : "") + (hasFee ? "حسب الاتفاق تُضاف غرامة تأخير قدرها " + fee + "، فيصبح الإجمالي المستحق الآن " + tot + ". " : "الإجمالي المستحق " + tot + ". ") + "أخبرني متى يمكنني توقع الدفع، أو إن كان هناك ما يعطّله.\n\nشكراً لك."; }
  };
  var today = new Date(); var iso = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
  var S = { amt: "", cur: "SAR", paid: "", due: "", chk: iso, type: "0", grace: "0", rate: "", client: "", inv: "" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  /* an amount is one left-to-right unit inside an Arabic sentence, or the currency jumps to the
     front and the client reads "SAR 15.33" instead of "15.33 SAR" */
  function m2(x, cur) { var t = f(x) + " " + cur; return en ? t : "\u2066" + t + "\u2069"; }
  /* the client reads this notice, so the date is written the way a person writes it */
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return String(s || ""); var x = new Date(+p[0], +p[1] - 1, +p[2]); if (isNaN(x)) return String(s || ""); return x.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function d(s) { var p = String(s).split("-"); if (p.length !== 3) return NaN; return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  var out, box = el("div", "pc-c"), g = el("div", "mg-in");
  function field(label, key, type) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i;
    if (key === "type") { i = el("select"); T.ty.forEach(function (x, k) { var o = el("option", "", x); o.value = String(k); i.appendChild(o); }); }
    else { i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; } i.maxLength = 40; }
    i.value = S[key]; i.addEventListener("input", function () { S[key] = i.value; update(); }); i.addEventListener("change", function () { S[key] = i.value; update(); });
    w.appendChild(i); g.appendChild(w);
  }
  [["amt", "number"], ["cur", "text"], ["paid", "number"], ["due", "date"], ["chk", "date"], ["type", "select"], ["rate", "number"], ["grace", "number"], ["client", "text"], ["inv", "text"]].forEach(function (k) { field(T[k[0]], k[0], k[1]); });
  box.appendChild(g); root.appendChild(box);
  out = el("div", "pc-c"); out.setAttribute("aria-live", "polite"); root.appendChild(out);
  var tp = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = T.href; tp.appendChild(a); root.appendChild(tp);
  root.appendChild(el("p", "pc-pn", T.warn));
  function update() {
    out.textContent = "";
    var amt = n(S.amt), dd = d(S.due), cc = d(S.chk), cur = (S.cur.trim() || "USD").slice(0, 8);
    if (!(amt > 0) || isNaN(dd) || isNaN(cc)) { out.appendChild(el("p", "pc-pn", T.none)); return; }
    /* Lateness and chargeable days are two different numbers: the invoice is late from
       the day after it was due, and the fee only starts once the grace days are used up. */
    var raw = Math.max(0, Math.round((cc - dd) / 86400000)), gr = Math.round(n(S.grace)), late = Math.max(0, raw - gr);
    if (raw <= 0) { out.appendChild(el("p", "pc-pn", T.ontime)); return; }
    if (late <= 0) { out.appendChild(el("p", "pc-pn", T.inGrace(raw, gr))); return; }
    /* the fee is charged on what is still outstanding, not on money already paid: the agreement
       clause says "on the unpaid amount", so the calculator must mean the same thing */
    var paid = Math.min(n(S.paid), amt), open = Math.max(0, Math.round((amt - paid) * 100) / 100);
    var r = n(S.rate), fee = S.type === "0" ? open * r / 100 * (late / 30) : S.type === "1" ? open * r / 100 * late : r;
    fee = Math.round(fee * 100) / 100;
    /* the same form in the table and in the notice: a card that says "يومان" in one place and
       "يومين" in the other reads like a mistake */
    var rows = [[T.late, T.daysAdv(raw)]];
    if (gr > 0) rows.push([T.charge, T.daysAdv(late)]);
    if (paid > 0) { rows.push([T.amt, m2(amt, cur)]); rows.push([T.paidLbl, m2(paid, cur)]); rows.push([T.openBal, m2(open, cur)]); }
    rows.push([T.fee, m2(fee, cur)]); rows.push([T.total, m2(open + fee, cur)]);
    rows.forEach(function (x, i) { var w = el("div", "rv-n" + (i === 2 ? "" : " over")); w.style.fontSize = i === 2 ? "30px" : "20px"; w.appendChild(el("div", "pc-pn", x[0])); w.appendChild(el("div", "", x[1])); out.appendChild(w); });
    var pre = el("pre", "rv-m", T.msg(S.client.trim(), S.inv.trim(), m2(amt, cur), fd(S.due), T.daysAdv(raw), m2(fee, cur), m2(open + fee, cur), fee > 0, paid > 0 ? m2(open, cur) : "")); pre.setAttribute("dir", "auto"); out.appendChild(pre);
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () { var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); };
    out.appendChild(cb);
    var pb = el("button", "pc-t", T.print); pb.type = "button";
    pb.onclick = function () {
      var w = window.open("", "_blank"); if (!w) return;
      var rowsH = rows.map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td></tr>"; }).join("");
      var h = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "'><head><meta charset='utf-8'><title>" + T.title + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:20px;margin:0 0 10px}table{border-collapse:collapse;max-width:520px;width:100%}td{padding:8px 0;border-bottom:1px solid #e6e6e6}td:first-child{color:#666;width:45%}pre{white-space:pre-wrap;font:14px/1.7 system-ui,Segoe UI,Arial;background:#f6f6f7;padding:14px;border-radius:10px;max-width:560px}</style></head><body><h1>" + T.title + "</h1><table>" + rowsH + "</table><pre>" + pre.textContent.replace(/</g, "&lt;") + "</pre></body></html>";
      w.document.write(h); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350);
    };
    out.appendChild(pb);
    var vl = el("a", "pc-lnk", T.vat); vl.href = en ? "/en/vat-calc/" : "/vat-calc/"; vl.style.display = "inline-block"; vl.style.marginTop = "10px"; out.appendChild(vl);
  }
  update();
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || rec.t !== "late") return;
    if (rec.amt) S.amt = String(rec.amt);
    var cu = rec.u || rec.cur; if (cu) S.cur = String(cu).slice(0, 8);
    if (rec.due) S.due = String(rec.due);
    if (rec.inv) S.inv = String(rec.inv).slice(0, 40);
    if (rec.c) S.client = String(rec.c).slice(0, 40);
    var ins = g.querySelectorAll("input,select"), keys = ["amt", "cur", "paid", "due", "chk", "type", "rate", "grace", "client", "inv"];
    keys.forEach(function (k, i) { if (ins[i]) ins[i].value = S[k]; });
    update();
  });
})();
