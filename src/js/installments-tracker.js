(function () {
  var root = document.getElementById("it"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    name: "Item name", ph: "e.g. Phone installment", start: "First payment date", months: "Number of months", amt: "Monthly amount (optional)", cur: "Currency (optional)", add: "Add", note: "Everything is saved on this device only. No account, and the tool never handles money.",
    left: "payments left", paid: "paid", next: "Next payment", final: "Final payment", rem: "Remaining to pay", done: "Finished", dleft: "days to final payment", dnext: "days to next payment", today: "today", tomorrow: "tomorrow", rm: "Remove",
    empty: "No items yet. Add your first installment or subscription above.", need: "Enter a name, a start date and the number of months (1 to 360).", of: "of", sum: "Items", ends: "Ends", total: "Total remaining"
  } : {
    name: "اسم البند", ph: "مثال: قسط الموبايل", start: "تاريخ أول دفعة", months: "عدد الأشهر", amt: "المبلغ الشهري (اختياري)", cur: "العملة (اختياري)", add: "أضف", note: "كل شيء محفوظ على هذا الجهاز فقط. بلا حساب، والأداة لا تتعامل مع أي أموال.",
    left: "دفعات متبقية", paid: "مدفوع", next: "الدفعة القادمة", final: "آخر دفعة", rem: "المتبقي للدفع", done: "انتهى", dleft: "يوماً حتى آخر دفعة", dnext: "يوماً حتى الدفعة القادمة", today: "اليوم", tomorrow: "غداً", rm: "حذف",
    empty: "لا توجد بنود بعد. أضف أول قسط أو اشتراك بالأعلى.", need: "اكتب الاسم وتاريخ البداية وعدد الأشهر (من 1 إلى 360).", of: "من", sum: "البنود", ends: "ينتهي", total: "إجمالي المتبقي"
  };
  var KEY = "mk-inst-v1", items = load();
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(o)) return o.filter(function (x) { return x && x.n && /^\d{4}-\d{2}-\d{2}$/.test(x.s) && x.m >= 1; }).slice(0, 30); } catch (e) {} return []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function pd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addM(d, k) { var y = d.getFullYear(), m = d.getMonth() + k, dim = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(d.getDate(), dim)); }
  function days(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }
  function fd(d) { return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function num(n) { return n.toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: 2 }); }
  function calc(x) {
    var s = pd(x.s), now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate()), paid = 0;
    for (var k = 0; k < x.m; k++) if (addM(s, k) <= t) paid++;
    var fin = addM(s, x.m - 1), left = x.m - paid, next = left > 0 ? addM(s, paid) : null;
    return { paid: paid, left: left, fin: fin, next: next, dfin: days(t, fin), dnext: next ? days(t, next) : 0, rem: x.a ? left * x.a : 0 };
  }
  function dd(n) { if (n === 0) return T.today; if (n === 1) return T.tomorrow; if (en) return n + " days"; return n === 2 ? "يومان" : n <= 10 ? n + " أيام" : n + " يوماً"; }
  function leftTxt(n) { if (en) return n + (n === 1 ? " payment left" : " payments left"); return n === 1 ? "دفعة واحدة متبقية" : n === 2 ? "دفعتان متبقيتان" : n <= 10 ? n + " دفعات متبقية" : n + " دفعة متبقية"; }
  function paidTxt(p, m) { return en ? p + " of " + m + " paid" : "مدفوع " + p + " من " + m; }
  var form = { n: "", s: "", m: "", a: "", c: "" }, err = "";
  function field(label, key, type, ph, extra) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; i.value = form[key]; if (ph) i.placeholder = ph; i.maxLength = 40; if (extra) for (var k in extra) i.setAttribute(k, extra[k]); i.oninput = function () { form[key] = i.value; }; w.appendChild(i); return w; }
  function render() {
    root.textContent = "";
    var box = el("div", "pc-c"), grid = el("div", "mg-in");
    grid.appendChild(field(T.name, "n", "text", T.ph)); grid.appendChild(field(T.start, "s", "date")); grid.appendChild(field(T.months, "m", "number", "12", { min: "1", max: "360", inputmode: "numeric" }));
    grid.appendChild(field(T.amt, "a", "number", "", { min: "0", step: "any", inputmode: "decimal" })); grid.appendChild(field(T.cur, "c", "text", en ? "USD" : "ج.م"));
    box.appendChild(grid);
    var ab = el("button", "pc-cta", T.add); ab.type = "button"; ab.onclick = add; box.appendChild(ab);
    if (err) { var e = el("p", "pc-pn", err); e.setAttribute("role", "alert"); box.appendChild(e); }
    box.appendChild(el("p", "pc-pn", T.note)); root.appendChild(box);
    var list = el("div", "it-list");
    if (!items.length) { var es = el("div", "pc-c"); es.appendChild(el("p", "pc-pn", T.empty)); list.appendChild(es); }
    else {
      var rows = items.map(function (x, i) { return { x: x, i: i, c: calc(x) }; }).sort(function (a, b) { return (a.c.left === 0) - (b.c.left === 0) || a.c.fin - b.c.fin; }), tot = 0, cur = "";
      rows.forEach(function (r) { tot += r.c.rem; if (r.x.c) cur = r.x.c; });
      rows.forEach(function (r) {
        var x = r.x, c = r.c, card = el("div", "it-card" + (c.left === 0 ? " done" : "")), top = el("div", "it-top");
        top.appendChild(el("b", "", x.n)); var rm = el("button", "pc-lnk", T.rm); rm.type = "button"; rm.onclick = function () { items.splice(r.i, 1); save(); render(); }; top.appendChild(rm); card.appendChild(top);
        var bar = el("div", "it-bar"), fill = el("i"); fill.style.width = Math.round(100 * c.paid / x.m) + "%"; bar.appendChild(fill); card.appendChild(bar);
        card.appendChild(el("div", "it-line", paidTxt(c.paid, x.m) + " | " + (c.left === 0 ? T.done : leftTxt(c.left))));
        if (c.next) card.appendChild(el("div", "it-line", T.next + ": " + fd(c.next) + " (" + dd(c.dnext) + ")"));
        card.appendChild(el("div", "it-line", T.final + ": " + fd(c.fin) + (c.left ? " (" + dd(c.dfin) + ")" : "")));
        if (x.a && c.left) card.appendChild(el("div", "it-line", T.rem + ": " + num(c.rem) + (x.c ? " " + x.c : "")));
        list.appendChild(card);
      });
      if (tot) list.appendChild(el("p", "fs-tot", T.total + ": " + num(tot) + (cur ? " " + cur : "")));
    }
    root.appendChild(list);
  }
  function add() {
    var m = parseInt(form.m, 10); if (!form.n.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(form.s) || !(m >= 1 && m <= 360) || items.length >= 30) { err = T.need; render(); return; }
    var a = parseFloat(form.a); items.push({ n: form.n.trim().slice(0, 40), s: form.s, m: m, a: a > 0 ? a : 0, c: form.c.trim().slice(0, 8) }); save(); form = { n: "", s: "", m: "", a: "", c: form.c }; err = ""; render();
  }
  render();
})();
