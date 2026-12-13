(function () {
  var root = document.getElementById("rv"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_revcount_v1";
  var T = en ? {
    name: "Project name", client: "Client name", inc: "Agreed revision rounds", fee: "Price per extra round", cur: "Currency", add: "Add project", round: "Add round", undo: "Undo round", del: "Delete", conf: "Delete this project?",
    left: "rounds left", extra: "extra rounds", cost: "Extra cost", none: "No projects yet. Add one above.", copy: "Copy message", copied: "Copied", noname: "Project", ph: "e.g. Logo for Acme", used: "Used",
    tip: "Tip: write the number of rounds in your quote and define a round as one consolidated batch of feedback. Price the extra round with your real hourly rate.", href: "/en/hourly-rate/", rel: "Check your real hourly rate", bill: "Invoice the extra rounds",
    msg: function (c, p, i, e, fee, cur) { return "Hi" + (c ? " " + c : "") + ",\n\nThanks for the feedback on " + p + ". Just a friendly note: our agreement included " + cInc(i) + ", and we are now on round " + (i + e) + ". " + (fee > 0 ? "Each additional round is " + fee + " " + cur + ". " : "") + "Let me know if you would like me to continue with the next round, or if you want to group the remaining notes into one batch.\n\nThank you!"; }
  } : {
    name: "اسم المشروع", client: "اسم العميل", inc: "جولات التعديل المتفق عليها", fee: "سعر الجولة الإضافية", cur: "العملة", add: "أضف مشروعاً", round: "أضف جولة", undo: "تراجع عن جولة", del: "حذف", conf: "حذف هذا المشروع؟",
    left: "جولات متبقية", extra: "جولات إضافية", cost: "تكلفة الإضافي", none: "لا توجد مشاريع بعد. أضف مشروعاً بالأعلى.", copy: "انسخ الرسالة", copied: "تم النسخ", noname: "مشروع", ph: "مثال: شعار شركة النور", used: "الجولات المستخدمة",
    tip: "نصيحة: اكتب عدد الجولات في عرض السعر وعرّف الجولة بأنها دفعة ملاحظات واحدة مجمّعة. وسعّر الجولة الإضافية بسعر ساعتك الحقيقي.", href: "/hourly-rate/", rel: "افحص سعر ساعتك الحقيقي", bill: "فوتر الجولات الزيادة",
    msg: function (c, p, i, e, fee, cur) { return "أهلاً" + (c ? " " + c : "") + "،\n\nشكراً على ملاحظاتك على " + p + ". للتذكير فقط: اتفاقنا يشمل " + cInc(i) + "، وهذه الجولة رقم " + (i + e) + ". " + (fee > 0 ? "الجولة الإضافية بـ " + fee + " " + cur + ". " : "") + "عرّفني لو تحب أكمل بالجولة التالية، أو تجمّع باقي الملاحظات في دفعة واحدة.\n\nشكراً لك!"; }
  };
  var P = []; try { P = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(P)) P = []; } catch (e) { P = []; }
  function arN(n, one, two, pl, sg) { if (n === 1) return one; if (n === 2) return two; return n + " " + (n >= 3 && n <= 10 ? pl : sg); }
  function cExtra(n) { return en ? n + (n === 1 ? " extra round" : " extra rounds") : (n === 0 ? "0 جولات إضافية" : arN(n, "جولة إضافية واحدة", "جولتان إضافيتان", "جولات إضافية", "جولة إضافية")); }
  function cLeft(n) { return en ? n + (n === 1 ? " round left" : " rounds left") : (n === 0 ? "0 جولات متبقية" : arN(n, "جولة واحدة متبقية", "جولتان متبقيتان", "جولات متبقية", "جولة متبقية")); }
  function cInc(n) { return en ? n + " revision round" + (n === 1 ? "" : "s") : (n === 0 ? "0 جولات تعديل" : arN(n, "جولة تعديل واحدة", "جولتا تعديل", "جولات تعديل", "جولة تعديل")); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function num(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  function m(v, cur) { return (Math.round(v * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + cur; }
  var form = el("div", "pc-c"), g = el("div", "mg-in"), list = el("div"), vals = {};
  [["name", "text", ""], ["client", "text", ""], ["inc", "number", "2"], ["fee", "number", ""], ["cur", "text", "SAR"]].forEach(function (k) { var w = el("label", "ql-f"); w.appendChild(el("span", "", T[k[0]])); var i = el("input"); i.type = k[1]; i.value = k[2]; i.maxLength = 50; if (k[0] === "name") i.placeholder = T.ph; if (k[1] === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } vals[k[0]] = i; w.appendChild(i); g.appendChild(w); });
  var ab = el("button", "pc-t", T.add); ab.type = "button"; ab.style.marginTop = "10px";
  ab.onclick = function () { P.unshift({ id: Date.now(), name: vals.name.value.trim() || T.noname, client: vals.client.value.trim(), inc: Math.max(0, Math.round(num(vals.inc.value))), fee: num(vals.fee.value), cur: (vals.cur.value.trim() || "USD").slice(0, 8), used: 0 }); vals.name.value = ""; save(); draw(); };
  form.appendChild(g); form.appendChild(ab); root.appendChild(form); root.appendChild(list);
  var tp = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = T.href; tp.appendChild(a); root.appendChild(tp);
  function btn(l, c, fn) { var b = el("button", c || "", l); b.type = "button"; b.onclick = fn; return b; }
  function draw() {
    list.textContent = ""; if (!P.length) list.appendChild(el("p", "pc-pn", T.none));
    P.forEach(function (p) {
      var w = el("div", "rv-p"), over = p.used > p.inc, ex = Math.max(0, p.used - p.inc), left = Math.max(0, p.inc - p.used);
      w.appendChild(el("b", "", p.name + (p.client ? " - " + p.client : "")));
      var n = el("div", "rv-n" + (over ? " over" : ""), over ? cExtra(ex) : cLeft(left)); w.appendChild(n);
      var d = el("div", "rv-d"); for (var i = 0; i < Math.max(p.inc, p.used); i++) d.appendChild(el("i", i < p.inc ? (i < p.used ? "on" : "") : "x")); w.appendChild(d);
      w.appendChild(el("p", "pc-pn", T.used + ": " + p.used + " / " + p.inc + (p.fee > 0 && ex > 0 ? " | " + T.cost + ": " + m(ex * p.fee, p.cur) : "")));
      var bs = el("div", "rv-b"); bs.appendChild(btn(T.round, "go", function () { p.used++; save(); draw(); }));
      bs.appendChild(btn(T.undo, "", function () { p.used = Math.max(0, p.used - 1); save(); draw(); }));
      bs.appendChild(btn(T.del, "", function () { if (confirm(T.conf)) { P = P.filter(function (x) { return x !== p; }); save(); draw(); } }));
      w.appendChild(bs);
      if (over && p.fee > 0 && window.BZP && BZP.sendData) {
        var ib = btn(T.bill, "pc-t", function () {
          var howMany = en ? (ex + " extra round" + (ex === 1 ? "" : "s")) : (ex === 1 ? "جولة زيادة" : ex === 2 ? "جولتان زيادة" : ex <= 10 ? ex + " جولات زيادة" : ex + " جولة زيادة");
          var line = p.name + " (" + howMany + ") \u2014 " + Math.round(ex * p.fee * 100) / 100;
          BZP.sendData("invoice", { t: "bill", c: p.client || "", p: p.name || "", u: p.cur || "", line: line });
        }); ib.style.marginTop = "8px"; w.appendChild(ib);
      }
      if (over) { var pre = el("pre", "rv-m", T.msg(p.client, p.name, p.inc, ex, p.fee, p.cur)); pre.setAttribute("dir", "auto"); w.appendChild(pre); var cb = btn(T.copy, "pc-t", function () { var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, done); else done(); }); cb.style.marginTop = "8px"; w.appendChild(cb); }
      list.appendChild(w);
    });
  }
  draw();
})();
