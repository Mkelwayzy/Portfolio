(function () {
  var root = document.getElementById("pc"); if (!root) return;
  var lang = root.getAttribute("data-ui") === "en" ? "en" : "ar", en = lang === "en";
  var cfg = {}; try { cfg = JSON.parse(document.getElementById("pc-cfg").textContent); } catch (e) {}
  var WA = root.getAttribute("data-wa"), MAIL = root.getAttribute("data-mail");
  var TX = {
    ar: {
      types: [["brand", "هوية بصرية", 1], ["social", "تصميم سوشيال ميديا", 0], ["packaging", "تصميم عبوات", 0], ["menu", "منيو مطعم", 0], ["render3d", "تصوير ثلاثي الأبعاد للمنتجات", 0], ["cv", "سيرة ذاتية", 0], ["other", "عمل آخر", 0]],
      units: { brand: ["هوية", "هويتان", "هويات", "هوية"], social: ["تصميم", "تصميمان", "تصاميم", "تصميم"], packaging: ["منتج", "منتجان", "منتجات", "منتج"], menu: ["صفحة", "صفحتان", "صفحات", "صفحة"], render3d: ["مشهد", "مشهدان", "مشاهد", "مشهد"], cv: ["سيرة", "سيرتان", "سير", "سيرة"], other: ["عنصر", "عنصران", "عناصر", "عنصر"] },
      t1: "1. نوع العمل", t2: "2. الكمية", t3: "3. سرعة التسليم", t4: "4. إضافات",
      ta: [["standard", "عادي"], ["fast", "سريع"], ["urgent", "عاجل"]],
      ad: [["source", "ملفات مفتوحة المصدر"], ["print", "ملفات جاهزة للطباعة"], ["revisions", "جولة تعديلات إضافية"]],
      sum: "ملخص مشروعك", wType: "النوع", wQty: "الكمية", wTa: "التسليم", wAd: "الإضافات", none: "بدون",
      range: "تقدير استرشادي", rangeNote: "الرقم تقدير يتغير بحسب التفاصيل، والسعر النهائي يُتفق عليه قبل بدء العمل.", noRange: "أرسل الملخص وأرد عليك بعرض سعر مناسب لحجم العمل.",
      quote: "اطلب عرض سعر على واتساب", mail: "أو أرسل بالبريد", copy: "نسخ الملخص", copied: "تم النسخ",
      msg: function (s) { return "مرحباً مصطفى، أريد عرض سعر لمشروع:\n" + s + "\nأرسلت هذا من حاسبة التسعير في موقعك."; }
    },
    en: {
      types: [["brand", "Brand identity", 1], ["social", "Social media design", 0], ["packaging", "Packaging design", 0], ["menu", "Restaurant menu", 0], ["render3d", "3D product visualization", 0], ["cv", "CV design", 0], ["other", "Something else", 0]],
      units: { brand: ["identity", "identities"], social: ["design", "designs"], packaging: ["product", "products"], menu: ["page", "pages"], render3d: ["scene", "scenes"], cv: ["CV", "CVs"], other: ["item", "items"] },
      t1: "1. Type of work", t2: "2. Quantity", t3: "3. Turnaround", t4: "4. Add-ons",
      ta: [["standard", "Standard"], ["fast", "Fast"], ["urgent", "Urgent"]],
      ad: [["source", "Source files"], ["print", "Print-ready files"], ["revisions", "Extra revision round"]],
      sum: "Your project brief", wType: "Type", wQty: "Quantity", wTa: "Turnaround", wAd: "Add-ons", none: "None",
      range: "Indicative estimate", rangeNote: "This is an estimate that moves with the details. The final price is agreed before work starts.", noRange: "Send the brief and I will reply with a quote that fits the size of the work.",
      quote: "Request a quote on WhatsApp", mail: "or send by email", copy: "Copy brief", copied: "Copied",
      msg: function (s) { return "Hi Mostafa, I would like a quote for a project:\n" + s + "\nSent from the pricing calculator on your site."; }
    }
  }[lang];
  var st = { type: "brand", qty: 1, ta: "standard", ad: {} };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function seg(items, get, set, cls) {
    var w = el("div", cls || "pc-seg"); items.forEach(function (it) { var b = el("button", "", it[1]); b.type = "button"; b.onclick = function () { set(it[0]); render(); }; b.setAttribute("aria-pressed", get() === it[0] ? "true" : "false"); w.appendChild(b); }); return w;
  }
  function unit(n) { var u = TX.units[st.type]; if (en) return n + " " + (n === 1 ? u[0] : u[1]); return n === 1 ? "1 " + u[0] : n === 2 ? u[1] : n + " " + (n <= 10 ? u[2] : u[3]); }
  function fmt(n) { return Math.round(n / 10) * 10; }
  function nf(n) { try { return new Intl.NumberFormat(en ? "en-US" : "ar-EG-u-nu-latn").format(n); } catch (e) { return String(n); } }
  function summary() {
    var tn = TX.types.filter(function (x) { return x[0] === st.type; })[0][1];
    var ta = TX.ta.filter(function (x) { return x[0] === st.ta; })[0][1];
    var ad = TX.ad.filter(function (x) { return st.ad[x[0]]; }).map(function (x) { return x[1]; });
    return [TX.wType + ": " + tn, TX.wQty + ": " + unit(st.qty), TX.wTa + ": " + ta, TX.wAd + ": " + (ad.length ? ad.join(en ? ", " : "، ") : TX.none)].join("\n");
  }
  function estimate() {
    var t = (cfg.types || {})[st.type]; if (!t || typeof t.min !== "number" || typeof t.max !== "number") return null;
    var m = ((cfg.turnaround || {})[st.ta]) || 1, a = 1; Object.keys(st.ad).forEach(function (k) { if (st.ad[k]) a += ((cfg.addons || {})[k]) || 0; });
    var q = st.type === "brand" ? 1 : st.qty, f = q * m * a;
    return [fmt(t.min * f), fmt(t.max * f)];
  }
  function render() {
    root.textContent = "";
    var g = el("div", "pc-grid"), l = el("div", "pc-l"), r = el("div", "pc-r");
    var c1 = el("section", "pc-c"); c1.appendChild(el("h2", "", TX.t1));
    var tw = el("div", "pc-types"); TX.types.forEach(function (x) { var b = el("button", "pc-t", x[1]); b.type = "button"; b.setAttribute("aria-pressed", st.type === x[0] ? "true" : "false"); b.onclick = function () { st.type = x[0]; if (x[2]) st.qty = 1; render(); }; tw.appendChild(b); }); c1.appendChild(tw);
    var c2 = el("section", "pc-c"); c2.appendChild(el("h2", "", TX.t2));
    var q = el("div", "pc-q"), mi = el("button", "pc-qb", "-"), pl = el("button", "pc-qb", "+"), v = el("output", "pc-qv", unit(st.qty));
    mi.type = pl.type = "button"; mi.setAttribute("aria-label", en ? "Less" : "أقل"); pl.setAttribute("aria-label", en ? "More" : "أكثر");
    var fixed = st.type === "brand"; if (fixed) { mi.disabled = pl.disabled = true; }
    mi.onclick = function () { st.qty = Math.max(1, st.qty - 1); render(); }; pl.onclick = function () { st.qty = Math.min(50, st.qty + 1); render(); };
    q.appendChild(mi); q.appendChild(v); q.appendChild(pl); c2.appendChild(q);
    var c3 = el("section", "pc-c"); c3.appendChild(el("h2", "", TX.t3)); c3.appendChild(seg(TX.ta, function () { return st.ta; }, function (x) { st.ta = x; }));
    var c4 = el("section", "pc-c"); c4.appendChild(el("h2", "", TX.t4)); var ads = el("div", "pc-ads");
    TX.ad.forEach(function (x) { var lb = el("label", "pc-ad"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!st.ad[x[0]]; cb.onchange = function () { st.ad[x[0]] = cb.checked; render(); }; lb.appendChild(cb); lb.appendChild(el("span", "", x[1])); ads.appendChild(lb); }); c4.appendChild(ads);
    l.appendChild(c1); l.appendChild(c2); l.appendChild(c3); l.appendChild(c4);
    var box = el("section", "pc-sum"); box.appendChild(el("h2", "", TX.sum));
    var pre = el("pre", "pc-pre", summary()); box.appendChild(pre);
    var e = estimate();
    if (e) { var p = el("div", "pc-price"); p.appendChild(el("div", "pc-pl", TX.range)); p.appendChild(el("div", "pc-pv", nf(e[0]) + " - " + nf(e[1]) + " " + cfg.currency[lang])); p.appendChild(el("p", "pc-pn", TX.rangeNote)); box.appendChild(p); }
    else box.appendChild(el("p", "pc-pn", TX.noRange));
    var body = TX.msg(summary());
    var a = el("a", "pc-cta", TX.quote); a.href = WA + "?text=" + encodeURIComponent(body); a.rel = "noopener"; a.target = "_blank"; box.appendChild(a);
    var row = el("div", "pc-row"), m = el("a", "pc-lnk", TX.mail); m.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(en ? "Quote request" : "طلب عرض سعر") + "&body=" + encodeURIComponent(body);
    var cp = el("button", "pc-lnk", TX.copy); cp.type = "button"; cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(body) : Promise.reject()).then(function () { cp.textContent = TX.copied; }).catch(function () { var ta = document.createElement("textarea"); ta.value = body; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); cp.textContent = TX.copied; } catch (x) {} ta.remove(); }); };
    row.appendChild(m); row.appendChild(cp); box.appendChild(row); r.appendChild(box);
    g.appendChild(l); g.appendChild(r); root.appendChild(g);
  }
  render();
})();
