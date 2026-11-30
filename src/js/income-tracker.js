(function () {
  var root = document.getElementById("inc"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_income_v1", RK = "mk_income_rates_v1";
  var T = en ? {
    client: "Client", amount: "Amount", cur: "Currency", date: "Date", status: "Status", note: "Note (optional)", paid: "Paid", pending: "Not paid yet", add: "Add payment",
    month: "Month", all: "All months", rates: "Exchange rates to EGP (you type them)", rateHint: "How many EGP is 1 unit. Type the rate you actually got.", inEgp: "In EGP",
    rec: "Received this month", pend: "Still owed this month", owe: "Who still owes you", none: "No payments yet. Add your first one above.", noOwe: "Nobody owes you anything.",
    mark: "Mark paid", unmark: "Mark unpaid", del: "Delete", need: "Enter a client name and an amount above zero.", norate: "Enter the rate for this currency to count it.", cnt: "Payments",
    copy: "Copy summary", copied: "Copied", csv: "Download CSV", priv: "Saved on this device only. No account, and the tool never handles money.", egp: "EGP", sumh: "Summary", tot: "Total", list: "Payments",
    clientCol: "Client", conf: "Delete this payment?", lc: "en-GB", fromPlan: "Added from your payment schedule"
  } : {
    client: "العميل", amount: "المبلغ", cur: "العملة", date: "التاريخ", status: "الحالة", note: "ملاحظة (اختياري)", paid: "مدفوع", pending: "لم يُدفع بعد", add: "أضف دفعة",
    month: "الشهر", all: "كل الشهور", rates: "أسعار التحويل إلى الجنيه (تكتبها أنت)", rateHint: "كم جنيهاً تساوي وحدة واحدة. اكتب السعر الذي حصلت عليه فعلاً.", inEgp: "بالجنيه",
    rec: "المستلم هذا الشهر", pend: "المتبقي عند العملاء هذا الشهر", owe: "من عليه فلوس لك", none: "لا توجد دفعات بعد. أضف أول دفعة بالأعلى.", noOwe: "لا أحد عليه مبلغ لك.",
    mark: "تم الدفع", unmark: "إلغاء الدفع", del: "حذف", need: "اكتب اسم العميل ومبلغاً أكبر من صفر.", norate: "اكتب سعر هذه العملة لتدخل في الحساب.", cnt: "عدد الدفعات",
    copy: "انسخ الملخص", copied: "تم النسخ", csv: "تحميل CSV", priv: "محفوظ على هذا الجهاز فقط. بلا حساب، والأداة لا تتعامل مع أي أموال.", egp: "جنيه", sumh: "الملخص", tot: "الإجمالي", list: "الدفعات",
    clientCol: "العميل", conf: "حذف هذه الدفعة؟", lc: "ar-EG-u-nu-latn", fromPlan: "أُضيفت من جدول الدفعات"
  };
  var CUR0 = ["EGP", "USD", "EUR", "SAR", "AED", "GBP"], CUR = CUR0.slice();
  function ld(k, d) { try { var o = JSON.parse(localStorage.getItem(k)); return o == null ? d : o; } catch (e) { return d; } }
  var P = ld(KEY, []); if (!Array.isArray(P)) P = []; var R = ld(RK, {}); if (!R || typeof R !== "object") R = {};
  P = P.filter(function (x) { return x && x.c && x.a > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.d); }).slice(0, 500);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function rate(c) { if (c === "EGP") return 1; var r = parseFloat(String(R[c] || "").replace(",", ".")); return isFinite(r) && r > 0 ? r : 0; }
  P.forEach(function (x) { if (CUR.indexOf(x.cur) < 0) CUR.push(x.cur); });
  var F = { c: "", a: "", cur: "EGP", d: iso(new Date()), s: "paid", n: "" }, M = iso(new Date()).slice(0, 7), err = "";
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
    P.filter(inM).forEach(function (x) { var r = rate(x.cur); if (!r) { miss[x.cur] = 1; return; } var e = x.a * r; if (x.s === "paid") rec += e; else pend += e; });
    P.forEach(function (x) { if (x.s !== "pending") return; var r = rate(x.cur), k = x.c; by[k] = by[k] || { e: 0, o: {} }; by[k].o[x.cur] = (by[k].o[x.cur] || 0) + x.a; if (r) by[k].e += x.a * r; });
    return { rec: rec, pend: pend, miss: Object.keys(miss), by: by };
  }
  function summary(t) {
    var L = [mlabel(M), "", T.rec + ": " + f(t.rec) + " " + T.egp, T.pend + ": " + f(t.pend) + " " + T.egp];
    var names = Object.keys(t.by); if (names.length) { L.push("", T.owe + ":"); names.forEach(function (k) { L.push("- " + k + ": " + Object.keys(t.by[k].o).map(function (c) { return f(t.by[k].o[c]) + " " + c; }).join(" + ")); }); }
    return L.join("\n");
  }
  function csv() {
    var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
    return "\ufeff" + ["date,client,amount,currency,status,note"].concat(P.filter(inM).map(function (x) { return [x.d, q(x.c), x.a, x.cur, x.s, q(x.n || "")].join(","); })).join("\n");
  }
  function dl(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function render() {
    root.textContent = ""; var box = el("div", "pc-c"), g = el("div", "mg-in");
    [["c", "text", T.client], ["a", "number", T.amount], ["cur", "select", T.cur], ["d", "date", T.date], ["s", "select", T.status], ["n", "text", T.note]].forEach(function (k) { g.appendChild(field(k[2], k[0], k[1])); });
    box.appendChild(g); var ab = el("button", "pc-cta", T.add); ab.type = "button"; ab.style.marginTop = "12px"; ab.onclick = add; box.appendChild(ab);
    if (err) { var e = el("p", "mg-msg bad", err); e.setAttribute("role", "alert"); box.appendChild(e); }
    box.appendChild(el("p", "pc-pn", T.priv)); root.appendChild(box);
    var used = {}; P.forEach(function (x) { if (x.cur !== "EGP") used[x.cur] = 1; });
    var ukeys = Object.keys(used);
    if (ukeys.length) {
      var rb = el("div", "pc-c"); rb.appendChild(el("h2", "", T.rates)); rb.appendChild(el("p", "pc-pn", T.rateHint)); var rg = el("div", "mg-in");
      ukeys.forEach(function (c) { var w = el("label", "ql-f"); w.appendChild(el("span", "", "1 " + c + " = ? " + T.egp)); var i = el("input"); i.type = "number"; i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; i.value = R[c] || ""; i.oninput = function () { R[c] = i.value; save(); upd(); }; w.appendChild(i); rg.appendChild(w); });
      rb.appendChild(rg); root.appendChild(rb);
    }
    var out = el("div", "pc-c"); root.appendChild(out);
    function upd() {
      out.textContent = "";
      var sel = el("select"); months().concat(["all"]).forEach(function (m) { var o = el("option", "", mlabel(m)); o.value = m; sel.appendChild(o); }); sel.value = M; sel.onchange = function () { M = sel.value; upd(); };
      var lw = el("label", "ql-f"); lw.appendChild(el("span", "", T.month)); lw.appendChild(sel); out.appendChild(lw);
      var t = totals();
      var st = el("div", "ps-btns"); st.appendChild(el("p", "", T.rec + ": " + f(t.rec) + " " + T.egp)); st.appendChild(el("p", "", T.pend + ": " + f(t.pend) + " " + T.egp)); st.style.flexDirection = "column"; st.style.alignItems = "flex-start";
      st.firstChild.style.fontWeight = "700"; out.appendChild(st);
      if (t.miss.length) out.appendChild(el("p", "mg-msg bad", T.norate + " (" + t.miss.join(", ") + ")"));
      out.appendChild(el("h2", "", T.owe));
      var names = Object.keys(t.by);
      if (!names.length) out.appendChild(el("p", "pc-pn", T.noOwe));
      else { var ot = el("table", "ps-t"), oh = el("tr"); [T.clientCol, T.amount, T.inEgp].forEach(function (h) { oh.appendChild(el("th", "", h)); }); ot.appendChild(oh);
        names.forEach(function (k) { var tr = el("tr"); tr.appendChild(el("td", "", k)); tr.appendChild(el("td", "", Object.keys(t.by[k].o).map(function (c) { return f(t.by[k].o[c]) + " " + c; }).join(" + "))); tr.appendChild(el("td", "", t.by[k].e ? f(t.by[k].e) : "-")); ot.appendChild(tr); }); out.appendChild(ot); }
      out.appendChild(el("h2", "", T.list));
      var rows = P.filter(inM).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
      if (!rows.length) out.appendChild(el("p", "pc-pn", T.none));
      else { var tb = el("table", "ps-t"), th = el("tr"); [T.date, T.clientCol, T.amount, T.status, ""].forEach(function (h) { th.appendChild(el("th", "", h)); }); tb.appendChild(th);
        rows.forEach(function (x) { var tr = el("tr"); tr.appendChild(el("td", "", x.d)); tr.appendChild(el("td", "", x.c + (x.n ? " (" + x.n + ")" : ""))); tr.appendChild(el("td", "", f(x.a) + " " + x.cur)); tr.appendChild(el("td", "", x.s === "paid" ? T.paid : T.pending));
          var td = el("td"), m = el("button", "pc-t", x.s === "paid" ? T.unmark : T.mark); m.type = "button"; m.onclick = function () { x.s = x.s === "paid" ? "pending" : "paid"; save(); upd(); };
          var d = el("button", "pc-t", T.del); d.type = "button"; d.onclick = function () { if (confirm(T.conf)) { P = P.filter(function (y) { return y !== x; }); save(); render(); } };
          td.appendChild(m); td.appendChild(d); tr.appendChild(td); tb.appendChild(tr); });
        var wrap = el("div"); wrap.style.overflowX = "auto"; wrap.appendChild(tb); out.appendChild(wrap); }
      var bt = el("div", "ps-btns"), c = el("button", "pc-t", T.copy); c.type = "button";
      c.onclick = function () { var s = summary(totals()), done = function () { c.textContent = T.copied; setTimeout(function () { c.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(s).then(done, done); else { var ta = el("textarea"); ta.value = s; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); } };
      var d2 = el("button", "pc-t", T.csv); d2.type = "button"; d2.onclick = function () { dl("income-" + M + ".csv", csv(), "text/csv;charset=utf-8"); };
      bt.appendChild(c); bt.appendChild(d2); out.appendChild(bt);
    }
    upd();
  }
  render();
})();
