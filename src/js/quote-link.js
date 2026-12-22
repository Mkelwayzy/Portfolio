(function () {
  var root = document.getElementById("ql"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    from: "Your name or studio", email: "Your email (for the client's reply)", client: "Client name", cem: "Client email (optional, for the send button)", cur: "Currency", note: "Note or terms (optional)",
    items: "Line items", desc: "Item", qty: "Qty", price: "Unit price", add: "+ Add item", rm: "Remove", total: "Total", make: "Create quote link",
    link: "Quote link", copy: "Copy link", copied: "Copied", mail: "Open in email", hint: "Send this link to your client. The quote is stored inside the link itself, so it stays exactly as you wrote it. Nothing is saved on the site.",
    need: "Add your name and at least one item with a price.", qt: "Quote", date: "Date", by: "From", to: "For", appr: "Approve this quote", appr2: "Approve by email", copyr: "Copy approval text", ok: "Quote approved on",
    sub: "Approval subject", abody: function (q, tot) { return "I approve the quote from " + q.f + " dated " + fd(q.d) + ", total " + tot + ". Please go ahead."; },
    vnote: "This page shows the quote as encoded in its link on the date shown. Approving opens a reply email (or copies text) that you send yourself. Nothing is recorded on the site.",
    bad: "This quote link is not valid.", newq: "Create your own quote link", ph: ["Logo design", "Social media kit"],
    expf: "Quote valid until (optional)", exp: "Valid until", expired: "This quote has expired. Ask for an updated one.", expNo: "Approval is closed on this quote: its validity date has passed. Ask for an updated quote before approving anything.", taxf: "Tax or VAT (%)", sub: "Subtotal", taxl: "Tax", psf: "Payment schedule (optional, one stage per line)", psh: "Payment schedule", print: "Print or save as PDF", wamsg: "Copy WhatsApp message", fu: "Follow-up messages", sched: "Payment schedule", copyNoMail: "Copy approval text (no reply address)",
    proj: "Project name (optional)", agr: "Put this in the agreement", inv: "Put this in the invoice", toStudio: "The client said yes: put it in the studio",
    pkg: "Package", pkgPh: "Same name groups items, for example Monthly packages", pkgTot: "Package total",
    agrNote: "The agreement takes the client, the project, the line items and the fee before tax. Tax stays on the invoice.",
    acc: "Acceptance", accSub: "Sign below and send this quote back to confirm it.", sig: "Signature", dt: "Date", pdf: "Download PDF", pdfNote: "An A4 page drawn at 300 DPI, with the Beige Studio credit in the footer. The text is drawn as an image, so it is not selectable inside the PDF.", pdfFail: "The PDF could not be built. Try again.", pdfSub: "Quote",
    vH: "Same quote, another client or currency", vCur: "New client's currency", vRate: function (b, t) { return t ? "Rate: 1 " + b + " = how many " + t + "?" : "Rate: 1 " + b + " = how many?"; },
    vGo: "Make the variant", vBase: "Write the quote's own currency in the field above first.", vRateBad: "Enter the rate as a number above zero.", vCurBad: "Write the new client's currency, like AED.",
    vDone: function (f, t, r, b, a) { return "Done: the prices are now in " + t + " at 1 " + f + " = " + r + " " + t + ", so the total moved from " + b + " to " + a + ". The client name and email are cleared for the new one. The link you made before still shows the old quote. Write the new client's name, then press \u00AB" + T.make + "\u00BB again for the variant's own link."; },
    cvLine: function (cv) { return "Converted from " + cv.b + " at 1 " + cv.b + " = " + cv.r + " " + cv.t + ", rate entered on " + fd(cv.at) + "."; }
  } : {
    from: "اسمك أو اسم الاستوديو", email: "بريدك الإلكتروني (لرد العميل)", client: "اسم العميل", cem: "بريد العميل (اختياري، لزر الإرسال)", cur: "العملة", note: "ملاحظة أو شروط (اختياري)",
    items: "البنود", desc: "البند", qty: "الكمية", price: "سعر الوحدة", add: "+ أضف بنداً", rm: "حذف", total: "الإجمالي", make: "أنشئ رابط عرض السعر",
    link: "رابط عرض السعر", copy: "نسخ الرابط", copied: "تم النسخ", mail: "افتح في البريد", hint: "أرسل هذا الرابط لعميلك. عرض السعر محفوظ داخل الرابط نفسه فيبقى كما كتبته. لا يُحفظ شيء على الموقع.",
    need: "اكتب اسمك وبنداً واحداً على الأقل بسعر.", qt: "عرض سعر", date: "التاريخ", by: "من", to: "إلى", appr: "الموافقة على العرض", appr2: "وافق عبر البريد", copyr: "انسخ نص الموافقة", ok: "تمت الموافقة بتاريخ",
    sub: "عنوان الموافقة", abody: function (q, tot) { return "أوافق على عرض السعر المقدم من " + q.f + " بتاريخ " + fd(q.d) + " بإجمالي " + tot + ". يرجى البدء."; },
    vnote: "تعرض هذه الصفحة عرض السعر كما هو مشفّر في رابطها بالتاريخ الظاهر. الموافقة تفتح رسالة بريد أو تنسخ نصاً ترسله أنت بنفسك. لا يُسجَّل شيء على الموقع.",
    bad: "رابط عرض السعر غير صالح.", newq: "أنشئ رابط عرض سعر خاص بك", ph: ["تصميم شعار", "حزمة سوشيال ميديا"],
    expf: "العرض صالح حتى (اختياري)", exp: "صالح حتى", expired: "انتهى هذا العرض. اطلب عرضاً محدّثاً.", expNo: "الموافقة مقفولة على العرض ده لأن تاريخ صلاحيته عدّى. اطلب عرضاً محدثاً قبل أي موافقة.", taxf: "الضريبة أو القيمة المضافة (%)", sub: "الإجمالي قبل الضريبة", taxl: "الضريبة", psf: "جدول الدفعات (اختياري، مرحلة في كل سطر)", psh: "جدول الدفعات", print: "طباعة أو حفظ PDF", wamsg: "نسخ رسالة واتساب", fu: "رسائل المتابعة", sched: "جدول الدفعات", copyNoMail: "انسخ نص الموافقة (لا بريد للرد)",
    proj: "اسم المشروع (اختياري)", agr: "حط ده في الاتفاق", inv: "حط ده في الفاتورة", toStudio: "العميل وافق: حطها في الاستوديو",
    pkg: "الباقة", pkgPh: "نفس الاسم بيجمّع البنود، مثلاً الباقات الشهرية", pkgTot: "إجمالي الباقة",
    agrNote: "الاتفاق بياخد العميل والمشروع والبنود والسعر قبل الضريبة. الضريبة تفضل على الفاتورة.",
    acc: "الموافقة", accSub: "وقّع أدناه وأرجع هذا العرض للتأكيد.", sig: "التوقيع", dt: "التاريخ", pdf: "حمّل PDF", pdfNote: "صفحة A4 مرسومة بدقة 300 نقطة لكل بوصة، وعلامة بيج استوديو في التذييل. النص مرسوم كصورة، فلا يمكن تحديده داخل الملف.", pdfFail: "تعذّر إنشاء ملف PDF. جرّب مرة أخرى.", pdfSub: "عرض سعر",
    vH: "نفس العرض لعميل تاني أو بعملة تانية", vCur: "عملة العميل الجديد", vRate: function (b, t) { return t ? "سعر الصرف: 1 " + b + " بيساوي كام " + t + "؟" : "سعر الصرف: 1 " + b + " بيساوي كام؟"; },
    vGo: "اعمل النسخة", vBase: "اكتب عملة العرض نفسه في الخانة اللي فوق الأول.", vRateBad: "اكتب سعر الصرف رقم أكبر من صفر.", vCurBad: "اكتب عملة العميل الجديد، مثلاً AED.",
    vDone: function (f, t, r, b, a) { return "تم: الأسعار بقت بـ " + t + " بسعر " + ltr("1 " + f + " = " + r + " " + t) + "، فالإجمالي اتحرك من " + b + " لـ " + a + ". اسم العميل وبريده اتفضّوا عشان تكتب بيانات العميل الجديد. الرابط اللي عملته قبل كده لسه بيعرض العرض القديم. اكتب اسم العميل الجديد، وبعدين اضغط «رابط عرض السعر» تاني عشان تطلع رابط النسخة نفسها."; },
    cvLine: function (cv) { return "محوّل من " + cv.b + " بسعر " + ltr("1 " + cv.b + " = " + cv.r + " " + cv.t) + " (سعر الصرف اللي اتكتب في " + fd(cv.at) + ")."; }
  };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function enc(o) { var b = new TextEncoder().encode(JSON.stringify(o)), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(h) { try { var s = atob(h.replace(/-/g, "+").replace(/_/g, "/")), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); var o = JSON.parse(new TextDecoder().decode(b)); if (!o || !o.f || !Array.isArray(o.i) || !o.i.length || o.i.length > 30) return null; return o; } catch (e) { return null; } }
  function fd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); if (!m) return String(s || ""); var d = new Date(+m[1], +m[2] - 1, +m[3]); try { return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return String(s); } }
  function money(n, cur) { var x = Math.round(n * 100) / 100; return x.toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: 2 }) + (cur ? " " + cur : ""); }
  /* an amount or a rate is one left-to-right unit, or the currency jumps in front of the number */
  function ltr(t) { return en ? String(t) : "\u2066" + t + "\u2069"; }
  function rateNum(x) { var v = Math.round(Number(x) * 10000) / 10000; return String(v); }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function field(label, v, ph, type, cb) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el(type === "ta" ? "textarea" : "input"); if (type !== "ta") i.type = type || "text"; i.value = v || ""; if (ph) i.placeholder = ph; i.maxLength = type === "ta" ? 400 : 80; i.oninput = function () { cb(i.value); }; w.appendChild(i); return w; }
  /* A blocked clipboard used to fail silently: the button looked dead and the old clipboard
     stayed in place, so a paste into the client's chat sent the previous quote. */
  function copyBtn(text, label, done, cls) {
    var b = el("button", cls || "pc-cta", label); b.type = "button";
    b.onclick = function () {
      var fin = function () { b.textContent = done; setTimeout(function () { b.textContent = label; }, 1500); };
      var fallback = function () {
        try {
          var ta = el("textarea"); ta.value = text; ta.setAttribute("readonly", "");
          ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
          var ok = document.execCommand("copy"); ta.remove(); if (ok) fin();
        } catch (e) {}
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(fin, fallback);
      else fallback();
    };
    return b;
  }
  /* ---------- bidi runs, the same rules the CV builder uses ---------- */
  var RR = /[\u0590-\u05FF\u0600-\u065F\u066A-\u06FF\u0700-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  var LL = /[A-Za-z0-9\u00C0-\u024F\u0660-\u0669\u06F0-\u06F9]/;
  var MIR = { "(": ")", ")": "(", "[": "]", "]": "[", "<": ">", ">": "<", "{": "}", "}": "{" };
  function mirror(s) { return s.replace(/[()\[\]<>{}]/g, function (c) { return MIR[c]; }); }
  function visualRuns(s, baseR) {
    var ch = Array.from(String(s)), ty = ch.map(function (c, i) {
      if (RR.test(c)) return "R";
      if (LL.test(c)) return "L";
      if ((c === "+" || c === "#") && ch[i + 1] && LL.test(ch[i + 1])) return "L";
      if (c === "%" && ch[i - 1] && LL.test(ch[i - 1])) return "L";
      return "N";
    }), base = baseR ? "R" : "L", i = 0, n = ch.length;
    while (i < n) {
      if (ty[i] !== "N") { i++; continue; }
      var j = i; while (j < n && ty[j] === "N") j++;
      var p = i > 0 ? ty[i - 1] : base, q = j < n ? ty[j] : base, r = p === q ? p : base;
      for (var k = i; k < j; k++) ty[k] = r;
      i = j;
    }
    var out = [];
    ch.forEach(function (c, k) { var t = ty[k]; if (out.length && out[out.length - 1].r === (t === "R")) out[out.length - 1].s += c; else out.push({ s: c, r: t === "R" }); });
    return baseR ? out.reverse() : out;
  }

  var CUR = null;
  root._dbg = { quote: function () { return CUR; }, pdf: function () { return CUR ? pdfQuote(CUR, tot(CUR)) : null; } };
  var q = null, hash = location.hash.replace(/^#q=/, "");
  if (location.hash.indexOf("#q=") === 0) { q = dec(hash); if (!q) { root.appendChild(el("p", "pc-pn", T.bad)); root.appendChild(link()); return; } view(q); return; }
  function link() { var a = el("a", "pc-lnk", T.newq); a.href = location.pathname; return a; }
  function tot(o) { return o.i.reduce(function (a, r) { return a + (Number(r[1]) || 0) * (Number(r[2]) || 0); }, 0); }
  /* the figure on screen while the form is still being edited, tax included */
  function formTotal() {
    var sub = s.i.reduce(function (a, r) { return a + (Number(r[1]) || 0) * (Number(r[2]) || 0); }, 0);
    var tp = Number(s.t) > 0 ? Math.min(100, Number(s.t)) : 0;
    return sub * (1 + tp / 100);
  }
  function taxPct(o) { var t = Number(o.t); return t > 0 ? Math.min(100, t) : 0; }
  function taxAmt(o) { return Math.round(tot(o) * taxPct(o)) / 100; }
  function grand(o) { return tot(o) + taxAmt(o); }
  function num(v) { return String(Math.round(v * 100) / 100); }
  function loadPdfLib() {
    return new Promise(function (res, rej) {
      if (window.PDFLib) return res(window.PDFLib);
      var s = document.createElement("script"); s.src = "/assets/vendor/pdf-lib.min.js?v=arabic-cmap-1";
      s.onload = function () { res(window.PDFLib); }; s.onerror = rej; document.head.appendChild(s);
    });
  }


  /* ---------- the quote PDF: real embedded text, so it can be selected and searched ---------- */
  var QF = null;
  /* Font bytes and fontkit are cached once; the fonts are embedded into each new document,
     because a subset font object belongs to the document it was embedded in. */
  function loadQuoteFonts() {
    if (QF) return Promise.resolve(QF);
    var kit = window.fontkit ? Promise.resolve(window.fontkit) : new Promise(function (res, rej) {
      var sc = document.createElement("script"); sc.src = "/assets/vendor/fontkit.umd.min.js";
      sc.onload = function () { res(window.fontkit); }; sc.onerror = rej; document.head.appendChild(sc);
    });
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("font"); return r.arrayBuffer(); }); };
    return Promise.all([kit, get("/assets/fonts/IBMPlexSansArabic-Regular.ttf"), get("/assets/fonts/IBMPlexSansArabic-Bold.ttf")])
      .then(function (a) { QF = { kit: a[0], reg: new Uint8Array(a[1]), bold: new Uint8Array(a[2]) }; return QF; });
  }
  function pdfQuote(o, total) {
    var k = 595.28 / 2480, rtl = !en;
    var M = 200 * k, W = 595.28, H = 841.89;
    var ink = "#14161a", grey = "#6b7076", line = "#d9dce0", soft = "#f2f3f5";
    function col(P, hexv) { var m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hexv); return P.rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255); }
    return loadPdfLib().then(function (P) { return loadQuoteFonts().then(function (B) { return { P: P, B: B }; }); })
      .catch(function () { return null; })
      .then(function (a) {
      if (!a) return pdfQuoteImage(o, total);
      var P = a.P, B = a.B;
      return P.PDFDocument.create().then(function (doc) {
        doc.registerFontkit(B.kit);
        return Promise.all([doc.embedFont(B.reg), doc.embedFont(B.bold)]).then(function (ff) {
        var F = { regular: ff[0], bold: ff[1] };
        if (rtl) { P.BZArabicCMap.enable(F.regular); P.BZArabicCMap.enable(F.bold); }
        var page = doc.addPage([W, H]);
        function measure(t, size, bold) { return F[bold ? "bold" : "regular"].widthOfTextAtSize(String(t), size); }
        function draw(t, x, y, size, bold, color, align) {
          var s = String(t == null ? "" : t); if (!s) return 0;
          var font = F[bold ? "bold" : "regular"], runs = visualRuns(s, rtl);
          var ws = runs.map(function (r) { var g = r.r ? mirror(r.s) : r.s; return font.widthOfTextAtSize(g, size); });
          var tw = ws.reduce(function (z, v) { return z + v; }, 0);
          var x0 = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
          runs.forEach(function (r, i) { var g = r.r ? mirror(r.s) : r.s; if (g.trim()) page.drawText(g, { x: x0, y: y, size: size, font: font, color: col(P, color || ink) }); x0 += ws[i]; });
          return tw;
        }
        function fit(t, size, bold, maxW) { var s = String(t); while (s.length > 4 && measure(s + "…", size, bold) > maxW) s = s.slice(0, -1); return measure(String(t), size, bold) > maxW ? s + "…" : String(t); }
        function wrapP(t, size, maxW) { var words = String(t).split(/\s+/), lines = [], cur = ""; words.forEach(function (w) { var t2 = cur ? cur + " " + w : w; if (measure(t2, size) > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }); if (cur) lines.push(cur); return lines; }
        var midX = rtl ? W - M : M, ax = function (align) { return align === "center" ? midX : align === "right" ? (rtl ? W - M : M) : (rtl ? M : W - M); };
        /* header */
        draw(T.qt, rtl ? W - M : M, H - 300 * k, 25, true, ink, rtl ? "right" : "left");
        draw(T.date + ": " + fd(o.d), rtl ? W - M : M, H - 372 * k, 8.2, false, grey, rtl ? "right" : "left");
        page.drawLine({ start: { x: M, y: H - 430 * k }, end: { x: W - M, y: H - 430 * k }, thickness: 0.7, color: col(P, line) });
        /* parties */
        var yy = 520 * k, lx = rtl ? W - M : M;
        draw(T.by, lx, H - yy, 7.2, true, grey, rtl ? "right" : "left");
        draw(o.f, lx, H - (yy + 54 * k), 10, true, ink, rtl ? "right" : "left");
        if (o.e) draw(o.e, lx, H - (yy + 104 * k), 7.2, false, grey, rtl ? "right" : "left");
        if (o.c) {
          draw(T.to, lx, H - (yy + 186 * k), 7.2, true, grey, rtl ? "right" : "left");
          draw(o.c, lx, H - (yy + 240 * k), 10, true, ink, rtl ? "right" : "left");
          if (o.p) draw(o.p, lx, H - (yy + 290 * k), 8.2, false, grey, rtl ? "right" : "left");
        }
        /* table */
        var top = o.c ? yy + 330 * k : yy + 190 * k;
        var cols = [{ w: 0.46, a: "start" }, { w: 0.14, a: "end" }, { w: 0.20, a: "end" }, { w: 0.20, a: "end" }];
        var heads = [T.desc, T.qty, T.price, T.total];
        if (rtl) { cols = cols.slice().reverse(); heads = heads.slice().reverse(); }
        var span = W - 2 * M, xs = [], acc = M;
        cols.forEach(function (cl) { xs.push(acc); acc += span * cl.w; });
        var rowH = 74 * k;
        page.drawRectangle({ x: M, y: H - top - rowH, width: span, height: rowH, color: col(P, soft) });
        heads.forEach(function (h, i) {
          var cl = cols[i], xr = cl.a === "start" ? (rtl ? xs[i] + span * cl.w - 16 * k : xs[i] + 16 * k) : (rtl ? xs[i] + 16 * k : xs[i] + span * cl.w - 16 * k);
          draw(h, xr, H - (top + 50 * k), 7.2, true, grey, cl.a === "start" ? (rtl ? "right" : "left") : (rtl ? "left" : "right"));
        });
        var ry = top + rowH;
        function gTotOf(name) { return o.i.reduce(function (a, r) { return String(r[3] || "").trim() === name ? a + (Number(r[1]) || 0) * (Number(r[2]) || 0) : a; }, 0); }
        var lastG = "", band = 0;
        o.i.forEach(function (r, idx) {
          var qty = Number(r[1]) || 0, pr = Number(r[2]) || 0, amt = qty * pr;
          var g = String(r[3] || "").trim();
          if (g && g !== lastG) {
            page.drawRectangle({ x: M, y: H - ry - rowH, width: span, height: rowH, color: col(P, soft) });
            draw(fit(g, 8.4, true, span - 32 * k), rtl ? W - M - 16 * k : M + 16 * k, H - (ry + 50 * k), 8.4, true, ink, rtl ? "right" : "left");
            ry += rowH; lastG = g; band = 0;
          }
          var vals = [String(r[0]), String(qty), money(pr), money(amt)];
          if (rtl) vals = vals.slice().reverse();
          if (band % 2 === 1) page.drawRectangle({ x: M, y: H - ry - rowH, width: span, height: rowH, color: col(P, "#fafbfc") });
          vals.forEach(function (v, i) {
            var cl = cols[i], xr = cl.a === "start" ? (rtl ? xs[i] + span * cl.w - 16 * k : xs[i] + 16 * k) : (rtl ? xs[i] + 16 * k : xs[i] + span * cl.w - 16 * k);
            var isName = i === (rtl ? 3 : 0), sz = isName ? 8.2 : 7.7, txtv = isName ? fit(v, sz, true, span * cl.w - 32 * k) : v;
            draw(txtv, xr, H - (ry + 50 * k), sz, isName, ink, cl.a === "start" ? (rtl ? "right" : "left") : (rtl ? "left" : "right"));
          });
          ry += rowH; band++;
          var laterG = g && o.i.slice(idx + 1).some(function (x) { return String(x[3] || "").trim() === g; });
          if (g && !laterG) {
            draw(T.pkgTot + ": " + money(gTotOf(g), o.u), rtl ? W - M : M, H - (ry + 34 * k), 8, true, grey, rtl ? "right" : "left");
            ry += 56 * k;
          }
        });
        page.drawLine({ start: { x: M, y: H - ry }, end: { x: W - M, y: H - ry }, thickness: 0.7, color: col(P, line) });
        ry += 92 * k;
        if (taxPct(o) > 0) {
          draw(T.sub + ": " + money(tot(o), o.u), rtl ? W - M : M, H - ry, 8.6, false, grey, rtl ? "right" : "left");
          ry += 52 * k;
          /* a bracket wrapped round the rate comes out mirrored in the Arabic PDF, so Arabic reads it without one */
          var taxLine = (rtl ? T.taxl + " " + num(taxPct(o)) + "%: " : T.taxl + " (" + num(taxPct(o)) + "%): ") + money(taxAmt(o), o.u);
          draw(taxLine, rtl ? W - M : M, H - ry, 8.6, false, grey, rtl ? "right" : "left");
          ry += 72 * k;
        }
        draw(T.total + ": " + money(total, o.u), rtl ? W - M : M, H - ry, 14.9, true, ink, rtl ? "right" : "left");
        ry += 70 * k;
        if (o.cv && o.cv.b && o.cv.t) {
          var cvTxt = fit(T.cvLine(o.cv).replace(/[\u2066-\u2069]/g, ""), 7.6, false, span);
          draw(cvTxt, rtl ? W - M : M, H - ry, 7.6, false, grey, rtl ? "right" : "left");
          ry += 46 * k;
        }
        if (o.ps) {
          var sl = o.ps.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6);
          ry += 20 * k;
          draw(T.psh, rtl ? W - M : M, H - ry, 7.2, true, grey, rtl ? "right" : "left");
          sl.forEach(function (ln, i) { draw(fit(ln, 8.2, false, span), rtl ? W - M : M, H - (ry + (50 + i * 46) * k), 8.2, false, ink, rtl ? "right" : "left"); });
          ry += (50 + sl.length * 46) * k;
        }
        if (o.x) {
          var expd = new Date(o.x) < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
          draw(T.exp + ": " + fd(o.x) + (expd ? " - " + T.expired : ""), rtl ? W - M : M, H - ry, 7.7, expd, expd ? "#a3352b" : grey, rtl ? "right" : "left");
          ry += 60 * k;
        }
        if (o.n) {
          ry += 40 * k;
          draw(T.note.replace(/ \(اختياري\)| \(optional\)/g, ""), rtl ? W - M : M, H - ry, 7.2, true, grey, rtl ? "right" : "left");
          wrapP(o.n, 7.7, span).slice(0, 12).forEach(function (ln, i) { draw(ln, rtl ? W - M : M, H - (ry + (52 + i * 46) * k), 7.7, false, ink, rtl ? "right" : "left"); });
        }
        /* acceptance block, anchored to the bottom of the page; skipped when the quote runs long */
        var nl = o.n ? wrapP(o.n, 7.7, span).slice(0, 12).length : 0;
        var contentY = H - (ry + (o.n ? 52 + Math.max(0, nl - 1) * 46 : 0));
        if (contentY > 195) {
          var sigW = span * 0.42, dtW = span * 0.30;
          var sigA = rtl ? W - M - sigW : M, sigB = rtl ? W - M : M + sigW;
          var dtA = rtl ? M : W - M - dtW, dtB = rtl ? M + dtW : W - M;
          page.drawLine({ start: { x: M, y: 168 }, end: { x: W - M, y: 168 }, thickness: 0.7, color: col(P, line) });
          draw(T.acc, rtl ? W - M : M, 150, 7.2, true, grey, rtl ? "right" : "left");
          draw(T.accSub, rtl ? W - M : M, 134, 7.7, false, ink, rtl ? "right" : "left");
          page.drawLine({ start: { x: sigA, y: 104 }, end: { x: sigB, y: 104 }, thickness: 0.6, color: col(P, line) });
          page.drawLine({ start: { x: dtA, y: 104 }, end: { x: dtB, y: 104 }, thickness: 0.6, color: col(P, line) });
          draw(T.sig, rtl ? sigB : sigA, 90, 7.2, false, grey, rtl ? "right" : "left");
          draw(T.dt, rtl ? dtB : dtA, 90, 7.2, false, grey, rtl ? "right" : "left");
        }
        var cr = window.BZCREDIT ? BZCREDIT.pdf(page, P, { doc: doc, x: 28, y: 30, arY: 20, size: 5.6, arSize: 5.6, font: F.regular }) : Promise.resolve();
        doc.setTitle(T.qt + (o.c ? " - " + o.c : " - " + o.f));
        doc.setAuthor(o.f);
        doc.setSubject(window.BZCREDIT ? BZCREDIT.line() : "Quote");
        doc.setKeywords(["quote", T.qt, o.f, o.c || "", "Beige Studio"]);
        doc.setCreator("Beige Studio quote tool, mkelwayzy.vercel.app");
        doc.setProducer("Beige Studio");
        return cr.then(function () { return doc.save(); });
        });
      });
    });
  }
  /* A4 at 300 dpi fallback: the page is drawn on a canvas and embedded as one image. */
  function pdfQuoteImage(o, total) {
    var W = 2480, H = 3508, M = 200, rtl = !en;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var x2 = c.getContext("2d");
    var FONT = "Helvetica, Arial, 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
    var ink = "#14161a", grey = "#6b7076", line = "#d9dce0", soft = "#f2f3f5";
    x2.fillStyle = "#fff"; x2.fillRect(0, 0, W, H);
    function txt(t, px, py, size, wt, col, align) {
      t = String(t == null ? "" : t);
      x2.font = (wt || 400) + " " + size + "px " + FONT;
      x2.fillStyle = col || ink;
      x2.textAlign = align || (rtl ? "right" : "left");
      x2.textBaseline = "alphabetic";
      x2.direction = /[\u0600-\u06FF]/.test(t) ? "rtl" : "ltr";
      x2.fillText(t, px, py);
    }
    function wrap(t, maxW, size, wt) {
      x2.font = (wt || 400) + " " + size + "px " + FONT;
      var words = String(t).split(/\s+/), lines = [], cur = "";
      words.forEach(function (w) {
        var t2 = cur ? cur + " " + w : w;
        if (x2.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else { cur = t2; }
      });
      if (cur) lines.push(cur);
      return lines;
    }
    var L = rtl ? W - M : M, R = rtl ? M : W - M, midX = rtl ? W - M : M;
    /* header */
    txt(T.qt, midX, 300, 104, 700);
    txt(T.date + ": " + fd(o.d), midX, 372, 34, 400, grey);
    x2.strokeStyle = line; x2.lineWidth = 3;
    x2.beginPath(); x2.moveTo(M, 430); x2.lineTo(W - M, 430); x2.stroke();
    /* parties */
    var yy = 520;
    txt(T.by, midX, yy, 30, 700, grey);
    txt(o.f, midX, yy + 54, 42, 700);
    if (o.e) txt(o.e, midX, yy + 104, 30, 400, grey);
    if (o.c) {
      txt(T.to, midX, yy + 186, 30, 700, grey);
      txt(o.c, midX, yy + 240, 42, 700);
      if (o.p) txt(o.p, midX, yy + 290, 34, 400, grey);
    }
    /* table */
    var top = (o.c ? yy + 330 : yy + 190);
    var cols = [{ w: 0.46, a: "start" }, { w: 0.14, a: "end" }, { w: 0.20, a: "end" }, { w: 0.20, a: "end" }];
    var heads = [T.desc, T.qty, T.price, T.total];
    if (rtl) { cols = cols.slice().reverse(); heads = heads.slice().reverse(); }
    var span = W - 2 * M, xs = [], acc = M;
    cols.forEach(function (cl) { xs.push(acc); acc += span * cl.w; });
    var rowH = 74;
    x2.fillStyle = soft; x2.fillRect(M, top, span, rowH);
    heads.forEach(function (h, i) {
      var cl = cols[i], ax = cl.a === "start" ? (rtl ? xs[i] + span * cl.w - 16 : xs[i] + 16) : (rtl ? xs[i] + 16 : xs[i] + span * cl.w - 16);
      txt(h, ax, top + 50, 30, 700, grey, cl.a === "start" ? (rtl ? "right" : "left") : (rtl ? "left" : "right"));
    });
    var ry = top + rowH;
    function gTotOf(name) { return o.i.reduce(function (a, r) { return String(r[3] || "").trim() === name ? a + (Number(r[1]) || 0) * (Number(r[2]) || 0) : a; }, 0); }
    var lastG = "", band = 0;
    o.i.forEach(function (r, k) {
      var qty = Number(r[1]) || 0, pr = Number(r[2]) || 0, amt = qty * pr;
      var g = String(r[3] || "").trim();
      if (g && g !== lastG) {
        x2.fillStyle = soft; x2.fillRect(M, ry, span, rowH);
        txt(g, rtl ? W - M - 16 : M + 16, ry + 50, 34, 700, ink, rtl ? "right" : "left");
        ry += rowH; lastG = g; band = 0;
      }
      var vals = [String(r[0]), String(qty), money(pr), money(amt)];
      if (rtl) vals = vals.slice().reverse();
      if (band % 2 === 1) { x2.fillStyle = "#fafbfc"; x2.fillRect(M, ry, span, rowH); }
      vals.forEach(function (v, i) {
        var cl = cols[i];
        var ax = cl.a === "start" ? (rtl ? xs[i] + span * cl.w - 16 : xs[i] + 16) : (rtl ? xs[i] + 16 : xs[i] + span * cl.w - 16);
        var t3 = v;
        if (i === (rtl ? 3 : 0)) { var maxw = span * cl.w - 32; if (x2.measureText(t3).width > maxw) { x2.font = "400 34px " + FONT; while (t3.length > 4 && x2.measureText(t3 + "…").width > maxw) t3 = t3.slice(0, -1); t3 += "…"; } }
        txt(t3, ax, ry + 50, i === (rtl ? 3 : 0) ? 34 : 32, i === (rtl ? 3 : 0) ? 600 : 400, ink, cl.a === "start" ? (rtl ? "right" : "left") : (rtl ? "left" : "right"));
      });
      ry += rowH; band++;
      var laterG = g && o.i.slice(k + 1).some(function (x) { return String(x[3] || "").trim() === g; });
      if (g && !laterG) { txt(T.pkgTot + ": " + money(gTotOf(g), o.u), midX, ry + 34, 32, 700, grey); ry += 56; }
    });
    x2.strokeStyle = line; x2.beginPath(); x2.moveTo(M, ry); x2.lineTo(W - M, ry); x2.stroke();
    ry += 92;
    if (taxPct(o) > 0) {
      txt(T.sub + ": " + money(tot(o), o.u), midX, ry, 32, 400, grey);
      ry += 52;
      txt(T.taxl + " (" + num(taxPct(o)) + "%): " + money(taxAmt(o), o.u), midX, ry, 32, 400, grey);
      ry += 80;
    }
    txt(T.total + ": " + money(total, o.u), midX, ry, 62, 700);
    ry += 70;
    if (o.ps) {
      var sl2 = o.ps.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6);
      ry += 20;
      txt(T.psh, midX, ry, 30, 700, grey);
      sl2.forEach(function (ln, i) { txt(ln, midX, ry + 52 + i * 46, 32, 400); });
      ry += 52 + sl2.length * 46;
    }
    if (o.x) {
      var expd = new Date(o.x) < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
      txt(T.exp + ": " + fd(o.x) + (expd ? " - " + T.expired : ""), midX, ry, 32, expd ? 700 : 400, expd ? "#a3352b" : grey);
      ry += 60;
    }
    if (o.n) {
      ry += 40;
      txt(T.note.replace(/ \(اختياري\)| \(optional\)/g, ""), midX, ry, 30, 700, grey);
      wrap(o.n, span, 32, 400).slice(0, 12).forEach(function (ln, i) { txt(ln, midX, ry + 52 + i * 46, 32, 400); });
    }
    var nlc = o.n ? wrap(o.n, span, 32, 400).slice(0, 12).length : 0;
    var contentYc = ry + (o.n ? 52 + Math.max(0, nlc - 1) * 46 : 0);
    if (contentYc < 2690) {
      var sigWc = span * 0.42, dtWc = span * 0.30;
      var sigA2 = rtl ? W - M - sigWc : M, sigB2 = rtl ? W - M : M + sigWc;
      var dtA2 = rtl ? M : W - M - dtWc, dtB2 = rtl ? M + dtWc : W - M;
      x2.strokeStyle = line; x2.lineWidth = 3;
      x2.beginPath(); x2.moveTo(M, 2808); x2.lineTo(W - M, 2808); x2.stroke();
      txt(T.acc, midX, 2883, 30, 700, grey);
      txt(T.accSub, midX, 2950, 32, 400);
      x2.lineWidth = 2.5; x2.strokeStyle = line;
      x2.beginPath(); x2.moveTo(sigA2, 3075); x2.lineTo(sigB2, 3075); x2.stroke();
      x2.beginPath(); x2.moveTo(dtA2, 3075); x2.lineTo(dtB2, 3075); x2.stroke();
      txt(T.sig, rtl ? sigB2 : sigA2, 3133, 30, 400, grey, rtl ? "right" : "left");
      txt(T.dt, rtl ? dtB2 : dtA2, 3133, 30, 400, grey, rtl ? "right" : "left");
    }
    return new Promise(function (res) { c.toBlob(res, "image/png"); }).then(function (b) {
      if (!b) throw new Error("no png");
      return Promise.all([loadPdfLib(), b.arrayBuffer()]);
    }).then(function (a) {
      var P = a[0];
      return P.PDFDocument.create().then(function (doc) {
        return Promise.all([doc.embedPng(new Uint8Array(a[1])), doc.embedFont(P.StandardFonts.Helvetica)]).then(function (f) {
          var page = doc.addPage([595.28, 841.89]);
          page.drawImage(f[0], { x: 0, y: 0, width: 595.28, height: 841.89 });
          var cr = window.BZCREDIT ? BZCREDIT.pdf(page, P, { doc: doc, x: 28, y: 30, arY: 20, size: 5.6, arSize: 5.6, font: f[1] }) : Promise.resolve();
          doc.setTitle(T.qt + (o.c ? " - " + o.c : " - " + o.f));
          doc.setAuthor(o.f);
          doc.setSubject(window.BZCREDIT ? BZCREDIT.line() : "Quote");
          doc.setKeywords(["quote", T.qt, o.f, o.c || "", "Beige Studio"]);
          doc.setCreator("Beige Studio quote tool, mkelwayzy.vercel.app");
          doc.setProducer("Beige Studio");
          return cr.then(function () { return doc.save(); });
        });
      });
    });
  }
  function savePdf(o, total) {
    return pdfQuote(o, total).then(function (bytes) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      var base = (o.c || o.f || "quote").replace(/[^\w\u0600-\u06FF-]+/g, "-").replace(/^-+|-+$/g, "") || "quote";
      a.download = "quote-" + base + "-" + (o.d || "") + ".pdf";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  }

  function view(o) {
    CUR = o;
    document.documentElement.classList.add("ql-open");
    var box = el("div", "pc-c ql-doc");
    var d = el("div", "ql-top"); d.appendChild(el("h2", "", T.qt)); d.appendChild(el("span", "ql-d", T.date + ": " + fd(o.d))); box.appendChild(d);
    box.appendChild(el("p", "ql-m", T.by + ": " + o.f + (o.c ? "   |   " + T.to + ": " + o.c : "") + (o.p ? "   |   " + o.p : "")));
    var tb = el("table", "ql-t"), hd = el("tr"); [T.desc, T.qty, T.price, T.total].forEach(function (h) { hd.appendChild(el("th", "", h)); }); tb.appendChild(hd);
    function gTotOf(name) { return o.i.reduce(function (a, r) { return String(r[3] || "").trim() === name ? a + (Number(r[1]) || 0) * (Number(r[2]) || 0) : a; }, 0); }
    var lastG = "";
    o.i.forEach(function (r, idx) {
      var g = String(r[3] || "").trim();
      if (g && g !== lastG) { var gr = el("tr", "ql-grp"), gd = el("td", "", g); gd.colSpan = 4; gr.appendChild(gd); tb.appendChild(gr); }
      var tr = el("tr"); tr.appendChild(el("td", "", String(r[0]))); tr.appendChild(el("td", "", String(r[1]))); tr.appendChild(el("td", "", money(Number(r[2]) || 0))); tr.appendChild(el("td", "", money((Number(r[1]) || 0) * (Number(r[2]) || 0)))); tb.appendChild(tr);
      var later = g && o.i.slice(idx + 1).some(function (x) { return String(x[3] || "").trim() === g; });
      if (g && !later) { var sr = el("tr", "ql-gsub"), sd = el("td", "", T.pkgTot); sd.colSpan = 3; sr.appendChild(sd); sr.appendChild(el("td", "", money(gTotOf(g), o.u))); tb.appendChild(sr); }
      lastG = g;
    });
    box.appendChild(tb);
    if (taxPct(o) > 0) { box.appendChild(el("p", "ql-sub", T.sub + ": " + money(tot(o), o.u))); box.appendChild(el("p", "ql-sub", T.taxl + " (" + num(taxPct(o)) + "%): " + money(taxAmt(o), o.u))); }
    var total = money(grand(o), o.u); box.appendChild(el("p", "ql-tot", T.total + ": " + total));
    if (o.cv && o.cv.b && o.cv.t) box.appendChild(el("p", "ql-sub", T.cvLine(o.cv)));
    if (o.ps) { box.appendChild(el("h3", "ql-h3", T.psh)); o.ps.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6).forEach(function (l) { box.appendChild(el("p", "ql-ps", l)); }); }
    var td = new Date(), expd = !!o.x && new Date(o.x) < new Date(td.getFullYear(), td.getMonth(), td.getDate());
    if (o.x) { var ex = fd(o.x); box.appendChild(el("p", "ql-exp" + (expd ? " ql-exp-bad" : ""), T.exp + ": " + ex + (expd ? " - " + T.expired : ""))); }
    if (o.n) box.appendChild(el("p", "pc-pn", o.n));
    var body = T.abody(o, total), subj = T.qt + " - " + o.f + " - " + fd(o.d);
    var row = el("div", "ql-acts");
    var hasMail = o.e && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.e);
    /* A quote whose validity date has passed must not collect an approval: the client would be
       accepting a price that is no longer offered. The email and copy actions close with it. */
    if (expd) {
      row.appendChild(el("p", "ql-exp ql-exp-bad", T.expNo));
    } else if (hasMail) {
      var a = el("a", "pc-cta", T.appr2); a.href = "mailto:" + o.e + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body); row.appendChild(a);
      row.appendChild(copyBtn(body, T.copyr, T.copied, "pc-lnk"));
    } else {
      row.appendChild(copyBtn(body, T.copyNoMail, T.copied));
    }
    var pb = el("button", "pc-lnk", T.print); pb.type = "button";
    pb.onclick = function () { var w = window.open("", "_blank"); if (!w) return;
      var rows = o.i.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + money(Number(r[2]) || 0) + "</td><td>" + money((Number(r[1]) || 0) * (Number(r[2]) || 0)) + "</td></tr>"; }).join("");
      var h = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + (T.qt + " - " + o.f) + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:21px;margin:0 0 6px}table{border-collapse:collapse;width:100%;max-width:640px;margin-top:14px}th,td{text-align:start;padding:8px 6px;border-bottom:1px solid #e6e6e6;font-size:14px}th{color:#666;font-weight:600}.tot{font-size:20px;font-weight:800;margin-top:12px}.note{color:#666;font-size:13px;max-width:640px}</style></head><body><h1>" + T.qt + "</h1><p>" + T.by + ": " + o.f + (o.c ? " · " + T.to + ": " + o.c : "") + (o.p ? " · " + o.p : "") + "<br>" + T.date + ": " + fd(o.d) + (o.x ? " · " + T.exp + ": " + fd(o.x) : "") + "</p><table><tr><th>" + T.desc + "</th><th>" + T.qty + "</th><th>" + T.price + "</th><th>" + T.total + "</th></tr>" + rows + "</table>" + (taxPct(o) > 0 ? "<p class='tot2'>" + T.sub + ": " + money(tot(o), o.u) + "<br>" + T.taxl + " (" + num(taxPct(o)) + "%): " + money(taxAmt(o), o.u) + "</p>" : "") + "<p class='tot'>" + T.total + ": " + total + "</p>" + (o.ps ? "<p class='note'><b>" + T.psh + "</b><br>" + o.ps.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6).join("<br>") + "</p>" : "") + (o.n ? "<p class='note'>" + o.n + "</p>" : "") + "<div style='margin-top:40px;border-top:1px solid #e6e6e6;padding-top:12px;max-width:640px'><p style='font-weight:700;font-size:13px;color:#666;margin:0 0 4px'>" + T.acc + "</p><p style='font-size:13px;margin:0 0 28px'>" + T.accSub + "</p><p style='display:flex;gap:28px;font-size:12px;color:#666;margin:0'><span style='flex:0 0 58%;border-top:1px solid #bbb;padding-top:6px'>" + T.sig + "</span><span style='flex:0 0 30%;border-top:1px solid #bbb;padding-top:6px'>" + T.dt + "</span></p></div>" + "</body></html>";
      w.document.write(h); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350); };
    row.appendChild(pb);
    var db = el("button", "pc-lnk", T.pdf); db.type = "button";
    var dnote = el("p", "pc-pn", "");
    db.onclick = function () {
      db.disabled = true; dnote.textContent = "";
      savePdf(o, grand(o)).then(function () { db.disabled = false; dnote.textContent = T.pdfNote; },
        function () { db.disabled = false; dnote.textContent = T.pdfFail; });
    };
    row.appendChild(db);
    var sb = el("button", "pc-lnk", T.sched); sb.type = "button";
    sb.onclick = function () {
      if (!window.BZP || !BZP.sendData) return;
      sb.disabled = true;
      BZP.sendData("payment-schedule", { t: "quote", c: o.c || "", p: o.p || "", price: grand(o), u: o.u || "", d: o.d || "", tax: taxPct(o), sub: tot(o) });
    };
    row.appendChild(sb);
    var ab = el("button", "pc-lnk", T.agr); ab.type = "button";
    ab.onclick = function () {
      if (!window.BZP || !BZP.sendData) return;
      ab.disabled = true;
      BZP.sendData("agreement", { t: "quote", f: o.f || "", c: o.c || "", p: o.p || "", u: o.u || "",
        price: taxPct(o) > 0 ? tot(o) : grand(o),
        scope: o.i.map(function (r) { return String(r[0]); }).join("\n").slice(0, 600) });
    };
    row.appendChild(ab); box.appendChild(row);
    box.appendChild(el("p", "pc-pn", T.agrNote));
    box.appendChild(dnote);
    box.appendChild(el("p", "pc-pn", T.vnote)); root.appendChild(box); root.appendChild(link());
  }
  var s = { f: "", e: "", c: "", ce: "", p: "", u: "SAR", n: "", x: "", t: "", ps: "", i: [["", 1, "", ""], ["", 1, "", ""]], vc: "", vr: "", cv: null };
  var out = el("div", "ql-out");
  function refreshPk() {
    var dl = document.getElementById("ql-pk"); if (!dl) return;
    var seen = {}, frag = document.createDocumentFragment();
    s.i.forEach(function (r) { var g = String(r[3] || "").trim(); if (g && !seen[g]) { seen[g] = 1; var o = el("option"); o.value = g; frag.appendChild(o); } });
    dl.textContent = ""; dl.appendChild(frag);
  }
  function build(msg) {
    document.documentElement.classList.remove("ql-open");
    root.textContent = ""; var box = el("div", "pc-c");
    /* the rate question names the two currencies, so it has to follow the two fields */
    var vrSpan = null;
    function refreshVRLabel() { if (vrSpan) vrSpan.textContent = T.vRate(String(s.u || "").trim() || "-", String(s.vc || "").trim().toUpperCase()); }
    box.appendChild(field(T.from, s.f, "", "text", function (v) { s.f = v; }));
    box.appendChild(field(T.email, s.e, "", "email", function (v) { s.e = v; }));
    box.appendChild(field(T.client, s.c, "", "text", function (v) { s.c = v; }));
    /* without this the send button opens a mail window with nobody in the To: field */
    box.appendChild(field(T.cem, s.ce, "", "email", function (v) { s.ce = v; }));
    box.appendChild(field(T.proj, s.p, "", "text", function (v) { s.p = v; }));
    box.appendChild(field(T.cur, s.u, "", "text", function (v) {
      s.u = v.slice(0, 6);
      /* a rate line that no longer matches the currency on screen would be a lie on the client's copy */
      if (s.cv && String(s.cv.t).toUpperCase() !== String(s.u).trim().toUpperCase()) s.cv = null;
      refreshVRLabel();
    }));
    box.appendChild(field(T.expf, s.x, "", "date", function (v) { s.x = v; }));
    box.appendChild(el("h2", "", T.items));
    s.i.forEach(function (r, k) {
      var line = el("div", "ql-line");
      var a = el("input"); a.type = "text"; a.placeholder = T.desc + (T.ph[k] ? ": " + T.ph[k] : ""); a.value = r[0]; a.maxLength = 80; a.setAttribute("aria-label", T.desc); a.oninput = function () { r[0] = a.value; };
      var b = el("input"); b.type = "number"; b.min = "1"; b.value = r[1]; b.setAttribute("aria-label", T.qty); b.oninput = function () { r[1] = b.value; };
      var c = el("input"); c.type = "number"; c.min = "0"; c.step = "any"; c.placeholder = T.price; c.value = r[2]; c.setAttribute("aria-label", T.price); c.oninput = function () { r[2] = c.value; };
      var x = el("button", "pc-lnk ql-rm", T.rm); x.type = "button"; x.onclick = function () { if (s.i.length > 1) { s.i.splice(k, 1); build(); } };
      /* the package sits under the item name, labelled, so it reads as part of this line and not the next one */
      var g = el("input"); g.type = "text"; g.placeholder = T.pkgPh; g.value = r[3] || ""; g.maxLength = 40; g.setAttribute("aria-label", T.pkg); g.setAttribute("list", "ql-pk");
      g.oninput = function () { r[3] = g.value; refreshPk(); };
      var gw = el("label", "ql-pkg"); gw.appendChild(el("span", "", T.pkg)); gw.appendChild(g);
      /* the two numbers carry a caption at all times: a price typed into the quantity box multiplies the quote */
      var bw = el("label", "ql-num"); bw.appendChild(el("span", "", T.qty)); bw.appendChild(b);
      var cw = el("label", "ql-num"); cw.appendChild(el("span", "", T.price)); cw.appendChild(c);
      line.appendChild(a); line.appendChild(gw); line.appendChild(bw); line.appendChild(cw); line.appendChild(x); box.appendChild(line);
    });
    var dl = el("datalist"); dl.id = "ql-pk"; box.appendChild(dl);
    refreshPk();
    var ab = el("button", "pc-t", T.add); ab.type = "button"; ab.onclick = function () { if (s.i.length < 30) { s.i.push(["", 1, "", ""]); build(); } }; box.appendChild(ab);
    box.appendChild(field(T.taxf, s.t, "0", "number", function (v) { s.t = v; }));
    box.appendChild(field(T.psf, s.ps, "", "ta", function (v) { s.ps = v; }));
    box.appendChild(field(T.note, s.n, "", "ta", function (v) { s.n = v; }));
    /* A second client usually wants the same scope in another currency. Re-typing the lines and
       converting each price by hand is where a wrong number gets quoted. */
    box.appendChild(el("h2", "", T.vH));
    var vbox = el("div", "ql-var");
    vbox.appendChild(field(T.vCur, s.vc, "AED", "text", function (v) { s.vc = v.slice(0, 6); refreshVRLabel(); }));
    var vrLbl = el("label", "ql-f"); vrSpan = el("span", "", ""); refreshVRLabel();
    var vrIn = el("input"); vrIn.type = "number"; vrIn.min = "0"; vrIn.step = "any"; vrIn.setAttribute("inputmode", "decimal"); vrIn.value = s.vr;
    vrIn.oninput = function () { s.vr = vrIn.value; };
    vrLbl.appendChild(vrSpan); vrLbl.appendChild(vrIn); vbox.appendChild(vrLbl);
    var vErr = el("p", "pc-pn", "");
    var vGo = el("button", "pc-t", T.vGo); vGo.type = "button";
    vGo.onclick = function () {
      vErr.textContent = "";
      var base = String(s.u || "").trim(), to = String(s.vc || "").trim().toUpperCase().slice(0, 6);
      var rate = parseFloat(String(s.vr || "").replace(",", "."));
      if (!base) { vErr.textContent = T.vBase; return; }
      if (!to) { vErr.textContent = T.vCurBad; return; }
      if (!(rate > 0) || !isFinite(rate)) { vErr.textContent = T.vRateBad; return; }
      var before = money(formTotal(), base);
      s.i.forEach(function (r) {
        var raw = String(r[2] == null ? "" : r[2]).trim();
        if (raw === "") return;
        r[2] = String(Math.round((Number(raw) || 0) * rate * 100) / 100);
      });
      s.u = to; s.c = ""; s.ce = "";
      s.cv = { b: base, t: to, r: rateNum(rate), at: todayISO() };
      build(T.vDone(base, to, rateNum(rate), before, money(formTotal(), to)));
    };
    vbox.appendChild(vGo); vbox.appendChild(vErr); box.appendChild(vbox);
    var mk = el("button", "pc-cta", T.make); mk.type = "button"; mk.style.marginTop = "12px"; mk.onclick = make; box.appendChild(mk);
    root.appendChild(box); out = el("div", "ql-out"); root.appendChild(out);
    if (msg) { var fl = el("p", "pc-pn", msg); fl.style.fontWeight = "600"; out.appendChild(fl); }
  }
  function make() {
    out.textContent = "";
    var items = s.i.filter(function (r) { return r[0].trim() && Number(r[2]) >= 0 && String(r[2]) !== ""; }).map(function (r) {
      var it = [r[0].trim(), Math.max(1, Number(r[1]) || 1), Number(r[2])];
      var g = String(r[3] || "").trim().slice(0, 40);
      if (g) it.push(g);
      return it;
    });
    if (!s.f.trim() || !items.length) { out.appendChild(el("p", "pc-pn", T.need)); return; }
    var o = { f: s.f.trim(), c: s.c.trim(), e: s.e.trim(), p: s.p.trim().slice(0, 80), u: s.u.trim(), n: s.n.trim(), x: s.x, t: Number(s.t) > 0 ? Math.min(100, Number(s.t)) : 0, ps: s.ps.trim().slice(0, 300), d: (function () { var t = new Date(); return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); })(), i: items };
    if (s.cv) o.cv = s.cv;
    var url = location.origin + (root.getAttribute("data-base") || location.pathname) + "#q=" + enc(o);
    var box = el("div", "pc-sum"); box.appendChild(el("h2", "", T.link));
    var pre = el("pre", "pc-pre", url); pre.style.wordBreak = "break-all"; pre.style.whiteSpace = "pre-wrap"; box.appendChild(pre);
    var total = money(grand(o), o.u);
    var subjOf = (o.p || o.c || o.f) + " - " + o.f;
    var msg = (en
      ? "Hi" + (o.c ? " " + o.c : "") + ",\n\nHere is the quote for " + (o.p || (o.i[0] && o.i[0][0]) || "") + " from " + o.f + ", total " + total + (o.x ? ", valid until " + fd(o.x) : "") + ".\nOpen it and approve it from here:\n"
      : "أهلاً" + (o.c ? " " + o.c : "") + "،\n\nده عرض سعر " + (o.p || (o.i[0] && o.i[0][0]) || "") + " من " + o.f + " بإجمالي " + total + (o.x ? "، صالح حتى " + fd(o.x) : "") + ".\nافتحه ووافق عليه من هنا:\n") + url;
    box.appendChild(copyBtn(url, T.copy, T.copied));
    box.appendChild(copyBtn(msg, T.wamsg, T.copied));
    var m = el("a", "pc-lnk", T.mail); m.href = "mailto:" + (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.ce) ? s.ce : "") + "?subject=" + encodeURIComponent(T.qt + " - " + subjOf) + "&body=" + encodeURIComponent(msg); m.style.display = "inline-block"; m.style.marginTop = "10px"; box.appendChild(m);
    box.appendChild(el("p", "pc-pn", T.hint)); out.appendChild(box);
    var pv = el("a", "pc-lnk", T.qt); pv.href = url; pv.style.display = "inline-block"; if (root.getAttribute("data-base")) { pv.target = "_blank"; pv.rel = "noopener"; } box.appendChild(pv);
    if (window.BZP && BZP.sendData) {
      var fb = el("button", "pc-t", T.fu); fb.type = "button"; fb.style.display = "flex"; fb.style.width = "100%"; fb.style.marginTop = "12px";
      /* his name travels with the quote: a follow-up message that ends "Best regards," with no
         name under it is worse than no follow-up at all */
      fb.onclick = function () { BZP.sendData("quote-followup", { t: "quote", f: o.f || "", c: o.c, p: o.p || (o.i[0] && o.i[0][0]) || "", price: grand(o), u: o.u, d: o.d, x: o.x || "", url: url }); };
      box.appendChild(fb);
      /* the schedule and the agreement live behind the client view of the link; the person who
         wrote the quote should be able to hand it on without opening their own link first */
      var nx = el("div", "pc-row"); nx.style.marginTop = "8px";
      var sb = el("button", "pc-t", T.sched); sb.type = "button";
      sb.onclick = function () { BZP.sendData("payment-schedule", { t: "quote", c: o.c || "", p: o.p || "", price: grand(o), u: o.u || "", d: o.d || "", tax: taxPct(o), sub: tot(o), ps: o.ps || "" }); };
      nx.appendChild(sb);
      var ab = el("button", "pc-t", T.agr); ab.type = "button";
      ab.onclick = function () { BZP.sendData("agreement", { t: "quote", f: o.f || "", c: o.c || "", p: o.p || "", u: o.u || "", tax: taxPct(o) || "", price: taxPct(o) > 0 ? tot(o) : grand(o), scope: o.i.map(function (r) { return String(r[0]); }).join("\n").slice(0, 600) }); };
      nx.appendChild(ab);
      var iv = el("button", "pc-t", T.inv); iv.type = "button";
      iv.onclick = function () {
        BZP.sendData("invoice", { t: "quote", c: o.c || "", p: o.p || "", u: o.u || "", price: tot(o), rate: taxPct(o) || "",
          items: o.i.map(function (r) { return [String(r[0]), Math.round((Number(r[1]) || 1) * (Number(r[2]) || 0) * 100) / 100]; }) });
      };
      nx.appendChild(iv);
      /* An approved quote becomes a real job without a figure being retyped: same client, same
         money, same scope, and it lands as active work because the client said yes. */
      var stb = el("button", "pc-t", T.toStudio); stb.type = "button";
      stb.onclick = function () {
        BZP.sendData("studio", { t: "quote-ok", c: o.c || "", em: o.e || "", p: o.p || (o.i[0] && o.i[0][0]) || "", u: o.u || "",
          price: grand(o), tax: taxPct(o) || "", scope: (o.i.map(function (r) { return String(r[0]); }).join(" · ").slice(0, 88) + " · " + money(grand(o), o.u)).slice(0, 120) });
      };
      nx.appendChild(stb);
      box.appendChild(nx);
      box.appendChild(el("p", "pc-pn", T.agrNote));
    }
  }
  window.addEventListener("hashchange", function () {
    root.textContent = "";
    var h = location.hash.replace(/^#q=/, "");
    if (location.hash.indexOf("#q=") === 0) {
      var v = dec(h);
      if (!v) { root.appendChild(el("p", "pc-pn", T.bad)); root.appendChild(link()); return; }
      view(v); return;
    }
    build();
  });
  build();
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (rec && rec.t === "brief") {
      if (rec.f) s.f = String(rec.f).slice(0, 80);
      if (rec.c) s.c = String(rec.c).slice(0, 80);
      if (rec.p) s.p = String(rec.p).slice(0, 80);
      if (rec.u) s.u = String(rec.u).slice(0, 6);
      if (Array.isArray(rec.i) && rec.i.length) s.i = rec.i.slice(0, 30).map(function (d) { return [String(d).slice(0, 80), 1, ""]; });
      build();
      return;
    }
    if (!rec || rec.t !== "client") return;
    if (rec.c) s.c = rec.c;
    if (rec.em) s.ce = rec.em;
    if (rec.cur) s.u = rec.cur;
    if (rec.note) s.n = rec.note;
    if (rec.p) s.p = String(rec.p).slice(0, 80);
    if (rec.price !== "" && rec.price != null && isFinite(Number(rec.price)) && Number(rec.price) >= 0) s.i = [[rec.title ? String(rec.title).slice(0, 80) : "", 1, Number(rec.price)]];
    build();
  });
})();
