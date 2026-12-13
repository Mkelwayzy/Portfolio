/* Al Rowad task board — local-first, encrypted at rest.
   No server, no account: the page holds no task data, the data lives encrypted
   in this browser and is only readable with the passphrase. */
(function () {
  "use strict";

  var LS_ENV = "mk-rowad-env-v1";
  var LS_LANG = "mk-rowad-lang-v1";
  var ITER = 310000;
  var IDLE_MS = 10 * 60 * 1000;
  var HIDDEN_LOCK_MS = 5 * 60 * 1000;

  var STATUSES = ["new", "doing", "done", "cancel"];
  var LANG = "ar";
  var KEY = null;
  var DB = null;
  var FILTER = "all";
  var PERSON = "all";
  var Q = "";
  var idleTimer = null;
  var hiddenAt = 0;

  var I = {
    ar: {
      crumb: "لوحة داخلية", mark: "الرواد",
      setupTitle: "لوحة مهام الرواد",
      setupIntro: "لوحة داخلية لمهام موظفي الرواد. اختر كلمة مرور تُشفّر البيانات على هذا الجهاز.",
      pass: "كلمة المرور", pass2: "تأكيد كلمة المرور",
      setupHint: "كلمة المرور لا يمكن استرجاعها. إن نسيتها تبقى البيانات مقفلة.",
      setupBtn: "إنشاء اللوحة",
      unlockTitle: "اللوحة مقفلة",
      unlockIntro: "أدخل كلمة المرور لفتح مهام الرواد على هذا الجهاز.",
      unlockBtn: "فتح",
      forgot: "نسيت كلمة المرور؟",
      forgotBody: "لا يمكن استرجاع كلمة المرور. المسح يبدأ لوحة فارغة ويمسح المهام المحفوظة على هذا الجهاز.",
      wipe: "مسح البيانات والبدء من جديد",
      eyebrow: "لوحة داخلية", h1: "مهام موظفي الرواد",
      sub: "كل رسالة تصل من موظفي الرواد تصبح مهمة هنا، مع روابط الدرايف وحالة تتابعها.",
      newBtn: "مهمة جديدة",
      people: "أشخاص الرواد المسموح لهم",
      peopleHint: "الرسائل من أي رقم خارج هذه القائمة تُهمل ولا تدخل اللوحة.",
      name: "الاسم", phone: "رقم واتساب", addPerson: "إضافة شخص",
      data: "البيانات والنسخ الاحتياطي",
      storage: "كل شيء داخل متصفحك ومشفّر بكلمة المرور. لا يُرسل الموقع أي شيء إلى خادم.",
      ingest: "تغذية واتساب غير موصولة بعد. بعد الربط تدخل رسائل الأرقام الموجودة في القائمة تلقائياً.",
      export: "تنزيل نسخة مشفّرة", import: "استعادة نسخة",
      foot: "لوحة داخلية لمهام موظفي الرواد", footHome: "مصطفى خالد",
      newTitle: "مهمة جديدة", person: "الموظف",
      noPeople: "لا توجد أسماء بعد. أضف موظفاً من قسم «أشخاص الرواد» أولاً.",
      msg: "نص الرسالة",
      msgHint: "روابط الدرايف داخل النص تُلتقط تلقائياً وتظهر كأزرار.",
      at: "وقت الوصول", status: "الحالة", cancel: "إلغاء", save: "حفظ",
      today: "اليوم", yesterday: "أمس",
      all: "الكل", allPeople: "كل الأشخاص",
      search: "ابحث في نص الرسائل أو الأسماء",
      emptyT: "لا توجد مهام بعد",
      emptyB: "أضف مهمة بلصق رسالة الموظف، أو انتظر تغذية واتساب بعد ربطه.",
      emptyPeopleT: "أضف موظفي الرواد أولاً",
      emptyPeopleB: "اللوحة تقبل مهام من الأرقام الموجودة في قائمة الأشخاص فقط.",
      emptyPeopleBtn: "أضف شخصاً",
      emptyFilterT: "لا شيء في هذا التصنيف",
      emptyFilterB: "جرّب تصنيفاً آخر أو امسح البحث.",
      sNew: "جديد", sDoing: "قيد التنفيذ", sDone: "مكتملة", sCancel: "ملغاة",
      gNew: "جديد", gDoing: "تنفيذ", gDone: "تم", gCancel: "ملغي",
      statNew: "جديد", statDoing: "قيد التنفيذ", statDone: "مكتملة", statAll: "كل المهام",
      del: "حذف المهمة", confirmDel: "حذف هذه المهمة نهائياً؟",
      open: "فتح الرابط", drive: "درايف", link: "رابط",
      errPass: "كلمة المرور غير صحيحة.",
      opening: "جارٍ الفتح…",
      errShort: "كلمة المرور ٨ حروف على الأقل.",
      errMatch: "الكلمتان غير متطابقتين.",
      errStore: "المتصفح لا يسمح بالتخزين هنا. افتح الصفحة في نافذة عادية.",
      errName: "اكتب الاسم.",
      errPhone: "رقم غير صالح.",
      errDup: "الرقم موجود بالفعل.",
      errMsg: "اكتب نص الرسالة.",
      errNoPerson: "أضف شخصاً أولاً.",
      imported: "استُعيدت النسخة. أدخل كلمة مرورها لفتحها.",
      errImport: "الملف غير صالح.",
      peopleEmpty: "لا يوجد أحد بعد.",
      taskCount: "مهمة", taskCountOne: "مهمة",
      locked: "تم القفل."
    },
    en: {
      crumb: "Internal board", mark: "Al Rowad",
      setupTitle: "Al Rowad task board",
      setupIntro: "An internal board for Al Rowad employee tasks. Choose a passphrase that encrypts the data on this device.",
      pass: "Passphrase", pass2: "Confirm passphrase",
      setupHint: "The passphrase cannot be recovered. If you lose it, the data stays locked.",
      setupBtn: "Create the board",
      unlockTitle: "The board is locked",
      unlockIntro: "Enter the passphrase to open the Al Rowad tasks on this device.",
      unlockBtn: "Unlock",
      forgot: "Forgot the passphrase?",
      forgotBody: "The passphrase cannot be recovered. Wiping starts an empty board and erases the tasks saved on this device.",
      wipe: "Wipe and start over",
      eyebrow: "Internal board", h1: "Al Rowad employee tasks",
      sub: "Every message from an Al Rowad employee becomes a task here, with its Drive links and a status you move along.",
      newBtn: "New task",
      people: "Al Rowad people it accepts",
      peopleHint: "Messages from any number outside this list are ignored and never enter the board.",
      name: "Name", phone: "WhatsApp number", addPerson: "Add person",
      data: "Data and backup",
      storage: "Everything stays in this browser, encrypted with your passphrase. Nothing is sent to a server.",
      ingest: "The WhatsApp feed is not connected yet. Once it is, messages from the numbers on this list arrive on their own.",
      export: "Download encrypted backup", import: "Restore a backup",
      foot: "Internal board for Al Rowad employee tasks", footHome: "Mostafa Khaled",
      newTitle: "New task", person: "Employee",
      noPeople: "No names yet. Add an employee under “Al Rowad people” first.",
      msg: "Message text",
      msgHint: "Drive links inside the text are picked up automatically and shown as buttons.",
      at: "Arrived at", status: "Status", cancel: "Cancel", save: "Save",
      today: "Today", yesterday: "Yesterday",
      all: "All", allPeople: "Everyone",
      search: "Search message text or names",
      emptyT: "No tasks yet",
      emptyB: "Add a task by pasting the employee's message, or wait for the WhatsApp feed.",
      emptyPeopleT: "Add the Al Rowad people first",
      emptyPeopleB: "The board only takes tasks from numbers on the people list.",
      emptyPeopleBtn: "Add a person",
      emptyFilterT: "Nothing in this view",
      emptyFilterB: "Try another status or clear the search.",
      sNew: "New", sDoing: "In progress", sDone: "Done", sCancel: "Cancelled",
      gNew: "New", gDoing: "Doing", gDone: "Done", gCancel: "Cancel",
      statNew: "New", statDoing: "In progress", statDone: "Done", statAll: "All tasks",
      del: "Delete task", confirmDel: "Delete this task for good?",
      open: "Open link", drive: "Drive", link: "Link",
      errPass: "Wrong passphrase.",
      opening: "Opening…",
      errShort: "At least 8 characters.",
      errMatch: "The two passphrases do not match.",
      errStore: "This browser is not allowing storage here. Open the page in a normal window.",
      errName: "Enter a name.",
      errPhone: "That number is not valid.",
      errDup: "That number is already on the list.",
      errMsg: "Enter the message text.",
      errNoPerson: "Add a person first.",
      imported: "Backup restored. Enter its passphrase to open it.",
      errImport: "That file is not valid.",
      peopleEmpty: "Nobody yet.",
      taskCount: "tasks", taskCountOne: "task",
      locked: "Locked."
    }
  };

  function t(k) { return (I[LANG] && I[LANG][k]) || I.ar[k] || k; }

  /* ---------- crypto ---------- */
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  function b64(buf) {
    var b = new Uint8Array(buf), s = "", i;
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function unb64(s) {
    var t2 = atob(s), u = new Uint8Array(t2.length), i;
    for (i = 0; i < t2.length; i++) u[i] = t2.charCodeAt(i);
    return u;
  }
  async function derive(pass, salt) {
    var base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: salt, iterations: ITER, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }
  async function seal(db) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var salt = unb64(localStorage.getItem("mk-rowad-salt"));
    var ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, KEY, enc.encode(JSON.stringify(db)));
    return JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
  }
  async function save() {
    localStorage.setItem(LS_ENV, await seal(DB));
  }
  function envelope() { return localStorage.getItem(LS_ENV); }

  /* ---------- utils ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function uid() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function normPhone(v) {
    var d = String(v || "").replace(/[^\d+]/g, "");
    if (d.indexOf("+") === 0) d = d.slice(1);
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === "0") d = "20" + d.slice(1);
    return d;
  }
  function prettyPhone(d) {
    if (!d) return "";
    if (d.indexOf("20") === 0 && d.length === 12) return "+20 " + d.slice(2, 5) + " " + d.slice(5, 8) + " " + d.slice(8);
    return "+" + d;
  }

  function toLocalInput(d) {
    function p(n) { return String(n).padStart(2, "0"); }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function two(n) { return String(n).padStart(2, "0"); }
  function fmtWhen(iso) {
    var d = new Date(iso), now = new Date();
    var loc = LANG === "ar" ? "ar-EG" : "en-GB";
    var h = d.getHours();
    var time = two(h) + ":" + two(d.getMinutes());
    if (LANG === "ar") time += (h < 12 ? " ص" : " م");
    var sameDay = d.toDateString() === now.toDateString();
    var y = new Date(now.getTime() - 86400000);
    if (sameDay) return t("today") + " · " + time;
    if (d.toDateString() === y.toDateString()) return t("yesterday") + " · " + time;
    var month = new Intl.DateTimeFormat(loc, { month: "short" }).format(d);
    var day = d.getDate() + " " + month + (d.getFullYear() === now.getFullYear() ? "" : " " + d.getFullYear());
    return day + " · " + time;
  }

  var URL_RE = /https?:\/\/[^\s<>"'()\u060C\u061B]+/gi;
  function extractLinks(text) {
    var out = [], m;
    URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(text))) {
      var u = m[0].replace(/[.,;:!?]+$/, "");
      try { var p = new URL(u); if (p.protocol !== "http:" && p.protocol !== "https:") continue; } catch (e) { continue; }
      if (out.indexOf(u) < 0) out.push(u);
    }
    return out;
  }
  function isDrive(u) {
    try {
      var h = new URL(u).hostname.replace(/^www\./, "");
      return /^(drive|docs|sheets|slides|forms)\.google\.com$/.test(h) || h === "forms.gle" || h === "drive.usercontent.google.com";
    } catch (e) { return false; }
  }
  var VERBS = { view: 1, edit: 1, preview: 1, sharing: 1, d: 1, u: 1, folders: 1, file: 1, document: 1, spreadsheets: 1, presentation: 1 };
  function linkLabel(u) {
    try {
      var x = new URL(u);
      var seg = decodeURIComponent(x.pathname).split("/").filter(Boolean);
      var id = null, i;
      for (i = 0; i < seg.length; i++) {
        if (/^[A-Za-z0-9_-]{18,}$/.test(seg[i])) { id = seg[i]; break; }
      }
      if (id) return id.slice(0, 12) + "…";
      for (i = seg.length - 1; i >= 0; i--) {
        if (!VERBS[seg[i].toLowerCase()]) { var s2 = seg[i]; return s2.length > 30 ? s2.slice(0, 27) + "…" : s2; }
      }
      return x.hostname.replace(/^www\./, "");
    } catch (e) { return u; }
  }

  /* ---------- state helpers ---------- */
  function personById(id) {
    for (var i = 0; i < DB.people.length; i++) if (DB.people[i].id === id) return DB.people[i];
    return null;
  }
  function sortedTasks() {
    return DB.tasks.slice().sort(function (a, b) { return (a.at < b.at ? 1 : a.at > b.at ? -1 : 0); });
  }
  function visibleTasks() {
    var q = Q.trim().toLowerCase();
    return sortedTasks().filter(function (x) {
      if (FILTER !== "all" && x.status !== FILTER) return false;
      if (PERSON !== "all" && x.pid !== PERSON) return false;
      if (!q) return true;
      var p = personById(x.pid);
      var hay = (x.text || "") + " " + (p ? p.name + " " + p.phone : "");
      return hay.toLowerCase().indexOf(q) >= 0;
    });
  }

  /* ---------- language ---------- */
  function applyLang() {
    var ar = LANG === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.title = ar ? "مهام الرواد — لوحة داخلية" : "Al Rowad tasks — internal board";
    $("rwLang").textContent = ar ? "EN" : "ع";
    $("rwLang").setAttribute("aria-label", ar ? "English" : "العربية");
    var g = document.querySelectorAll("[data-g]");
    for (var i = 0; i < g.length; i++) {
      var k = g[i].getAttribute("data-g");
      if (I[LANG][k]) g[i].textContent = t(k);
    }
    var gp = document.querySelectorAll("[data-gp]");
    for (var j = 0; j < gp.length; j++) {
      var kk = gp[j].getAttribute("data-gp");
      if (I[LANG][kk]) gp[j].setAttribute("placeholder", t(kk));
    }
    $("rwSearch").setAttribute("aria-label", t("search"));
    $("rwPerson").setAttribute("aria-label", t("allPeople"));
    $("rwFab").setAttribute("aria-label", t("newBtn"));
    $("rwLockTop").setAttribute("aria-label", LANG === "ar" ? "قفل" : "Lock");
    try { localStorage.setItem(LS_LANG, LANG); } catch (e) {}
  }

  /* ---------- screens ---------- */
  function show(which) {
    $("rwSetup").hidden = which !== "setup";
    $("rwUnlock").hidden = which !== "unlock";
    $("rwApp").hidden = which !== "app";
    $("rwLockTop").hidden = which !== "app";
    $("rwCrumb").hidden = which === "app";
    $("rwSheet").hidden = true;
  }

  function setErr(node, msg) {
    if (!msg) { node.hidden = true; node.textContent = ""; return; }
    node.hidden = false;
    node.textContent = msg;
  }

  /* ---------- render ---------- */
  function render() {
    renderStats();
    renderChips();
    renderPersonFilter();
    renderList();
    renderPeople();
  }

  function renderStats() {
    var c = { new: 0, doing: 0, done: 0, cancel: 0 };
    DB.tasks.forEach(function (x) { if (c[x.status] != null) c[x.status]++; });
    var box = $("rwStats");
    box.textContent = "";
    [["new", c.new], ["doing", c.doing], ["done", c.done], ["all", DB.tasks.length]].forEach(function (pair) {
      var k = pair[0];
      var d = el("div", "rw-stat");
      d.setAttribute("data-k", k);
      d.appendChild(el("b", null, String(pair[1])));
      d.appendChild(el("span", null, t(k === "all" ? "statAll" : k === "new" ? "statNew" : k === "doing" ? "statDoing" : "statDone")));
      box.appendChild(d);
    });
  }

  function renderChips() {
    var box = $("rwChips");
    box.textContent = "";
    var counts = { all: DB.tasks.length, new: 0, doing: 0, done: 0, cancel: 0 };
    DB.tasks.forEach(function (x) { if (counts[x.status] != null) counts[x.status]++; });
    ["all"].concat(STATUSES).forEach(function (k) {
      var b = el("button", "rw-chip");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", FILTER === k ? "true" : "false");
      b.appendChild(document.createTextNode(k === "all" ? t("all") : t("s" + k.charAt(0).toUpperCase() + k.slice(1))));
      b.appendChild(el("i", null, String(counts[k])));
      b.addEventListener("click", function () { FILTER = k; renderChips(); renderList(); });
      box.appendChild(b);
    });
  }

  function renderPersonFilter() {
    var sel = $("rwPerson");
    sel.textContent = "";
    var o = el("option", null, t("allPeople"));
    o.value = "all";
    sel.appendChild(o);
    DB.people.forEach(function (p) {
      var op = el("option", null, p.name);
      op.value = p.id;
      sel.appendChild(op);
    });
    if (PERSON !== "all" && !personById(PERSON)) PERSON = "all";
    sel.value = PERSON;
  }

  function renderList() {
    var list = $("rwList");
    list.textContent = "";
    var rows = visibleTasks();
    var empty = $("rwEmpty");
    if (!rows.length) {
      empty.hidden = false;
      if (!DB.people.length) {
        $("rwEmptyT").textContent = t("emptyPeopleT");
        $("rwEmptyB").textContent = t("emptyPeopleB");
        $("rwEmptyBtn").textContent = t("emptyPeopleBtn");
        $("rwEmptyBtn").onclick = function () { $("rwPeoplePanel").open = true; $("rwPName").focus(); };
      } else if (DB.tasks.length) {
        $("rwEmptyT").textContent = t("emptyFilterT");
        $("rwEmptyB").textContent = t("emptyFilterB");
        $("rwEmptyBtn").textContent = t("all");
        $("rwEmptyBtn").onclick = function () { FILTER = "all"; PERSON = "all"; Q = ""; $("rwSearch").value = ""; renderChips(); renderPersonFilter(); renderList(); };
      } else {
        $("rwEmptyT").textContent = t("emptyT");
        $("rwEmptyB").textContent = t("emptyB");
        $("rwEmptyBtn").textContent = t("newBtn");
        $("rwEmptyBtn").onclick = openNew;
      }
    } else {
      empty.hidden = true;
    }
    rows.forEach(function (task) { list.appendChild(taskCard(task)); });
  }

  function taskCard(task) {
    var p = personById(task.pid);
    var card = el("article", "rw-card");
    card.setAttribute("data-status", task.status);

    var top = el("div", "rw-top");
    top.appendChild(el("span", "rw-who", p ? p.name : (LANG === "ar" ? "شخص محذوف" : "Removed person")));
    if (p && p.phone) top.appendChild(el("span", "rw-phone", prettyPhone(p.phone)));
    var when = el("time", "rw-when", fmtWhen(task.at));
    when.setAttribute("datetime", task.at);
    top.appendChild(when);
    card.appendChild(top);

    card.appendChild(el("p", "rw-text", task.text));

    if (task.links && task.links.length) {
      var ul = el("ul", "rw-links");
      task.links.forEach(function (u) {
        var li = el("li");
        var a = el("a", "rw-link");
        a.href = u;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.appendChild(iconLink());
        if (isDrive(u)) a.appendChild(el("span", "rw-tag", t("drive")));
        var label = el("b", null, linkLabel(u));
        label.setAttribute("dir", "ltr");
        a.appendChild(label);
        var span = el("span", "rw-url", u.replace(/^https?:\/\//, ""));
        span.setAttribute("dir", "ltr");
        a.appendChild(span);
        li.appendChild(a);
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    var foot = el("div", "rw-foot");
    var seg = el("div", "rw-seg");
    seg.setAttribute("role", "group");
    STATUSES.forEach(function (s) {
      var b = el("button", null, t("g" + s.charAt(0).toUpperCase() + s.slice(1)));
      b.type = "button";
      b.setAttribute("data-s", s);
      b.setAttribute("aria-pressed", task.status === s ? "true" : "false");
      b.addEventListener("click", function () { setStatus(task.id, s); });
      seg.appendChild(b);
    });
    foot.appendChild(seg);

    var del = el("button", "rw-icon");
    del.type = "button";
    del.setAttribute("aria-label", t("del"));
    del.title = t("del");
    del.appendChild(iconTrash());
    del.addEventListener("click", function () { removeTask(task.id); });
    foot.appendChild(del);
    card.appendChild(foot);
    return card;
  }

  function renderPeople() {
    var ul = $("rwPeopleList");
    ul.textContent = "";
    $("rwPeopleCount").textContent = String(DB.people.length);
    if (!DB.people.length) {
      var li = el("li");
      li.appendChild(el("span", "rw-pn", t("peopleEmpty")));
      ul.appendChild(li);
      return;
    }
    DB.people.forEach(function (p) {
      var n = DB.tasks.filter(function (x) { return x.pid === p.id; }).length;
      var li = el("li");
      li.appendChild(el("span", "rw-pn", p.name));
      li.appendChild(el("span", "rw-pp", prettyPhone(p.phone)));
      li.appendChild(el("span", "rw-pc", n + " " + (n === 1 ? t("taskCountOne") : t("taskCount"))));
      var b = el("button", null, LANG === "ar" ? "حذف" : "Remove");
      b.type = "button";
      b.addEventListener("click", function () { removePerson(p.id); });
      li.appendChild(b);
      ul.appendChild(li);
    });
  }

  function iconLink() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", "16"); s.setAttribute("height", "16");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round");
    s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1");
    s.appendChild(p);
    return s;
  }
  function iconTrash() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", "17"); s.setAttribute("height", "17");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round");
    s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6");
    s.appendChild(p);
    return s;
  }

  /* ---------- mutations ---------- */
  async function setStatus(id, s) {
    var task = DB.tasks.filter(function (x) { return x.id === id; })[0];
    if (!task || task.status === s) return;
    task.status = s;
    task.updatedAt = new Date().toISOString();
    await save();
    render();
    touch();
  }
  async function removeTask(id) {
    if (!window.confirm(t("confirmDel"))) return;
    DB.tasks = DB.tasks.filter(function (x) { return x.id !== id; });
    await save();
    render();
  }
  async function removePerson(id) {
    var n = DB.tasks.filter(function (x) { return x.pid === id; }).length;
    var msg = LANG === "ar"
      ? "حذف هذا الشخص؟ مهامه (" + n + ") تبقى في اللوحة باسمه."
      : "Remove this person? Their " + n + " task(s) stay on the board under their name.";
    if (!window.confirm(msg)) return;
    DB.people = DB.people.filter(function (x) { return x.id !== id; });
    await save();
    render();
  }

  /* ---------- sheet ---------- */
  function fillPersonSelect() {
    var sel = $("rwFPerson");
    sel.textContent = "";
    DB.people.forEach(function (p) {
      var o = el("option", null, p.name);
      o.value = p.id;
      sel.appendChild(o);
    });
    $("rwFNoPeople").hidden = DB.people.length > 0;
    sel.disabled = !DB.people.length;
  }
  function fillStatusSelect() {
    var sel = $("rwFStatus");
    sel.textContent = "";
    STATUSES.forEach(function (s) {
      var o = el("option", null, t("s" + s.charAt(0).toUpperCase() + s.slice(1)));
      o.value = s;
      sel.appendChild(o);
    });
  }
  function openNew() {
    if (!DB.people.length) {
      $("rwPeoplePanel").open = true;
      $("rwPName").focus();
      return;
    }
    $("rwFormTitle").textContent = t("newTitle");
    fillPersonSelect();
    fillStatusSelect();
    $("rwFStatus").value = "new";
    $("rwFText").value = "";
    $("rwFAt").value = toLocalInput(new Date());
    if (PERSON !== "all") $("rwFPerson").value = PERSON;
    setErr($("rwFormErr"), "");
    $("rwSheet").hidden = false;
    $("rwFText").focus();
  }
  function closeSheet() { $("rwSheet").hidden = true; }

  /* ---------- boot ---------- */
  function lock(reason) {
    KEY = null;
    DB = null;
    FILTER = "all"; PERSON = "all"; Q = "";
    $("rwPass").value = "";
    setErr($("rwUnlockErr"), "");
    show("unlock");
    if (reason) setErr($("rwUnlockErr"), reason);
  }
  function touch() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { if (KEY) lock(); }, IDLE_MS);
  }

  async function unlockWith(pass) {
    var raw = envelope();
    if (!raw) return false;
    var env = JSON.parse(raw);
    var salt = unb64(env.salt);
    var key = await derive(pass, salt);
    var plain;
    try {
      plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, key, unb64(env.ct));
    } catch (e) { return false; }
    KEY = key;
    DB = JSON.parse(dec.decode(plain));
    if (!DB.people) DB.people = [];
    if (!DB.tasks) DB.tasks = [];
    return true;
  }

  async function boot() {
    try { LANG = localStorage.getItem(LS_LANG) === "en" ? "en" : "ar"; } catch (e) {}
    applyLang();
    if (!envelope()) { show("setup"); $("rwPass1").focus(); return; }
    show("unlock");
    $("rwPass").focus();
  }

  /* ---------- events ---------- */
  function wire() {
    $("rwTheme").addEventListener("click", function () {
      var h = document.documentElement;
      var n = h.getAttribute("data-theme") === "dark" ? "light" : "dark";
      h.setAttribute("data-theme", n);
      try { localStorage.setItem("mk-theme-v1", n); } catch (e) {}
    });
    $("rwLang").addEventListener("click", function () {
      LANG = LANG === "ar" ? "en" : "ar";
      applyLang();
      if (DB) { fillStatusSelect(); render(); }
    });

    $("rwSetupForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var a = $("rwPass1").value, b = $("rwPass2").value;
      if (a.length < 8) return setErr($("rwSetupErr"), t("errShort"));
      if (a !== b) return setErr($("rwSetupErr"), t("errMatch"));
      setErr($("rwSetupErr"), "");
      try {
        var salt = crypto.getRandomValues(new Uint8Array(16));
        localStorage.setItem("mk-rowad-salt", b64(salt));
        KEY = await derive(a, salt);
        DB = { v: 1, people: [], tasks: [] };
        await save();
      } catch (err) { return setErr($("rwSetupErr"), t("errStore")); }
      $("rwPass1").value = ""; $("rwPass2").value = "";
      show("app");
      render();
      touch();
    });

    $("rwUnlockForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var btn = $("rwUnlockBtn");
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = t("opening");
      var ok = false;
      try { ok = await unlockWith($("rwPass").value); } catch (err) { ok = false; }
      btn.disabled = false;
      btn.textContent = label;
      if (!ok) return setErr($("rwUnlockErr"), t("errPass"));
      setErr($("rwUnlockErr"), "");
      $("rwPass").value = "";
      show("app");
      render();
      touch();
    });

    $("rwWipe").addEventListener("click", function () {
      var msg = LANG === "ar" ? "مسح كل المهام المحفوظة على هذا الجهاز؟ لا يمكن التراجع." : "Erase every task saved on this device? This cannot be undone.";
      if (!window.confirm(msg)) return;
      try { localStorage.removeItem(LS_ENV); localStorage.removeItem("mk-rowad-salt"); } catch (e) {}
      KEY = null; DB = null;
      show("setup");
      $("rwPass1").focus();
    });

    $("rwLockTop").addEventListener("click", function () { lock(); });

    $("rwSearch").addEventListener("input", function () { Q = this.value; renderList(); });
    $("rwPerson").addEventListener("change", function () { PERSON = this.value; renderList(); });

    $("rwFab").addEventListener("click", openNew);
    $("rwNew").addEventListener("click", openNew);
    $("rwSheet").addEventListener("click", function (e) {
      var tgt = e.target;
      if (tgt && tgt.getAttribute && tgt.getAttribute("data-close")) closeSheet();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

    $("rwForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var pid = $("rwFPerson").value;
      var text = $("rwFText").value.trim();
      var at = $("rwFAt").value;
      if (!pid) return setErr($("rwFormErr"), t("errNoPerson"));
      if (!text) return setErr($("rwFormErr"), t("errMsg"));
      setErr($("rwFormErr"), "");
      var iso = at ? new Date(at).toISOString() : new Date().toISOString();
      DB.tasks.push({
        id: uid(), pid: pid, text: text, at: iso,
        links: extractLinks(text), status: $("rwFStatus").value,
        src: "manual", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
      });
      await save();
      closeSheet();
      FILTER = "all";
      render();
      touch();
    });

    $("rwPersonForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var name = $("rwPName").value.trim();
      var phone = normPhone($("rwPPhone").value);
      if (!name) return setErr($("rwPersonErr"), t("errName"));
      if (phone.length < 8 || phone.length > 15) return setErr($("rwPersonErr"), t("errPhone"));
      if (DB.people.some(function (p) { return p.phone === phone; })) return setErr($("rwPersonErr"), t("errDup"));
      setErr($("rwPersonErr"), "");
      DB.people.push({ id: uid(), name: name, phone: phone });
      await save();
      $("rwPName").value = ""; $("rwPPhone").value = "";
      render();
      if (!$("rwSheet").hidden) fillPersonSelect();
    });

    $("rwExport").addEventListener("click", function () {
      var raw = envelope();
      if (!raw) return;
      var blob = new Blob([raw], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "rowad-backup-" + new Date().toISOString().slice(0, 10) + ".rowad";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });

    $("rwImport").addEventListener("change", function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var env = JSON.parse(String(rd.result));
          if (!env || !env.salt || !env.iv || !env.ct) throw new Error("bad");
          localStorage.setItem(LS_ENV, JSON.stringify(env));
          localStorage.setItem("mk-rowad-salt", env.salt);
          lock(t("imported"));
        } catch (e) { setErr($("rwDataErr"), t("errImport")); }
      };
      rd.readAsText(f);
      this.value = "";
    });

    document.addEventListener("pointerdown", touch, { passive: true });
    document.addEventListener("keydown", touch);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { hiddenAt = Date.now(); }
      else if (KEY && hiddenAt && Date.now() - hiddenAt > HIDDEN_LOCK_MS) { lock(); }
    });
  }

  wire();
  boot();
})();
