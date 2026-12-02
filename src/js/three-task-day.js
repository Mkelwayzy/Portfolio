(function () {
  var root = document.getElementById("t3"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en", KEY = "mk_t3_v1";
  var T = en ? { ph: "Task ", add: "Add", del: "Remove", full: "Three tasks is the limit. Finish one or remove one to make room.", prog: function (d) { return d + " of 3 done"; }, all: "All done. Well played.", streak: function (n) { return n + (n === 1 ? " day" : " days") + " in a row with all tasks done"; }, carry: "Carry over from yesterday", empty: "Add up to three tasks for today.", tip: "Tip: put the most important task first and do it before checking messages.", today: "Today" }
    : { ph: "المهمة ", add: "أضف", del: "إزالة", full: "ثلاث مهام هي الحد. أنجز مهمة أو أزل واحدة لتفسح مكاناً.", prog: function (d) { return "أنجزت " + d + " من 3"; }, all: "أنجزت كل مهامك. أحسنت.", streak: function (n) { return n + " أيام متتالية أنجزت فيها كل المهام"; }, carry: "انقل المتبقي من أمس", empty: "أضف حتى ثلاث مهام لليوم.", tip: "نصيحة: ضع الأهم أولاً وأنجزه قبل قراءة الرسائل.", today: "اليوم" };
  function dk(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var now = new Date(), TD = dk(now), D = {}; try { D = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { D = {}; }
  if (!D.days) D = { days: {} };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function cur() { return D.days[TD] || (D.days[TD] = []); }
  function streak() { var n = 0, d = new Date(now), first = true; for (var i = 0; i < 400; i++) { var l = D.days[dk(d)], ok = l && l.length === 3 && l.every(function (t) { return t.d; }); if (ok) n++; else if (!(first && true)) break; first = false; d.setDate(d.getDate() - 1); } return n; }
  var box = el("div", "pc-c"), ul = el("ul", "t3-l"), top = el("div"), inp = el("input"), msg = el("p", "pc-pn"), f = el("div", "mg-in"), carry = el("button", "pc-t", T.carry);
  inp.type = "text"; inp.maxLength = 80; inp.placeholder = T.ph + "1"; var lab = el("label", "ql-f"); lab.appendChild(el("span", "", T.today)); lab.appendChild(inp); f.appendChild(lab);
  var ab = el("button", "pc-cta", T.add); ab.type = "button"; carry.type = "button"; var acts = el("div", "pc-acts"); acts.appendChild(ab); acts.appendChild(carry);
  function addT(txt) { var l = cur(); if (l.length >= 3 || !txt.trim()) return; l.push({ t: txt.trim(), d: 0 }); save(); draw(); }
  ab.onclick = function () { if (cur().length >= 3) { msg.textContent = T.full; return; } addT(inp.value); inp.value = ""; };
  inp.onkeydown = function (e) { if (e.key === "Enter") ab.onclick(); };
  carry.onclick = function () { var y = new Date(now); y.setDate(y.getDate() - 1); var prev = D.days[dk(y)] || []; prev.filter(function (t) { return !t.d; }).forEach(function (t) { addT(t.t); }); carry.style.display = "none"; };
  box.appendChild(f); box.appendChild(acts); box.appendChild(msg); box.appendChild(top); box.appendChild(ul); box.appendChild(el("p", "pc-pn", T.tip)); root.appendChild(box);
  function draw() {
    var l = cur(); ul.textContent = ""; top.textContent = ""; msg.textContent = l.length ? "" : T.empty; inp.placeholder = T.ph + Math.min(3, l.length + 1); inp.disabled = ab.disabled = l.length >= 3;
    var y = new Date(now); y.setDate(y.getDate() - 1); var prev = D.days[dk(y)] || []; carry.style.display = !l.length && prev.some(function (t) { return !t.d; }) ? "" : "none";
    l.forEach(function (t, i) { var li = el("li", t.d ? "done" : ""), c = el("input"); c.type = "checkbox"; c.checked = !!t.d; c.onchange = function () { t.d = c.checked ? 1 : 0; save(); draw(); }; li.appendChild(c); li.appendChild(el("span", "", t.t)); var b = el("button", "", "×"); b.type = "button"; b.setAttribute("aria-label", T.del); b.onclick = function () { l.splice(i, 1); save(); draw(); }; li.appendChild(b); ul.appendChild(li); });
    var dn = l.filter(function (t) { return t.d; }).length; if (l.length) { var pr = el("div", "t3-pr"), i = el("i"); i.style.width = Math.round(dn / 3 * 100) + "%"; pr.appendChild(i); top.appendChild(pr); top.appendChild(el("p", "t3-s", dn === 3 ? T.all : T.prog(dn))); }
    var s = streak(); if (s > 0) top.appendChild(el("p", "pc-pn", T.streak(s)));
  }
  draw();
})();
