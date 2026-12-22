(function () {
  var root = document.getElementById("iv"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    s1: "The two sides", from: "Your name or studio", client: "Client name", project: "Project name",
    s2: "The invoice", no: "Invoice number", date: "Invoice date", due: "Pay by", cur: "Currency",
    items: "What you are billing for", itemsPh: "One line per item, with the amount at the end\nHomepage design — 4,500\nInner pages (5) — 6,000",
    itemsHint: "Write the amount after a dash, a colon or a tab, like 4,500 or 4500. A line with no amount is kept as a description and does not count in the total.",
    s3: "Totals", sub: "Items total", tax: "Tax", total: "Total due", rate: "Tax rate % (optional)",
    note: "Note (optional)", notePh: "Payment by bank transfer to the account in the quote.",
    none: "Add at least one line with an amount.", noAmt: "No amount on these lines: ", badNo: "Give the invoice a number the client can quote back.",
    copy: "Copy the invoice text", copied: "Copied", print: "Print or save as PDF", h: "The invoice",
    docTitle: "Invoice", docItems: "Item", docAmt: "Amount", docSub: "Items total", docTax: "Tax", docTotal: "Total due",
    pay: "Pay by", noLbl: "Invoice no.", lblFrom: "From", lblTo: "To",
    msgIntro: function (c) { return "Hi" + (c ? " " + c : "") + ","; },
    msgBody: function (no, tot, due) { return "Here is invoice" + (no ? " " + no : "") + " for " + tot + (due ? ", to be paid by " + due : "") + ". Tell me if anything needs changing, or send me the transfer receipt and I will send the payment receipt back."; },
    tip: "Tip: send the invoice the same day you agree the work, and keep the pay-by date the same one in your payment schedule. A receipt for the payment comes from the receipt tool.", href: "/receipt/", rel: "Make the payment receipt",
    toRcpt: "Record the payment in a receipt", toLate: "Add a late fee", needDue: "Set the pay-by date first: the late fee counts the days from that date.",
    toAgr: "Put this in the agreement",
    draft: "Draft from a studio project: that line is the whole project fee, not one stage. Change the amount to the stage you are billing, and set the pay-by date yourself.",
    delivNote: "Delivery date",
    hoNote: "The client, the total and the currency carry over to the next tool, so you do not retype them. Nothing is uploaded.",
    priv: "Computed in your browser. Nothing is uploaded and no account is needed.",
    gotLbl: "Already received for this project", leftLbl: "Still owed before this invoice", overLbl: "This invoice is more than what is left on the job",
    paidLine: "Already paid, applied to this invoice", dueLine: "Balance due on this invoice",
    inclLbl: "The price already includes this tax", inclOn: "Read as tax-included: {net} before tax + {tax} tax ({rate}%) = {total}.", inclOff: "The tax is added on top of the figure.",
    docIncl: "Includes tax", docNet: "Before tax",
    saveInv: "Record this invoice", invSaved: "Recorded. It shows on the client statement.", invSame: "Recorded as {no} on {date}. The number stays the same.", invFail: "The browser refused to save it. Check private browsing.",
    invNew: "New invoice for this project", invNewDone: "A new invoice, {no}. The one before keeps its own number.",
    invJobH: "Already recorded for this job", invUpd: "Updated {no} to the figures on screen."
  } : {
    s1: "الطرفان", from: "اسمك أو اسم الاستوديو", client: "اسم العميل", project: "اسم المشروع",
    s2: "الفاتورة", no: "رقم الفاتورة", date: "تاريخ الفاتورة", due: "آخر ميعاد للسداد", cur: "العملة",
    items: "بنود الفاتورة", itemsPh: "بند واحد في كل سطر، والمبلغ في آخر السطر\nتصميم الصفحة الرئيسية — 4,500\nالصفحات الداخلية (5) — 6,000",
    itemsHint: "اكتب المبلغ بعد شرطة أو نقطتين أو مسافة جدولة، مثل 4,500 أو 4500. السطر اللي من غير مبلغ يفضل وصفاً ولا يدخل في الإجمالي.",
    s3: "الإجماليات", sub: "إجمالي البنود", tax: "الضريبة", total: "الإجمالي المستحق", rate: "نسبة الضريبة % (اختياري)",
    note: "ملاحظة (اختياري)", notePh: "السداد بتحويل بنكي على الحساب المذكور في عرض السعر.",
    none: "أضف بنداً واحداً على الأقل ومعه مبلغ.", noAmt: "أسطر بدون مبلغ: ", badNo: "اكتب رقماً للفاتورة يقدر العميل يستشهد به.",
    copy: "انسخ نص الفاتورة", copied: "تم النسخ", print: "طباعة أو حفظ PDF", h: "الفاتورة",
    docTitle: "فاتورة", docItems: "البند", docAmt: "المبلغ", docSub: "إجمالي البنود", docTax: "الضريبة", docTotal: "الإجمالي المستحق",
    pay: "آخر ميعاد للسداد", noLbl: "رقم الفاتورة", lblFrom: "من", lblTo: "إلى",
    msgIntro: function (c) { return "أهلاً" + (c ? " " + c : "") + "،"; },
    msgBody: function (no, tot, due) { return "دي فاتورة" + (no ? " " + no : "") + " بمبلغ " + tot + (due ? "، والسداد قبل " + due : "") + ". لو في أي تعديل قول لي، ولو حوّلت ابعث لي إشعار التحويل وأنا أرسل لك إيصال السداد."; },
    tip: "نصيحة: ابعث الفاتورة في نفس يوم الاتفاق، وخلي تاريخ السداد هو نفسه اللي في جدول الدفعات. وإيصال السداد تطلعه من أداة الإيصال.", href: "/receipt/", rel: "اعمل إيصال السداد",
    toRcpt: "سجّل السداد في إيصال", toLate: "أضف غرامة تأخير", needDue: "حدّد آخر ميعاد للسداد الأول: الغرامة بتتحسب من التاريخ ده.",
    toAgr: "حط ده في الاتفاق",
    draft: "مسودة من مشروع في الاستوديو: السطر ده قيمة المشروع كله، مش دفعة واحدة. عدّل المبلغ على الدفعة اللي بتفوترها، وحدّد آخر ميعاد للسداد بنفسك.",
    delivNote: "تاريخ التسليم",
    hoNote: "بينقل اسم العميل والإجمالي والعملة للأداة اللي بعدها، فمش هتكتبهم تاني. مفيش رفع لأي بيانات.",
    priv: "الحساب في متصفحك فقط. لا رفع بيانات ولا حساب مطلوب.",
    gotLbl: "اتقبض من هذا المشروع", leftLbl: "الباقي قبل هذه الفاتورة", overLbl: "الفاتورة دي أكبر من الباقي على المشروع",
    paidLine: "المدفوع ومحسوب على هذه الفاتورة", dueLine: "الباقي على هذه الفاتورة",
    inclLbl: "المبلغ شامل الضريبة دي", inclOn: "مقروء كسعر شامل الضريبة: {net} قبل الضريبة + {tax} ضريبة ({rate}%) = {total}.", inclOff: "الضريبة بتتضاف على المبلغ.",
    docIncl: "منها ضريبة", docNet: "قبل الضريبة",
    saveInv: "سجّل الفاتورة", invSaved: "اتسجلت. هتظهر في كشف حساب العميل.", invSame: "مسجلة برقم {no} بتاريخ {date}، والرقم بيفضل زي ما هو.",
    invFail: "المتصفح رفض الحفظ. جرّب من غير وضع التصفح الخاص.",
    invNew: "فاتورة جديدة لنفس المشروع", invNewDone: "فاتورة جديدة برقم {no}. اللي قبلها بيفضل برقمه.",
    invJobH: "مسجل قبل كده على المشروع ده", invUpd: "اتحدّثت {no} بالأرقام اللي على الشاشة."
  };
  var today = new Date(), iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  function newDraft() { return "inv" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  /* A number belongs to one invoice, not to a date: two installments of the same job issued the
     same day get INV-20261217 and INV-20261217-02 instead of sharing one number. */
  function nextNo() {
    var base = "INV-" + iso(today).replace(/-/g, ""), taken = {};
    savedInvoices().forEach(function (r) { if (r && r.no) taken[String(r.no)] = 1; });
    if (!taken[base]) return base;
    for (var i = 2; i < 100; i++) { var c2 = base + "-" + ("0" + i).slice(-2); if (!taken[c2]) return c2; }
    return base + "-" + String(Date.now()).slice(-4);
  }
  var S = { draft: newDraft(), pid: "", incl: false, from: "", client: "", project: "", no: nextNo(), date: iso(today), due: "", cur: "SAR", items: "", rate: "", note: "" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(/,/g, "").replace(/،/g, "")); return isFinite(x) && x > 0 ? x : 0; }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  /* An invoice sent after a deposit must not bill the deposit again. The receipts he already
     saved are the record of what came in, so the invoice reads them before it is sent. */
  function low(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase(); }
  function savedReceipts() { try { var a = JSON.parse(localStorage.getItem("mk-receipts-v1") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  /* An invoice used to disappear when the tab closed: nothing recorded that it was ever issued.
     Recording it is what lets the client statement say what was invoiced and under which number,
     and it is what stops the same job being billed twice under two different numbers. */
  function savedInvoices() { try { var a = JSON.parse(localStorage.getItem("mk-invoices-v1") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function storeInvoices(a) { try { localStorage.setItem("mk-invoices-v1", JSON.stringify(a.slice(0, 2000))); return true; } catch (e) { return false; } }
  function itemsSig() { return lines().map(function (x) { return low(x.d) + " " + x.a; }).join(" / "); }

  function receivedInfo() {
    var who = low(S.client), proj = low(S.project), cur = String(S.cur || "").toUpperCase();
    if (!S.pid && (!who || !proj)) return null;
    var got = 0, total = 0;
    savedReceipts().forEach(function (r) {
      if (!r) return;
      /* The project id follows the job through a rename; a receipt written before it existed
         still matches on the names. One receipt is counted once, never through both. */
      var same = S.pid ? r.pid === S.pid : (low(r.client) === who && low(r.project) === proj);
      if (!same) return;
      if (cur && r.cur && String(r.cur).toUpperCase() !== cur) return;
      got += n(r.amount);
      total = Math.max(total, n(r.total));
    });
    if (!(got > 0)) return null;
    got = Math.round(got * 100) / 100;
    return { got: got, left: total > 0 ? Math.max(0, Math.round((total - got) * 100) / 100) : null };
  }
  function amt(x, cur) { return "\u2066" + f(x) + " " + cur + "\u2069"; }
  /* The receipts that belong to the job this invoice is for, with the invoice number a receipt
     was issued from when it carries one. */
  function jobReceipts() {
    var who = low(S.client), proj = low(S.project), cur = String(S.cur || "").toUpperCase(), list = [];
    if (!S.pid && (!who || !proj)) return list;
    savedReceipts().forEach(function (r) {
      if (!r) return;
      var same = S.pid ? r.pid === S.pid : (low(r.client) === who && low(r.project) === proj);
      if (!same) return;
      if (cur && r.cur && String(r.cur).toUpperCase() !== cur) return;
      list.push({ a: n(r.amount), ref: String(r.ref || "").trim() });
    });
    return list;
  }
  function sameJob(r) {
    if (S.pid) return r.pid === S.pid;
    return low(r.client) === low(S.client) && low(r.project) === low(S.project);
  }
  /* An invoice keeps the full value of the work and its tax split. What arrived before it is a
     credit line, not a smaller invoice. A receipt is credited to ONE invoice: the one it was
     issued from when it says so, otherwise the earliest unpaid invoice for the job. Crediting
     every invoice with every receipt would tell the client the pair of them owes less than it
     does, so an invoice with nothing left to credit shows no credit line at all. */
  function balance(t) {
    var rs = jobReceipts(), got = 0;
    rs.forEach(function (r) { got += r.a; });
    got = Math.round(got * 100) / 100;
    if (!(got > 0)) return null;
    var linked = {}, unlinked = 0;
    rs.forEach(function (r) { if (r.ref) linked[r.ref] = (linked[r.ref] || 0) + r.a; else unlinked += r.a; });
    var others = savedInvoices().filter(function (r) {
      if (!r || r.id === S.draft) return false;
      if (!sameJob(r)) return false;
      var c = String(r.cur || "").toUpperCase(), mine = String(S.cur || "").toUpperCase();
      return !c || !mine || c === mine;
    }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    var used = 0;
    others.forEach(function (o) {
      var credit = linked[o.no] || 0; delete linked[o.no];
      var room = Math.max(0, Number(o.total) || 0);
      var rest = Math.min(Math.max(0, unlinked - used), Math.max(0, room - credit));
      used += rest;
    });
    var myLinked = linked[String(S.no).trim()] || 0;
    var mine = myLinked + Math.min(Math.max(0, unlinked - used), Math.max(0, t.total - myLinked));
    mine = Math.round(Math.min(t.total, mine) * 100) / 100;
    if (!(mine > 0)) return null;
    return { got: mine, due: Math.round(Math.max(0, t.total - mine) * 100) / 100 };
  }
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return ""; var d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function cur() { return (String(S.cur).trim() || "SAR").slice(0, 8); }
  /* Each line may end with an amount after a dash, a colon, a pipe or a tab.
     A line with no such amount stays a description and never moves the total. */
  var SEP = /^(.*?)[\s]*(?:—|–|-|:|\||\t)\s*([0-9][0-9.,]*)\s*(?:EGP|USD|SAR|AED|ج\.م|جنيه|دولار|ريال)?\s*$/;
  function lines() {
    var out = [];
    String(S.items || "").split("\n").forEach(function (raw) {
      var t = String(raw).replace(/\s+$/, ""); if (!t.trim()) return;
      var m = t.match(SEP);
      if (m && n(m[2]) > 0) out.push({ d: m[1].trim() || t.trim(), a: n(m[2]), has: true });
      else out.push({ d: t.trim(), a: 0, has: false });
    });
    return out.slice(0, 30);
  }
  /* A studio project's price is the money he collects, tax included, so the invoice must not add
     tax on top of it again: it backs the tax out and shows the split. He can say the figure is
     before tax instead, and the invoice says which way it read. */
  function totals() {
    var L = lines(), entered = 0;
    L.forEach(function (x) { entered += x.a; });
    var r = Math.max(0, n(S.rate));
    if (S.incl && r > 0) {
      var net = Math.round(entered / (1 + r / 100) * 100) / 100;
      var tx = Math.round((entered - net) * 100) / 100;
      return { L: L, sub: net, entered: entered, rate: r, tax: tx, total: entered, incl: true };
    }
    var tax = entered * r / 100;
    return { L: L, sub: entered, entered: entered, rate: r, tax: tax, total: entered + tax, incl: false };
  }
  function ready() { return totals().sub > 0; }
  /* Recording is idempotent on the invoice itself, not on the number typed: if this client,
     project, total and these lines are already in the record, that record wins and its number
     is the number the invoice carries. */
  /* The identity of the invoice being composed is the record. Recording it twice, or printing it
     after copying it, updates that one record. Two installments are two identities, so a second
     real invoice of the same amount in the same words is never swallowed by the first. */
  function mine() {
    var list = savedInvoices();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === S.draft) return list[i];
    return null;
  }
  function record(quiet) {
    var t = totals(), c = cur();
    if (!(t.sub > 0) || !String(S.no).trim()) return null;
    var list = savedInvoices(), found = null, i;
    for (i = 0; i < list.length; i++) if (list[i] && list[i].id === S.draft) { found = list[i]; break; }
    var nf = document.getElementById("ivNo");
    if (found) {
      if (String(S.no).trim() !== found.no) { S.no = found.no; if (nf) nf.value = found.no; }
      found.client = String(S.client).trim(); found.project = String(S.project).trim(); found.pid = String(S.pid || "");
      if (S.date) found.date = S.date; found.due = S.due || ""; found.cur = c;
      found.sub = Math.round(t.sub * 100) / 100; found.rate = t.rate; found.tax = Math.round(t.tax * 100) / 100;
      found.total = Math.round(t.total * 100) / 100; found.items = itemsSig().slice(0, 400);
      found.note = String(S.note || "").trim().slice(0, 140);
      if (!storeInvoices(list)) { if (!quiet) { lastMsg = T.invFail; update(); } return null; }
      if (!quiet) { lastMsg = T.invUpd.replace("{no}", found.no); update(); }
      return found;
    }
    var rec = { id: S.draft, no: String(S.no).trim(), client: String(S.client).trim(), project: String(S.project).trim(),
      pid: String(S.pid || ""), date: S.date || "", due: S.due || "", cur: c, sub: Math.round(t.sub * 100) / 100,
      rate: t.rate, tax: Math.round(t.tax * 100) / 100, total: Math.round(t.total * 100) / 100,
      items: itemsSig().slice(0, 400), note: String(S.note || "").trim().slice(0, 140), ts: Date.now() };
    list.unshift(rec);
    if (!storeInvoices(list)) { if (!quiet) { lastMsg = T.invFail; update(); } return null; }
    if (!quiet) { lastMsg = T.invSaved.replace("{no}", rec.no); update(); }
    return rec;
  }
  /* What this job already has on record, so a second installment is a decision, not a surprise. */
  function jobInvoices() {
    var who = low(S.client), proj = low(S.project), pid = S.pid;
    return savedInvoices().filter(function (r) {
      if (!r) return false;
      return pid ? r.pid === pid : (low(r.client) === who && low(r.project) === proj);
    }).slice(0, 6);
  }

  function textOut() {
    var t = totals(), c = cur(), L = [T.docTitle + (S.no.trim() ? " " + S.no.trim() : ""), ""];
    if (S.from.trim()) L.push(T.lblFrom + ": " + S.from.trim());
    if (S.client.trim()) L.push(T.lblTo + ": " + S.client.trim());
    if (S.project.trim()) L.push(S.project.trim());
    if (S.date) L.push(T.date + ": " + fd(S.date));
    if (S.due) L.push(T.pay + ": " + fd(S.due));
    L.push("");
    t.L.forEach(function (x) { L.push((en ? "" : "\u200F") + "- " + x.d + (x.has ? ": " + amt(x.a, c) : "")); });
    L.push("", (en ? "" : "\u200F") + T.sub + ": " + amt(t.sub, c));
    if (t.rate > 0) L.push((en ? "" : "\u200F") + T.tax + " (" + f(t.rate) + "%): " + amt(t.tax, c));
    L.push((en ? "" : "\u200F") + T.total + ": " + amt(t.total, c));
    var bl = balance(t);
    if (bl) {
      L.push((en ? "" : "\u200F") + T.paidLine + ": " + amt(bl.got, c));
      L.push((en ? "" : "\u200F") + T.dueLine + ": " + amt(bl.due, c));
    }
    if (S.note.trim()) L.push("", S.note.trim());
    L.push("", T.msgIntro(S.client.trim()), T.msgBody(S.no.trim(), amt(t.total, c), fd(S.due)));
    return L.join("\n");
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function docHtml() {
    var t = totals(), c = cur();
    var rows = t.L.map(function (x) { return "<tr><td>" + esc(x.d) + "</td><td class='a'>" + (x.has ? amt(x.a, c) : "") + "</td></tr>"; }).join("");
    var sums = (t.rate > 0 ? "<tr><td>" + esc(T.docSub) + "</td><td class='a'>" + amt(t.sub, c) + "</td></tr><tr><td>" + esc(T.docTax + " (" + f(t.rate) + "%)" + (t.incl ? " · " + T.docIncl : "")) + "</td><td class='a'>" + amt(t.tax, c) + "</td></tr>" : "") + "<tr class='tot'><td>" + esc(T.docTotal) + "</td><td class='a'>" + amt(t.total, c) + "</td></tr>" +
      (function () { var bl = balance(t); if (!bl) return "";
        return "<tr><td>" + esc(T.paidLine) + "</td><td class='a'>" + amt(bl.got, c) + "</td></tr>" +
          "<tr class='tot'><td>" + esc(T.dueLine) + "</td><td class='a'>" + amt(bl.due, c) + "</td></tr>"; })();
    var meta = [];
    if (S.no.trim()) meta.push(esc(T.noLbl) + " <bdi style='white-space:nowrap'>" + esc(S.no.trim()) + "</bdi>");
    if (S.date) meta.push(esc(T.date) + " " + esc(fd(S.date)));
    if (S.due) meta.push(esc(T.pay) + " " + esc(fd(S.due)));
    return "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + esc(T.docTitle) + (S.no.trim() ? " " + esc(S.no.trim()) : "") + "</title>" +
      "<style>@page{size:A4;margin:18mm}body{font:14px/1.7 system-ui,'Segoe UI',Arial;color:#111;max-width:170mm}h1{font-size:22px;margin:0 0 4px}.meta{color:#555;font-size:12px;margin:0 0 14px}.who{display:flex;gap:24px;margin:0 0 16px;font-size:13px}.who div{flex:1}.who b{display:block;color:#555;font-size:11px;text-transform:uppercase;letter-spacing:.04em}table{width:100%;border-collapse:collapse;margin:0 0 10px}th,td{text-align:start;padding:7px 4px;border-bottom:1px solid #e5e5e5;vertical-align:top}th{font-size:11px;color:#555;text-transform:uppercase;letter-spacing:.04em}td.a{text-align:end;white-space:nowrap}tr.tot td{font-weight:700;border-bottom:2px solid #111}.note{margin-top:16px;color:#555;font-size:12px}</style></head><body>" +
      "<h1>" + esc(T.docTitle) + "</h1><p class='meta'>" + meta.join(" · ") + "</p>" +
      "<div class='who'><div><b>" + esc(T.lblFrom) + "</b>" + esc(S.from.trim()) + "</div><div><b>" + esc(T.lblTo) + "</b>" + esc(S.client.trim()) + (S.project.trim() ? "<br>" + esc(S.project.trim()) : "") + "</div></div>" +
      "<table><thead><tr><th>" + esc(T.docItems) + "</th><th class='a'>" + esc(T.docAmt) + "</th></tr></thead><tbody>" + rows + "</tbody><tfoot>" + sums + "</tfoot></table>" +
      (S.note.trim() ? "<p class='note'>" + esc(S.note.trim()) + "</p>" : "") + "</body></html>";
  }

  var box = el("div", "pc-c"), out = el("div", "pc-c"); out.setAttribute("aria-live", "polite");
  function field(label, key, type, ph) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = document.createElement("input"); i.type = type; i.value = S[key]; if (ph) i.placeholder = ph;
    if (key === "no" || key === "date" || key === "due") i.id = "iv" + key.charAt(0).toUpperCase() + key.slice(1);
    if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; }
    i.maxLength = 80;
    i.addEventListener("input", function () { S[key] = i.value; update(); });
    i.addEventListener("change", function () { S[key] = i.value; update(); });
    w.appendChild(i); return w;
  }
  var g1 = el("div", "mg-in");
  g1.appendChild(field(T.from, "from", "text")); g1.appendChild(field(T.client, "client", "text")); g1.appendChild(field(T.project, "project", "text"));
  box.appendChild(el("h2", "", T.s1)); box.appendChild(g1);
  box.appendChild(el("h2", "", T.s2));
  var g2 = el("div", "mg-in");
  g2.appendChild(field(T.no, "no", "text")); g2.appendChild(field(T.date, "date", "date")); g2.appendChild(field(T.due, "due", "date")); g2.appendChild(field(T.cur, "cur", "text"));
  box.appendChild(g2);
  var sl = el("label", "ql-f"); sl.appendChild(el("span", "", T.items));
  var ta = document.createElement("textarea"); ta.value = S.items; ta.placeholder = T.itemsPh; ta.rows = 5; ta.maxLength = 1200;
  ta.style.width = "100%"; ta.style.minHeight = "120px";
  ta.addEventListener("input", function () { S.items = ta.value; draftNote = ""; update(); });
  sl.appendChild(ta); box.appendChild(sl); box.appendChild(el("p", "pc-pn", T.itemsHint));
  box.appendChild(el("h2", "", T.s3));
  var g3 = el("div", "mg-in"); g3.appendChild(field(T.rate, "rate", "number"));
  box.appendChild(g3);
  var incW = el("label", "ql-f"); incW.style.flexDirection = "row"; incW.style.alignItems = "center"; incW.style.gap = "10px";
  var incC = document.createElement("input"); incC.type = "checkbox"; incC.checked = !!S.incl; incC.id = "ivIncl";
  incC.addEventListener("change", function () { S.incl = incC.checked; update(); });
  incW.appendChild(incC); incW.appendChild(el("span", "", T.inclLbl));
  box.appendChild(incW);
  var nl = el("label", "ql-f"); nl.appendChild(el("span", "", T.note));
  var ni = document.createElement("input"); ni.type = "text"; ni.value = S.note; ni.placeholder = T.notePh; ni.maxLength = 140;
  ni.addEventListener("input", function () { S.note = ni.value; update(); }); nl.appendChild(ni); box.appendChild(nl);
  var note = el("p", "pc-pn", ""); note.setAttribute("role", "status"); box.appendChild(note);
  var lastMsg = "";
  var draftNote = "";
  root.appendChild(box); root.appendChild(out);

  function update() {
    var t = totals(), ok = ready();
    var missing = t.L.filter(function (x) { return !x.has; });
    var msg = "";
    if (!ok) msg = T.none;
    else if (!S.no.trim()) msg = T.badNo;
    else if (missing.length) msg = T.noAmt + missing.map(function (x) { return "«" + x.d + "»"; }).join(en ? ", " : "، ");
    note.textContent = msg || draftNote;
    out.textContent = "";
    if (!ok) return;
    var c = cur(), rows = [[T.sub, amt(t.sub, c)]];
    if (t.rate > 0) rows.push([T.tax + " (" + f(t.rate) + "%)", amt(t.tax, c)]);
    rows.push([T.total, amt(t.total, c)]);
    if (t.rate > 0) out.appendChild(el("p", "pc-pn", t.incl
      ? T.inclOn.replace("{net}", amt(t.sub, c)).replace("{tax}", amt(t.tax, c)).replace("{rate}", f(t.rate)).replace("{total}", amt(t.total, c))
      : T.inclOff));
    rows.forEach(function (x, i) {
      var w = el("div", "rv-n" + (i === rows.length - 1 ? "" : " over"));
      w.appendChild(el("div", "pc-pn", x[0])); w.appendChild(el("div", "", x[1])); out.appendChild(w);
    });
    var bl = balance(t);
    if (bl) {
      [[T.paidLine, amt(bl.got, c)], [T.dueLine, amt(bl.due, c)]].forEach(function (x) {
        var w = el("div", "rv-n"); w.appendChild(el("div", "pc-pn", x[0])); w.appendChild(el("div", "", x[1])); out.appendChild(w);
      });
      /* the paid line and the balance line say this in numbers now, so the old warning would only
         contradict them: an invoice for the whole job is meant to be bigger than what is left */
    }
    out.appendChild(el("h2", "", T.h));
    var pre = el("pre", "rv-m", textOut()); out.appendChild(pre);
    var row = el("div", "pc-row");
    var sb = el("button", "pc-t on", T.saveInv); sb.type = "button";
    sb.onclick = function () { record(false); };
    var pb = el("button", "pc-t", T.print); pb.type = "button";
    pb.onclick = function () {
      record(true);
      var w = window.open("", "_blank"); if (!w) return;
      w.document.write(docHtml()); w.document.close(); w.focus();
      setTimeout(function () { try { w.print(); } catch (e) {} }, 350);
    };
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () {
      record(true);
      var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); };
      var txt = textOut();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else { var t2 = el("textarea"); t2.value = txt; document.body.appendChild(t2); t2.select(); try { document.execCommand("copy"); } catch (e) {} t2.remove(); done(); }
    };
    row.appendChild(sb); row.appendChild(pb); row.appendChild(cb);
    /* A second installment of the same job is a new invoice with its own number, so the way to
       start one has to exist. It is only offered once this one is on record. */
    var already = !!mine();
    if (already) {
      var nb = el("button", "pc-t", T.invNew); nb.type = "button";
      nb.onclick = function () {
        S.draft = newDraft(); S.no = nextNo(); S.date = iso(new Date()); S.due = "";
        ["No", "Date", "Due"].forEach(function (k) {
          var f2 = document.getElementById("iv" + k);
          if (f2) f2.value = k === "No" ? S.no : k === "Date" ? S.date : "";
        });
        lastMsg = T.invNewDone.replace("{no}", S.no);
        update();
      };
      row.appendChild(nb);
    }
    out.appendChild(row);
    if (lastMsg) { var ml = el("p", "pc-pn", lastMsg); ml.setAttribute("role", "status"); out.appendChild(ml); lastMsg = ""; }
    var others = jobInvoices().filter(function (r) { return r.id !== S.draft; });
    if (others.length) {
      var jw = el("div", "pc-pn");
      jw.appendChild(el("b", "", T.invJobH));
      var jl = el("ul", "rc-list");
      others.forEach(function (r) {
        jl.appendChild(el("li", "", (String(r.no || "")) + " · " + amt(Number(r.total) || 0, r.cur || cur()) + (r.date ? " · " + fd(r.date) : "")));
      });
      jw.appendChild(jl); out.appendChild(jw);
    }
    /* The invoice used to be where the chain stopped: the receipt and the late fee both
       asked for the same client, total and date again. Carry them across instead. */
    if (window.BZP && BZP.sendData) {
      var hrow = el("div", "pc-row");
      var rb = el("button", "pc-t", T.toRcpt); rb.type = "button";
      rb.onclick = function () {
        BZP.sendData("receipt", { t: "inv", c: S.client.trim(), p: S.project.trim(), pid: S.pid || "", cur: c, total: t.total, no: S.no.trim(), rate: t.rate, sub: t.sub, tax: t.tax });
      };
      var lb = el("button", "pc-t", T.toLate); lb.type = "button";
      lb.onclick = function () {
        if (!S.due) { note.textContent = T.needDue; return; }
        BZP.sendData("late-fee", { t: "late", c: S.client.trim(), amt: t.total, u: c, due: S.due, inv: S.no.trim() });
      };
      var gb = el("button", "pc-t", T.toAgr); gb.type = "button";
      gb.onclick = function () {
        BZP.sendData("agreement", { t: "quote", f: S.from.trim(), c: S.client.trim(), p: S.project.trim(), u: c,
          price: t.sub,
          scope: t.L.map(function (x) { return String(x.d); }).join("\n").slice(0, 600) });
      };
      hrow.appendChild(rb); hrow.appendChild(lb); hrow.appendChild(gb); out.appendChild(hrow);
      out.appendChild(el("p", "pc-pn", T.hoNote));
    }
    var tip = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = (en ? "/en" : "") + T.href; tip.appendChild(a); out.appendChild(tip);
    out.appendChild(el("p", "pc-pn", T.priv));
  }
  /* A studio project hands in the client, the project and the fee. Its date is a delivery
     deadline, not a payment deadline, so it never lands in Pay by: the pay-by date is the
     client's payment date and only he knows it. The fee arrives as a visible draft line. */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || (rec.t !== "studio" && rec.t !== "bill" && rec.t !== "quote")) return;
    if (rec.pid) S.pid = String(rec.pid).slice(0, 40);
    if (rec.c) S.client = String(rec.c).slice(0, 80);
    if (rec.p) S.project = String(rec.p).slice(0, 80);
    if (rec.u) S.cur = String(rec.u).slice(0, 8);
    if (rec.t === "bill" && rec.line) S.items = String(rec.line).slice(0, 160);
    if (rec.delivery) S.note = (en ? T.delivNote + ": " : T.delivNote + ": ") + (fd(rec.delivery) || String(rec.delivery).slice(0, 10));
    /* A studio project's price is what he collects, tax included, so the invoice reads it that
       way and backs the tax out instead of adding it again. */
    if (rec.t === "studio" && Number(rec.tax) > 0) {
      S.rate = String(Math.min(100, Number(rec.tax))); S.incl = true;
      var ic = document.getElementById("ivIncl"); if (ic) ic.checked = true;   /* the toggle must say what the invoice is doing */
    }
    if (Number(rec.price) > 0) {
      S.items = String(rec.p || (en ? "Project fee" : "قيمة المشروع")).slice(0, 80) + " \u2014 " + String(Math.round(Number(rec.price) * 100) / 100);
      if (rec.t !== "quote") draftNote = T.draft;
    }
    /* a quote that was sent carries its own line items and its tax rate, so the invoice bills
       the same work for the same money instead of a retyped fee and a guessed tax */
    if (rec.t === "quote") {
      if (Array.isArray(rec.items) && rec.items.length) {
        S.items = rec.items.slice(0, 30).map(function (x) { return String(x[0]).slice(0, 80) + " \u2014 " + String(Math.round(Number(x[1]) * 100) / 100); }).join("\n");
      }
      S.rate = Number(rec.rate) > 0 ? String(rec.rate) : "";
    }
    var order = ["from", "client", "project", "no", "date", "due", "cur", "items", "rate", "note"];
    var ins = box.querySelectorAll("input, textarea");
    for (var i = 0; i < order.length && i < ins.length; i++) { if (S[order[i]] != null) ins[i].value = S[order[i]]; }
    update();
  });
  update();
})();
