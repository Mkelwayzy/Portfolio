(function () {
  var root = document.getElementById("wo"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    h: "Who owes you", tot: "Still owed to you", none: "Nothing is outstanding right now.",
    empty: "This tool reads the studio board and the receipts saved on this device. Add a project with a price in the studio, and a receipt for every payment that arrives, and it will list what each client still owes.",
    goStudio: "Open the studio", goRcpt: "Open the receipts",
    client: "Client", pname: "Project", agreed: "Agreed", paid: "Recorded as paid", left: "Still owed",
    lastPay: "Last payment", noPay: "No payment recorded yet", ago: function (n) { return n === 1 ? "yesterday" : n + " days ago"; },
    today: "today",
    msg: "The reminder", copy: "Copy the reminder", copied: "Copied",
    wa: "Open it in WhatsApp", open: "Open the receipt",
    note: "Every figure here comes from what you entered on this device: project prices from the studio, payments from the receipts. Nothing is sent anywhere, and the tool never messages a client.",
    needPrice: "A project with no price cannot be counted, so it is left out.",
    rateNote: "Projects in different currencies are counted separately.",
    days: function (n) { return n + (n === 1 ? " day" : " days"); }
  } : {
    h: "مين عليه فلوس", tot: "الباقي لك", none: "مفيش مبالغ متأخرة دلوقتي.",
    empty: "الأداة دي بتقرأ اللي انت مسجله على الجهاز: المشاريع بأسعارها من الاستوديو، والدفعات من الإيصالات. أضف مشروعاً بسعر في الاستوديو، وإيصالاً لكل دفعة توصل، وهي تعرض لك الباقي عند كل عميل.",
    goStudio: "افتح الاستوديو", goRcpt: "افتح الإيصالات",
    client: "العميل", pname: "المشروع", agreed: "المتفق عليه", paid: "المسجل إنه وصل", left: "الباقي",
    lastPay: "آخر دفعة", noPay: "مفيش دفعة مسجلة", ago: function (n) { return n === 1 ? "امبارح" : n === 2 ? "قبل يومين" : n >= 3 && n <= 10 ? "قبل " + n + " أيام" : "قبل " + n + " يوماً"; },
    today: "النهارده",
    msg: "الرسالة", copy: "انسخ الرسالة", copied: "تم النسخ",
    wa: "افتحها في واتساب", open: "افتح الإيصال",
    note: "كل رقم هنا جاي من اللي انت كتبته على الجهاز: أسعار المشاريع من الاستوديو، والدفعات من الإيصالات. مفيش حاجة بتتبعت لأي مكان، والأداة ما بتبعتش رسالة لأي عميل بنفسها.",
    needPrice: "المشروع اللي من غير سعر ما بيتحسبش، فمش داخل في القايمة.",
    rateNote: "المشاريع بعملات مختلفة بتتحسب لوحدها.",
    days: function (n) { return n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? n + " أيام" : n + " يوماً"; }
  };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function num(v) { var x = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(x) ? x : 0; }
  /* an amount is one left-to-right unit even inside an Arabic sentence, so it never reads as
     "SAR 5,500" with the currency on the wrong side */
  function money(x, c) {
    var t = (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + (c || "");
    return en ? t : "\u2066" + t + "\u2069";
  }
  function lw(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().toLowerCase(); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return String(s || ""); var x = new Date(+p[0], +p[1] - 1, +p[2]); if (isNaN(x)) return String(s || ""); return x.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function dayDiff(a, b) { var p = String(a).split("-"), q = String(b).split("-"); if (p.length !== 3 || q.length !== 3) return null; return Math.round((Date.UTC(+q[0], +q[1] - 1, +q[2]) - Date.UTC(+p[0], +p[1] - 1, +p[2])) / 86400000); }
  var today = new Date(), iso = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);

  var store = read("mk-studio-v1", {}) || {};
  var clients = Array.isArray(store.clients) ? store.clients : [];
  var projects = Array.isArray(store.projects) ? store.projects : [];
  var receipts = read("mk-receipts-v1", []) || [];
  var me = read("mk_me_v1", {}) || {};
  var myName = String(me.name || me.n || "").trim();

  var box = el("div", "pc-c"); root.appendChild(box);
  if (!projects.length) {
    box.appendChild(el("h2", "", T.h));
    box.appendChild(el("p", "pc-pn", T.empty));
    var row0 = el("div", "pc-row");
    var a1 = el("a", "pc-t", T.goStudio); a1.href = (en ? "/en" : "") + "/studio/"; a1.style.textAlign = "center"; a1.style.textDecoration = "none";
    var a2 = el("a", "pc-t", T.goRcpt); a2.href = (en ? "/en" : "") + "/receipt/"; a2.style.textAlign = "center"; a2.style.textDecoration = "none";
    row0.appendChild(a1); row0.appendChild(a2); box.appendChild(row0);
    box.appendChild(el("p", "pc-pn", T.note));
    return;
  }

  /* One row per project that still has money on it. A project is matched to its payments by the
     client and project names exactly as the receipt tool writes them, the same rule the studio
     board uses, so the three tools cannot disagree about what was paid. */
  var byClient = {}, order = [];
  projects.forEach(function (p) {
    var price = num(p.price);
    if (!(price > 0)) return;
    /* the currency lives on the client in the studio, not on the project, so a project without
       its own currency must take the client's: mixing riyals and pounds would invent a total */
    var cl = clients.filter(function (x) { return x && x.id === p.cid; })[0] || {};
    var cur = String(p.cur || cl.cur || "").trim() || "SAR";
    var paid = 0, last = "";
    receipts.forEach(function (r) {
      if (lw(r.project) !== lw(p.title)) return;
      if (lw(r.client) !== lw(clientName(p))) return;
      if ((String(r.cur || "").trim() || "SAR") !== cur) return;
      paid += num(r.amount);
      if (String(r.date || "") > last) last = String(r.date || "");
    });
    var left = Math.round((price - paid) * 100) / 100;
    if (!(left > 0.004)) return;
    var cname = clientName(p) || "—";
    var key = lw(cname) + "|" + cur;
    if (!byClient[key]) { byClient[key] = { name: cname, cur: cur, left: 0, rows: [] }; order.push(key); }
    byClient[key].left = Math.round((byClient[key].left + left) * 100) / 100;
    byClient[key].rows.push({ title: String(p.title || "—"), price: price, paid: paid, left: left, last: last, id: p.id });
  });
  function clientName(p) {
    var c = clients.filter(function (x) { return x && x.id === p.cid; })[0];
    if (c) return String(c.co || c.n || "").trim();
    return String(p.client || "").trim();
  }

  var keys = order.filter(function (k) { return byClient[k].rows.length; });
  keys.sort(function (a, b) { return byClient[b].left - byClient[a].left; });

  box.appendChild(el("h2", "", T.h));
  if (!keys.length) { box.appendChild(el("p", "pc-pn", T.none)); box.appendChild(el("p", "pc-pn", T.note)); return; }

  /* the headline total is per currency: adding riyals to pounds would be a made-up number */
  var totals = {};
  keys.forEach(function (k) { totals[byClient[k].cur] = Math.round(((totals[byClient[k].cur] || 0) + byClient[k].left) * 100) / 100; });
  var totWrap = el("div", "pc-row");
  Object.keys(totals).forEach(function (c) {
    var w = el("div"); w.style.flex = "1 1 44%"; w.style.border = "1px solid var(--line)";
    w.style.borderRadius = "12px"; w.style.padding = "10px 12px"; w.style.background = "var(--card)";
    w.appendChild(el("div", "pc-pn", T.tot));
    var v = el("div", "", money(totals[c], c)); v.style.fontSize = "19px"; v.style.fontWeight = "700"; v.style.whiteSpace = "nowrap";
    w.appendChild(v); totWrap.appendChild(w);
  });
  box.appendChild(totWrap);
  if (Object.keys(totals).length > 1) box.appendChild(el("p", "pc-pn", T.rateNote));

  keys.forEach(function (k) {
    var g = byClient[k];
    var card = el("div", "pc-c");
    var head = el("div", "rc-head");
    head.appendChild(el("div", "", g.name));
    head.appendChild(el("div", "rc-no", T.left + ": " + money(g.left, g.cur)));
    card.appendChild(head);
    /* a five-column table cannot hold four amounts at phone width in Arabic, so each project is
       one row: the name and what was agreed, with the money still owed set apart on its own side */
    g.rows.forEach(function (r) {
      var rowEl = el("div");
      rowEl.style.display = "flex"; rowEl.style.justifyContent = "space-between";
      rowEl.style.alignItems = "flex-start"; rowEl.style.gap = "10px";
      rowEl.style.padding = "9px 0"; rowEl.style.borderBottom = "1px dashed var(--line)";
      var col = el("div"); col.style.minWidth = "0";
      col.appendChild(el("div", "", r.title));
      var dd = r.last ? dayDiff(r.last, iso) : null;
      var meta = el("div", "pc-pn", T.agreed + " " + money(r.price, g.cur) + " · " + T.paid + " " + money(r.paid, g.cur) + " · " + T.lastPay + ": " + (r.last ? (dd === 0 ? T.today : (dd > 0 ? T.ago(dd) : fd(r.last))) : T.noPay));
      meta.style.fontSize = "12px"; meta.style.marginTop = "3px";
      col.appendChild(meta);
      var right = el("div", "", money(r.left, g.cur));
      right.style.fontWeight = "700"; right.style.whiteSpace = "nowrap"; right.style.flex = "0 0 auto";
      rowEl.appendChild(col); rowEl.appendChild(right);
      card.appendChild(rowEl);
    });

    /* The reminder says only what he recorded, and it names the project and the exact figure so
       he does not retype anything before sending it himself. */
    var msg = reminder(g);
    var pre = el("pre", "rv-m", msg); pre.setAttribute("dir", "auto"); card.appendChild(pre);
    var row = el("div", "pc-row");
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () {
      var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(done, function () {});
    };
    var wa = el("a", "pc-t", T.wa); wa.href = "https://wa.me/?text=" + encodeURIComponent(msg); wa.target = "_blank"; wa.rel = "noopener";
    wa.style.textAlign = "center"; wa.style.textDecoration = "none";
    row.appendChild(cb); row.appendChild(wa); card.appendChild(row);
    box.appendChild(card);
  });
  box.appendChild(el("p", "pc-pn", T.needPrice));
  box.appendChild(el("p", "pc-pn", T.note));

  function reminder(g) {
    var L = [];
    L.push(en ? ("Hi " + g.name + ",") : ("أهلاً \u2068" + g.name + "\u2069"));
    L.push("");
    if (g.rows.length === 1) {
      var r = g.rows[0];
      L.push(en
        ? ("A quick follow-up on " + r.title + ": we agreed " + money(r.price, g.cur) + ", " + (r.paid > 0 ? money(r.paid, g.cur) + " has been recorded as received" : "nothing has been recorded as received yet") + ", and " + money(r.left, g.cur) + " is still open.")
        : ("متابعة سريعة على " + r.title + ": المتفق عليه " + money(r.price, g.cur) + "، " + (r.paid > 0 ? "والمسجل إنه وصل " + money(r.paid, g.cur) : "ولسه مفيش مبلغ مسجل إنه وصل") + "، والباقي " + money(r.left, g.cur) + "."));
    } else {
      L.push(en ? ("A quick follow-up on what is still open: " + g.rows.length + " projects, " + money(g.left, g.cur) + " in total.")
        : ("متابعة سريعة على اللي لسه مفتوح: " + g.rows.length + " مشاريع، بإجمالي " + money(g.left, g.cur) + "."));
      g.rows.forEach(function (r) { L.push((en ? "- " : "‏- ") + r.title + (en ? ": " + money(r.left, g.cur) + " still open" : ": الباقي " + money(r.left, g.cur))); });
    }
    L.push("");
    L.push(en ? "Would a date for the rest work for you?" : "تحب نظبط ميعاد للباقي؟");
    L.push("");
    L.push(en ? "Thank you," : "شكراً،");
    if (myName) L.push(myName);
    return L.join("\n");
  }
})();
