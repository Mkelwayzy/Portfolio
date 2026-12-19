(function () {
  var root = document.getElementById("hr"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    price: "Project price", cur: "Currency", work: "Hours of actual work", rev: "Hours on revisions", chat: "Hours on chats, calls and emails", adm: "Other hours (admin, files, waiting)", exp: "Project costs (software, stock, fees) - optional", fee: "Platform / payment fee % of the project price - optional", target: "Your target hourly rate - optional",
    rh: "Your real hourly rate", per: "per hour", hrs: "Total hours", net: "Money you keep", vs: "Compared to your target", pct: function (p) { return p + "% of your target"; }, none: "Enter the price and at least one hour to see your real rate.",
    need: "Price needed to hit your target at these hours", maxh: "Maximum hours at this price to hit your target", gap: "Gap per hour", under: "Below target. This project pays less than you want to earn.", okm: "At or above target. This project pays what you want.", noT: "Add a target hourly rate to see how this project compares.",
    sh: "What if the project grows?", sc: ["Revisions double", "20% more hours", "Price stays, hours +50%"], sch: "Real rate if", tip: "Tip: count every hour, including revisions and chats. Those hours are the ones that make cheap projects expensive for you.", priv: "Computed in your browser. Nothing is stored or sent.", rel: "Also useful: check the profit margin of a discounted offer", relt: "Discount and profit margin calculator"
  } : {
    price: "سعر المشروع", cur: "العملة", work: "ساعات العمل الفعلي", rev: "ساعات التعديلات", chat: "ساعات المحادثات والمكالمات والإيميلات", adm: "ساعات أخرى (إدارة، ملفات، انتظار)", exp: "تكاليف المشروع (برامج، صور، رسوم) - اختياري", fee: "رسوم المنصة / الدفع % من سعر المشروع - اختياري", target: "سعر ساعتك المستهدف - اختياري",
    rh: "سعر ساعتك الحقيقي", per: "في الساعة", hrs: "إجمالي الساعات", net: "ما يبقى لك", vs: "مقارنة بهدفك", pct: function (p) { return p + "% من هدفك"; }, none: "أدخل السعر وساعة واحدة على الأقل لتظهر نتيجتك.",
    need: "السعر المطلوب لتحقيق هدفك بهذه الساعات", maxh: "أقصى عدد ساعات بهذا السعر لتحقيق هدفك", gap: "الفرق في الساعة", under: "أقل من هدفك. هذا المشروع يدفع لك أقل مما تريد أن تكسبه.", okm: "يساوي هدفك أو أعلى. هذا المشروع يدفع لك ما تريد.", noT: "أضف سعر ساعتك المستهدف لترى كيف يقارن هذا المشروع.",
    sh: "ماذا لو كبر المشروع؟", sc: ["التعديلات تتضاعف", "ساعات أكثر بنسبة 20%", "السعر ثابت والساعات +50%"], sch: "سعر ساعتك لو", tip: "نصيحة: احسب كل ساعة بما فيها التعديلات والمحادثات. هذه الساعات هي التي تجعل المشاريع الرخيصة مكلفة عليك.", priv: "الحساب داخل متصفحك. لا يُحفظ ولا يُرسل شيء.", rel: "مفيد أيضاً: افحص هامش ربح عرض بخصم", relt: "حاسبة خصم وهامش ربح"
  };
  var S = { price: "", cur: "SAR", work: "", rev: "", chat: "", adm: "", exp: "", fee: "", target: "" };
  var Q = en ? { q: "Write a quote for this price", qn: "Opens the quote with this price in it. The line description is yours to type." }
            : { q: "اعمل عرض سعر بالسعر ده", qn: "بيفتح عرض السعر وفيه المبلغ جاهز. وصف البند أنت تكتبه." };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  function f(x, d) { if (!isFinite(x)) return "-"; d = d == null ? 2 : d; return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString("en-US", { maximumFractionDigits: d }); }
  /* an amount is one left-to-right unit inside an Arabic sentence, or the currency jumps in front */
  function m2(x, cur) { var t = f(x) + " " + cur; return en ? t : "\u2066" + t + "\u2069"; }
  function m(x) { return m2(x, S.cur); }
  function calc(extraRev, mult, hmult) { var h = n(S.work) + n(S.rev) * (extraRev || 1) + n(S.chat) + n(S.adm); h *= hmult || 1; var p = n(S.price), net = p * (1 - n(S.fee) / 100) - n(S.exp); return { h: h, net: net, rate: h > 0 ? net / h : NaN }; }
  var out, rootBox = el("div", "pc-c");
  function field(label, key, type) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } i.value = S[key]; i.maxLength = 12; i.oninput = function () { S[key] = i.value; update(); }; w.appendChild(i); return w; }
  function update() {
    out.textContent = ""; var r = calc(), tg = n(S.target);
    if (!(n(S.price) > 0) || !(r.h > 0)) { out.appendChild(el("p", "pc-pn", T.none)); return; }
    var big = el("div", "hr-big"); big.appendChild(el("small", "", T.rh)); var b = el("b", r.rate < tg ? "hr-low" : "", m(r.rate)); big.appendChild(b); big.appendChild(el("span", "", T.per)); out.appendChild(big);
    var g = el("div", "mg-grid"); function card(l, v) { var c = el("div", "mg-c"); c.appendChild(el("small", "", l)); c.appendChild(el("b", "", v)); g.appendChild(c); }
    card(T.hrs, f(r.h, 1)); card(T.net, m(r.net));
    if (tg > 0) {
      var p = Math.round(r.rate / tg * 100); card(T.vs, T.pct(p)); card(T.gap, (r.rate - tg >= 0 ? "+" : "") + m(r.rate - tg));
      var needP = (tg * r.h + n(S.exp)) / (1 - n(S.fee) / 100); card(T.need, m(needP)); if (r.net > 0) card(T.maxh, f(r.net / tg, 1));
      var bar = el("div", "hr-bar"), fill = el("i"); fill.style.width = Math.min(100, p) + "%"; fill.className = p >= 100 ? "ok" : "low"; bar.appendChild(fill); out.appendChild(g); out.appendChild(bar);
      out.appendChild(el("p", "mg-msg " + (r.rate >= tg ? "good" : "bad"), r.rate >= tg ? T.okm : T.under));
    } else { out.appendChild(g); out.appendChild(el("p", "pc-pn", T.noT)); }
    out.appendChild(el("h2", "", T.sh)); var tb = el("div", "mg-grid");
    [[2, 1], [1, 1.2], [1, 1.5]].forEach(function (s, i) { var q = calc(s[0], 1, s[1]), c = el("div", "mg-c"); c.appendChild(el("small", "", T.sch + ": " + T.sc[i])); c.appendChild(el("b", q.rate < tg ? "hr-low" : "", m(q.rate))); tb.appendChild(c); }); out.appendChild(tb);
    if (window.BZP && BZP.sendData && n(S.price) > 0) {
      var qb = el("div", "pc-acts"), qbt = el("button", "pc-lnk", Q.q); qbt.type = "button";
      qbt.onclick = function () { qbt.disabled = true; BZP.sendData("quote-link", { t: "client", cur: S.cur || "", price: n(S.price), title: "" }); };
      qb.appendChild(qbt); out.appendChild(qb); out.appendChild(el("p", "pc-pn", Q.qn));
    }
  }
  var g1 = el("div", "mg-in"); g1.appendChild(field(T.price, "price", "number")); g1.appendChild(field(T.cur, "cur", "text"));
  ["work", "rev", "chat", "adm"].forEach(function (k) { g1.appendChild(field(T[k], k, "number")); });
  ["exp", "fee", "target"].forEach(function (k) { g1.appendChild(field(T[k], k, "number")); }); rootBox.appendChild(g1);
  rootBox.appendChild(el("p", "pc-pn", T.tip)); rootBox.appendChild(el("h2", "", T.rh)); out = el("div", "hr-out"); rootBox.appendChild(out);
  var rl = el("p", "pc-pn", T.rel + ": "), a = el("a", "", T.relt); a.href = en ? "/en/margin-calculator/" : "/margin-calculator/"; rl.appendChild(a); rootBox.appendChild(rl); rootBox.appendChild(el("p", "pc-pn", T.priv));
  root.appendChild(rootBox); update();
})();
