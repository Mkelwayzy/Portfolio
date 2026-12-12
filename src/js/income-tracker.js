(function () {
  var root = document.getElementById("inc"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_income_v1", RK = "mk_income_rates_v1";
  var T = en ? {
    client: "Client", amount: "Amount", cur: "Currency", date: "Date", status: "Status", note: "Note (optional)", paid: "Paid", pending: "Not paid yet", add: "Add payment",
    month: "Month", all: "All months", rates: "Exchange rates to EGP (you type them)", rateHint: "How many EGP is 1 unit. Type the rate you actually got.", inEgp: "In EGP",
    rec: "Received this month", pend: "Still owed this month", owe: "Who still owes you", none: "No payments yet. Add your first one above.", noOwe: "Nobody owes you anything.",
    mark: "Mark paid", unmark: "Mark unpaid", del: "Delete", need: "Enter a client name and an amount above zero.", norate: "Enter the rate for this currency to count it.", cnt: "Payments",
    copy: "Copy summary", copied: "Copied", csv: "Download CSV", priv: "Saved on this device only. No account, and the tool never handles money.", egp: "EGP", sumh: "Summary", tot: "Total", list: "Payments", netLbl: "after tax", netSum: "Total after tax", grossSum: "Total including tax", dupNote: "Manual entry on the same day as a scheduled payment for this client - check it is not the same payment.",
    clientCol: "Client", conf: "Delete this payment?", lc: "en-GB", fromPlan: "From the payment schedule"
  } : {
    client: "العميل", amount: "المبلغ", cur: "العملة", date: "التاريخ", status: "الحالة", note: "ملاحظة (اختياري)", paid: "مدفوع", pending: "لم يُدفع بعد", add: "أضف دفعة",
    month: "الشهر", all: "كل الشهور", rates: "أسعار التحويل إلى الجنيه (تكتبها أنت)", rateHint: "كم جنيهاً تساوي وحدة واحدة. اكتب السعر الذي حصلت عليه فعلاً.", inEgp: "بالجنيه",
    rec: "المستلم هذا الشهر", pend: "المتبقي عند العملاء هذا الشهر", owe: "من عليه فلوس لك", none: "لا توجد دفعات بعد. أضف أول دفعة بالأعلى.", noOwe: "لا أحد عليه مبلغ لك.",
    mark: "تم الدفع", unmark: "إلغاء الدفع", del: "حذف", need: "اكتب اسم العميل ومبلغاً أكبر من صفر.", norate: "اكتب سعر هذه العملة لتدخل في الحساب.", cnt: "عدد الدفعات",
    copy: "انسخ الملخص", copied: "تم النسخ", csv: "تحميل CSV", priv: "محفوظ على هذا الجهاز فقط. بلا حساب، والأداة لا تتعامل مع أي أموال.", egp: "جنيه", sumh: "الملخص", tot: "الإجمالي", list: "الدفعات", netLbl: "صافي بعد الضريبة", netSum: "الإجمالي صافي بعد الضريبة", grossSum: "الإجمالي شامل الضريبة", dupNote: "دفعة يدوية في نفس يوم دفعة مجدولة لنفس العميل، راجع إنها مش نفس الدفعة.",
    clientCol: "العميل", conf: "حذف هذه الدفعة؟", lc: "ar-EG-u-nu-latn", fromPlan: "أُضيفت من جدول الدفعات"
  };
  var B = en ? {
    title: "Backup and restore", download: "Download JSON backup", choose: "Choose JSON backup to preview", hint: "JSON backs up all payments and exchange rates, across all months. CSV is a report only, not a backup. Files stay on your device. Keep backups private.",
    invalid: "Invalid or unsupported backup. Nothing was changed.", preview: "Preview only. Nothing has changed.", payments: "Payments", rates: "Exchange rates", current: "Currently on this device", replace: "Replace current data", agree: "I understand this replaces ALL current payments and rates, not just this month. Download a backup first.", confirm: "Replace ALL current payments and exchange rates with this backup? This cannot be undone.", done: "Backup restored on this device.", failed: "Could not save the restore. Current data was kept. Check browser storage and try again."
  } : {
    title: "النسخ الاحتياطي والاستعادة", download: "تحميل نسخة احتياطية JSON", choose: "اختر نسخة JSON لمعاينتها", hint: "نسخة JSON تشمل كل الدفعات وأسعار التحويل في كل الشهور. ملف CSV تقرير فقط، وليس نسخة للاستعادة. الملفات تبقى على جهازك. احفظ النسخ في مكان خاص.",
    invalid: "النسخة غير صالحة أو إصدارها غير مدعوم. لم تتغير بياناتك.", preview: "معاينة فقط. لم تتغير بياناتك.", payments: "عدد الدفعات", rates: "عدد أسعار التحويل", current: "المحفوظ حالياً على هذا الجهاز", replace: "استبدال البيانات الحالية", agree: "أفهم أن الاستعادة تستبدل كل الدفعات وأسعار التحويل الحالية، وليس هذا الشهر فقط. حمّل نسخة احتياطية أولاً.", confirm: "هل تريد استبدال كل الدفعات وأسعار التحويل بهذه النسخة؟ لا يمكن التراجع عن هذه الخطوة.", done: "تمت استعادة النسخة على هذا الجهاز.", failed: "تعذّر حفظ الاستعادة. احتُفظ بالبيانات الحالية. راجع مساحة تخزين المتصفح وحاول مجدداً."
  };
  var CUR0 = ["EGP", "USD", "EUR", "SAR", "AED", "GBP"], CUR = CUR0.slice();
  function ld(k, d) { try { var o = JSON.parse(localStorage.getItem(k)); return o == null ? d : o; } catch (e) { return d; } }
  var P = ld(KEY, []); if (!Array.isArray(P)) P = []; var R = ld(RK, {}); if (!R || typeof R !== "object") R = {};
  /* the currency the whole page totals in. He types the rates, nothing is fetched. */
  var BK = "mk_income_base_v1", BASES = ["SAR", "EGP", "USD", "EUR", "AED", "GBP"], BASE = ld(BK, "SAR");
  if (BASES.indexOf(BASE) < 0) BASE = "SAR";
  P = P.filter(function (x) { return x && x.c && x.a > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.d); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  /* A payment that carried tax is income only for its pre-tax part. nt holds that
     part when the payment arrived with a tax rate; everything else is unchanged. */
  function net(x) { var nt = Number(x.nt); return isFinite(nt) && nt > 0 ? nt : x.a; }
  function taxed(x) { var nt = Number(x.nt); return isFinite(nt) && nt > 0; }
  function daysWord(n) { if (en) return n + (n === 1 ? " day" : " days"); return n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n >= 3 && n <= 10 ? n + " أيام" : n + " يوماً"; }
  function rate(c) { if (c === BASE) return 1; var r = parseFloat(String(R[c] || "").replace(",", ".")); return isFinite(r) && r > 0 ? r : 0; }
  P.forEach(function (x) { if (CUR.indexOf(x.cur) < 0) CUR.push(x.cur); });
  var F = { c: "", a: "", cur: "SAR", d: iso(new Date()), s: "paid", n: "" }, M = iso(new Date()).slice(0, 7), err = "";
  function months() { var s = {}; s[iso(new Date()).slice(0, 7)] = 1; P.forEach(function (x) { s[x.d.slice(0, 7)] = 1; }); return Object.keys(s).sort().reverse(); }
  function mlabel(m) { if (m === "all") return T.all; var p = m.split("-"); return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString(T.lc, { month: "long", year: "numeric" }); }
  function inM(x) { return M === "all" || x.d.slice(0, 7) === M; }
  function field(label, key, type) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i;
    if (key === "cur" || key === "s") { i = el("select"); (key === "cur" ? CUR : ["paid", "pending"]).forEach(function (v) { var o = el("option", "", key === "cur" ? v : T[v]); o.value = v; i.appendChild(o); }); i.value = F[key]; i.onchange = function () { F[key] = i.value; }; }
    else { i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } i.maxLength = 60; i.value = F[key]; i.oninput = function () { F[key] = i.value; }; }
    w.appendChild(i); return w;
  }
  function add() {
    var a = parseFloat(String(F.a).replace(",", ".")), c = F.c.trim();
    if (!c || !isFinite(a) || a <= 0) { err = T.need; render(); return; }
    P.unshift({ id: Date.now() + "" + Math.floor(Math.random() * 1000), c: c.slice(0, 60), a: Math.round(a * 100) / 100, cur: F.cur, d: F.d || iso(new Date()), s: F.s, n: F.n.trim().slice(0, 80) });
    F.a = ""; F.n = ""; err = ""; save(); render();
  }
  function totals() {
    var rec = 0, pend = 0, miss = {}, by = {};
    P.filter(inM).forEach(function (x) { var r = rate(x.cur); if (!r) { miss[x.cur] = 1; return; } var e = net(x) * r; if (x.s === "paid") rec += e; else pend += e; });
    P.forEach(function (x) { if (x.s !== "pending") return; var r = rate(x.cur), k = x.c; by[k] = by[k] || { e: 0, o: {} }; by[k].o[x.cur] = (by[k].o[x.cur] || 0) + net(x); if (r) by[k].e += net(x) * r; });
    return { rec: rec, pend: pend, miss: Object.keys(miss), by: by };
  }
  function summary(t) {
    var L = [mlabel(M), "", T.rec + ": " + f(t.rec) + " " + BASE, T.pend + ": " + f(t.pend) + " " + BASE];
    var taxedSum = 0; P.filter(inM).forEach(function (x) { if (!taxed(x)) return; var r = rate(x.cur); if (r) taxedSum += (x.a - net(x)) * r; });
    if (taxedSum > 0) { L.push(T.grossSum + ": " + f(t.rec + t.pend + taxedSum) + " " + BASE); L.push(T.netSum + ": " + f(t.rec + t.pend) + " " + BASE); }
    var names = Object.keys(t.by); if (names.length) { L.push("", T.owe + ":"); names.forEach(function (k) { L.push("- " + k + ": " + Object.keys(t.by[k].o).map(function (c) { return f(t.by[k].o[c]) + " " + c; }).join(" + ")); }); }
    return L.join("\n");
  }
  function csv() {
    var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
    return "\ufeff" + ["date,client,amount,currency,status,note"].concat(P.filter(inM).map(function (x) { return [x.d, q(x.c), x.a, x.cur, x.s, q(x.n || "")].join(","); })).join("\n");
  }
  function dl(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function backup() {
    return { format: "mk-income-backup", version: 1, exportedAt: new Date().toISOString(), payments: P, rates: R };
  }
  function validateBackup(text) {
    var o = JSON.parse(text), bad = function () { throw new Error("Invalid backup"); };
    function obj(x) { return x && typeof x === "object" && !Array.isArray(x); }
    function safe(k) { return k !== "__proto__" && k !== "constructor" && k !== "prototype"; }
    function str(x, max) { return typeof x === "string" && x.length <= max; }
    if (!obj(o) || o.format !== "mk-income-backup" || o.version !== 1 || !Array.isArray(o.payments) || o.payments.length > 10000 || !obj(o.rates)) bad();
    var ids = Object.create(null);
    var payments = o.payments.map(function (x) {
      if (!obj(x) || !str(x.id, 100) || !x.id || ids[x.id] || !str(x.c, 60) || !x.c.trim() || !safe(x.c) || typeof x.a !== "number" || !isFinite(x.a) || x.a <= 0 || !str(x.cur, 8) || !x.cur || !safe(x.cur) || !str(x.d, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(x.d) || (x.s !== "paid" && x.s !== "pending") || (x.n != null && !str(x.n, 80))) bad();
      var date = new Date(x.d + "T12:00:00Z"); if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== x.d) bad();
      ids[x.id] = true;
      var r2 = { id: x.id, c: x.c, a: x.a, cur: x.cur, d: x.d, s: x.s, n: x.n || "" };
      if (typeof x.nt === "number" && isFinite(x.nt) && x.nt > 0 && x.nt <= x.a) r2.nt = x.nt;
      if (typeof x.tx === "number" && isFinite(x.tx) && x.tx > 0 && x.tx < 100) r2.tx = x.tx; if (x.src === "plan") { r2.src = "plan"; if (str(x.k, 160)) r2.k = x.k; } return r2;
    });
    var rates = Object.create(null), keys = Object.keys(o.rates); if (keys.length > 100) bad();
    keys.forEach(function (k) {
      var v = o.rates[k];
      if (!safe(k) || !k || k.length > 8 || (typeof v !== "number" && typeof v !== "string")) bad();
      if (v !== "" && (!/^\d+(?:[.,]\d+)?$/.test(String(v)) || !isFinite(Number(String(v).replace(",", "."))) || Number(String(v).replace(",", ".")) < 0)) bad();
      rates[k] = v;
    });
    return { payments: payments, rates: rates };
  }
  function backupUI() {
    var b = el("section", "pc-c"); b.id = "incomeBackup"; b.appendChild(el("h2", "", B.title)); b.appendChild(el("p", "pc-pn", B.hint));
    var down = el("button", "pc-t", B.download); down.type = "button"; down.onclick = function () { dl("income-backup-" + iso(new Date()) + ".json", JSON.stringify(backup(), null, 2), "application/json"); }; b.appendChild(down);
    var label = el("label", "pc-t"); label.style.cssText = "position:relative;display:inline-flex;align-items:center;justify-content:center;margin-top:16px;cursor:pointer;overflow:hidden"; label.appendChild(el("span", "", B.choose));
    var input = el("input"); input.type = "file"; input.accept = ".json,application/json"; input.id = "incomeRestoreFile"; input.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer"; label.appendChild(input); b.appendChild(label);
    var stage = el("div"), result = el("p", "pc-pn"); result.setAttribute("role", "status"); b.appendChild(stage); b.appendChild(result);
    var generation = 0;
    input.onchange = function () {
      var token = ++generation; stage.textContent = ""; result.textContent = "";
      var file = input.files[0]; if (!file) return;
      if (file.size > 5000000) { result.textContent = B.invalid; return; }
      var reader = new FileReader();
      reader.onerror = function () { if (token === generation) result.textContent = B.invalid; };
      reader.onload = function () {
        if (token !== generation) return;
        var data; try { data = validateBackup(String(reader.result)); } catch (e) { result.textContent = B.invalid; return; }
        stage.appendChild(el("p", "", B.preview));
        stage.appendChild(el("p", "", B.payments + ": " + data.payments.length + " · " + B.rates + ": " + Object.keys(data.rates).length));
        stage.appendChild(el("p", "pc-pn", B.current + ": " + P.length + " / " + Object.keys(R).length));
        var lab = el("label"), check = el("input"); check.type = "checkbox"; check.id = "incomeRestoreAgree"; lab.style.cssText = "display:flex;gap:10px;align-items:flex-start;margin:14px 0"; check.style.cssText = "width:20px;height:20px;flex-shrink:0"; lab.appendChild(check); lab.appendChild(el("span", "", B.agree)); stage.appendChild(lab);
        var replace = el("button", "pc-t", B.replace); replace.type = "button"; replace.id = "incomeRestoreCommit"; replace.disabled = true; check.onchange = function () { replace.disabled = !check.checked; };
        replace.onclick = function () {
          if (!check.checked || !confirm(B.confirm)) return;
          var oldP, oldR;
          try {
            oldP = localStorage.getItem(KEY); oldR = localStorage.getItem(RK);
            localStorage.setItem(KEY, JSON.stringify(data.payments)); localStorage.setItem(RK, JSON.stringify(data.rates));
          } catch (e) {
            try { if (oldP != null) localStorage.setItem(KEY, oldP); else localStorage.removeItem(KEY); if (oldR != null) localStorage.setItem(RK, oldR); else localStorage.removeItem(RK); } catch (ignored) {}
            result.textContent = B.failed; return;
          }
          P = data.payments; R = data.rates; CUR = CUR0.slice(); P.forEach(function (x) { if (CUR.indexOf(x.cur) < 0) CUR.push(x.cur); });
          render(); var msg = el("p", "pc-pn", B.done); msg.setAttribute("role", "status"); document.getElementById("incomeBackup").appendChild(msg);
        };
        stage.appendChild(replace);
      };
      reader.readAsText(file);
    };
    return b;
  }
  function render() {
    root.textContent = ""; var box = el("div", "pc-c"), g = el("div", "mg-in");
    [["c", "text", T.client], ["a", "number", T.amount], ["cur", "select", T.cur], ["d", "date", T.date], ["s", "select", T.status], ["n", "text", T.note]].forEach(function (k) { g.appendChild(field(k[2], k[0], k[1])); });
    box.appendChild(g); var ab = el("button", "pc-cta", T.add); ab.type = "button"; ab.style.marginTop = "12px"; ab.onclick = add; box.appendChild(ab);
    if (err) { var e = el("p", "mg-msg bad", err); e.setAttribute("role", "alert"); box.appendChild(e); }
    box.appendChild(el("p", "pc-pn", T.priv)); root.appendChild(box);
    var used = {}; P.forEach(function (x) { if (x.cur !== BASE) used[x.cur] = 1; });
    var ukeys = Object.keys(used);
    var rb = el("div", "pc-c"); rb.appendChild(el("h2", "", en ? "Exchange rates to " + BASE + " (you type them)" : "أسعار التحويل إلى " + BASE + " (تكتبها أنت)"));
    var bg = el("div", "mg-in"), bl = el("label", "ql-f");
    bl.appendChild(el("span", "", en ? "The currency the totals are in" : "العملة اللي الإجماليات بيها"));
    var bsel = el("select"); BASES.forEach(function (c) { var o = el("option", "", c); o.value = c; if (c === BASE) o.selected = true; bsel.appendChild(o); });
    bsel.onchange = function () { BASE = bsel.value; try { localStorage.setItem(BK, BASE); } catch (e) {} render(); };
    bl.appendChild(bsel); bg.appendChild(bl); rb.appendChild(bg);
    rb.appendChild(el("p", "pc-pn", en ? "How many " + BASE + " is 1 unit. Type the rate you actually got." : "الوحدة بكام " + BASE + "؟ اكتب السعر اللي حصلت عليه فعلاً."));
    if (ukeys.length) {
      var rg = el("div", "mg-in");
      ukeys.forEach(function (c) { var w = el("label", "ql-f"); w.appendChild(el("span", "", "1 " + c + " = ? " + BASE)); var i = el("input"); i.type = "number"; i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; i.value = R[c] || ""; i.oninput = function () { R[c] = i.value; save(); upd(); }; w.appendChild(i); rg.appendChild(w); });
      rb.appendChild(rg);
    }
    root.appendChild(rb);
    var out = el("div", "pc-c"); root.appendChild(out);
    function upd() {
      out.textContent = "";
      var sel = el("select"); months().concat(["all"]).forEach(function (m) { var o = el("option", "", mlabel(m)); o.value = m; sel.appendChild(o); }); sel.value = M; sel.onchange = function () { M = sel.value; upd(); };
      var top = el("div", "pc-row"); top.style.marginTop = "0";
      var lw = el("label", "ql-f"); lw.style.minWidth = "230px"; lw.style.flex = "0 1 320px"; lw.appendChild(el("span", "", T.month)); lw.appendChild(sel); top.appendChild(lw); out.appendChild(top);
      var t = totals();
      out.appendChild(el("p", "pc-pn", en ? "Every total on this page is in " + BASE + "." : "كل الإجماليات في الصفحة دي بـ " + BASE + "."));
      var grid = el("div", "mg-grid");
      var t1 = el("div", "mg-c"); t1.appendChild(el("small", "", T.rec)); t1.appendChild(el("b", "", f(t.rec) + " " + BASE)); grid.appendChild(t1);
      var t2 = el("div", "mg-c"); t2.appendChild(el("small", "", T.pend)); t2.appendChild(el("b", "", f(t.pend) + " " + BASE)); grid.appendChild(t2);
      out.appendChild(grid);
      var od = [], tnow = new Date();
      P.forEach(function (x) { if (x.s !== "pending") return; var dd = new Date(x.d + "T00:00:00"); var days = Math.floor((tnow - dd) / 86400000); if (days >= 14) od.push({ x: x, days: days }); });
      if (od.length) {
        od.sort(function (a, b) { return b.days - a.days; });
        var ob = el("div", "pc-smart warn");
        if (en) ob.appendChild(el("span", "", "Late: " + od.slice(0, 3).map(function (o) { return o.x.c + " (" + daysWord(o.days) + ")"; }).join(" · ") + (od.length > 3 ? " +" + (od.length - 3) : "")));
        else {
          ob.appendChild(el("span", "", "متأخر:"));
          od.slice(0, 3).forEach(function (o) { var ln = el("span", "inc-late-i", o.x.c + " · " + daysWord(o.days)); ln.setAttribute("dir", "auto"); ob.appendChild(ln); });
          if (od.length > 3) ob.appendChild(el("span", "inc-late-i", "+" + (od.length - 3)));
        }
        if (window.BZP && BZP.sendData) {
          var rem = el("button", "pc-t", en ? "Send a payment reminder" : "أرسل تذكير سداد"); rem.type = "button"; rem.style.marginTop = "10px";
          rem.onclick = function () { var o0 = od[0].x; BZP.sendData("late-fee", { t: "late", c: o0.c, amt: o0.a, u: o0.cur, due: o0.d }); };
          ob.appendChild(rem);
        }
        out.appendChild(ob);
      }
      var chm = months().filter(function (m) { return m !== "all"; }).slice(0, 6).reverse();
      if (P.length) {
        var ser = chm.map(function (m) { var rec = 0, pend = 0; P.forEach(function (x) { if (x.d.slice(0, 7) !== m) return; var r = rate(x.cur); if (!r) return; if (x.s === "paid") rec += net(x) * r; else pend += net(x) * r; }); return { m: m, rec: rec, pend: pend }; });
        var mx = 0; ser.forEach(function (z) { if (z.rec + z.pend > mx) mx = z.rec + z.pend; }); if (mx <= 0) mx = 1;
        var ch = el("div", "tk-chart"), cx = el("div", "tk-chart-x");
        ser.forEach(function (z) {
          var col = el("div", "tk-chart-c"); col.title = mlabel(z.m) + " - " + f(z.rec) + " " + BASE + (z.pend ? " + " + f(z.pend) + " " + T.pend : "");
          var bar = el("div", "tk-chart-bar"), p1 = el("i", "p"), p2 = el("i", "r");
          p1.style.height = Math.round(z.pend / mx * 100) + "%"; p2.style.height = Math.round(z.rec / mx * 100) + "%";
          bar.appendChild(p1); bar.appendChild(p2); col.appendChild(bar); ch.appendChild(col);
          cx.appendChild(el("span", "", new Date(+z.m.slice(0, 4), +z.m.slice(5, 7) - 1, 1).toLocaleDateString(T.lc, { month: "short" })));
        });
        out.appendChild(el("h2", "", en ? "Received by month" : "المستلم حسب الشهر"));
        out.appendChild(ch); out.appendChild(cx);
        var lg = el("div", "tk-leg"), l1 = el("span"), l2 = el("span"); l1.appendChild(el("i", "r")); l1.appendChild(document.createTextNode(en ? "Received" : "المستلم")); l2.appendChild(el("i", "p")); l2.appendChild(document.createTextNode(en ? "Still owed" : "لم يُدفع بعد")); lg.appendChild(l1); lg.appendChild(l2); out.appendChild(lg);
      }
      if (t.miss.length) out.appendChild(el("p", "mg-msg bad", T.norate + " (" + t.miss.join(", ") + ")"));
      out.appendChild(el("h2", "", T.owe));
      var names = Object.keys(t.by);
      if (!names.length) out.appendChild(el("p", "pc-pn", T.noOwe));
      else { var ot = el("table", "ps-t"), oh = el("tr"); [T.clientCol, T.amount, T.inEgp].forEach(function (h) { oh.appendChild(el("th", "", h)); }); ot.appendChild(oh);
        names.forEach(function (k) { var tr = el("tr"); tr.appendChild(el("td", "", k)); tr.appendChild(el("td", "", Object.keys(t.by[k].o).map(function (c) { return f(t.by[k].o[c]) + " " + c; }).join(" + "))); tr.appendChild(el("td", "", t.by[k].e ? f(t.by[k].e) : "-")); ot.appendChild(tr); }); out.appendChild(ot); }
      out.appendChild(el("h2", "", T.list));
      var rows = P.filter(inM).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
      var planKeys = {}; P.forEach(function (y) { if (y.src === "plan") planKeys[(y.c || "") + "|" + (y.d || "")] = 1; });
      function dupWarn(x) { return x.src !== "plan" && planKeys[(x.c || "") + "|" + (x.d || "")]; }
      function acts(x, host) {
        var m = el("button", "pc-t", x.s === "paid" ? T.unmark : T.mark); m.type = "button"; m.onclick = function () { x.s = x.s === "paid" ? "pending" : "paid"; save(); upd(); };
        var d = el("button", "pc-t", T.del); d.type = "button"; d.onclick = function () { if (confirm(T.conf)) { P = P.filter(function (y) { return y !== x; }); save(); render(); } };
        host.appendChild(m); host.appendChild(d);
      }
      var narrow = !!(window.matchMedia && window.matchMedia("(max-width: 560px)").matches);
      if (!rows.length) out.appendChild(el("p", "pc-pn", T.none));
      else if (narrow) {
        var lst = el("div", "inc-list");
        rows.forEach(function (x) {
          var card = el("div", "inc-item");
          var top = el("div", "inc-item-top");
          top.appendChild(el("b", "", x.c));
          top.appendChild(el("span", "inc-item-amt", f(x.a) + " " + x.cur));
          if (taxed(x)) card.appendChild(el("small", "inc-src", T.netLbl + ": " + f(net(x)) + " " + x.cur));
          card.appendChild(top);
          if (x.n) card.appendChild(el("p", "inc-item-n", x.n));
          if (x.src === "plan") card.appendChild(el("small", "inc-src", T.fromPlan));
          if (dupWarn(x)) card.appendChild(el("small", "inc-dup", T.dupNote));
          var meta = el("div", "inc-item-m");
          meta.appendChild(el("span", "", x.d));
          meta.appendChild(el("span", "inc-item-st" + (x.s === "paid" ? " ok" : ""), x.s === "paid" ? T.paid : T.pending));
          card.appendChild(meta);
          var row = el("div", "inc-item-a"); acts(x, row); card.appendChild(row);
          lst.appendChild(card);
        });
        out.appendChild(lst);
      } else {
        var tb = el("table", "ps-t"), th = el("tr"); [T.date, T.clientCol, T.amount, T.status, ""].forEach(function (h) { th.appendChild(el("th", "", h)); }); tb.appendChild(th);
        rows.forEach(function (x) { var tr = el("tr"); tr.appendChild(el("td", "", x.d)); var ctd = el("td", "", x.c + (x.n ? " (" + x.n + ")" : "")); if (x.src === "plan") { var tg = el("small", "inc-src", T.fromPlan); ctd.appendChild(tg); } tr.appendChild(ctd); var atd = el("td", "", f(x.a) + " " + x.cur); if (taxed(x)) atd.appendChild(el("small", "inc-src", T.netLbl + ": " + f(net(x)))); if (dupWarn(x)) atd.appendChild(el("small", "inc-dup", T.dupNote)); tr.appendChild(atd); tr.appendChild(el("td", "", x.s === "paid" ? T.paid : T.pending));
          var td = el("td"); acts(x, td); tr.appendChild(td); tb.appendChild(tr); });
        var wrap = el("div"); wrap.style.overflowX = "auto"; wrap.appendChild(tb); out.appendChild(wrap);
      }
      var bt = el("div", "ps-btns"), c = el("button", "pc-t", T.copy); c.type = "button";
      c.onclick = function () { var s = summary(totals()), done = function () { c.textContent = T.copied; setTimeout(function () { c.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(s).then(done, done); else { var ta = el("textarea"); ta.value = s; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); } };
      var d2 = el("button", "pc-t", T.csv); d2.type = "button"; d2.onclick = function () { dl("income-" + M + ".csv", csv(), "text/csv;charset=utf-8"); };
      bt.appendChild(c); bt.appendChild(d2); out.appendChild(bt);
    }
    upd();
    root.appendChild(backupUI());
  }
  render();
})();
