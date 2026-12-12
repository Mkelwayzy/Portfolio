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
      client: "اسم العميل", project: "اسم المشروع", save: "حفظ العرض", saved: "تم الحفظ", savedTitle: "العروض المحفوظة", noneSaved: "لا توجد عروض محفوظة بعد.", load: "فتح", del: "حذف", fu: "متابعة", fuTitle: "أرسل متابعة لهذا العرض", today: "اليوم", yest: "أمس", twoD: "قبل يومين", print: "طباعة أو حفظ PDF", copyQuote: "نسخ عرض السعر", quoteCopied: "تم نسخ عرض السعر", margin: "احسب هامش الربح من هذا الرقم", hourly: "اعرف سعر ساعتك الحقيقي",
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
      client: "Client name", project: "Project name", save: "Save quote", saved: "Saved", savedTitle: "Saved quotes", noneSaved: "No saved quotes yet.", load: "Open", del: "Delete", fu: "Follow up", fuTitle: "Send a follow-up for this quote", today: "today", yest: "yesterday", twoD: "2 days ago", print: "Print or save as PDF", copyQuote: "Copy quote", quoteCopied: "Quote copied", margin: "Work out the margin on this number", hourly: "Find your real hourly rate",
      msg: function (s) { return "Hi Mostafa, I would like a quote for a project:\n" + s + "\nSent from the pricing calculator on your site."; }
    }
  }[lang];
  var st = { type: "brand", qty: 1, ta: "standard", ad: {}, client: "", project: "", cur: "SAR", rate: "" };
  var Q = en ? { low: "Quote the low end", high: "Quote the high end", note: "These open the quote with the client, the project and the price already in it.",
                 cur: "Currency", rate: "How much is 1 SAR in the currency you picked",
                 rateNote: function (r, c) { return "Converted at 1 SAR = " + r + " " + c + ", the rate you entered. No rate is fetched."; } }
            : { low: "اعرض الحد الأدنى", high: "اعرض الحد الأعلى", note: "دول بيفتحوا عرض السعر بالعميل والمشروع والسعر جاهزين.",
                cur: "العملة", rate: "الريال الواحد بكام من العملة اللي اخترتها",
                rateNote: function (r, c) { return "التحويل بسعر 1 ريال = " + r + " " + c + "، السعر اللي كتبته أنت. مفيش جلب لأسعار من أي مكان."; } };
  var LS = "mk-pricing-quotes-v1";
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
    var lo = fmt(t.min * f), hi = fmt(t.max * f), r = parseFloat(String(st.rate).replace(",", "."));
    if (st.cur !== "SAR" && isFinite(r) && r > 0) { lo = Math.ceil(lo * r); hi = Math.ceil(hi * r); }
    return [lo, hi];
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
    if (e) { var p = el("div", "pc-price"); p.appendChild(el("div", "pc-pl", TX.range)); var pv = el("div", "pc-pv"); function numSpan(v) { var s2 = el("span", "", v); s2.dir = "ltr"; s2.style.display = "inline-block"; return s2; } pv.appendChild(numSpan(nf(e[0]))); pv.appendChild(document.createTextNode(" \u2013 ")); pv.appendChild(numSpan(nf(e[1]))); pv.appendChild(document.createTextNode(" " + st.cur)); p.appendChild(pv); p.appendChild(el("p", "pc-pn", TX.rangeNote));
      var sv = []; try { sv = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (x) {}
      var same = sv.filter(function (o) { return o && o.type === st.type && o.price; });
      if (same.length >= 2) {
        var lows = [], highs = [];
        same.forEach(function (o) { var m = String(o.price).match(/\d[\d,.]*/g) || []; var n = m.map(function (z) { return parseFloat(z.replace(/,/g, "")); }).filter(function (z) { return isFinite(z); }); if (n.length >= 2) { lows.push(Math.min(n[0], n[1])); highs.push(Math.max(n[0], n[1])); } });
        if (lows.length >= 2) {
          lows.sort(function (a, b) { return a - b; }); highs.sort(function (a, b) { return a - b; });
          var ml = lows[Math.floor(lows.length / 2)], mh = highs[Math.floor(highs.length / 2)];
          var lowNow = Math.min(e[0], e[1]), highNow = Math.max(e[0], e[1]);
          var vd = highNow < ml ? (en ? "below your usual range" : "أقل من نطاقك المعتاد") : lowNow > mh ? (en ? "above your usual range" : "أعلى من نطاقك المعتاد") : (en ? "inside your usual range" : "داخل نطاقك المعتاد");
          p.appendChild(el("p", "pc-smart" + (highNow < ml ? " warn" : ""), (en ? "From your last " + lows.length + " saved quotes of this type: " : "من آخر " + lows.length + " عروض محفوظة من هذا النوع: ") + nf(ml) + " - " + nf(mh) + " " + st.cur + " · " + vd));
        }
      }
      if (window.BZP && BZP.sendData) {
        var tn = TX.types.filter(function (x) { return x[0] === st.type; })[0][1];
        var title = (st.type === "brand" ? tn : tn + " \u00b7 " + unit(st.qty)).slice(0, 80);
        var qb = el("div", "pc-acts");
        [[0, Q.low], [1, Q.high]].forEach(function (pair) {
          var bt = el("button", "pc-lnk", pair[1] + " (" + nf(e[pair[0]]) + " " + st.cur + ")"); bt.type = "button";
          bt.onclick = function () {
            bt.disabled = true;
            BZP.sendData("quote-link", { t: "client", c: st.client || "", p: st.project || "", cur: st.cur, note: "", title: title, price: e[pair[0]] });
          };
          qb.appendChild(bt);
        });
        box.appendChild(qb); box.appendChild(el("p", "pc-pn", Q.note));
      }
      box.appendChild(p); }
    else box.appendChild(el("p", "pc-pn", TX.noRange));
    var curW = el("div", "pc-meta");
    var curL = el("label", "pc-field"); curL.appendChild(el("span", "", Q.cur));
    var curS = document.createElement("select");
    ["SAR", "EGP", "USD", "AED", "KWD", "OMR"].forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; if (c === st.cur) o.selected = true; curS.appendChild(o); });
    curS.onchange = function () { st.cur = curS.value; render(); };
    curL.appendChild(curS); curW.appendChild(curL);
    if (st.cur !== "SAR") {
      var rtL = el("label", "pc-field"); rtL.appendChild(el("span", "", Q.rate));
      var rtI = document.createElement("input"); rtI.type = "number"; rtI.setAttribute("inputmode", "decimal"); rtI.step = "any"; rtI.min = "0"; rtI.value = st.rate || "";
      rtI.onchange = function () { st.rate = rtI.value; render(); };
      rtL.appendChild(rtI); curW.appendChild(rtL);
    }
    box.appendChild(curW);
    var rNow = parseFloat(String(st.rate).replace(",", "."));
    if (st.cur !== "SAR" && isFinite(rNow) && rNow > 0) box.appendChild(el("p", "pc-pn", Q.rateNote(rNow, st.cur)));
    var meta = el("div", "pc-meta");
    [["client", TX.client], ["project", TX.project]].forEach(function (f) {
      var lb = el("label", "pc-field"), sp = el("span", "", f[1]), inp = document.createElement("input");
      inp.type = "text"; inp.value = st[f[0]] || ""; inp.autocomplete = "off";
      inp.oninput = function () { st[f[0]] = inp.value; };
      lb.appendChild(sp); lb.appendChild(inp); meta.appendChild(lb);
    });
    box.appendChild(meta);
    var body = TX.msg(summary());
    function quoteText() {
      var e2 = estimate(), lines = [];
      if (st.client) lines.push((en ? "Client: " : "العميل: ") + st.client);
      if (st.project) lines.push((en ? "Project: " : "المشروع: ") + st.project);
      lines.push(""); lines.push(summary());
      if (e2) { lines.push(""); lines.push((en ? "Estimate: " : "التقدير: ") + nf(e2[0]) + " - " + nf(e2[1]) + " " + st.cur); }
      lines.push(""); lines.push(en ? "The final price is agreed before work starts." : "السعر النهائي يُتفق عليه قبل بدء العمل.");
      return lines.join("\n");
    }
    function copy(txt, btn, okText) {
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { btn.textContent = okText; }).catch(function () { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); btn.textContent = okText; } catch (x) {} ta.remove(); });
    }
    var acts = el("div", "pc-acts");
    var cq = el("button", "pc-lnk", TX.copyQuote); cq.type = "button"; cq.onclick = function () { copy(quoteText(), cq, TX.quoteCopied); }; acts.appendChild(cq);
    var pr = el("button", "pc-lnk", TX.print); pr.type = "button";
    pr.onclick = function () {
      var e3 = estimate(), w = window.open("", "_blank");
      if (!w) return;
      var rows = [[TX.wType, TX.types.filter(function (x) { return x[0] === st.type; })[0][1]], [TX.wQty, unit(st.qty)], [TX.wTa, TX.ta.filter(function (x) { return x[0] === st.ta; })[0][1]], [TX.wAd, TX.ad.filter(function (x) { return st.ad[x[0]]; }).map(function (x) { return x[1]; }).join(en ? ", " : "، ") || TX.none]];
      var html = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + lang + "'><head><meta charset='utf-8'><title>" + (st.project || (en ? "Quote" : "عرض سعر")) + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:22px;margin:0 0 4px}h2{font-size:13px;letter-spacing:.06em;color:#666;margin:24px 0 6px}table{border-collapse:collapse;width:100%;max-width:560px}td{padding:7px 0;border-bottom:1px solid #e6e6e6;vertical-align:top}td:first-child{color:#666;width:38%}.price{font-size:24px;font-weight:800;margin:10px 0}.note{color:#666;font-size:13px;max-width:560px}</style></head><body>" +
        "<h1>" + (st.project || (en ? "Project quote" : "عرض سعر")) + "</h1>" +
        (st.client ? "<p style='margin:0;color:#666'>" + (en ? "For " : "لـ ") + st.client + "</p>" : "") +
        "<h2>" + TX.sum + "</h2><table>" + rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "</table>" +
        (e3 ? "<h2>" + TX.range + "</h2><div class='price'><span dir='ltr' style='display:inline-block'>" + nf(e3[0]) + "</span> \u2013 <span dir='ltr' style='display:inline-block'>" + nf(e3[1]) + "</span> " + st.cur + "</div><p class='note'>" + TX.rangeNote + "</p>" : "<p class='note'>" + TX.noRange + "</p>") +
        "<p class='note'>" + (en ? "Mostafa Khaled · mkelwayzy.vercel.app" : "مصطفى خالد · mkelwayzy.vercel.app") + "</p></body></html>";
      w.document.write(html); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350);
    };
    acts.appendChild(pr);
    box.appendChild(acts);
    var save = el("button", "pc-cta pc-save", TX.save); save.type = "button";
    save.onclick = function () {
      var e4 = estimate(), list = [];
      try { list = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (x) {}
      list.unshift({ at: Date.now(), client: st.client, project: st.project, price: e4 ? nf(e4[0]) + " - " + nf(e4[1]) + " " + st.cur : "", type: st.type, qty: st.qty, ta: st.ta, ad: st.ad });
      try { localStorage.setItem(LS, JSON.stringify(list.slice(0, 20))); } catch (x) {}
      save.textContent = TX.saved; setTimeout(function () { save.textContent = TX.save; }, 1600);
      render();
    };
    box.appendChild(save);
    var savedWrap = el("div", "pc-saved"), saved = [];
    try { saved = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (x) {}
    if (saved.length) {
      savedWrap.appendChild(el("h3", "", TX.savedTitle));
      saved.forEach(function (it, idx) {
        var row2 = el("div", "pc-srow");
        var age = it.at ? Math.floor((Date.now() - it.at) / 86400000) : -1;
        var ageTxt = age < 0 ? "" : age === 0 ? TX.today : age === 1 ? TX.yest : age === 2 ? TX.twoD : age <= 10 ? (en ? age + " days ago" : "قبل " + age + " أيام") : (en ? age + " days ago" : "قبل " + age + " يوماً");
        row2.appendChild(el("b", "", (it.project || it.client || (en ? "Quote" : "عرض")) + (it.price ? " · " + it.price : "") + (ageTxt ? " · " + ageTxt : "")));
        var lo = el("button", "pc-mini", TX.load); lo.type = "button";
        lo.onclick = function () { st.type = it.type || "brand"; st.qty = it.qty || 1; st.ta = it.ta || "standard"; st.ad = it.ad || {}; st.client = it.client || ""; st.project = it.project || ""; render(); };
        var de = el("button", "pc-mini", TX.del); de.type = "button";
        de.onclick = function () { var l2 = []; try { l2 = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (x) {} l2.splice(idx, 1); try { localStorage.setItem(LS, JSON.stringify(l2)); } catch (x) {} render(); };
        if (age >= 3) { var fu = el("a", "pc-mini", TX.fu); fu.href = en ? "/en/quote-followup/" : "/quote-followup/"; fu.title = TX.fuTitle; fu.style.textDecoration = "none"; fu.style.display = "inline-flex"; fu.style.alignItems = "center"; row2.appendChild(fu); }
        row2.appendChild(lo); row2.appendChild(de); savedWrap.appendChild(row2);
      });
    } else { savedWrap.appendChild(el("p", "pc-pn", TX.noneSaved)); }
    box.appendChild(savedWrap);
    var helpers = el("div", "pc-help"), b1 = el("a", "pc-lnk", TX.margin), b2 = el("a", "pc-lnk", TX.hourly);
    var ee = estimate();
    b1.href = (en ? "/en/margin-calculator/" : "/margin-calculator/") + (ee ? "#price=" + ee[0] : "");
    b2.href = en ? "/en/hourly-rate/" : "/hourly-rate/";
    helpers.appendChild(b1); helpers.appendChild(b2); box.appendChild(helpers);
    r.appendChild(box);
    g.appendChild(l); g.appendChild(r); root.appendChild(g);
  }
  render();
})();
