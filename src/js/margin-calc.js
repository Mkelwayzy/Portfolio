(function () {
  var root = document.getElementById("mg"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    cost: "Cost price", price: "Selling price", disc: "Discount %", cur: "Currency", fee: "Fees % (payment, platform) - of the price after discount", minm: "Minimum margin I accept %", units: "Units to sell - optional", fixed: "Fixed costs - optional",
    rh: "Results", sp: "Price after discount", pr: "Profit per unit", mg: "Profit margin (of the price after discount)", mgs: "Margin", mk: "Markup on cost", be: "Break-even price", safe: "Lowest safe price", maxd: "Maximum safe discount (of the selling price)", bed: "Break-even discount (of the selling price)", tot: "Total profit (before fixed costs)", npr: "Net profit after fixed costs", beu: "Break-even units",
    loss: "Loss: after this discount you sell below cost.", low: "Margin is below your minimum. Keep the price at or above the lowest safe price.", ok: "Healthy: the margin is above your minimum.", nodisc: "Enter cost and price to see results.",
    ph: "Offer poster", pn: "The poster shows only public numbers (old price, new price, discount). Cost and profit never appear on it.", shop: "Shop name", prod: "Product name", note: "Extra line (e.g. offer ends Friday)", theme: "Style", th: ["Green", "Dark", "Orange"], dlp: "Download poster (PNG)", save: "You save", was: "Was", now: "Now", off: "OFF", dsub: "Discount and profit margin calculator at mkelwayzy.vercel.app", none: "-", hint: "Everything is calculated in your browser. Nothing is sent anywhere."
  } : {
    cost: "سعر التكلفة", price: "سعر البيع", disc: "نسبة الخصم %", cur: "العملة", fee: "رسوم % (دفع، منصة) - من السعر بعد الخصم", minm: "أقل هامش ربح أقبله %", units: "عدد الوحدات المتوقع بيعها - اختياري", fixed: "تكاليف ثابتة - اختياري",
    rh: "النتائج", sp: "السعر بعد الخصم", pr: "الربح للوحدة", mg: "هامش الربح (من السعر بعد الخصم)", mgs: "الهامش", mk: "نسبة الربح على التكلفة", be: "سعر التعادل", safe: "أقل سعر آمن", maxd: "أقصى خصم آمن (من سعر البيع)", bed: "خصم التعادل (من سعر البيع)", tot: "إجمالي الربح (قبل التكاليف الثابتة)", npr: "صافي الربح بعد التكاليف الثابتة", beu: "وحدات التعادل",
    loss: "خسارة: بعد هذا الخصم تبيع بأقل من التكلفة.", low: "الهامش أقل من الحد الذي حددته. أبقِ السعر عند أقل سعر آمن أو أعلى.", ok: "ممتاز: الهامش أعلى من الحد الأدنى الذي حددته.", nodisc: "أدخل التكلفة والسعر لتظهر النتائج.",
    ph: "بوستر العرض", pn: "البوستر يعرض أرقاماً عامة فقط (السعر القديم والجديد ونسبة الخصم). التكلفة والربح لا يظهران فيه.", shop: "اسم المتجر", prod: "اسم المنتج", note: "سطر إضافي (مثال: العرض ينتهي الجمعة)", theme: "الشكل", th: ["أخضر", "داكن", "برتقالي"], dlp: "تحميل البوستر (PNG)", save: "توفّر", was: "كان", now: "الآن", off: "خصم", dsub: "حاسبة خصم وهامش ربح على mkelwayzy.vercel.app", none: "-", hint: "كل الحسابات داخل متصفحك. لا يُرسل شيء لأي مكان."
  };
  var S = { cost: "", price: "", disc: "", cur: "SAR", fee: "", minm: "10", units: "", fixed: "", shop: "", prod: "", note: "", th: 0 };
  try { var sv = JSON.parse(localStorage.getItem("mk-margin-v1-" + (en ? "en" : "ar")) || "null"); if (sv) for (var k in S) if (sv[k] != null) S[k] = sv[k]; } catch (e) { }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : NaN; }
  function f(x, d) { if (!isFinite(x)) return T.none; var r = Math.round(x * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d); return r.toLocaleString("en-US", { maximumFractionDigits: d == null ? 2 : d }); }
  /* an amount is one left-to-right unit inside an Arabic sentence, or the currency jumps in front */
  function m2(x, cur) { var t = f(x) + " " + cur; return en ? t : "\u2066" + t + "\u2069"; }
  function m(x) { return isFinite(x) ? m2(x, S.cur) : T.none; }
  function calc() {
    var c = n(S.cost), p = n(S.price), d = n(S.disc) || 0, fee = (n(S.fee) || 0) / 100, mm = (isFinite(n(S.minm)) ? n(S.minm) : 0) / 100, u = n(S.units), fx = n(S.fixed);
    if (!(c >= 0) || !(p > 0)) return null;
    d = Math.min(Math.max(d, 0), 100); var sp = p * (1 - d / 100), net = sp * (1 - fee), pr = net - c, mg = sp > 0 ? pr / sp : NaN;
    var be = c / (1 - fee), safe = c / ((1 - fee) * (1 - mm)), bed = (1 - be / p) * 100, maxd = (1 - safe / p) * 100;
    return { sp: sp, pr: pr, mg: mg * 100, mk: c > 0 ? pr / c * 100 : NaN, be: be, safe: safe, maxd: maxd, bed: bed, tot: u > 0 ? pr * u : NaN, npr: u > 0 && fx > 0 ? pr * u - fx : NaN, beu: fx > 0 && pr > 0 ? Math.ceil(fx / pr) : NaN, d: d, p: p, mm: mm * 100 };
  }
  var cards = null, msg = null, cv = null, fonts = false;
  function save() { try { localStorage.setItem("mk-margin-v1-" + (en ? "en" : "ar"), JSON.stringify(S)); } catch (e) { } }
  function field(label, key, type) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type || "text"; if (type !== "text") { i.setAttribute("inputmode", "decimal"); i.step = "any"; } i.value = S[key]; i.maxLength = 60; i.oninput = function () { S[key] = i.value; save(); update(); }; w.appendChild(i); return w; }
  function update() {
    var r = calc(); cards.textContent = "";
    if (!r) { msg.textContent = T.nodisc; msg.className = "pc-pn"; drawPoster(); return; }
    var items = [["sp", m(r.sp)], ["pr", m(r.pr)], ["mg", f(r.mg, 1) + "%"], ["mk", f(r.mk, 1) + "%"], ["be", m(r.be)], ["safe", m(r.safe)], ["maxd", f(Math.max(r.maxd, 0), 1) + "%"], ["bed", f(Math.max(r.bed, 0), 1) + "%"]];
    if (isFinite(r.tot)) items.push(["tot", m(r.tot)]); if (isFinite(r.npr)) items.push(["npr", m(r.npr)]); if (isFinite(r.beu)) items.push(["beu", f(r.beu, 0)]);
    items.forEach(function (it) { var c = el("div", "mg-c"); c.appendChild(el("small", "", T[it[0]])); var b = el("b", "", it[1]); if ((it[0] === "pr" || it[0] === "mg") && r.pr < 0) b.className = "mg-neg"; if (it[0] === "npr" && r.npr < 0) b.className = "mg-neg"; c.appendChild(b); cards.appendChild(c); });
    var mw = el("div", "tk-meter"), mf = el("i"), mt = el("b");
    mf.style.width = Math.max(0, Math.min(100, r.mg)) + "%"; mt.style.insetInlineStart = Math.max(0, Math.min(99, r.mm)) + "%";
    mw.appendChild(mf); mw.appendChild(mt); mw.title = T.mg + ": " + f(r.mg, 1) + "% / " + f(r.mm, 1) + "%";
    var ml = el("div", "tk-leg"), m1 = el("span"), m2 = el("span"); m1.appendChild(el("i", "")); m1.appendChild(document.createTextNode(T.mgs + " " + f(r.mg, 1) + "%")); m2.appendChild(el("i", "p")); m2.appendChild(document.createTextNode(en ? "your minimum " + f(r.mm, 1) + "%" : "حدك الأدنى " + f(r.mm, 1) + "%")); ml.appendChild(m1); ml.appendChild(m2);
    var oldm = cards.parentNode.querySelector(".tk-meter"); if (oldm) oldm.parentNode.removeChild(oldm);
    var oldl = cards.parentNode.querySelector(".tk-leg"); if (oldl) oldl.parentNode.removeChild(oldl);
    cards.parentNode.insertBefore(mw, cards.nextSibling); cards.parentNode.insertBefore(ml, mw.nextSibling);
    msg.textContent = r.pr < 0 ? T.loss : r.mg < r.mm ? T.low : T.ok; msg.className = "mg-msg " + (r.pr < 0 ? "bad" : r.mg < r.mm ? "warn" : "good"); drawPoster();
  }
  var TH = [["#0e7a5a", "#ffffff", "#f5c542"], ["#111214", "#ffffff", "#22d3a0"], ["#e8590c", "#ffffff", "#fff3bf"]];
  function drawPoster() {
    var r = calc(), c = cv.getContext("2d"), th = TH[S.th], W = 1080, H = 1350, fam = en ? "'IBM Plex Sans','Segoe UI',sans-serif" : "'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif";
    c.clearRect(0, 0, W, H); c.fillStyle = th[0]; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.arc(en ? 980 : 100, 140, 300, 0, 7); c.fill(); c.beginPath(); c.arc(en ? 120 : 960, 1250, 240, 0, 7); c.fill();
    c.direction = en ? "ltr" : "rtl"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = th[1];
    function tx(s, y, size, w, col, mw) { c.font = w + " " + size + "px " + fam; c.fillStyle = col || th[1]; c.fillText(s, W / 2, y, mw || 940); }
    tx(S.shop || (en ? "Your shop" : "اسم متجرك"), 150, 56, 700);
    tx(S.prod || (en ? "Product name" : "اسم المنتج"), 270, 76, 700, th[1], 940);
    var d = r ? r.d : 0, p = r ? r.p : n(S.price), sp = r ? r.sp : NaN, cur = S.cur;
    c.fillStyle = th[2]; c.beginPath(); c.arc(W / 2, 560, 210, 0, 7); c.fill();
    tx(f(d, d % 1 ? 1 : 0) + "%", 590, 170, 800, th[0], 380); tx(T.off, 670, 60, 700, th[0], 300);
    var old = isFinite(p) ? f(p) + " " + cur : "", nw = isFinite(sp) ? f(sp) + " " + cur : "";
    tx(T.was, 900, 44, 400, "rgba(255,255,255,.8)"); c.font = "600 64px " + fam; var ow = c.measureText(old).width; tx(old, 975, 64, 600, "rgba(255,255,255,.85)"); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2 - ow / 2 - 10, 953); c.lineTo(W / 2 + ow / 2 + 10, 953); c.stroke();
    tx(T.now, 1060, 44, 400, "rgba(255,255,255,.8)"); tx(nw, 1160, 110, 800, th[2], 940);
    if (isFinite(p - sp) && d > 0) tx(T.save + " " + f(p - sp) + " " + cur, 1225, 40, 600);
    if (S.note) tx(S.note, 1285, 38, 500, "rgba(255,255,255,.9)");
    tx(T.dsub, 1330, 22, 400, "rgba(255,255,255,.55)");
  }
  function ensureFont() { if (fonts) return; fonts = true; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=" + (en ? "IBM+Plex+Sans" : "IBM+Plex+Sans+Arabic") + ":wght@400;500;600;700;800&display=swap"; document.head.appendChild(l); if (document.fonts && document.fonts.load) Promise.all(["400", "600", "700", "800"].map(function (w) { return document.fonts.load(w + " 40px " + (en ? "'IBM Plex Sans'" : "'IBM Plex Sans Arabic'"), en ? "Aa" : "أب"); })).then(drawPoster, function () { }); }
  var box = el("div", "pc-c"), g = el("div", "mg-in");
  ["cost", "price", "disc"].forEach(function (k) { g.appendChild(field(T[k], k, "number")); }); g.appendChild(field(T.cur, "cur", "text")); g.appendChild(field(T.fee, "fee", "number")); g.appendChild(field(T.minm, "minm", "number")); g.appendChild(field(T.units, "units", "number")); g.appendChild(field(T.fixed, "fixed", "number")); box.appendChild(g);
  box.appendChild(el("h2", "", T.rh)); msg = el("p", "pc-pn", T.nodisc); box.appendChild(msg); cards = el("div", "mg-grid"); box.appendChild(cards);
  box.appendChild(el("h2", "", T.ph)); box.appendChild(el("p", "pc-pn", T.pn));
  var g2 = el("div", "mg-in"); g2.appendChild(field(T.shop, "shop", "text")); g2.appendChild(field(T.prod, "prod", "text")); g2.appendChild(field(T.note, "note", "text")); box.appendChild(g2);
  var tr = el("div", "pc-row"); TH.forEach(function (c, i) { var b = el("button", "pc-t", T.th[i]); b.type = "button"; b.onclick = function () { S.th = i; save(); drawPoster(); tr.querySelectorAll("button").forEach(function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); x.className = "pc-t" + (j === i ? " on" : ""); }); }; b.setAttribute("aria-pressed", S.th === i ? "true" : "false"); if (S.th === i) b.className += " on"; tr.appendChild(b); }); box.appendChild(tr);
  cv = el("canvas", "mg-cv"); cv.width = 1080; cv.height = 1350; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", T.ph); box.appendChild(cv);
  var dl = el("button", "pc-cta", T.dlp); dl.type = "button"; dl.onclick = function () { drawPoster(); cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "offer-poster.png"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000); }, "image/png"); }; box.appendChild(dl);
  box.appendChild(el("p", "pc-pn", T.hint)); var rp = el("p", "pc-pn", en ? "Also useful: what does a project really pay per hour? " : "مفيد أيضاً: كم يدفع لك المشروع فعلاً في الساعة؟ "), ra = el("a", "", en ? "Real hourly rate" : "سعر ساعتك الحقيقي"); ra.href = en ? "/en/hourly-rate/" : "/hourly-rate/"; rp.appendChild(ra); box.appendChild(rp); root.appendChild(box); ensureFont(); update();
})();
