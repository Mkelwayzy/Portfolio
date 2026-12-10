(function () {
  var root = document.getElementById("it"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    name: "Item name", ph: "e.g. Phone installment", start: "First payment date", months: "Number of months", amt: "Monthly amount (optional)", cur: "Currency (optional)", add: "Add", note: "Everything is saved on this device only. No account, and the tool never handles money.",
    left: "payments left", paid: "received", next: "Next payment", final: "Final payment", rem: "Remaining to pay", done: "Finished", dleft: "days to final payment", dnext: "days to next payment", today: "today", tomorrow: "tomorrow", rm: "Remove",
    empty: "No items yet. Add your first installment or subscription above.", need: "Enter a name, a start date and the number of months (1 to 360).", of: "of", sum: "Items", ends: "Ends", total: "Total remaining",
    due: "Due soon", dueToday: "due today", dueIn: "in", dueOn: "on", totalDue: "total", allPaid: "Everything is paid off. No upcoming payments.",
    monthly: "Monthly commitment", perMonth: "per month", across: "across",
    rec: "Record payment", undo: "Undo", late: "overdue by", overdue: "Overdue", since: "due since", lateHead: "Overdue", none: "Nothing recorded yet",
    mig: "Items saved before this update had no payment record, so they now show nothing received. Tap \"Record a payment\" for every payment that actually arrived.", migOk: "Got it",
    bTitle: "Backup", bDown: "Download JSON backup", bUp: "Restore from JSON", bHint: "The backup holds your items only and stays on your device. Keep the file private.", bDone: "Backup restored on this device.", bBad: "That file is not a valid installments backup. Nothing was changed."
  } : {
    name: "اسم البند", ph: "مثال: قسط الموبايل", start: "تاريخ أول دفعة", months: "عدد الأشهر", amt: "المبلغ الشهري (اختياري)", cur: "العملة (اختياري)", add: "أضف", note: "كل شيء محفوظ على هذا الجهاز فقط. بلا حساب، والأداة لا تتعامل مع أي أموال.",
    left: "دفعات متبقية", paid: "اتقبض", next: "الدفعة القادمة", final: "آخر دفعة", rem: "المتبقي للدفع", done: "انتهى", dleft: "يوماً حتى آخر دفعة", dnext: "يوماً حتى الدفعة القادمة", today: "اليوم", tomorrow: "غداً", rm: "حذف",
    empty: "لا توجد بنود بعد. أضف أول قسط أو اشتراك بالأعلى.", need: "اكتب الاسم وتاريخ البداية وعدد الأشهر (من 1 إلى 360).", of: "من", sum: "البنود", ends: "ينتهي", total: "إجمالي المتبقي",
    due: "مستحق قريباً", dueToday: "مستحق اليوم", dueIn: "بعد", dueOn: "في", totalDue: "بإجمالي", allPaid: "كل الأقساط اتقبضت. لا توجد دفعات قادمة.",
    monthly: "الالتزام الشهري", perMonth: "شهرياً", across: "على",
    rec: "سجّل دفعة", undo: "تراجع", late: "متأخرة بـ", overdue: "متأخر", since: "استحقت في", lateHead: "متأخر", none: "مفيش دفعات متسجلة",
    mig: "البنود المحفوظة قبل التحديث مكانش فيها سجل دفعات، فبقت دلوقتي بتوريك إن مفيش دفعات متقبضة. سجّل كل دفعة وصلتك فعلاً من زرار «سجّل دفعة».", migOk: "تمام",
    bTitle: "نسخة احتياطية", bDown: "تحميل نسخة JSON", bUp: "استعادة من ملف JSON", bHint: "النسخة تحمل بنودك فقط وتبقى على جهازك. احفظ الملف في مكان خاص.", bDone: "تمت استعادة النسخة على هذا الجهاز.", bBad: "هذا الملف ليس نسخة صالحة من هذه الأداة. لم يتغير شيء."
  };
  var KEY = "mk-inst-v1", items = load(), notice = "";
  function clean(o) {
    return Array.isArray(o) ? o.filter(function (x) { return x && x.n && /^\d{4}-\d{2}-\d{2}$/.test(x.s) && x.m >= 1; })
      .map(function (x) { var p = parseInt(x.p, 10); if (!(p > 0)) p = 0; return { n: x.n, s: x.s, m: x.m, a: x.a > 0 ? x.a : 0, c: x.c || "", p: Math.min(p, x.m), l: x.p === undefined || x.p === null ? 1 : 0 }; })
      .slice(0, 30) : [];
  }
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {} return []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function pd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addM(d, k) { var y = d.getFullYear(), m = d.getMonth() + k, dim = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(d.getDate(), dim)); }
  function days(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }
  function fd(d) { return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function num(n) { return n.toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: 2 }); }
  /* "Paid" is only what the user recorded as received. A date passing is not a payment:
     counting due dates as paid tells him a client has paid when nothing arrived. */
  function calc(x) {
    var s = pd(x.s), now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate()), paid = Math.min(x.p || 0, x.m), due = 0;
    for (var k = 0; k < x.m; k++) if (addM(s, k) <= t) due++;
    var overdue = Math.max(0, due - paid), fin = addM(s, x.m - 1), left = x.m - paid, next = left > 0 ? addM(s, paid) : null;
    return { paid: paid, due: due, overdue: overdue, left: left, fin: fin, next: next, dfin: days(t, fin), dnext: next ? days(t, next) : 0, rem: x.a ? left * x.a : 0 };
  }
  function ddg(n) { return !en && n === 2 ? "يومين" : dd(n); }
  function dd(n) { if (n === 0) return T.today; if (n === 1) return T.tomorrow; if (en) return n + " days"; return n === 2 ? "يومان" : n <= 10 ? n + " أيام" : n + " يوماً"; }
  function leftTxt(n) { if (en) return n + (n === 1 ? " payment left" : " payments left"); return n === 1 ? "دفعة واحدة متبقية" : n === 2 ? "دفعتان متبقيتان" : n <= 10 ? n + " دفعات متبقية" : n + " دفعة متبقية"; }
  function paidTxt(p, m) { return en ? p + " of " + m + " received" : "اتقبض " + p + " من " + m; }
  function odTxt(n) { if (en) return n + (n === 1 ? " payment" : " payments"); return n === 1 ? "دفعة واحدة" : n === 2 ? "دفعتان" : n <= 10 ? n + " دفعات" : n + " دفعة"; }
  function cur(x) { return x.c ? " " + x.c : ""; }
  function dl(name, text, mime) {
    try {
      var b = new Blob([text], { type: mime }), u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    } catch (e) {}
  }
  var form = { n: "", s: "", m: "", a: "", c: "" }, err = "";
  function field(label, key, type, ph, extra) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; i.value = form[key]; if (ph) i.placeholder = ph; i.maxLength = 40; if (extra) for (var k in extra) i.setAttribute(k, extra[k]); i.oninput = function () { form[key] = i.value; }; w.appendChild(i); return w; }
  function rowsOf() { return items.map(function (x, i) { return { x: x, i: i, c: calc(x) }; }); }
  function smart(rows) {
    var up = rows.filter(function (r) { return r.c.left > 0 && r.c.next; }).sort(function (a, b) { return a.c.next - b.c.next; });
    if (!up.length) return el("p", "pc-smart", T.allPaid);
    var late = up.filter(function (r) { return r.c.overdue > 0; });
    var soon = late.length ? late : up.filter(function (r) { return r.c.dnext <= 7; });
    var pick = soon.length ? soon : up.slice(0, 1), sum = 0, withAmt = 0;
    pick.forEach(function (r) { if (r.x.a) { sum += r.x.a * (r.c.overdue > 0 ? r.c.overdue : 1); withAmt++; } });
    var head = late.length ? T.lateHead : soon.length ? T.due : T.next, p = el("p", "pc-smart" + (soon.length && (late.length || pick[0].c.dnext === 0) ? " warn" : ""));
    var parts = pick.slice(0, 3).map(function (r) {
      return r.x.n + " — " + fd(r.c.next) + " (" + (r.c.overdue > 0 ? T.late + " " + ddg(-r.c.dnext) : r.c.dnext === 0 ? T.dueToday : T.dueIn + " " + ddg(r.c.dnext)) + ")";
    });
    var txt = head + ": " + parts.join(" · ");
    if (soon.length > 3) txt += " " + (en ? "+" + (soon.length - 3) + " more" : "+" + (soon.length - 3) + " غيرها");
    if (withAmt) txt += " · " + T.totalDue + " " + num(sum) + cur(pick[0].x);
    p.textContent = txt;
    return p;
  }
  function backupUI() {
    var b = el("div", "pc-c"); b.appendChild(el("h2", "", T.bTitle));
    var row = el("div", "mg-in");
    var down = el("button", "pc-t", T.bDown); down.type = "button";
    down.onclick = function () { dl("installments-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ format: "mk-inst-backup", version: 1, exportedAt: new Date().toISOString(), items: items }, null, 2), "application/json"); };
    row.appendChild(down);
    var up = el("button", "pc-t", T.bUp); up.type = "button";
    var inp = el("input"); inp.type = "file"; inp.accept = "application/json,.json"; inp.hidden = true;
    up.onclick = function () { inp.click(); };
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(String(rd.result));
          if (!o || o.format !== "mk-inst-backup" || o.version !== 1 || !Array.isArray(o.items)) throw new Error("bad");
          var next = clean(o.items);
          if (!next.length) throw new Error("empty");
          items = next; save(); notice = T.bDone;
        } catch (e) { notice = T.bBad; }
        inp.value = ""; render();
      };
      rd.readAsText(f);
    };
    row.appendChild(up); row.appendChild(inp); b.appendChild(row);
    b.appendChild(el("p", "pc-pn", T.bHint));
    if (notice) { var n = el("p", "pc-pn", notice); n.setAttribute("role", "status"); b.appendChild(n); }
    return b;
  }
  function mark(i, d) {
    var x = items[i]; if (!x) return;
    var p = Math.min(x.m, Math.max(0, (x.p || 0) + d));
    if (p === (x.p || 0)) return;
    x.p = p; x.l = 0; save(); render();
  }
  function render() {
    root.textContent = "";
    var box = el("div", "pc-c"), grid = el("div", "mg-in");
    grid.appendChild(field(T.name, "n", "text", T.ph)); grid.appendChild(field(T.start, "s", "date")); grid.appendChild(field(T.months, "m", "number", "12", { min: "1", max: "360", inputmode: "numeric" }));
    grid.appendChild(field(T.amt, "a", "number", "", { min: "0", step: "any", inputmode: "decimal" })); grid.appendChild(field(T.cur, "c", "text", en ? "USD" : "ج.م"));
    box.appendChild(grid);
    var ab = el("button", "pc-cta", T.add); ab.type = "button"; ab.onclick = add; box.appendChild(ab);
    if (err) { var e = el("p", "pc-pn", err); e.setAttribute("role", "alert"); box.appendChild(e); }
    box.appendChild(el("p", "pc-pn", T.note)); root.appendChild(box);
    var rows = rowsOf(), list = el("div", "it-list");
    if (!items.length) { var es = el("div", "pc-c"); es.appendChild(el("p", "pc-pn", T.empty)); list.appendChild(es); }
    else {
      var legacy = items.some(function (x) { return x.l; });
      if (legacy) {
        var mg = el("div", "pc-c"), mp = el("p", "pc-pn", T.mig);
        mg.appendChild(mp);
        var mk = el("button", "pc-lnk", T.migOk); mk.type = "button";
        mk.onclick = function () { items.forEach(function (x) { x.l = 0; }); save(); render(); };
        mg.appendChild(mk); list.appendChild(mg);
      }
      list.appendChild(smart(rows));
      var totMap = {}, monMap = {}, monN = 0;
      function addMoney(map, c, v) { var k = String(c || "").trim(); map[k] = (map[k] || 0) + v; }
      /* One sum per currency: adding EGP to USD and labelling the result with one of them
         gives a number that is simply wrong. */
      function money(map) {
        return Object.keys(map).filter(function (k) { return map[k] > 0.0001; })
          .map(function (k) { return num(map[k]) + (k ? " " + k : ""); }).join(" + ");
      }
      rows.forEach(function (r) {
        addMoney(totMap, r.x.c, r.c.rem);
        if (r.c.left > 0 && r.x.a) { addMoney(monMap, r.x.c, r.x.a); monN++; }
      });
      if (monN) { var cnt = en ? " (" + monN + (monN === 1 ? " item" : " items") + ")" : " (" + (monN === 1 ? "بند واحد" : monN === 2 ? "بندان" : monN <= 10 ? monN + " بنود" : monN + " بنداً") + ")"; list.appendChild(el("p", "pc-smart", T.monthly + ": " + money(monMap) + " " + T.perMonth + cnt)); }
      rows.sort(function (a, b) { return (a.c.left === 0) - (b.c.left === 0) || a.c.fin - b.c.fin; });
      rows.forEach(function (r) {
        var x = r.x, c = r.c, card = el("div", "it-card" + (c.left === 0 ? " done" : "")), top = el("div", "it-top");
        top.appendChild(el("b", "", x.n));
        var acts = el("div", "it-acts");
        if (c.left > 0) { var rec = el("button", "pc-lnk", T.rec); rec.type = "button"; rec.onclick = function () { mark(r.i, 1); }; acts.appendChild(rec); }
        var rm = el("button", "pc-lnk", T.rm); rm.type = "button"; rm.onclick = function () { items.splice(r.i, 1); save(); render(); }; acts.appendChild(rm);
        top.appendChild(acts); card.appendChild(top);
        var bar = el("div", "it-bar"), fill = el("i"); fill.style.width = Math.round(100 * c.paid / x.m) + "%"; bar.appendChild(fill); card.appendChild(bar);
        var pl = el("div", "it-line", paidTxt(c.paid, x.m) + " | " + (c.left === 0 ? T.done : leftTxt(c.left)));
        if (c.paid > 0) {
          var un = el("button", "pc-lnk it-un", T.undo); un.type = "button";
          un.onclick = function () { mark(r.i, -1); };
          pl.appendChild(document.createTextNode(" · ")); pl.appendChild(un);
        }
        card.appendChild(pl);
        if (c.overdue > 0) card.appendChild(el("div", "it-line mg-neg", T.overdue + ": " + odTxt(c.overdue) + " · " + T.since + " " + fd(c.next)));
        if (c.next) card.appendChild(el("div", "it-line", T.next + ": " + fd(c.next) + " (" + (c.dnext < 0 ? T.late + " " + dd(-c.dnext) : c.dnext === 0 ? T.today : T.dueIn + " " + ddg(c.dnext)) + ")"));
        card.appendChild(el("div", "it-line", T.final + ": " + fd(c.fin) + (c.left && c.dfin >= 0 ? " (" + T.dueIn + " " + ddg(c.dfin) + ")" : "")));
        if (x.a && c.left) card.appendChild(el("div", "it-line", T.rem + ": " + num(c.rem) + cur(x)));
        list.appendChild(card);
      });
      var totTxt = money(totMap);
      if (totTxt) list.appendChild(el("p", "fs-tot", T.total + ": " + totTxt));
    }
    root.appendChild(list);
    root.appendChild(backupUI());
  }
  function add() {
    var m = parseInt(form.m, 10); if (!form.n.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(form.s) || !(m >= 1 && m <= 360) || items.length >= 30) { err = T.need; render(); return; }
    var a = parseFloat(form.a); items.push({ n: form.n.trim().slice(0, 40), s: form.s, m: m, a: a > 0 ? a : 0, c: form.c.trim().slice(0, 8), p: 0, l: 0 }); save(); form = { n: "", s: "", m: "", a: "", c: form.c }; err = ""; notice = ""; render();
  }
  render();
})();
