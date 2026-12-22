(function () {
  var root = document.getElementById("st"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    clients: "Clients", projectsTitle: "Projects", active: "Active projects", owed: "Owed to you", late: "Late",
    owedBasis: "Owed counts work the client accepted and work money has arrived for, not quotes still open. Late counts jobs past their delivery date.",
    board: "Needs attention today", boardEmpty: "Nothing needs attention. Add a client and a project to start.",
    noClients: "No clients yet. Add the first one below.",
    noProjects: "No projects yet. Pick a client and add the first project.",
    addClient: "Add a client", name: "Name", company: "Company", email: "Email", phone: "Phone", currency: "Currency", note: "Private note (never sent to the client)",
    addProject: "Add a project", client: "Client", chooseClient: "No client", title: "Project title", type: "Type", price: "Price", due: "Delivery date", status: "Stage",
    scope: "Scope or note (optional)", taxLbl: "Tax included % (optional)",
    fromQuote: "From an approved quote: check the price, the scope and the stage, then save.",
    save: "Save", cancel: "Cancel", edit: "Edit", del: "Delete", quote: "Quote", brf: "Brief", follow: "Follow-up", sched: "Schedule", inv: "Invoice", rcpt: "Receipt",
    lead: "Lead", quoted: "Quoted", activeS: "Active", delivered: "Delivered", paid: "Paid", closed: "Closed", next: "Next stage",
    closeIt: "Close it", reopen: "Reopen", closeHint: "Closed keeps the job and its history, and stops the reminders.",
    projectWord: "project", projectsWord: "projects", paidLbl: "Paid", openLbl: "Outstanding", lastLbl: "Last job",
    owes: "Who owes you", stmt: "Client statement", stmtT: "Client statement", stmtH: "Projects", stmtQ: "Agreed", stmtR: "Received", stmtL: "Left", stmtTot: "Totals", stmtNone: "No projects for this client yet.", stmtNoPrice: "no agreed price", stmtNote: "This is a statement of the account, not a tax invoice. Figures come from the projects, the receipts and the invoices recorded on this device.", stmtDate: "As at",
    stmtInvH: "Recorded invoices", stmtInvNo: "Invoice no.", stmtInvDate: "Date", stmtInvAmt: "Amount", stmtInvTot: "Recorded total",
    stmtInvNone: "No invoices are recorded for this client. Any invoice issued before the tool kept a record is not listed here.",
    stmtInvMiss: "No recorded invoice:", stmtInvGone: "not in the list above",
    delInv: function (n) { return " It has " + n + (n === 1 ? " recorded invoice" : " recorded invoices") + " for this client, which " + (n === 1 ? "stays" : "stay") + " in the record and still appears on the client statement."; },
    delInvC: function (n) { return " " + (n === 1 ? "Its 1 recorded invoice stays" : "Its " + n + " recorded invoices stay") + " in the record, but this client and their statement will be gone."; },
    backup: "Backup and transfer", exportB: "Download all data", importB: "Restore from a file",
    backupHint: "One file holds every client, project, payment and recorded invoice, plus your studio name. It stays on your device. Keep it private.",
    restored: "Data restored on this device.", badFile: "That file is not a studio backup. Nothing was changed.",
    bkHolds: "This file holds:",
    bkU: { client: ["client", "clients"], project: ["project", "projects"], payment: ["payment", "payments"],
      invoice: ["recorded invoice", "recorded invoices"], income: ["income payment", "income payments"],
      rate: ["exchange rate", "exchange rates"], quote: ["saved quote", "saved quotes"], plan: ["installment plan", "installment plans"] },
    bkName: "your studio name", bkMail: "your reply email", bkEmpty: "This file carries no data.",
    bkReplace: "Replace what is on this device", bkCancel: "Cancel",
    confirmImport: "Restore replaces the clients, projects, payments and invoices on this device. Continue?",
    needClient: "Add a client first, then add projects to it.", needTitle: "Give the project a title.",
    attnTail: "past the due date", attnDelivered: "delivered, not paid yet", attnPart: "delivered, still owed", attnNoPrice: "no price set yet",
    paidLbl2: "Received", leftLbl2: "Left",
    attnLead: "still a lead after", attnQuote: "quoted, no answer for",
    allGood: "All clear", resume: "Continue where you left off", reminder: "Copy a reminder",
    reminderCopied: "Reminder copied", priceLow: "below what you usually charge for this type", priceHigh: "above your usual range for this type", priceOk: "inside your usual range for this type",
    usual: "your usual", noQuotes: "No saved quotes for this type yet, so there is nothing to compare against.",
    types: ["Brand identity", "Social media", "Packaging", "Menu", "3D", "CV", "Other"],
    confirmDel: "Delete this for good? This cannot be undone."
  } : {
    clients: "العملاء", projectsTitle: "المشاريع", active: "مشاريع جارية", owed: "مستحق لك", late: "متأخر",
    owedBasis: "المستحق بيحسب الشغل اللي العميل وافق عليه والشغل اللي وصل فيه فلوس، مش عروض السعر اللي لسه مفتوحة. والمتأخر هو الشغل اللي عدّى تاريخ تسليمه.",
    board: "يحتاج انتباهك اليوم", boardEmpty: "لا شيء يحتاج انتباهك الآن. أضف عميلاً ومشروعاً للبدء.",
    noClients: "لا يوجد عملاء بعد. أضف أول عميل بالأسفل.",
    noProjects: "لا توجد مشاريع بعد. اختر عميلاً وأضف أول مشروع.",
    addClient: "أضف عميلاً", name: "الاسم", company: "الشركة", email: "الإيميل", phone: "الهاتف", currency: "العملة", note: "ملاحظة خاصة (مش بتتبعت للعميل)",
    addProject: "أضف مشروعاً", client: "العميل", chooseClient: "بلا عميل", title: "اسم المشروع", type: "النوع", price: "السعر", due: "تاريخ التسليم", status: "المرحلة",
    scope: "النطاق أو ملاحظة (اختياري)", taxLbl: "الضريبة المشمولة % (اختياري)",
    fromQuote: "جاي من عرض سعر تمت الموافقة عليه: راجع السعر والنطاق والمرحلة وبعدين احفظ.",
    save: "حفظ", cancel: "إلغاء", edit: "تعديل", del: "حذف", quote: "عرض سعر", brf: "بريف", follow: "متابعة", sched: "جدول الدفعات", inv: "فاتورة", rcpt: "إيصال",
    lead: "عميل محتمل", quoted: "تم عرض السعر", activeS: "جارٍ", delivered: "تم التسليم", paid: "مدفوع", closed: "مغلق", next: "المرحلة التالية",
    closeIt: "إغلاق", reopen: "إعادة فتح", closeHint: "الإغلاق بيحفظ المشروع وتاريخه، وبيوقف التذكيرات.",
    projectWord: "مشروع", projectsWord: "مشاريع", paidLbl: "مدفوع", openLbl: "متبقي", lastLbl: "آخر عمل",
    owes: "مين عليه فلوس", stmt: "كشف حساب", stmtT: "كشف حساب عميل", stmtH: "المشاريع", stmtQ: "المتفق عليه", stmtR: "اتقبض", stmtL: "الباقي", stmtTot: "الإجماليات", stmtNone: "مفيش مشاريع للعميل ده لسه.", stmtNoPrice: "بلا سعر متفق عليه", stmtNote: "ده كشف حساب وليس فاتورة ضريبية. الأرقام جاية من المشاريع والإيصالات والفواتير المسجلة على الجهاز ده.", stmtDate: "بتاريخ",
    stmtInvH: "الفواتير المسجلة", stmtInvNo: "رقم الفاتورة", stmtInvDate: "التاريخ", stmtInvAmt: "المبلغ", stmtInvTot: "إجمالي المسجل",
    stmtInvNone: "مفيش فواتير مسجلة للعميل ده. أي فاتورة اتعملت قبل ما الأداة تحتفظ بسجل مش موجودة هنا.",
    stmtInvMiss: "بدون فاتورة مسجلة:", stmtInvGone: "مش في القائمة فوق",
    delInv: function (n) { return n === 1 ? " وعليه فاتورة واحدة مسجلة للعميل، وهتفضل في السجل وتظهر في كشف حسابه." : n === 2 ? " وعليه فاتورتين مسجلتين للعميل، وهتفضلوا في السجل ويظهروا في كشف حسابه." : n <= 10 ? " وعليه " + n + " فواتير مسجلة للعميل، وهتفضل في السجل وتظهر في كشف حسابه." : " وعليه " + n + " فاتورة مسجلة للعميل، وهتفضل في السجل وتظهر في كشف حسابه."; },
    delInvC: function (n) { return n === 1 ? " وفاتورته المسجلة هتفضل في السجل، لكن العميل ده وكشف حسابه هيتشالوا." : " وفواتيره المسجلة (" + n + ") هتفضل في السجل، لكن العميل ده وكشف حسابه هيتشالوا."; },
    backup: "نسخة احتياطية ونقل البيانات", exportB: "تحميل كل البيانات", importB: "استعادة من ملف",
    backupHint: "ملف واحد فيه كل العملاء والمشاريع والمدفوعات والفواتير المسجلة، واسم الاستوديو. يبقى على جهازك. احفظه في مكان خاص.",
    restored: "تمت استعادة البيانات على هذا الجهاز.", badFile: "هذا الملف ليس نسخة من الاستوديو. لم يتغير شيء.",
    bkHolds: "هذا الملف يحتوي على:",
    bkU: { client: ["عميل", "عميلان", "عملاء", "عميلاً"], project: ["مشروع", "مشروعان", "مشاريع", "مشروعاً"],
      payment: ["دفعة", "دفعتان", "دفعات", "دفعة"], invoice: ["فاتورة مسجلة", "فاتورتان مسجلتان", "فواتير مسجلة", "فاتورة مسجلة"],
      income: ["دفعة في كشف الدخل", "دفعتان في كشف الدخل", "دفعات في كشف الدخل", "دفعة في كشف الدخل"],
      rate: ["سعر تحويل", "سعرا تحويل", "أسعار تحويل", "سعر تحويل"], quote: ["عرض سعر محفوظ", "عرضان محفوظان", "عروض أسعار محفوظة", "عرض سعر محفوظ"],
      plan: ["خطة أقساط", "خطتان للأقساط", "خطط أقساط", "خطة أقساط"] },
    bkName: "اسم الاستوديو", bkMail: "بريد الرد", bkEmpty: "هذا الملف لا يحتوي على بيانات.",
    bkReplace: "استبدل المحفوظ على هذا الجهاز", bkCancel: "إلغاء",
    confirmImport: "الاستعادة تستبدل العملاء والمشاريع والمدفوعات والفواتير على هذا الجهاز. نكمل؟",
    needClient: "أضف عميلاً أولاً، ثم أضف له المشاريع.", needTitle: "اكتب اسم المشروع.",
    attnTail: "بعد تاريخ التسليم", attnDelivered: "تم التسليم ولم يُدفع بعد", attnPart: "تم التسليم وباقي مبلغ", attnNoPrice: "بلا سعر محدد",
    paidLbl2: "اتقبض", leftLbl2: "الباقي",
    attnLead: "ما زال عميلاً محتملاً منذ", attnQuote: "عرض سعر بلا رد منذ",
    allGood: "كله تمام", resume: "أكمل من حيث توقفت", reminder: "انسخ تذكيراً",
    reminderCopied: "تم نسخ التذكير", priceLow: "أقل من سعرك المعتاد لهذا النوع", priceHigh: "أعلى من نطاقك المعتاد لهذا النوع", priceOk: "داخل نطاقك المعتاد لهذا النوع",
    usual: "المعتاد", noQuotes: "لا توجد عروض محفوظة من هذا النوع بعد، فلا يوجد ما تقارن به.",
    types: ["هوية بصرية", "سوشيال ميديا", "تغليف", "منيو", "ثلاثي الأبعاد", "سيرة ذاتية", "أخرى"],
    confirmDel: "حذف نهائي؟ لا يمكن التراجع."
  };
  var KEY = "mk-studio-v1", QK = "mk-pricing-quotes-v1";
  var TYPEK = ["brand", "social", "packaging", "menu", "3d", "cv", "other"];
  var FLOW = ["lead", "quoted", "active", "delivered", "paid", "closed"];
  var STATUSLBL = { lead: "lead", quoted: "quoted", active: "activeS", delivered: "delivered", paid: "paid", closed: "closed" };
  var ST = load(), notice = "", editing = null, showClientForm = false, showProjectForm = false, pending = null;

  function blank() { return { v: 1, clients: [], projects: [], payments: [], last: "" }; }
  function cleanItem(x) {
    if (!x || typeof x !== "object") return null;
    var o = { id: String(x.id || uid()) };
    if (typeof x.n === "string") o.n = x.n.slice(0, 60);
    if (typeof x.co === "string") o.co = x.co.slice(0, 60);
    if (typeof x.em === "string") o.em = x.em.slice(0, 80);
    if (typeof x.ph === "string") o.ph = x.ph.slice(0, 40);
    if (typeof x.cur === "string") o.cur = x.cur.slice(0, 8);
    if (typeof x.note === "string") o.note = x.note.slice(0, 120);
    if (typeof x.cid === "string") o.cid = x.cid;
    if (typeof x.title === "string") o.title = x.title.slice(0, 60);
    if (typeof x.type === "string" && TYPEK.indexOf(x.type) >= 0) o.type = x.type;
    if (typeof x.tax === "number" && isFinite(x.tax) && x.tax >= 0 && x.tax <= 100) o.tax = x.tax;
    if (typeof x.price === "number" && isFinite(x.price) && x.price >= 0) o.price = x.price;
    else if (typeof x.price === "string" && x.price.trim() !== "" && isFinite(Number(x.price))) o.price = Number(x.price);
    if (typeof x.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.due)) o.due = x.due;
    o.status = (typeof x.status === "string" && FLOW.indexOf(x.status) >= 0) ? x.status : "lead";
    o.at = typeof x.at === "number" && isFinite(x.at) ? x.at : Date.now();
    if (typeof x.qat === "number" && isFinite(x.qat)) o.qat = x.qat;
    return o;
  }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (!o || o.v !== 1) return blank();
      var out = blank();
      if (Array.isArray(o.clients)) out.clients = o.clients.map(cleanItem).filter(function (c) { return c && (c.n || c.co); }).slice(0, 200);
      if (Array.isArray(o.projects)) out.projects = o.projects.map(cleanItem).filter(function (p) { return p && p.title; }).slice(0, 500);
      if (Array.isArray(o.payments)) out.payments = o.payments.filter(function (p) { return p && typeof p === "object"; }).slice(0, 2000);
      if (typeof o.last === "string") out.last = o.last;
      // a project must point at an existing client, otherwise it stands alone rather than disappearing
      var ids = {}; out.clients.forEach(function (c) { ids[c.id] = 1; });
      out.projects.forEach(function (p) { if (p.cid && !ids[p.cid]) p.cid = ""; });
      return out;
    } catch (e) { return blank(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); return true; } catch (e) { return false; } }
  function uid() { return "s" + Math.random().toString(36).slice(2, 9); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function num(n) { return Number(n || 0).toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: 2 }); }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function pd(s) { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysFrom(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }
  function fd(s) { var d = pd(s); return d ? d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "short", year: "numeric" }) : ""; }
  function days(n) { if (en) return n + (n === 1 ? " day" : " days"); return n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? n + " أيام" : n + " يوماً"; }
  function sendToQuote(o) {
    if (!window.BZP || !BZP.sendData) return;
    BZP.sendData("quote-link", { t: "client", c: o.c || "", p: o.title || "", em: o.em || "", cur: o.cur || "", note: o.note || "", title: o.title || "", price: (typeof o.price === "number" && o.price > 0) ? o.price : "" });
  }
  function clientOf(id) { for (var i = 0; i < ST.clients.length; i++) if (ST.clients[i].id === id) return ST.clients[i]; return null; }
  function projOf(id) { for (var i = 0; i < ST.projects.length; i++) if (ST.projects[i].id === id) return ST.projects[i]; return null; }
  /* Money received is already recorded: every receipt he saves carries the client and the project.
     Reading them here is what makes a part-paid job show as part paid instead of fully owed or paid. */
  function low2(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase(); }
  function receipts() {
    try { var l = JSON.parse(localStorage.getItem("mk-receipts-v1") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  /* What was invoiced lives in its own record, written by the invoice tool when it issues one.
     Reading it here is what lets the statement say what was billed, under which number. */
  function invoices() {
    try { var l = JSON.parse(localStorage.getItem("mk-invoices-v1") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function invForClient(c) {
    var who = low2(c && (c.co || c.n));
    if (!who) return [];
    return invoices().filter(function (r) { return r && low2(r.client) === who; })
      .sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")); });
  }
  /* An invoice keeps the project id it was issued for, so renaming the project does not lose it;
     an invoice typed by hand has only the title, so the title is the fallback. */
  function invForProject(p, list) {
    var title = low2(p && p.title);
    return (list || invoices()).filter(function (r) { return r && (r.pid ? r.pid === p.id : low2(r.project) === title); });
  }
  function receivedFor(p) {
    var c = clientOf(p.cid), who = low2(c && (c.co || c.n));
    var title = low2(p.title), cur = String(curOf(p) || "").toUpperCase();
    if (!who || !title) return 0;
    /* Two projects of one client can share a title; a receipt with no id then belongs to the
       first of them, so the money is counted once and the statement total stays right. */
    var twin = ST.projects.filter(function (q) { return q.cid === p.cid && low2(q.title) === title; })[0];
    return receipts().reduce(function (a, r) {
      if (!r) return a;
      /* A receipt written after this change carries the project id, so it keeps counting for the
         job after the title is edited. One written before it has only the names, and still counts
         through them. A receipt is added once, by one path or the other. */
      var same = r.pid ? r.pid === p.id : (twin === p && low2(r.client) === who && low2(r.project) === title);
      if (!same) return a;
      if (cur && r.cur && String(r.cur).toUpperCase() !== cur) return a;
      return a + (Number(r.amount) || 0);
    }, 0);
  }
  /* Receipts saved before the id was stored get it now, wherever the client and the title point at
     exactly one project, so renaming that project later cannot make its payments disappear. */
  function linkReceipts() {
    var list = receipts(), changed = false;
    list.forEach(function (r) {
      if (!r || r.pid) return;
      var who = low2(r.client), title = low2(r.project);
      if (!who || !title) return;
      var hits = ST.projects.filter(function (p) {
        var c = clientOf(p.cid);
        return low2(p.title) === title && low2(c && (c.co || c.n)) === who;
      });
      if (hits.length === 1) { r.pid = hits[0].id; changed = true; }
    });
    if (changed) { try { localStorage.setItem("mk-receipts-v1", JSON.stringify(list)); } catch (e) {} }
  }
  /* A project he marked paid by hand counts as fully paid, as it always has. One he has not is
     counted by the receipts against it, never more than its price. */
  function paidOf(p) {
    var v = Number(p.price) || 0;
    if (!(v > 0)) return 0;
    if (p.status === "paid") return v;
    return Math.min(v, receivedFor(p));
  }
  function openOf(p) { return Math.max(0, (Number(p.price) || 0) - paidOf(p)); }
  /* A quote is not a debt. Money is only owed on work the client accepted, or on a job money has
     already come in for; a lead or an unanswered quote is a hope, and the board must not add it
     to what he is owed. */
  function accepted(p) {
    return p.status === "active" || p.status === "delivered" || p.status === "paid" || paidOf(p) > 0;
  }
  function curOf(p) { var c = p && p.cur; if (c) return c; var cl = clientOf(p && p.cid); return (cl && cl.cur) || "SAR"; }
  function clientLabel(p) { var c = clientOf(p.cid); return (c && (c.co || c.n)) || T.chooseClient; }
  /* Arabic counts need the whole ladder: one, two, three to ten, eleven and up */
  function projCount(n) {
    if (en) return n + " " + (n === 1 ? T.projectWord : T.projectsWord);
    if (n === 1) return "مشروع واحد";
    if (n === 2) return "مشروعان";
    if (n <= 10) return n + " " + T.projectsWord;
    return n + " " + T.projectWord + "اً";
  }
  /* what this client has actually paid, what is still open, and when the last job was due */
  function clientMoney(ps) {
    var paid = {}, open = {}, last = null;
    ps.forEach(function (p) {
      var v = Number(p.price) || 0, k = curOf(p), d = pd(p.due);
      if (d && (!last || d.getTime() > last.getTime())) last = d;
      if (!(v > 0)) return;
      var got = paidOf(p), left = accepted(p) ? openOf(p) : 0;
      if (got > 0) paid[k] = (paid[k] || 0) + got;
      if (left > 0) open[k] = (open[k] || 0) + left;
    });
    var parts = [];
    var push = function (label, m) { Object.keys(m).filter(function (k) { return m[k] > 0; }).forEach(function (k) { parts.push(label + ": " + "\u2066" + num(m[k]) + " " + k + "\u2069"); }); };
    push(T.paidLbl, paid); push(T.openLbl, open);
    if (last) parts.push(T.lastLbl + ": " + "\u2066" + fd(last.getFullYear() + "-" + ("0" + (last.getMonth() + 1)).slice(-2) + "-" + ("0" + last.getDate()).slice(-2)) + "\u2069");
    return parts.join(" · ");
  }

  function totals() {
    var byCur = {}, lateN = 0, activeN = 0, t = today();
    ST.projects.forEach(function (p) {
      if (p.status === "active" || p.status === "delivered") activeN++;
      var left = accepted(p) ? openOf(p) : 0;
      if (left > 0) {
        var k = curOf(p); byCur[k] = (byCur[k] || 0) + left;
        var d = pd(p.due); if (d && daysFrom(d, t) > 0) lateN++;
      }
    });
    /* an amount is one left-to-right unit, or the headline reads "SAR 19,500" in Arabic */
    var parts = Object.keys(byCur).filter(function (k) { return byCur[k] > 0; }).map(function (k) { var t2 = num(byCur[k]) + " " + k; return en ? t2 : "\u2066" + t2 + "\u2069"; });
    return { owed: parts.join(" · ") || "0", late: lateN, active: activeN };
  }

  function attention() {
    var map = {}, order = [], t = today();
    function add(p, sev, why, kind, n) {
      var lbl = clientLabel(p);
      var it = map[p.id];
      if (!it) {
        it = map[p.id] = { sev: sev, who: lbl === T.chooseClient ? (en ? "No client" : "بلا عميل") : lbl, what: p.title, id: p.id, reasons: [], kind: kind, n: n };
        order.push(p.id);
      }
      if (sev > it.sev) { it.sev = sev; it.kind = kind; it.n = n; }
      if (it.reasons.indexOf(why) < 0) it.reasons.push(why);
    }
    ST.projects.forEach(function (p) {
      if (p.status === "closed") return;   /* closed on purpose: no reminders, no nagging */
      var d = pd(p.due);
      /* nothing is outstanding, so there is nothing to chase: a paid job with an old due date was
         still asking him to send a "I am behind" reminder to a client who had already paid */
      if (p.status !== "paid" && d && openOf(p) > 0) {
        var late = daysFrom(d, t);
        if (late > 0) add(p, 2, days(late) + " " + T.attnTail, "late", late);
      }
      if (p.status === "delivered" && openOf(p) > 0) add(p, 1, (paidOf(p) > 0 ? T.attnPart + " " + num(openOf(p)) + " " + curOf(p) : T.attnDelivered), "unpaid", 0);
      if (p.status !== "lead" && p.status !== "paid" && !p.price) add(p, 1, T.attnNoPrice, "noprice", 0);
      var age = p.at ? Math.floor((Date.now() - p.at) / 86400000) : -1;
      if (p.status === "lead" && age >= 7) add(p, 0, T.attnLead + " " + days(age), "lead", age);
      // A quote is only as old as the day he marked it sent. Falling back to the row date would tell a
      // client "the quote I sent 6 days ago" when he sent it yesterday.
      var qAge = p.qat ? Math.floor((Date.now() - p.qat) / 86400000) : age;
      if (p.status === "quoted" && qAge >= 5) add(p, 0, T.attnQuote + " " + days(qAge), "quote", qAge);
    });
    // one row per project, every reason on it, so nothing looks counted twice
    return order.map(function (k) { var it = map[k]; it.why = it.reasons.join(" · "); return it; })
      .sort(function (a, b) { return b.sev - a.sev; }).slice(0, 8);
  }

  function quoteRange(type) {
    var qs = [];
    try { qs = JSON.parse(localStorage.getItem(QK) || "[]"); } catch (e) { return null; }
    if (!Array.isArray(qs)) return null;
    var lows = [], highs = [], cur = "";
    qs.forEach(function (q) {
      if (!q || q.type !== type || !q.price) return;
      var m = String(q.price).match(/\d[\d,.]*/g) || [];
      var n = m.map(function (z) { return parseFloat(z.replace(/,/g, "")); }).filter(function (z) { return isFinite(z); });
      if (n.length >= 2) { lows.push(Math.min(n[0], n[1])); highs.push(Math.max(n[0], n[1])); }
      var c = String(q.price).match(/USD|EGP|EUR|SAR|AED|GBP/); if (c) cur = c[0];
    });
    if (lows.length < 2) return null;
    lows.sort(function (a, b) { return a - b; }); highs.sort(function (a, b) { return a - b; });
    return { low: lows[Math.floor(lows.length / 2)], high: highs[Math.floor(highs.length / 2)], n: lows.length, cur: cur };
  }

  function reminderText(p, kind, n) {
    var c = clientOf(p.cid), who = (c && c.n) || (c && c.co) || (en ? "there" : "أستاذ/ة");
    var money = p.price ? num(p.price) + " " + curOf(p) : "";
    if (en) {
      if (kind === "late") return "Hi " + who + ",\n\nA quick update on " + p.title + ": it was due " + fd(p.due) + " and I am " + days(n) + " behind. I will send you the new delivery date as soon as it is set.\n\nSorry for the delay,\nMostafa";
      if (kind === "unpaid") return "Hi " + who + ",\n\n" + p.title + " was delivered" + (money ? " and the invoice is " + money : "") + ". Could you confirm the payment date?\n\nThanks,\nMostafa";
      if (kind === "quote") return "Hi " + who + ",\n\nJust following up on the quote for " + p.title + (money ? " (" + money + ")" : "") + (p.qat ? " that I sent " + days(n) + " ago" : "") + ". Happy to adjust the scope if something does not fit.\n\nThanks,\nMostafa";
      // A missing price is his own gap, not a question for the client: the job may already be running.
      if (kind === "noprice") return "Note to self: " + p.title + " for " + who + " has no price yet. Set it in the studio so the money side of it works.";
      return "Hi " + who + ",\n\nChecking in about " + p.title + ". Is it still something you would like to do?\n\nThanks,\nMostafa";
    }
    if (kind === "late") return "السلام عليكم " + who + "،\n\nتحديث سريع بخصوص " + p.title + ": كان المفروض التسليم " + fd(p.due) + " وأنا متأخر " + days(n) + ". هبعتلك ميعاد التسليم الجديد أول ما يثبت.\n\nمعلش على التأخير،\nمصطفى";
    if (kind === "unpaid") return "السلام عليكم " + who + "،\n\n" + p.title + " اتسلّم" + (money ? " والفاتورة " + money : "") + ". ممكن تأكيد ميعاد الدفع؟\n\nشكراً،\nمصطفى";
    if (kind === "quote") return "السلام عليكم " + who + "،\n\nبتابع معاك بخصوص عرض سعر " + p.title + (money ? " (" + money + ")" : "") + (p.qat ? " اللي بعته قبل " + days(n) : "") + ". لو النطاق مش مناسب أقدر أعدله.\n\nشكراً،\nمصطفى";
    if (kind === "noprice") return "تذكير لنفسي: " + p.title + " لـ " + who + " لسه بلا سعر. سجّل السعر في الاستوديو عشان حساب الفلوس يظبط.";
    return "السلام عليكم " + who + "،\n\nبتابع معاك بخصوص " + p.title + ". لسه الموضوع ماشي؟\n\nشكراً،\nمصطفى";
  }
  function copyText(txt, btn, ok) {
    var done = function () { if (btn) { var old = btn.textContent; btn.textContent = ok; setTimeout(function () { btn.textContent = old; }, 1600); } };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done);
    else { var ta = el("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); }
  }

  function stat(v, l, cls) { var d = el("div", "st-stat" + (cls ? " " + cls : "")); d.appendChild(el("b", "", v)); d.appendChild(el("span", "", l)); return d; }

  /* One client, every project, what was agreed, what came in and what is left. It reads exactly the
     numbers the board reads, so the page he sends and the screen he works from cannot disagree. */
  function openStatement(c) {
    var ps = ST.projects.filter(function (p) { return p.cid === c.id; });
    var me = ""; try { me = localStorage.getItem("mk_me_v1") || ""; } catch (e) {}
    var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); };
    /* Totals are kept per currency: a client with a riyal job and a pound job owes two sums, and
       adding them into one figure under the first project's currency invents money */
    var qBy = {}, rBy = {}, lBy = {}, npBy = {};
    function bump(o, k, v) { if (!v) return; o[k] = (o[k] || 0) + v; }
    var rows = ps.map(function (p) {
      /* A quote he never got a yes on is not money the client owes, so it carries no balance here.
         What came in is read the same way the board reads it, so a job he marked paid by hand is
         not shown to the client as unpaid. */
      var price = Number(p.price) || 0, got = price > 0 ? paidOf(p) : receivedFor(p);
      var left = price > 0 && accepted(p) ? Math.max(0, price - Math.min(price, got)) : null;
      var cur = curOf(p);
      if (price > 0 && accepted(p)) { bump(qBy, cur, price); bump(lBy, cur, left || 0); } else if (!(price > 0)) { bump(npBy, cur, got); }
      bump(rBy, cur, price > 0 ? Math.min(price, got) : got);
      return "<tr><td>" + esc(p.title) + (price > 0 ? "" : "<br><small>" + esc(T.stmtNoPrice) + "</small>") + "</td><td>" + esc(T[STATUSLBL[p.status]] || "") + "</td>" +
        "<td class='n'>" + (price > 0 ? "\u2066" + esc(num(price) + " " + cur) + "\u2069" : "—") + "</td>" +
        "<td class='n'>" + (got > 0 ? "\u2066" + esc(num(got) + " " + cur) + "\u2069" : "—") + "</td>" +
        "<td class='n'>" + (left == null ? "—" : "\u2066" + esc(num(left) + " " + cur) + "\u2069") + "</td></tr>";
    }).join("");
    var cur0 = (ST.projects.filter(function (p) { return p.cid === c.id; })[0] || {}).cur || c.cur || "SAR";
    function money(o) {
      var keys = Object.keys(o).filter(function (k) { return o[k] > 0; });
      if (!keys.length) return "\u2066" + esc(num(0) + " " + cur0) + "\u2069";
      /* one currency per line: two amounts side by side in a totals cell push the table past a phone screen */
      return keys.map(function (k) { return "\u2066" + esc(num(o[k]) + " " + k) + "\u2069"; }).join("<br>");
    }
    /* The invoices he actually issued, in the order he issued them. A job he invoiced before the
       tool kept a record cannot be invented here, so the statement says so instead of going quiet. */
    var invs = invForClient(c), invTot = {}, invRows = "", missing = [];
    invs.forEach(function (r) {
      var rc = String(r.cur || cur0), amt = Number(r.total) || 0;
      invTot[rc] = (invTot[rc] || 0) + amt;
      var gone = r.pid ? !projOf(r.pid) : !ST.projects.some(function (q) { return q.cid === c.id && low2(q.title) === low2(r.project); });
      invRows += "<tr><td>" + esc(r.project || "") + (gone ? "<br><small class='g'>" + esc(T.stmtInvGone) + "</small>" : "") + "</td><td class='iw'>" + esc(r.no || "") + "</td><td>" + esc(fd(r.date) || "") + "</td>" +
        "<td class='n'>\u2066" + esc(num(amt) + " " + rc) + "\u2069</td></tr>";
    });
    var invTotTxt = Object.keys(invTot).map(function (k) { return "\u2066" + num(invTot[k]) + " " + k + "\u2069"; }).join(" · ");
    ps.forEach(function (p) { if (!invForProject(p, invs).length) missing.push(p.title); });
    var invHtml = "<h2>" + esc(T.stmtInvH) + "</h2>" + (invs.length
      ? "<table><thead><tr><th>" + esc(T.stmtH) + "</th><th>" + esc(T.stmtInvNo) + "</th><th>" + esc(T.stmtInvDate) + "</th><th class='n'>" + esc(T.stmtInvAmt) + "</th></tr></thead><tbody>" + invRows +
        "<tr class='t'><td colspan='3'>" + esc(T.stmtInvTot) + "</td><td class='n'>" + invTotTxt + "</td></tr></tbody></table>"
      : "<p class='note'>" + esc(T.stmtInvNone) + "</p>") +
      (invs.length && missing.length ? "<p class='note'>" + esc(T.stmtInvMiss) + " " + esc(missing.join(en ? ", " : "، ")) + "</p>" : "");
    var today = new Date(), ds = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
    var html = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + esc(T.stmtT) + " - " + esc(c.co || c.n) + "</title>" +
      "<style>body{font:14px/1.7 system-ui,'Segoe UI',Arial;padding:32px;color:#111;max-width:760px;margin:0 auto}h1{font-size:22px;margin:0 0 4px}.m{color:#666;margin:0 0 18px}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{padding:8px 6px;border-bottom:1px solid #e3e3e3;text-align:" + (en ? "left" : "right") + "}th{font-size:12px;color:#666;text-transform:uppercase;letter-spacing:.04em}.n{font-variant-numeric:tabular-nums;white-space:nowrap}tr.t td{font-weight:700;border-top:2px solid #111;border-bottom:none}.note{color:#666;font-size:12px;margin-top:22px}h2{font-size:15px;margin:26px 0 0}small{color:#a3352b}small.g{color:#666}@media(max-width:560px){body{padding:16px;font-size:13px}h1{font-size:19px}table{font-size:12px}th,td{padding:6px 4px}td.iw{font-size:11px;overflow-wrap:anywhere}.n{white-space:normal}tr.t .n{white-space:nowrap;font-size:10px}}</style></head><body>" +
      "<h1>" + esc(T.stmtT) + "</h1><p class='m'>" + esc(me || "") + (me ? " · " : "") + esc(T.stmtDate) + " " + esc(fd(ds)) + "</p>" +
      "<p><b>" + esc(c.co || c.n) + "</b>" + (c.co && c.n ? "<br>" + esc(c.n) : "") + (c.em ? "<br>" + esc(c.em) : "") + "</p>" +
      (ps.length ? "<table><thead><tr><th>" + esc(T.stmtH) + "</th><th>" + esc(T.status) + "</th><th class='n'>" + esc(T.stmtQ) + "</th><th class='n'>" + esc(T.stmtR) + "</th><th class='n'>" + esc(T.stmtL) + "</th></tr></thead><tbody>" + rows +
        "<tr class='t'><td colspan='2'>" + esc(T.stmtTot) + "</td><td class='n'>" + money(qBy) + "</td><td class='n'>" + money(rBy) + "</td><td class='n'>" + money(lBy) + "</td></tr></tbody></table>"
        : "<p>" + esc(T.stmtNone) + "</p>") +
      invHtml +
      "<p class='note'>" + esc(T.stmtNote) + (Object.keys(npBy).length ? "<br>" + money(npBy) + " " + esc(T.stmtR) + " " + esc(T.stmtNoPrice) : "") + "</p></body></html>";
    var w = window.open("", "_blank");
    if (!w) return;
    w.document.write(html); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (e) {} }, 350);
  }

  function render() {
    linkReceipts();
    root.textContent = "";
    var t = totals();

    var stats = el("div", "st-stats");
    stats.appendChild(stat(String(ST.clients.length), T.clients));
    stats.appendChild(stat(String(t.active), T.active));
    stats.appendChild(stat(t.owed, T.owed));
    stats.appendChild(stat(String(t.late), T.late, t.late ? "warn" : ""));
    root.appendChild(stats);
    /* the two numbers above are the ones he quotes back to clients: say what they count */
    if (t.owed !== "0" || t.late) { var ob = el("p", "pc-pn", T.owedBasis); ob.style.margin = "0 0 12px"; root.appendChild(ob); }

    // resume: the project he was last working on, one tap back into it
    var lastP = ST.last ? projOf(ST.last) : null;
    if (lastP && lastP.status !== "paid") {
      var rz = el("button", "st-resume"); rz.type = "button";
      rz.appendChild(el("span", "", T.resume));
      rz.appendChild(el("b", "", lastP.title + " · " + T[STATUSLBL[lastP.status]] + (lastP.price ? " · " + num(lastP.price) + " " + curOf(lastP) : "")));
      rz.onclick = function () { editing = lastP.id; showProjectForm = true; showClientForm = false; render(); };
      root.appendChild(rz);
    }

    var board = el("section", "st-card");
    board.appendChild(el("h2", "", T.board));
    var items = attention();
    if (!items.length) board.appendChild(el("p", "pc-smart", ST.projects.length ? T.allGood : T.boardEmpty));
    else {
      var ul = el("div", "st-attn");
      items.forEach(function (it) {
        var p = projOf(it.id);
        var wrap = el("div", "st-attn-i" + (it.sev === 2 ? " warn" : it.sev === 1 ? " mid" : ""));
        var open = el("button", "st-attn-b"); open.type = "button";
        open.appendChild(el("b", "", it.what));
        open.appendChild(el("span", "", it.who + " · " + it.why));
        open.onclick = function () { editing = it.id; showProjectForm = true; showClientForm = false; render(); };
        wrap.appendChild(open);
        var n = typeof it.n === "number" ? it.n : (parseInt(String(it.why).match(/\d+/), 10) || 0);
        var rem = el("button", "pc-mini", T.reminder); rem.type = "button";
        rem.onclick = function () { copyText(reminderText(p, it.kind, n), rem, T.reminderCopied); };
        wrap.appendChild(rem);
        ul.appendChild(wrap);
      });
      board.appendChild(ul);
    }
    root.appendChild(board);

    // clients
    var cSec = el("section", "st-card"), cHead = el("div", "st-head");
    cHead.appendChild(el("h2", "", T.clients));
    var cAdd = el("button", "pc-t", showClientForm ? T.cancel : T.addClient); cAdd.type = "button";
    cAdd.onclick = function () { showClientForm = !showClientForm; if (showClientForm) { editing = null; showProjectForm = false; } render(); };
    cHead.appendChild(cAdd); cSec.appendChild(cHead);
    if (showClientForm) cSec.appendChild(clientForm());
    if (!ST.clients.length) cSec.appendChild(el("p", "pc-pn", T.noClients));
    else {
      var cl = el("div", "st-clients");
      ST.clients.forEach(function (c) {
        var ps = ST.projects.filter(function (p) { return p.cid === c.id; });
        var row = el("div", "st-client"), info = el("div", "st-client-i");
        info.appendChild(el("b", "", c.co || c.n));
        var sub = [c.co && c.n ? c.n : "", ps.length ? projCount(ps.length) : "", c.phone || "", c.em || ""].filter(Boolean).join(" · ");
        info.appendChild(el("span", "", sub));
        var mline = clientMoney(ps);
        if (mline) info.appendChild(el("span", "st-client-m", mline));
        row.appendChild(info);
        var acts = el("div", "st-acts");
        var stb = el("button", "pc-mini", T.stmt); stb.type = "button"; stb.onclick = function () { openStatement(c); };
        acts.appendChild(stb);
        /* the balance view lives in its own tool: link it where he is already looking at a client */
        var wob = el("a", "pc-mini", T.owes); wob.href = (en ? "/en" : "") + "/who-owes/"; wob.style.textDecoration = "none";
        acts.appendChild(wob);
        var qc = el("button", "pc-mini", T.quote); qc.type = "button";
        /* The client's note is his own: what he knows about the person, not terms for them.
           It must never ride into the quote, where the client reads every word. */
        qc.onclick = function () { sendToQuote({ c: c.co || c.n, em: c.em, cur: c.cur }); };
        acts.appendChild(qc);
        var ed = el("button", "pc-mini", T.edit); ed.type = "button"; ed.onclick = function () { editing = { client: c }; showClientForm = true; showProjectForm = false; render(); }; acts.appendChild(ed);
        var rm = el("button", "pc-mini", T.del); rm.type = "button";
        rm.onclick = function () {
          var nInv = invForClient(c).length;
          if (!confirm(T.confirmDel + (nInv ? T.delInvC(nInv) : ""))) return;
          ST.clients = ST.clients.filter(function (x) { return x.id !== c.id; });
          ST.projects.forEach(function (p) { if (p.cid === c.id) p.cid = ""; });
          save(); render();
        };
        acts.appendChild(rm); row.appendChild(acts); cl.appendChild(row);
      });
      cSec.appendChild(cl);
    }
    root.appendChild(cSec);

    // projects
    var pSec = el("section", "st-card"), pHead = el("div", "st-head");
    pHead.appendChild(el("h2", "", T.projectsTitle));
    var pAdd = el("button", "pc-t", showProjectForm && !editing ? T.cancel : T.addProject); pAdd.type = "button";
    pAdd.onclick = function () { if (showProjectForm) { showProjectForm = false; editing = null; } else { showProjectForm = true; editing = null; showClientForm = false; } render(); };
    pHead.appendChild(pAdd); pSec.appendChild(pHead);
    if (showProjectForm) pSec.appendChild(projectForm());
    if (!ST.projects.length) pSec.appendChild(el("p", "pc-pn", ST.clients.length ? T.noProjects : T.needClient));
    else {
      var pipe = el("div", "st-pipe");
      FLOW.forEach(function (f) {
        var list = ST.projects.filter(function (p) { return p.status === f; });
        if (f === "closed" && !list.length) return;   /* only show the column once something is closed */
        var col = el("div", "st-col"), ch = el("div", "st-col-h");
        ch.appendChild(el("b", "", T[STATUSLBL[f]])); ch.appendChild(el("i", "", String(list.length))); col.appendChild(ch);
        if (!list.length) col.appendChild(el("p", "st-empty", "—"));
        list.forEach(function (p) {
          var card = el("div", "st-proj" + (f === "paid" ? " done" : ""));
          card.appendChild(el("b", "", p.title));
          card.appendChild(el("span", "st-proj-c", clientLabel(p)));
          var meta = [];
          // each piece gets its own bidi isolate, otherwise "4,200 EGP - 20 Dec 2026" reorders into nonsense in Arabic
          var mline = el("span", "st-proj-m");
          if (p.price) { var mp = el("span", "st-iso", num(p.price) + " " + curOf(p)); mp.setAttribute("dir", "ltr"); mline.appendChild(mp); }
          if (p.price && p.due) mline.appendChild(document.createTextNode(" · "));
          if (p.due) { var md = el("span", "st-iso", fd(p.due)); md.setAttribute("dir", en ? "ltr" : "rtl"); mline.appendChild(md); }
          if (mline.childNodes.length) card.appendChild(mline);
          if (paidOf(p) > 0 && openOf(p) > 0) {
            card.appendChild(el("span", "st-proj-m", T.paidLbl2 + ": \u2066" + num(paidOf(p)) + " " + curOf(p) + "\u2069 · " + T.leftLbl2 + ": \u2066" + num(openOf(p)) + " " + curOf(p) + "\u2069"));
          }
          var acts = el("div", "st-acts"), ix = FLOW.indexOf(f);
          if (ix >= 0 && ix < FLOW.length - 1 && f !== "paid" && f !== "closed") {
            var nx = el("button", "pc-mini", T.next); nx.type = "button";
            nx.onclick = function () { p.status = FLOW[ix + 1]; if (p.status === "quoted" && !p.qat) p.qat = Date.now(); save(); render(); };
            acts.appendChild(nx);
          }
          /* A client who went quiet needs somewhere to go that is not the delete button: closed
             keeps the job, its price and its history, and stops the reminders. */
          if (f === "lead" || f === "quoted") {
            var cl = el("button", "pc-mini", T.closeIt); cl.type = "button"; cl.title = T.closeHint;
            cl.onclick = function () { p.status = "closed"; save(); render(); };
            acts.appendChild(cl);
          }
          if (f === "closed") {
            var ro = el("button", "pc-mini", T.reopen); ro.type = "button";
            ro.onclick = function () { p.status = "quoted"; if (!p.qat) p.qat = Date.now(); save(); render(); };
            acts.appendChild(ro);
          }
          var qp = el("button", "pc-mini", T.quote); qp.type = "button";
          qp.onclick = function () { var c = clientOf(p.cid); sendToQuote({ c: (c && (c.co || c.n)) || "", em: (c && c.em) || "", cur: curOf(p), title: p.title, price: p.price }); };
          acts.appendChild(qp);
          var bp = el("button", "pc-mini", T.brf); bp.type = "button";
          bp.onclick = function () { var c = clientOf(p.cid); if (!window.BZP || !BZP.sendData) return; BZP.sendData("brief", { t: "client", c: (c && (c.co || c.n)) || "", p: p.title || "", em: (c && c.em) || "" }); };
          acts.appendChild(bp);
          var fp = el("button", "pc-mini", T.follow); fp.type = "button";
          fp.onclick = function () { var c = clientOf(p.cid); if (!window.BZP || !BZP.sendData) return; BZP.sendData("quote-followup", { t: "follow", c: (c && (c.co || c.n)) || "", p: p.title || "", price: (typeof p.price === "number" && p.price > 0) ? p.price : "", u: curOf(p) }); };
          acts.appendChild(fp);
          var sp = el("button", "pc-mini", T.sched); sp.type = "button";
          sp.onclick = function () { var c = clientOf(p.cid); if (!window.BZP || !BZP.sendData) return; BZP.sendData("payment-schedule", { t: "quote", c: (c && (c.co || c.n)) || "", p: p.title || "", price: (typeof p.price === "number" && p.price > 0) ? p.price : "", u: curOf(p), tax: (typeof p.tax === "number" && p.tax > 0) ? p.tax : "" }); };
          acts.appendChild(sp);
          var iv = el("button", "pc-mini", T.inv); iv.type = "button";
          iv.onclick = function () { var c = clientOf(p.cid); if (!window.BZP || !BZP.sendData) return; BZP.sendData("invoice", { t: "studio", c: (c && (c.co || c.n)) || "", p: p.title || "", pid: p.id || "", price: (typeof p.price === "number" && p.price > 0) ? p.price : "", u: curOf(p), delivery: p.due || "", tax: (typeof p.tax === "number" && p.tax > 0) ? p.tax : "" }); };
          acts.appendChild(iv);
          var rc = el("button", "pc-mini", T.rcpt); rc.type = "button";
          rc.onclick = function () { var c = clientOf(p.cid); if (!window.BZP || !BZP.sendData) return; BZP.sendData("receipt", { t: "studio", c: (c && (c.co || c.n)) || "", p: p.title || "", pid: p.id || "", cur: curOf(p), total: (typeof p.price === "number" && p.price > 0) ? p.price : "", rate: (typeof p.tax === "number" && p.tax > 0) ? p.tax : "" }); };
          acts.appendChild(rc);
          var ed = el("button", "pc-mini", T.edit); ed.type = "button";
          ed.onclick = function () { editing = p.id; showProjectForm = true; showClientForm = false; render(); };
          acts.appendChild(ed);
          var rm = el("button", "pc-mini", T.del); rm.type = "button";
          rm.onclick = function () {
            var nInv = invForProject(p).length;
            if (!confirm(T.confirmDel + (nInv ? T.delInv(nInv) : ""))) return;
            ST.projects = ST.projects.filter(function (x) { return x.id !== p.id; }); if (ST.last === p.id) ST.last = ""; save(); render();
          };
          acts.appendChild(rm); card.appendChild(acts); col.appendChild(card);
        });
        pipe.appendChild(col);
      });
      pSec.appendChild(pipe);
    }
    root.appendChild(pSec);

    root.appendChild(backupUI());
  }

  function clientForm() {
    var f = el("div", "st-form");
    var c = (editing && editing.client) || null;
    var state = c ? { n: c.n || "", co: c.co || "", em: c.em || "", ph: c.ph || "", cur: c.cur || "SAR", note: c.note || "" } : { n: "", co: "", em: "", ph: "", cur: "SAR", note: "" };
    function fld(label, key, type, ph) {
      var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
      var i = el("input"); i.type = type; i.value = state[key]; if (ph) i.placeholder = ph; i.maxLength = 60;
      i.oninput = function () { state[key] = i.value; }; w.appendChild(i); return w;
    }
    f.appendChild(fld(T.name, "n", "text"));
    f.appendChild(fld(T.company, "co", "text"));
    f.appendChild(fld(T.email, "em", "email"));
    f.appendChild(fld(T.phone, "ph", "tel"));
    f.appendChild(fld(T.currency, "cur", "text", "SAR"));
    f.appendChild(fld(T.note, "note", "text"));
    var row = el("div", "st-form-acts");
    var ok = el("button", "pc-cta", T.save); ok.type = "button";
    ok.onclick = function () {
      if (!state.n.trim() && !state.co.trim()) return;
      if (c) { c.n = state.n.trim(); c.co = state.co.trim(); c.em = state.em.trim(); c.ph = state.ph.trim(); c.cur = state.cur.trim() || "SAR"; c.note = state.note.trim(); }
      else ST.clients.unshift({ id: uid(), n: state.n.trim(), co: state.co.trim(), em: state.em.trim(), ph: state.ph.trim(), cur: state.cur.trim() || "SAR", note: state.note.trim(), at: Date.now() });
      save(); showClientForm = false; editing = null; render();
    };
    row.appendChild(ok);
    var no = el("button", "pc-t", T.cancel); no.type = "button"; no.onclick = function () { showClientForm = false; editing = null; render(); }; row.appendChild(no);
    f.appendChild(row);
    return f;
  }

  function projectForm() {
    var f = el("div", "st-form");
    var p = editing ? projOf(editing) : null;
    var base = p ? { cid: p.cid || "", title: p.title || "", type: p.type || "brand", price: p.price === 0 || p.price ? String(p.price) : "", cur: p.cur || "", due: p.due || "", status: p.status || "lead", note: p.note || "", tax: p.tax || "" }
      : (pending || { cid: (ST.clients[0] || {}).id || "", title: "", type: "brand", price: "", cur: "", due: "", status: "lead", note: "", tax: "" });
    var state = { cid: base.cid || "", title: base.title || "", type: base.type || "brand",
      price: (base.price === 0 || base.price) ? String(base.price) : "", cur: base.cur || "", due: base.due || "",
      status: base.status || "lead", note: base.note || "", tax: (base.tax === 0 || base.tax) ? String(base.tax) : "" };

    var cw = el("label", "ql-f"); cw.appendChild(el("span", "", T.client));
    var sel = el("select");
    var opt0 = el("option", "", T.chooseClient); opt0.value = ""; sel.appendChild(opt0);
    ST.clients.forEach(function (c) {
      var o = el("option", "", (c.co || c.n) + (c.co && c.n ? " · " + c.n : ""));
      o.value = c.id; if (c.id === state.cid) o.selected = true; sel.appendChild(o);
    });
    if (state.cid) sel.value = state.cid;
    sel.onchange = function () { state.cid = sel.value; check(); };
    cw.appendChild(sel); f.appendChild(cw);

    var tw = el("label", "ql-f"); tw.appendChild(el("span", "", T.title));
    var ti = el("input"); ti.type = "text"; ti.value = state.title; ti.maxLength = 60; ti.oninput = function () { state.title = ti.value; };
    tw.appendChild(ti); f.appendChild(tw);

    var yw = el("label", "ql-f"); yw.appendChild(el("span", "", T.type));
    var ys = el("select");
    TYPEK.forEach(function (k, i) { var o = el("option", "", T.types[i]); o.value = k; if (k === state.type) o.selected = true; ys.appendChild(o); });
    ys.onchange = function () { state.type = ys.value; check(); };
    yw.appendChild(ys); f.appendChild(yw);

    var pw = el("label", "ql-f"); pw.appendChild(el("span", "", T.price));
    var pi = el("input"); pi.type = "number"; pi.inputMode = "decimal"; pi.min = "0"; pi.step = "any"; pi.value = state.price;
    pi.oninput = function () { state.price = pi.value; check(); }; pw.appendChild(pi); f.appendChild(pw);

    var tw2 = el("label", "ql-f"); tw2.appendChild(el("span", "", T.taxLbl));
    var ti2 = el("input"); ti2.type = "number"; ti2.inputMode = "decimal"; ti2.min = "0"; ti2.max = "100"; ti2.step = "any";
    ti2.value = state.tax; ti2.oninput = function () { state.tax = ti2.value; };
    tw2.appendChild(ti2); f.appendChild(tw2);

    var cuw = el("label", "ql-f"); cuw.appendChild(el("span", "", T.currency));
    var cui = el("input"); cui.type = "text"; cui.maxLength = 8; cui.placeholder = (clientOf(state.cid) || {}).cur || "SAR"; cui.value = state.cur;
    cui.oninput = function () { state.cur = cui.value; }; cuw.appendChild(cui); f.appendChild(cuw);

    var dw = el("label", "ql-f"); dw.appendChild(el("span", "", T.due));
    var di = el("input"); di.type = "date"; di.value = state.due; di.oninput = function () { state.due = di.value; };
    dw.appendChild(di); f.appendChild(dw);

    var nw = el("label", "ql-f"); nw.appendChild(el("span", "", T.scope));
    var ni = el("input"); ni.type = "text"; ni.maxLength = 120; ni.value = state.note; ni.oninput = function () { state.note = ni.value; };
    nw.appendChild(ni); f.appendChild(nw);

    var sw = el("label", "ql-f"); sw.appendChild(el("span", "", T.status));
    var ss = el("select");
    FLOW.forEach(function (k) { var o = el("option", "", T[STATUSLBL[k]]); o.value = k; if (k === state.status) o.selected = true; ss.appendChild(o); });
    ss.onchange = function () { state.status = ss.value; };
    sw.appendChild(ss); f.appendChild(sw);

    var hint = el("p", "pc-smart st-hint");
    function check() {
      var r = quoteRange(state.type);
      var v = parseFloat(state.price);
      hint.className = "pc-smart st-hint";
      if (!r) { hint.textContent = T.noQuotes; hint.hidden = false; return; }
      var txt = T.usual + ": " + num(r.low) + " - " + num(r.high) + (r.cur ? " " + r.cur : "");
      if (isFinite(v) && v > 0) {
        if (v < r.low) { hint.className = "pc-smart st-hint warn"; txt = T.priceLow + " · " + txt; }
        else if (v > r.high) { txt = T.priceHigh + " · " + txt; }
        else { txt = T.priceOk + " · " + txt; }
      }
      hint.textContent = txt;
    }
    check();
    f.appendChild(hint);

    var row = el("div", "st-form-acts");
    var ok = el("button", "pc-cta", T.save); ok.type = "button";
    ok.onclick = function () {
      if (!state.title.trim()) return;
      var price = state.price === "" ? "" : Number(state.price);
      if (price !== "" && (!isFinite(price) || price < 0)) price = "";
      if (p) {
        p.cid = state.cid; p.title = state.title.trim(); p.type = state.type; p.price = price;
        p.cur = (state.cur || "").trim(); p.due = state.due; p.note = (state.note || "").trim().slice(0, 120);
        p.tax = (Number(state.tax) > 0 && Number(state.tax) <= 100) ? Number(state.tax) : 0;
        if (state.status === "quoted" && p.status !== "quoted" && !p.qat) p.qat = Date.now();
        p.status = state.status;
      } else {
        var np = { id: uid(), cid: state.cid, title: state.title.trim(), type: state.type, price: price, cur: (state.cur || "").trim(), due: state.due, status: state.status, note: (state.note || "").trim().slice(0, 120), tax: (Number(state.tax) > 0 && Number(state.tax) <= 100) ? Number(state.tax) : 0, at: Date.now() };
        if (state.status === "quoted") np.qat = Date.now();
        ST.projects.unshift(np);
      }
      ST.last = p ? p.id : ST.projects[0].id;
      pending = null; save(); showProjectForm = false; editing = null; render();
    };
    row.appendChild(ok);
    var no = el("button", "pc-t", T.cancel); no.type = "button"; no.onclick = function () { pending = null; showProjectForm = false; editing = null; render(); }; row.appendChild(no);
    f.appendChild(row);
    return f;
  }

  function dl(name, text) {
    try {
      var b = new Blob([text], { type: "application/json" }), u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    } catch (e) {}
  }
  /* One file for the whole device: the studio, the money, the income ledger, the saved pricing
     quotes, the installment plans and the two remembered fields. Each tool keeps its own file too;
     this one is the superset, and a restore writes only what the file actually carries. */
  var BK_KEYS = [KEY, "mk-receipts-v1", "mk-invoices-v1", "mk_income_v1", "mk_income_rates_v1", "mk-pricing-quotes-v1", "mk-inst-v1", "mk_me_v1", "mk_me_mail_v1"];
  function rdJSON(k, dflt) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function readPack(o) {
    if (!o) return null;
    var studio = null;
    if ((o.v === 2 || o.v === 3) && o.studio && Array.isArray(o.studio.clients) && Array.isArray(o.studio.projects)) studio = o.studio;
    else if (o.v === 1 && Array.isArray(o.clients) && Array.isArray(o.projects)) studio = o;
    if (!studio) return null;
    var pk = { studio: studio };
    if (Array.isArray(o.receipts)) pk.receipts = o.receipts;
    if (Array.isArray(o.invoices)) pk.invoices = o.invoices;
    if (Array.isArray(o.income)) pk.income = o.income;
    if (o.rates && typeof o.rates === "object" && !Array.isArray(o.rates)) pk.rates = o.rates;
    if (Array.isArray(o.quotes)) pk.quotes = o.quotes;
    if (Array.isArray(o.installments)) pk.installments = o.installments;
    if (typeof o.me === "string") pk.me = o.me;
    if (typeof o.mail === "string") pk.mail = o.mail;
    return pk;
  }
  function backupUI() {
    var s = el("section", "st-card");
    s.appendChild(el("h2", "", T.backup));
    var row = el("div", "mg-in");
    var ex = el("button", "pc-t", T.exportB); ex.type = "button";
    ex.onclick = function () {
      var d = { v: 3, at: new Date().toISOString(), studio: ST, receipts: receipts(), invoices: invoices(),
        income: rdJSON("mk_income_v1", []), rates: rdJSON("mk_income_rates_v1", {}),
        quotes: rdJSON("mk-pricing-quotes-v1", []), installments: rdJSON("mk-inst-v1", []), me: "", mail: "" };
      try { d.me = localStorage.getItem("mk_me_v1") || ""; d.mail = localStorage.getItem("mk_me_mail_v1") || ""; } catch (e) {}
      dl("studio-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(d, null, 2));
    };
    row.appendChild(ex);
    var im = el("button", "pc-t", T.importB); im.type = "button";
    var inp = el("input"); inp.type = "file"; inp.accept = "application/json,.json"; inp.hidden = true;
    var pv = el("div", ""); pv.id = "stBkPreview";
    im.onclick = function () { inp.click(); };
    inp.onchange = function () {
      var file = inp.files && inp.files[0]; if (!file) return;
      var rd = new FileReader();
      rd.onload = function () {
        var pk = null;
        try { pk = readPack(JSON.parse(String(rd.result))); } catch (e) { pk = null; }
        inp.value = "";
        if (!pk) { notice = T.badFile; render(); return; }
        /* Nothing is replaced until he has seen, in his own numbers, what the file carries. */
        pv.textContent = "";
        var lines = [];
        /* Arabic counts take the whole ladder: one, two, three to ten, eleven and up. */
        function add(n, key) {
          if (!(n > 0)) return;
          var a = T.bkU[key];
          if (a.length > 2 && n === 2) { lines.push(a[1]); return; }   /* Arabic dual takes no numeral */
          var f = n === 1 ? 0 : (a.length > 2 ? (n <= 10 ? 2 : 3) : 1);
          lines.push(n + " " + a[f]);
        }
        add(pk.studio.clients.length, "client");
        add(pk.studio.projects.length, "project");
        if (pk.receipts) add(pk.receipts.length, "payment");
        if (pk.invoices) add(pk.invoices.length, "invoice");
        if (pk.income) add(pk.income.length, "income");
        if (pk.rates) add(Object.keys(pk.rates).length, "rate");
        if (pk.quotes) add(pk.quotes.length, "quote");
        if (pk.installments) add(pk.installments.length, "plan");
        if (pk.me) lines.push(T.bkName);
        if (pk.mail) lines.push(T.bkMail);
        pv.appendChild(el("p", "pc-pn", T.bkHolds + " " + (lines.length ? lines.join(" · ") : T.bkEmpty)));
        var brow = el("div", "pc-row");
        var ok = el("button", "pc-t on", T.bkReplace); ok.type = "button";
        ok.onclick = function () {
          var prev = {};
          BK_KEYS.forEach(function (k) { try { prev[k] = localStorage.getItem(k); } catch (e) { prev[k] = null; } });
          try {
            localStorage.setItem(KEY, JSON.stringify(pk.studio));
            var next = load();
            if (!next.clients.length && !next.projects.length && (pk.studio.clients.length || pk.studio.projects.length)) throw new Error("bad");
            if (pk.receipts) localStorage.setItem("mk-receipts-v1", JSON.stringify(pk.receipts.slice(0, 2000)));
            if (pk.invoices) localStorage.setItem("mk-invoices-v1", JSON.stringify(pk.invoices.slice(0, 2000)));
            if (pk.income) localStorage.setItem("mk_income_v1", JSON.stringify(pk.income.slice(0, 2000)));
            if (pk.rates) localStorage.setItem("mk_income_rates_v1", JSON.stringify(pk.rates));
            if (pk.quotes) localStorage.setItem("mk-pricing-quotes-v1", JSON.stringify(pk.quotes.slice(0, 500)));
            if (pk.installments) localStorage.setItem("mk-inst-v1", JSON.stringify(pk.installments.slice(0, 500)));
            if (pk.me != null) localStorage.setItem("mk_me_v1", pk.me);
            if (pk.mail != null) localStorage.setItem("mk_me_mail_v1", pk.mail);
            ST = next; notice = T.restored;
          } catch (e) {
            BK_KEYS.forEach(function (k) { try { if (prev[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, prev[k]); } catch (x) {} });
            ST = load(); notice = T.badFile;
          }
          render();
        };
        var no = el("button", "pc-t", T.bkCancel); no.type = "button";
        no.onclick = function () { pv.textContent = ""; };
        brow.appendChild(ok); brow.appendChild(no); pv.appendChild(brow);
      };
      rd.readAsText(file);
    };
    row.appendChild(im); row.appendChild(inp); s.appendChild(row);
    s.appendChild(pv);
    s.appendChild(el("p", "pc-pn", T.backupHint));
    if (notice) { var n = el("p", "pc-smart", notice); n.setAttribute("role", "status"); s.appendChild(n); }
    return s;
  }

  /* A quote the client approved arrives here as a real job: the same client, the same money and
     the same scope, with nothing retyped. It lands as active work, because the client said yes. */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || rec.t !== "quote-ok") return;
    var who = low2(rec.c || ""), cl = null;
    if (who) cl = ST.clients.filter(function (x) { return low2(x.co || x.n) === who; })[0] || null;
    if (!cl && String(rec.c || "").trim()) {
      cl = { id: uid(), n: "", co: String(rec.c).trim().slice(0, 60), em: String(rec.em || "").slice(0, 80), ph: "", cur: String(rec.u || "SAR").slice(0, 8), note: "", at: Date.now() };
      ST.clients.unshift(cl); save();
    }
    var price = Number(rec.price);
    pending = { cid: cl ? cl.id : ((ST.clients[0] || {}).id || ""), title: String(rec.p || "").slice(0, 60),
      type: "brand", price: isFinite(price) && price >= 0 ? String(price) : "", cur: String(rec.u || "").slice(0, 8),
      due: "", status: "active", note: String(rec.scope || "").slice(0, 120), tax: (Number(rec.tax) > 0 && Number(rec.tax) <= 100) ? Number(rec.tax) : "" };
    editing = null; showProjectForm = true; showClientForm = false; notice = T.fromQuote; render();
  });
  render();
})();
