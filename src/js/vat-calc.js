(function () {
  var root = document.getElementById("vt"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    amt: "Amount", cur: "Currency", mode: "I have", modes: ["Price without tax (add tax)", "Price with tax (remove tax)"], preset: "Country preset", rate: "Tax rate %",
    pre: ["Custom rate", "Saudi Arabia VAT 15%", "Egypt VAT 14%", "UAE VAT 5%", "No tax"], net: "Price without tax", tax: "Tax amount", gross: "Price with tax", none: "Enter the amount and the tax rate.",
    tip: "Tip: show the price with and without tax on your quote so the client knows what they pay. Rates change, so confirm the current rate with your tax authority.", href: "/en/pricing/", rel: "Open the pricing calculator", copy: "Copy result", copied: "Copied", print: "Print or save as PDF", title: "Tax breakdown", late: "Late payment? Add the late fee"
  } : {
    amt: "المبلغ", cur: "العملة", mode: "المبلغ الذي معي", modes: ["سعر بدون ضريبة (أضف الضريبة)", "سعر شامل الضريبة (استخرج الضريبة)"], preset: "اختيار جاهز حسب الدولة", rate: "نسبة الضريبة %",
    pre: ["نسبة مخصصة", "السعودية ضريبة القيمة المضافة 15%", "مصر ضريبة القيمة المضافة 14%", "الإمارات ضريبة القيمة المضافة 5%", "بدون ضريبة"], net: "السعر بدون ضريبة", tax: "قيمة الضريبة", gross: "السعر شامل الضريبة", none: "أدخل المبلغ ونسبة الضريبة.",
    tip: "نصيحة: اكتب في عرض السعر السعر بالضريبة وبدونها حتى يعرف العميل ما سيدفعه. النسب تتغير، فتأكد من النسبة الحالية لدى الجهة الضريبية.", href: "/pricing/", rel: "افتح حاسبة التسعير", copy: "انسخ النتيجة", copied: "تم النسخ", print: "طباعة أو حفظ PDF", title: "تفصيل الضريبة", late: "العميل متأخر؟ أضف غرامة التأخير"
  };
  var R = [null, 15, 14, 5, 0], S = { amt: "", cur: "SAR", mode: "0", preset: "1", rate: "15" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? x : 0; }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  /* an amount is one left-to-right unit inside an Arabic sentence, or the currency jumps in front */
  function m2(x, cur) { var t = f(x) + " " + cur; return en ? t : "\u2066" + t + "\u2069"; }
  var box = el("div", "pc-c"), g = el("div", "mg-in"), out = el("div", "pc-c"), rateIn;
  out.setAttribute("aria-live", "polite");
  function field(label, key, type, opts) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i;
    if (opts) { i = el("select"); opts.forEach(function (x, k) { var o = el("option", "", x); o.value = String(k); i.appendChild(o); }); }
    else { i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; } i.maxLength = 20; }
    i.value = S[key];
    var h = function () { S[key] = i.value; if (key === "preset" && R[+i.value] != null) { S.rate = String(R[+i.value]); rateIn.value = S.rate; } if (key === "rate") { S.preset = "0"; } update(); };
    i.addEventListener("input", h); i.addEventListener("change", h); w.appendChild(i); g.appendChild(w); return i;
  }
  field(T.amt, "amt", "number"); field(T.cur, "cur", "text"); field(T.mode, "mode", "", T.modes); var ps = field(T.preset, "preset", "", T.pre); rateIn = field(T.rate, "rate", "number");
  rateIn.addEventListener("input", function () { ps.value = "0"; });
  box.appendChild(g); root.appendChild(box); root.appendChild(out);
  var tp = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = T.href; tp.appendChild(a); root.appendChild(tp);
  function update() {
    out.textContent = ""; var amt = n(S.amt), r = n(S.rate), cur = (S.cur.trim() || "SAR").slice(0, 8);
    if (!(amt > 0) || S.rate === "") { out.appendChild(el("p", "pc-pn", T.none)); return; }
    var net = S.mode === "0" ? amt : amt / (1 + r / 100), gross = S.mode === "0" ? amt * (1 + r / 100) : amt, tax = gross - net;
    var rows = [[T.net, m2(net, cur)], [T.tax + " (" + r + "%)", m2(tax, cur)], [T.gross, m2(gross, cur)]];
    rows.forEach(function (x, i) { var w = el("div", "rv-n" + (i === 2 ? "" : " over")); w.style.fontSize = i === 2 ? "30px" : "20px"; w.appendChild(el("div", "pc-pn", x[0])); w.appendChild(el("div", "", x[1])); out.appendChild(w); });
    var txt = rows.map(function (x) { return x[0] + ": " + x[1]; }).join("\n");
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () { var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {}); };
    out.appendChild(cb);
    var pb = el("button", "pc-t", T.print); pb.type = "button";
    pb.onclick = function () {
      var w = window.open("", "_blank"); if (!w) return;
      var rowsH = rows.map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td></tr>"; }).join("");
      var h = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "'><head><meta charset='utf-8'><title>" + T.title + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:20px;margin:0 0 10px}table{border-collapse:collapse;max-width:520px;width:100%}td{padding:8px 0;border-bottom:1px solid #e6e6e6}td:first-child{color:#666;width:45%}p.note{color:#666;font-size:13px;max-width:560px}</style></head><body><h1>" + T.title + "</h1><table>" + rowsH + "</table><p class='note'>" + T.tip + "</p></body></html>";
      w.document.write(h); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350);
    };
    out.appendChild(pb);
    var lf = el("a", "pc-lnk", T.late); lf.href = en ? "/en/late-fee/" : "/late-fee/"; lf.style.display = "inline-block"; lf.style.marginTop = "10px"; out.appendChild(lf);
  }
  update();
})();
