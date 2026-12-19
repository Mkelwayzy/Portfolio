/* Payment receipt: a client-facing receipt for one payment, plus a local ledger of
   receipts per project so "paid to date" and "remaining" are real numbers.
   Runs in the browser, no upload, no account. */
(function () {
  var root = document.getElementById("rc"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var KEY = "mk-receipts-v1";
  var T = en ? {
    sec1: "Who and what", from: "Your name or studio", client: "Client name", project: "Project name",
    sec2: "The payment", amount: "Amount paid", cur: "Currency", method: "Payment method", ref: "Quote, agreement or invoice number (optional)",
    date: "Payment date", no: "Receipt number",
    sec3: "The project total", total: "Agreed total for the project (optional)", note: "Note on the receipt (optional)", totalS: "Agreed total for the project", noteS: "Note", notePh: "For example: deposit, second milestone",
    save: "Save this payment", print: "Print or save as PDF", copy: "Copy the text", copied: "Copied", vatLbl: "Includes VAT", rateLbl: "VAT rate % (optional)",
    netLbl: "Before tax", inclOn: "Read as tax-included: {net} before tax + {tax} tax ({rate}%) = {total}.",
    inc: "Add to the income tracker", incDone: "Added to the income tracker.", notInIncome: "This payment is not in your income tracker yet: add it with the button beside this line.", incDup: "This payment is already in the income tracker.", incPaidA: "This client already has a paid payment recorded on this date (", incPaidB: "). I did not add this one, so the month is not counted twice. Check the income tracker.", incFail: "The browser refused to save it. Check private browsing.", incOpen: "Open the income tracker",
    h: "The receipt", docTitle: "Payment receipt",
    paid: "Paid to date", paidNow: "Paid including this receipt", left: "Remaining", over: "Over the agreed total", none: "No payments saved yet.",
    paidThrough: "Paid through this receipt's date", balanceAfter: "Balance after this payment",
    todayH: "Standing today", todayPaid: "Total paid so far", todayLeft: "Remaining today",
    todayNote: "This is the project as it stands now, after every payment recorded since this receipt. It is not part of the receipt above.",
    savedH: "Saved payments", del: "Delete", delSure: "Confirm", load: "Open",
    delBoth: "Delete both", delOnly: "Receipt only",
    delIncAsk: "This payment is also in your income tracker. Deleting the receipt can delete that entry too.",
    delIncBoth: "Deleted the receipt and its entry in the income tracker.",
    delIncKeep: "Deleted the receipt. Its entry is still in the income tracker.",
    need: "Add the client and an amount above zero.",
    saved: "Saved. The receipt is ready to print or copy.",
    noStudio: "The receipt is ready to print or copy, but no project on your studio board has this client and project name, so the board will not count this payment. Check the names, or add the project in the studio.",
    dupPay: "A receipt for the same client, project, amount and date is already saved. If this is the same payment, saving it again would count it twice. Save it anyway?",
    dupPayNo: "Nothing was saved. Open the saved receipt if you need it.",
    dup: "A receipt with this number is already saved. Change the number or open the saved one.",
    warnTotal: "The agreed total is less than what has been paid for this project. Check the numbers.",
    otherCur: "Saved payments for this project in other currencies are counted separately.",
    notInvoice: "This is a payment receipt, not a tax invoice. It shows that a payment arrived and does not replace the tax invoice your country requires.",
    m: { transfer: "Bank transfer", instapay: "InstaPay", wallet: "Mobile wallet", cash: "Cash", paypal: "PayPal", other: "Other" }
  } : {
    sec1: "مين وإيه", from: "اسمك أو اسم الاستوديو", client: "اسم العميل", project: "اسم المشروع",
    sec2: "الدفعة", amount: "المبلغ المدفوع", cur: "العملة", method: "طريقة الدفع", ref: "رقم العرض أو الاتفاق أو الفاتورة (اختياري)",
    date: "تاريخ الدفع", no: "رقم الإيصال",
    sec3: "قيمة المشروع", total: "إجمالي قيمة المشروع (اختياري)", note: "ملاحظة على الإيصال (اختياري)", totalS: "إجمالي قيمة المشروع", noteS: "ملاحظة", notePh: "مثلاً: عربون، الدفعة التانية",
    save: "احفظ الدفعة", print: "اطبع أو احفظ PDF", copy: "انسخ النص", copied: "تم النسخ", vatLbl: "منها ضريبة", rateLbl: "نسبة الضريبة % (اختياري)",
    netLbl: "قبل الضريبة", inclOn: "مقروء كسعر شامل الضريبة: {net} قبل الضريبة + {tax} ضريبة ({rate}%) = {total}.",
    inc: "أضف إلى كشف الدخل", incDone: "أُضيفت إلى كشف الدخل.", notInIncome: "الدفعة دي لسه مش في كشف الدخل: ضيفها بالزر اللي جنب السطر ده.", incDup: "الدفعة موجودة بالفعل في كشف الدخل.", incPaidA: "العميل عنده دفعة مدفوعة مسجلة في نفس اليوم (", incPaidB: "). مش هضيفها عشان الشهر مايتحسبش مرتين. راجع كشف الدخل.", incFail: "المتصفح رفض الحفظ. جرّب من غير وضع التصفح الخاص.", incOpen: "افتح كشف الدخل",
    h: "الإيصال", docTitle: "إيصال سداد",
    paid: "المدفوع حتى الآن", paidNow: "المدفوع بعد هذه الدفعة", left: "المتبقي", over: "زيادة عن إجمالي المشروع", none: "مفيش دفعات محفوظة لسه.",
    paidThrough: "المدفوع حتى تاريخ الإيصال", balanceAfter: "المتبقي بعد هذه الدفعة",
    todayH: "حالة الحساب النهارده", todayPaid: "إجمالي المدفوع حتى الآن", todayLeft: "المتبقي النهارده",
    todayNote: "ده حساب المشروع دلوقتي بعد كل الدفعات المسجلة بعد الإيصال، وليس جزءاً من الإيصال.",
    savedH: "الدفعات المحفوظة", del: "حذف", delSure: "تأكيد", load: "افتح",
    delBoth: "امسح الاتنين", delOnly: "الإيصال بس",
    delIncAsk: "الدفعة دي كمان في كشف الدخل. مسح الإيصال ممكن يمسحها من هناك كمان.",
    delIncBoth: "اتمسح الإيصال والدفعة اللي في كشف الدخل.",
    delIncKeep: "اتمسح الإيصال. الدفعة لسه في كشف الدخل.",
    need: "اكتب اسم العميل ومبلغاً أكبر من صفر.",
    saved: "اتحفظت. الإيصال جاهز للطباعة أو النسخ.",
    noStudio: "الإيصال جاهز للطباعة أو النسخ، لكن مفيش مشروع في الاستوديو بنفس اسم العميل والمشروع، فالجواب مش هيحسب الدفعة دي. راجع الأسماء أو أضف المشروع في الاستوديو.",
    dupPay: "في إيصال محفوظ بنفس العميل والمشروع والمبلغ والتاريخ. لو دي نفس الدفعة، حفظها تاني هيحسبها مرتين. تحفظ برضه؟",
    dupPayNo: "مااتحفظش حاجة. افتح الإيصال المحفوظ لو محتاجه.",
    dup: "في إيصال محفوظ بنفس الرقم ده. غيّر الرقم أو افتح المحفوظ.",
    warnTotal: "إجمالي المشروع أقل من المدفوع فيه. راجع الأرقام.",
    otherCur: "في دفعات محفوظة للمشروع ده بعملات تانية، محسوبة لوحدها.",
    notInvoice: "ده إيصال استلام دفعة وليس فاتورة ضريبية. بيوضح إن مبلغاً وصل، وما بيحلش محل الفاتورة الإلكترونية اللي بلدك بيطلبها.",
    m: { transfer: "تحويل بنكي", instapay: "إنستاباي", wallet: "محفظة موبايل", cash: "كاش", paypal: "باي بال", other: "غير ذلك" }
  };
  var CURS = ["EGP", "USD", "EUR", "SAR", "AED"];
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x > 0 ? x : 0; }
  function num(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function amt(x, cur) { return "\u2066" + num(x) + " " + cur + "\u2069"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function isoOf(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return ""; var d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  var TODAY = isoOf(new Date());

  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function store(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 400))); } catch (e) {} }
  var LIST = load();
  function nextNo() {
    var base = "R-" + TODAY.replace(/-/g, ""), c = 0;
    LIST.forEach(function (r) { if (String(r.no || "").indexOf(base) === 0) c++; });
    return base + "-" + ("0" + (c + 1)).slice(-2);
  }
  var S = { pid: "", from: "", client: "", project: "", amount: "", cur: "SAR", method: "transfer", ref: "", date: TODAY, no: nextNo(), total: "", rate: "", note: "" };
  /* A payment against an invoice that carried tax includes that tax. The invoice knows the rate,
     so the receipt can say how much of what arrived is VAT instead of leaving it unstated. */
  function vatOf() { var r = n(S.rate); return r > 0 ? Math.round(n(S.amount) * r / (100 + r) * 100) / 100 : 0; }

  function keyOf(r) { return (String(r.client || "").trim().toLowerCase() + "|" + String(r.project || "").trim().toLowerCase()); }
  function sums() {
    var k = keyOf(S), out = {}, other = false;
    LIST.forEach(function (r) {
      if (keyOf(r) !== k) return;
      var c = String(r.cur || "").trim() || "SAR";
      if (c !== S.cur) other = true;
      out[c] = (out[c] || 0) + n(r.amount);
    });
    return { byCur: out, other: other, cur: S.cur };
  }
  function ready() { return !!(String(S.client).trim() && n(S.amount) > 0); }
  /* The identity of an income row is the receipt's own content, not the number on it: the number is
     editable, so two projects can carry the same one without being the same payment. */
  function lw(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase(); }
  function incKeyOf(o) { return ["receipt", lw(o.client), lw(o.project), o.date, n(o.amount), o.cur, lw(o.no)].join("|"); }
  function inIncome(o) {
    var list = [];
    try { list = JSON.parse(localStorage.getItem("mk_income_v1") || "[]"); } catch (e) { return false; }
    if (!Array.isArray(list)) return false;
    var k = incKeyOf(o);
    return list.some(function (r) { return r && r.k === k; });
  }

  function rows() {
    var L = [], R = [];
    R.push([T.from, String(S.from).trim() || "—"]);
    R.push([T.client, String(S.client).trim() || "—"]);
    R.push([T.project, String(S.project).trim() || "—"]);
    R.push([T.date, fd(S.date) || "—"]);
    R.push([T.method, T.m[S.method] || T.m.other]);
    if (String(S.ref).trim()) R.push([T.ref, String(S.ref).trim()]);
    if (String(S.note).trim()) R.push([T.noteS, String(S.note).trim()]);
    L.push(R);
    return L;
  }
  function curOf(r) { return String(r.cur || "").trim() || "SAR"; }
  function facts() {
    var total = n(S.total), k = keyOf(S), paidThrough = 0, todayPaid = 0, other = false;
    LIST.forEach(function (r) {
      if (keyOf(r) !== k) return;
      if (curOf(r) !== S.cur) { other = true; return; }
      var v = n(r.amount);
      todayPaid += v;
      var rd = String(r.date || ""), rn = String(r.no || "");
      if (rd < String(S.date) || (rd === String(S.date) && rn <= String(S.no))) paidThrough += v;
    });
    var holdsSaved = LIST.some(function (r) { return String(r.no) === String(S.no); });
    if (ready() && !holdsSaved) { paidThrough += n(S.amount); todayPaid += n(S.amount); }
    paidThrough = Math.round(paidThrough * 100) / 100;
    todayPaid = Math.round(todayPaid * 100) / 100;
    return {
      cur: S.cur, total: total, other: other,
      paidThrough: paidThrough, balAfter: total > 0 ? Math.round((total - paidThrough) * 100) / 100 : null,
      todayPaid: todayPaid, balToday: total > 0 ? Math.round((total - todayPaid) * 100) / 100 : null,
      differs: Math.abs(todayPaid - paidThrough) > 0.004
    };
  }
  function textOut() {
    var f = facts(), L = [T.docTitle, ""];
    L.push(T.no + ": " + S.no);
    rows()[0].forEach(function (r) { L.push(r[0] + ": " + r[1]); });
    L.push("");
    L.push(T.amount + ": " + amt(n(S.amount), S.cur));
    if (vatOf() > 0) {
      L.push(T.netLbl + ": " + amt(Math.round((n(S.amount) - vatOf()) * 100) / 100, S.cur));
      L.push(T.vatLbl + " (" + num(n(S.rate)) + "%): " + amt(vatOf(), S.cur));
    }
    L.push(T.paidThrough + ": " + amt(f.paidThrough, f.cur));
    if (f.total > 0) L.push(T.totalS + ": " + amt(f.total, f.cur));
    if (f.balAfter != null) L.push((f.balAfter < 0 ? T.over : T.balanceAfter) + ": " + amt(Math.abs(f.balAfter), f.cur));
    L.push("");
    L.push(T.notInvoice);
    return L.join("\n");
  }
  function docHtml() {
    var f = facts(), rws = rows()[0].map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("");
    var money2 = "<tr><th>" + esc(T.amount) + "</th><td><b>" + esc(amt(n(S.amount), S.cur)) + "</b></td></tr>" +
      (vatOf() > 0 ? "<tr><th>" + esc(T.netLbl) + "</th><td>" + esc(amt(Math.round((n(S.amount) - vatOf()) * 100) / 100, S.cur)) + "</td></tr><tr><th>" + esc(T.vatLbl + " (" + num(n(S.rate)) + "%)") + "</th><td>" + esc(amt(vatOf(), S.cur)) + "</td></tr>" : "") +
      "<tr><th>" + esc(T.paidThrough) + "</th><td>" + esc(amt(f.paidThrough, f.cur)) + "</td></tr>" +
      (f.total > 0 ? "<tr><th>" + esc(T.totalS) + "</th><td>" + esc(amt(f.total, f.cur)) + "</td></tr>" : "") +
      (f.balAfter != null ? "<tr><th>" + esc(f.balAfter < 0 ? T.over : T.balanceAfter) + "</th><td><b>" + esc(amt(Math.abs(f.balAfter), f.cur)) + "</b></td></tr>" : "");
    return "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + esc(T.docTitle) + " " + esc(S.no) + "</title>" +
      "<style>@page{size:A4;margin:18mm}body{font:14px/1.7 system-ui,'Segoe UI',Arial;color:#111;max-width:170mm}h1{font-size:20px;margin:0 0 2px}.no{color:#555;font-size:12px;margin:0 0 14px}table{width:100%;border-collapse:collapse;margin:0 0 12px}th,td{text-align:start;padding:7px 0;border-bottom:1px solid #e4e4e4;font-weight:400;vertical-align:top}th{color:#555;width:42%}.note{margin-top:18px;color:#555;font-size:12px;border-top:1px solid #ddd;padding-top:8px}</style></head><body>" +
      "<h1>" + esc(T.docTitle) + "</h1><p class='no'>" + esc(T.no) + " <bdi style='white-space:nowrap'>" + esc(S.no) + "</bdi></p><table>" + rws + "</table><table>" + money2 + "</table><p class='note'>" + esc(T.notInvoice) + "</p></body></html>";
  }

  /* ---- form ---- */
  var box = el("div", "pc-c");
  function field(label, key, type, ph) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = document.createElement("input"); i.type = type; i.value = S[key]; if (ph) i.placeholder = ph;
    if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; }
    i.maxLength = 80;
    var on = function () { S[key] = i.value; update(); };
    i.addEventListener("input", on); i.addEventListener("change", on);
    w.appendChild(i); return w;
  }
  function select(label, key, opts, labels) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var s = document.createElement("select");
    opts.forEach(function (o) { var op = document.createElement("option"); op.value = o; op.textContent = labels ? labels[o] : o; if (S[key] === o) op.selected = true; s.appendChild(op); });
    s.addEventListener("change", function () { S[key] = s.value; update(); });
    w.appendChild(s); return w;
  }
  box.appendChild(el("h2", "", T.sec1));
  var g1 = el("div", "mg-in");
  g1.appendChild(field(T.from, "from", "text"));
  g1.appendChild(field(T.client, "client", "text"));
  g1.appendChild(field(T.project, "project", "text"));
  box.appendChild(g1);

  box.appendChild(el("h2", "", T.sec2));
  var g2 = el("div", "mg-in");
  g2.appendChild(field(T.amount, "amount", "number"));
  g2.appendChild(select(T.cur, "cur", CURS));
  g2.appendChild(select(T.method, "method", ["transfer", "instapay", "wallet", "cash", "paypal", "other"], T.m));
  g2.appendChild(field(T.date, "date", "date"));
  g2.appendChild(field(T.no, "no", "text"));
  g2.appendChild(field(T.ref, "ref", "text"));
  box.appendChild(g2);

  box.appendChild(el("h2", "", T.sec3));
  var g3 = el("div", "mg-in");
  var totalF = field(T.total, "total", "number");
  var totalLab = totalF.querySelector("span");
  g3.appendChild(totalF);
  g3.appendChild(field(T.rateLbl, "rate", "number"));
  g3.appendChild(field(T.note, "note", "text", T.notePh));
  box.appendChild(g3);

  var note = el("p", "pc-pn", ""); note.setAttribute("role", "status"); box.appendChild(note);
  var row = el("div", "pc-row");
  var saveB = el("button", "pc-t", T.save); saveB.type = "button";
  var printB = el("button", "pc-t", T.print); printB.type = "button";
  var copyB = el("button", "pc-t", T.copy); copyB.type = "button";
  row.appendChild(saveB); row.appendChild(printB); row.appendChild(copyB);
  /* A receipt is the record of money that actually arrived, so it can carry the payment into the
     income tracker. The schedule writes its planned rows to the same store; the tracker warns when
     a received payment lands on the same day as a planned one, so the two cannot hide each other. */
  var lastSaved = null;
  /* The link goes beside the confirmation, not in place of the button: replacing the button left
     no way to add a second payment without reloading the page. */
  function addOpenLink() {
    var a = el("a", "", " " + T.incOpen);
    a.href = (en ? "/en" : "") + "/income-tracker/";
    note.appendChild(a);
  }
  var incB = el("button", "pc-t", T.inc); incB.type = "button";
  incB.onclick = function () {
    /* Saving clears the form, so the payment that was just saved is kept here: the income button
       must work on it without him reopening the receipt from the saved list. */
    var src = null;
    if (ready()) src = { client: S.client, project: S.project, date: S.date, amount: n(S.amount), cur: S.cur, no: S.no, rate: n(S.rate) };
    else if (lastSaved) src = lastSaved;
    else { note.textContent = T.need; return; }
    var key = "mk_income_v1", list = [];
    try { list = JSON.parse(localStorage.getItem(key) || "[]"); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }
    /* The key is the receipt's own content, not the number on it: the number is editable, so two
       different projects can carry the same one and the second would be swallowed as a duplicate. */
    function low(v) { return lw(v); }
    var k = incKeyOf(src);
    if (list.some(function (r) { return r && r.k === k; })) { note.textContent = T.incDup; return; }
    /* Money already recorded as paid for this client on this date would be counted twice. Flag it
       and add nothing, rather than guessing whether the two rows are the same payment. */
    var paidSameDay = list.filter(function (r) {
      /* Only a row that could be this same payment blocks it: same client, same day and the same
         amount. Two different amounts on one day are two payments, not a double count. */
      return r && r.s === "paid" && r.k !== k && low(r.c) === lw(src.client) &&
        String(r.d || "") === String(src.date || "") && Number(r.a) === n(src.amount);
    })[0];
    if (paidSameDay) {
      note.textContent = T.incPaidA + num(n(paidSameDay.a)) + " " + (paidSameDay.cur || src.cur) + T.incPaidB;
      addOpenLink();
      return;
    }
    var rec = { id: "i" + Date.now(), c: String(src.client).trim(), a: n(src.amount), cur: src.cur, d: src.date, s: "paid",
      n: (T.docTitle + " " + src.no).slice(0, 60), src: "receipt", k: k };
    var srate = Number(src.rate) || 0;
    if (srate > 0) { var svat = Math.round(n(src.amount) * srate / (100 + srate) * 100) / 100; rec.tx = srate; rec.nt = Math.round((n(src.amount) - svat) * 100) / 100; }
    list.unshift(rec);
    try { localStorage.setItem(key, JSON.stringify(list.slice(0, 2000))); } catch (e) { note.textContent = T.incFail; return; }
    /* The confirmation belongs on the status line above the buttons, not inside the button row:
       a paragraph in that row would take a cell and leave the four actions out of line. The button
       itself becomes the next step, so the row keeps its shape. */
    note.textContent = T.incDone; lastSaved = null;
    addOpenLink();
  };
  row.appendChild(incB);
  box.appendChild(row);
  root.appendChild(box);

  var out = el("div", "pc-c"); out.setAttribute("aria-live", "polite"); root.appendChild(out);
  var savedBox = el("div", "pc-c"); savedBox.id = "rcSaved"; root.appendChild(savedBox);

  /* A payment is only counted on the studio board if the receipt points at the project. When the
     client and project names point at exactly one project, the receipt links itself; when they
     point at none, he is told, because a payment that is saved but never counted is the worst
     thing this tool can do quietly. */
  function lw(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase(); }
  function studioMatch() {
    var db = {}; try { db = JSON.parse(localStorage.getItem("mk-studio-v1") || "{}") || {}; } catch (e) { return []; }
    var projs = Array.isArray(db.projects) ? db.projects : [], cls = Array.isArray(db.clients) ? db.clients : [];
    var who = lw(S.client), title = lw(S.project);
    if (!who || !title) return [];
    return projs.filter(function (p) {
      if (!p || lw(p.title) !== title) return false;
      var c = cls.filter(function (x) { return x && x.id === p.cid; })[0];
      return lw(c && (c.co || c.n)) === who;
    });
  }
  saveB.onclick = function () {
    if (!ready()) { note.textContent = T.need; return; }
    var dup = LIST.some(function (r) { return String(r.no) === String(S.no); });
    if (dup) { note.textContent = T.dup; return; }
    /* The same payment saved twice would count twice on the board and on the statement, so it is
       asked about rather than assumed either way. */
    var dupPay = LIST.some(function (r) {
      return r && lw(r.client) === lw(S.client) && lw(r.project) === lw(S.project) &&
        Number(r.amount) === n(S.amount) && String(r.date) === String(S.date) && String(r.cur) === String(S.cur);
    });
    if (dupPay && !confirm(T.dupPay)) { note.textContent = T.dupPayNo; return; }
    var m = studioMatch();
    var rec = { id: "r" + Date.now(), pid: S.pid || (m.length === 1 ? m[0].id : ""), no: S.no, from: S.from, client: S.client, project: S.project, amount: n(S.amount), cur: S.cur, method: S.method, ref: S.ref, date: S.date, total: n(S.total), rate: n(S.rate), note: S.note };
    LIST.unshift(rec);
    store(LIST);
    /* A payment he saved but never carried into the income tracker would leave his monthly income
       short without a word, so the receipt says which one this is. */
    note.textContent = (m.length ? T.saved : T.noStudio) + (inIncome(rec) ? "" : " " + T.notInIncome);
    lastSaved = { client: rec.client, project: rec.project, date: rec.date, amount: rec.amount, cur: rec.cur, no: rec.no, rate: rec.rate };
    S.pid = ""; S.no = nextNo(); S.amount = ""; rebuild(); update();
  };
  printB.onclick = function () {
    if (!ready()) { note.textContent = T.need; return; }
    var w = window.open("", "_blank"); if (!w) return;
    w.document.write(docHtml()); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (e) {} }, 350);
  };
  copyB.onclick = function () {
    if (!ready()) { note.textContent = T.need; return; }
    var t = textOut(), done = function () { copyB.textContent = T.copied; setTimeout(function () { copyB.textContent = T.copy; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { done(); });
    else { var t2 = el("textarea"); t2.value = t; document.body.appendChild(t2); t2.select(); try { document.execCommand("copy"); } catch (e) {} t2.remove(); done(); }
  };

  function update() {
    var ok = ready(), f = facts();
    if (totalLab) totalLab.textContent = T.total + " \u00b7 " + S.cur;
    if (!note.textContent || note.textContent === T.need) note.textContent = ok ? "" : T.need;

    out.textContent = "";
    out.appendChild(el("h2", "", T.h));
    if (!ok) { out.appendChild(el("p", "pc-pn", T.need)); }
    else {
      var doc = el("div", "rc-doc");
      var head = el("div", "rc-head");
      head.appendChild(el("div", "", T.docTitle));
      var hno = el("div", "rc-no"); hno.appendChild(document.createTextNode(T.no + " ")); hno.appendChild(el("bdi", "rc-num", String(S.no))); head.appendChild(hno);
      doc.appendChild(head);
      doc.appendChild(el("div", "rc-amt", amt(n(S.amount), S.cur)));
      if (vatOf() > 0) {
        var vline = el("div", "rc-row"); vline.appendChild(el("span", "", T.vatLbl + " (" + num(n(S.rate)) + "%)")); vline.appendChild(el("b", "", amt(vatOf(), S.cur))); doc.appendChild(vline);
        doc.appendChild(el("p", "pc-pn", T.inclOn
          .replace("{net}", amt(Math.round((n(S.amount) - vatOf()) * 100) / 100, S.cur))
          .replace("{tax}", amt(vatOf(), S.cur)).replace("{rate}", num(n(S.rate)))
          .replace("{total}", amt(n(S.amount), S.cur))));
      }
      rows()[0].forEach(function (r) {
        var line = el("div", "rc-row");
        line.appendChild(el("span", "", r[0]));
        line.appendChild(el("b", "", r[1]));
        doc.appendChild(line);
      });
      out.appendChild(doc);
    }
    if (ok || f.paidThrough > 0 || f.total > 0) {
      var sumsBox = el("div", "mg-in");
      var c1 = el("div", "mg-c"), c2 = el("div", "mg-c");
      c1.appendChild(el("small", "", T.paidThrough)); c1.appendChild(el("b", "", amt(f.paidThrough, f.cur)));
      c2.appendChild(el("small", "", f.balAfter != null && f.balAfter < 0 ? T.over : T.balanceAfter));
      if (f.balAfter == null) c2.appendChild(el("b", "", "—"));
      else { c2.appendChild(el("b", f.balAfter < 0 ? "mg-neg" : "", amt(Math.abs(f.balAfter), f.cur))); if (f.balAfter < 0) c2.appendChild(el("small", "", T.warnTotal)); }
      sumsBox.appendChild(c1); sumsBox.appendChild(c2);
      out.appendChild(sumsBox);
      if (f.other) out.appendChild(el("p", "pc-pn", T.otherCur));
      if (ok && f.differs && f.balToday != null) {
        var tb = el("div", "rc-today");
        tb.appendChild(el("h3", "", T.todayH));
        var r1 = el("div", "rc-row"); r1.appendChild(el("span", "", T.todayPaid)); r1.appendChild(el("b", "", amt(f.todayPaid, f.cur))); tb.appendChild(r1);
        var r2 = el("div", "rc-row"); r2.appendChild(el("span", "", f.balToday < 0 ? T.over : T.todayLeft)); r2.appendChild(el("b", f.balToday < 0 ? "mg-neg" : "", amt(Math.abs(f.balToday), f.cur))); tb.appendChild(r2);
        tb.appendChild(el("p", "pc-pn", T.todayNote));
        out.appendChild(tb);
      }
      out.appendChild(el("p", "pc-pn", T.notInvoice));
    }
    renderSaved();
  }
  function renderSaved() {
    savedBox.textContent = "";
    savedBox.appendChild(el("h2", "", T.savedH));
    if (!LIST.length) { savedBox.appendChild(el("p", "pc-pn", T.none)); return; }
    var ul = el("ul", "rc-list");
    LIST.slice(0, 40).forEach(function (r) {
      var li = el("li");
      /* each piece is one unbreakable unit: in Arabic a long line must break between them,
         never inside a date or a receipt number, and never leaving a "·" with nothing after it */
      var txt = el("span", "rc-line");
      [String(r.client || "—"), amt(n(r.amount), r.cur), (fd(r.date) || "")].forEach(function (pc, i) {
        if (i) txt.appendChild(document.createTextNode(" "));
        txt.appendChild(el("span", "rc-pc", (i ? "· " : "") + pc));
      });
      txt.appendChild(document.createTextNode(" "));
      var grp = el("span", "rc-numgrp"); grp.appendChild(el("bdi", "rc-num", String(r.no || ""))); txt.appendChild(grp);
      var bOpen = el("button", "", T.load); bOpen.type = "button";
      bOpen.onclick = function () {
        S.pid = r.pid || ""; S.from = r.from || ""; S.client = r.client || ""; S.project = r.project || ""; S.amount = String(r.amount || "");
        S.cur = r.cur || S.cur; S.method = r.method || "transfer"; S.ref = r.ref || ""; S.date = r.date || TODAY;
        S.no = r.no || S.no; S.total = r.total ? String(r.total) : ""; S.rate = r.rate ? String(r.rate) : ""; S.note = r.note || "";
        rebuild(); update();
      };
      var bDel = el("button", "", T.del); bDel.type = "button";
      var armed = false, keepB = null;
      /* A payment that is also in the income tracker must not leave a phantom entry behind when the
         receipt goes: the tracker would keep counting money that no longer exists here. The confirm
         step says what happens and lets him choose, rather than deleting money data silently. */
      /* read at click time: a payment can be added to the income tracker after this row was drawn */
      function incHere() { return inIncome(r); }
      function resetDel() {
        armed = false; bDel.textContent = T.del;
        if (note.textContent === T.delIncAsk) note.textContent = "";
        if (keepB && keepB.parentNode) keepB.parentNode.removeChild(keepB);
        keepB = null;
      }
      function doDelete(withIncome) {
        LIST = LIST.filter(function (x) { return x.id !== r.id; });
        store(LIST);
        var msg = "";
        if (withIncome) {
          try {
            var inc = JSON.parse(localStorage.getItem("mk_income_v1") || "[]");
            if (Array.isArray(inc)) {
              var k = incKeyOf(r), kept = inc.filter(function (x) { return !(x && x.k === k); });
              if (kept.length !== inc.length) { localStorage.setItem("mk_income_v1", JSON.stringify(kept)); msg = T.delIncBoth; }
            }
          } catch (e) { msg = ""; }
        } else if (incHere()) msg = T.delIncKeep;
        update();
        if (msg) note.textContent = msg;
      }
      bDel.onclick = function () {
        if (!armed) {
          armed = true;
          if (incHere()) {
            note.textContent = T.delIncAsk;
            bDel.textContent = T.delBoth;
            keepB = el("button", "", T.delOnly); keepB.type = "button";
            keepB.onclick = function () { doDelete(false); };
            acts.appendChild(keepB);
          } else bDel.textContent = T.delSure;
          setTimeout(function () { if (armed) resetDel(); }, 6000);
          return;
        }
        doDelete(incHere());
      };
      var acts = el("span", "rc-acts"); acts.appendChild(bOpen); acts.appendChild(bDel);
      li.appendChild(txt); li.appendChild(acts);
      ul.appendChild(li);
    });
    savedBox.appendChild(ul);
  }
  /* rebuilding the form keeps the fields in sync when a saved receipt is opened */
  function rebuild() {
    var ins = box.querySelectorAll("input, select");
    var order = ["from", "client", "project", "amount", "cur", "method", "date", "no", "ref", "total", "rate", "note"];
    for (var i = 0; i < order.length && i < ins.length; i++) {
      var k = order[i]; if (S[k] != null) ins[i].value = S[k];
    }
  }
  /* An invoice or a scheduled payment hands its numbers straight in. The amount paid is only
     filled when the payment schedule says which installment arrived; the date stays today,
     because that is the day the receipt is written. */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || (rec.t !== "inv" && rec.t !== "sch" && rec.t !== "studio")) return;
    /* The studio project id travels with the payment, so the receipt keeps counting for that
       project even after its title changes. */
    if (rec.pid) S.pid = String(rec.pid).slice(0, 40);
    if (rec.c) S.client = String(rec.c).slice(0, 80);
    if (rec.p) S.project = String(rec.p).slice(0, 80);
    if (rec.cur && CURS.indexOf(String(rec.cur)) > -1) S.cur = String(rec.cur);
    if (Number(rec.total) > 0) S.total = String(Math.round(Number(rec.total) * 100) / 100);
    if (rec.t === "inv" && rec.no) S.ref = String(rec.no).slice(0, 40);
    if (Number(rec.rate) > 0) S.rate = String(Math.min(100, Number(rec.rate)));
    if (rec.t === "studio" && Number(rec.total) > 0) S.total = String(Math.round(Number(rec.total) * 100) / 100);
    if (rec.t === "sch") {
      if (Number(rec.amt) > 0) S.amount = String(Math.round(Number(rec.amt) * 100) / 100);
      if (rec.note) S.note = String(rec.note).slice(0, 140);
    }
    rebuild(); update();
  });
  update();
})();
