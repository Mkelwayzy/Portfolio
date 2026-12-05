/* Product mockups: put a design on a t-shirt, a mug or a banner, see it flat at real size,
   export a PNG preview and a print-ready PDF of the artwork at 1:1 with bleed and crop marks. */
(function () {
  var root = document.getElementById("mk");
  if (!root) return;
  var en = (root.getAttribute("data-ui") || "en") !== "ar";
  var T = en ? {
    prod: "Product", pShirt: "T-shirt front", pMug: "Mug wrap", pBanner: "Roll-up banner",
    shirtD: "A chest print on a flat shirt shape. The print area is a rectangle you size yourself.",
    mugD: "A wrap panel on a flat mug shape. The panel is the part of the mug the print covers.",
    bannerD: "A flat banner panel with its stand. The panel is the printed area, not the whole stand.",
    size: "Print area", w: "Width", h: "Height", mm: "mm",
    art: "Artwork", sendDieline: "Send to dieline", sendPalette: "Send to palette", sendCutout: "Send to cutout", sendNote: "The artwork goes to the next tool in this browser with its file. Nothing is uploaded.", add: "Add artwork", addHint: "PNG, JPG or WebP. Drag it inside the print area, or use the slider.",
    scale: "Artwork scale", fit: "Fill area", centre: "Centre", remove: "Remove artwork",
    none: "No artwork yet. Add an image to see it on the product.",
    preview: "Mockup preview", showArea: "Show print area outline",
    expPng: "Download mockup PNG", expPdf: "Download print PDF",
    prof: "Print file", bleed: "Bleed (mm)", job: "Job name",
    jobHint: "The print PDF holds the artwork only, at 1:1 with bleed and crop marks. The mockup is not in it.",
    check: "Check", ok: "Found", issue: "Issue", nc: "Not checked",
    ppi: "effective resolution", lowRes: "below 200 ppi, will print soft", bigArt: "artwork is smaller than the print area, it will print soft or need enlarging",
    flat: "Flat mockup: it shows placement and size. It is not a photo, so it does not show fabric drape, folds, lighting or how the ink sits on the material.",
    real: "Sizes are exactly what you type. Check your printer's own template for the garment, mug or stand before you send a job.",
    working: "Building the file…", errPdf: "The PDF could not be built.", errImg: "That file could not be read as an image.",
    privacy: "Files never leave this device. Everything is drawn in your browser.",
    pxIn: "The print PDF is in millimetres at 1:1."
  } : {
    prod: "المنتج", pShirt: "تي شيرت من الأمام", pMug: "لف المج", pBanner: "بانر رول أب",
    shirtD: "طبعة على الصدر على شكل تي شيرت مسطح. مساحة الطباعة مستطيل تحدد مقاسه بنفسك.",
    mugD: "وجه لف على شكل مج مسطح. الوجه هو الجزء الذي تغطيه الطبعة من المج.",
    bannerD: "وجه بانر مسطح مع حامله. الوجه هو المساحة المطبوعة، وليس الحامل كله.",
    size: "مساحة الطباعة", w: "العرض", h: "الارتفاع", mm: "مم",
    art: "التصميم", sendDieline: "أرسل إلى الداي لاين", sendPalette: "أرسل إلى ورقة الألوان", sendCutout: "أرسل إلى قص الخلفية", sendNote: "التصميم ينتقل للأداة التالية داخل نفس المتصفح مع ملفه. لا شيء يُرفع.", add: "أضف تصميماً", addHint: "PNG أو JPG أو WebP. اسحبه داخل مساحة الطباعة أو استخدم المنزلق.",
    scale: "مقاس التصميم", fit: "املأ المساحة", centre: "في المنتصف", remove: "احذف التصميم",
    none: "لا يوجد تصميم بعد. أضف صورة لتراها على المنتج.",
    preview: "معاينة الموك أب", showArea: "أظهر حدود مساحة الطباعة",
    expPng: "حمّل صورة الموك أب PNG", expPdf: "حمّل PDF الطباعة",
    prof: "ملف الطباعة", bleed: "البليد (مم)", job: "اسم الشغل",
    jobHint: "PDF الطباعة يحتوي التصميم فقط، بمقاس 1:1 مع البليد وعلامات القص. الموك أب ليس داخله.",
    check: "الفحص", ok: "سليم", issue: "مشكلة", nc: "لم يُفحص",
    ppi: "الدقة الفعلية", lowRes: "أقل من 200 بكسل/بوصة وستطبع ناعمة", bigArt: "التصميم أصغر من مساحة الطباعة وسيحتاج تكبيراً أو سيطلع ناعماً",
    flat: "الموك أب مسطح: يوضح المكان والمقاس. ليس صورة فوتوغرافية، فلا يُظهر ثنية القماش ولا الإضاءة ولا شكل الحبر على الخامة.",
    real: "المقاسات كما تكتبها بالضبط. راجع قالب المطبعة للتي شيرت أو المج أو الحامل قبل إرسال أي شغل.",
    working: "جارٍ بناء الملف…", errPdf: "تعذّر بناء الـPDF.", errImg: "هذا الملف لا يُقرأ كصورة.",
    privacy: "الملفات لا تخرج من جهازك. كل شيء يُرسم داخل متصفحك.",
    pxIn: "PDF الطباعة بالمليمتر وبمقاس 1:1."
  };
  var KEY = "mk-mockups-v1";
  var PRODS = ["shirt", "mug", "banner"];
  var DEF = { shirt: ["300", "400"], mug: ["200", "80"], banner: ["850", "2000"] };
  var S = load();
  function blank() { return { v: 1, prod: "shirt", W: "300", H: "400", bleed: "3", job: "", scale: 100, ox: 0, oy: 0, area: true }; }
  function load() {
    var o = blank();
    try { var r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && typeof r === "object") { for (var k in o) if (k in r) o[k] = r[k]; } } catch (e) {}
    if (PRODS.indexOf(o.prod) < 0) o.prod = "shirt";
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function num(v, d) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : d; }
  function r2(n) { return Math.round(n * 10) / 10; }
  var art = null, artFile = null;
  function bleedMM() { return Math.max(0, Math.min(20, num(S.bleed, 0))); }
  function pw() { return num(S.W, 300); }
  function ph() { return num(S.H, 400); }

  /* ---------- mockup shapes ---------- */
  function shapes() {
    return {
      shirt: { box: [0, 0, 100, 110], path: "M28 12 L8 22 L16 40 L28 35 L28 104 L72 104 L72 35 L84 40 L92 22 L72 12 Q50 27 28 12 Z", area: [0.32, 0.28, 0.36, 0.50] },
      mug: { box: [0, 0, 120, 90], path: "M12 12 h72 a6 6 0 0 1 6 6 v54 a6 6 0 0 1 -6 6 h-72 a6 6 0 0 1 -6 -6 v-54 a6 6 0 0 1 6 -6 z", handle: "M90 30 a16 16 0 0 1 0 30", area: [0.18, 0.24, 0.52, 0.52] },
      banner: { box: [0, 0, 100, 200], path: "M8 8 h84 v150 h-84 z", stand: "M50 158 v28 M32 190 h36", area: [0.11, 0.08, 0.78, 0.70] }
    };
  }
  function areaRect(sh, cw, ch) {
    var a = sh.area;
    var cx = (a[0] + a[2] / 2) * cw, cy = (a[1] + a[3] / 2) * ch;
    var maxW = a[2] * cw, maxH = a[3] * ch, ar = pw() / ph();
    var w = maxW, h = w / ar;
    if (h > maxH) { h = maxH; w = h * ar; }
    return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
  }
  function fitArt(aw, ah) {
    if (!art) return { w: 0, h: 0, bw: 0, bh: 0 };
    var r = art.naturalWidth / art.naturalHeight, w = aw, h = w / r;
    if (h > ah) { h = ah; w = h * r; }
    var sc = (S.scale || 100) / 100;
    return { w: w * sc, h: h * sc, bw: w, bh: h };
  }
  function paint(c, sh, k, ox, oy, withArea) {
    c.save(); c.translate(ox, oy); c.scale(k, k);
    var p = new Path2D(sh.path);
    c.fillStyle = S.prod === "banner" ? "#ffffff" : "#f2efe9"; c.fill(p);
    c.strokeStyle = "#cfcdc6"; c.lineWidth = 1.2; c.stroke(p);
    if (sh.handle) { c.beginPath(); c.lineWidth = 6; c.strokeStyle = "#e7e3db"; c.stroke(new Path2D(sh.handle)); }
    if (sh.stand) { c.beginPath(); c.lineWidth = 2.4; c.strokeStyle = "#b9b6ae"; c.stroke(new Path2D(sh.stand)); }
    c.restore();
    var ar = areaRect(sh, sh.box[2] * k, sh.box[3] * k);
    ar.x += ox; ar.y += oy;
    c.save(); c.beginPath(); c.rect(ar.x, ar.y, ar.w, ar.h); c.clip();
    c.fillStyle = S.prod === "banner" ? "#ffffff" : "#f2efe9"; c.fillRect(ar.x, ar.y, ar.w, ar.h);
    if (art) {
      var f = fitArt(ar.w, ar.h);
      var cx = ar.x + ar.w / 2 + (S.ox || 0) * k, cy = ar.y + ar.h / 2 + (S.oy || 0) * k;
      c.drawImage(art, cx - f.w / 2, cy - f.h / 2, f.w, f.h);
    }
    c.restore();
    if (withArea) { c.save(); c.setLineDash([4, 3]); c.strokeStyle = "#e0187c"; c.lineWidth = 1; c.strokeRect(ar.x, ar.y, ar.w, ar.h); c.restore(); }
    return { ar: ar, k: k };
  }
  function drawMock(cv) {
    var sh = shapes()[S.prod], dpr = Math.min(2, window.devicePixelRatio || 1);
    var cssW = Math.min(root.clientWidth || 360, 760);
    var cssH = Math.round(cssW * (sh.box[3] / sh.box[2]) * 0.92);
    cv.style.width = cssW + "px"; cv.style.height = cssH + "px";
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, cssW, cssH);
    var k = Math.min(cssW / sh.box[2], cssH / sh.box[3]) * 0.94;
    return paint(c, sh, k, (cssW - sh.box[2] * k) / 2, (cssH - sh.box[3] * k) / 2, !!S.area);
  }

  /* ---------- checks ---------- */
  function checks() {
    var rows = [];
    if (!art) { rows.push({ st: "nc", b: T.art, s: T.none }); return rows; }
    var printedMM = fitArt(pw(), ph()).w;
    var dpi = art.naturalWidth / (printedMM / 25.4);
    var fine = dpi >= 200;
    rows.push({ st: fine ? "ok" : "issue", b: T.ppi + " " + Math.round(dpi) + " ppi", s: fine ? T.ok : T.lowRes });
    if ((S.scale || 100) < 100) rows.push({ st: "issue", b: T.bigArt, s: T.issue });
    return rows;
  }

  /* ---------- exports ---------- */
  function download(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function fname(ext) { return "mockup-" + S.prod + "-" + S.W + "x" + S.H + "mm" + ext; }
  function prodName() { return T[S.prod === "shirt" ? "pShirt" : S.prod === "mug" ? "pMug" : "pBanner"]; }
  function crc32(u8) {
    var t = [], c, n, k;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    var crc = 0xffffffff;
    for (var i = 0; i < u8.length; i++) crc = t[(crc ^ u8[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function stampPng(blob, text) {
    return blob.arrayBuffer().then(function (ab) {
      var u = new Uint8Array(ab), end = -1, i;
      for (i = u.length - 8; i >= 8; i--) { if (u[i] === 0x49 && u[i + 1] === 0x45 && u[i + 2] === 0x4e && u[i + 3] === 0x44) { end = i - 4; break; } }
      if (end < 8) return blob;
      var data = new TextEncoder().encode("Description\u0000" + text);
      var chunk = new Uint8Array(12 + data.length), dv = new DataView(chunk.buffer);
      dv.setUint32(0, data.length); chunk[4] = 0x74; chunk[5] = 0x45; chunk[6] = 0x58; chunk[7] = 0x74; chunk.set(data, 8);
      dv.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
      var out = new Uint8Array(u.length + chunk.length);
      out.set(u.subarray(0, end), 0); out.set(chunk, end); out.set(u.subarray(end), end + chunk.length);
      return new Blob([out], { type: "image/png" });
    });
  }
  function creditLine() { return window.BZCREDIT ? BZCREDIT.line() : "Made by Beige Studio | mkelwayzy.vercel.app | mkelwayzy@gmail.com | WhatsApp +201002779252"; }
  function exportPng() {
    var sh = shapes()[S.prod], W = 1600, H = Math.round(W * sh.box[3] / sh.box[2]);
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H + 74;
    var c = cv.getContext("2d"); c.fillStyle = "#ffffff"; c.fillRect(0, 0, cv.width, cv.height);
    var k = Math.min(W / sh.box[2], H / sh.box[3]) * 0.92;
    paint(c, sh, k, (W - sh.box[2] * k) / 2, (H - sh.box[3] * k) / 2, false);
    c.fillStyle = "#111214"; c.font = "700 30px sans-serif"; c.textAlign = "left";
    c.fillText(prodName() + " " + r2(pw()) + " x " + r2(ph()) + " mm", 30, H + 34);
    c.fillStyle = "#6b6e74"; c.font = "400 20px sans-serif";
    c.fillText(en ? "Flat mockup, not a photo. Print area as typed." : "موك أب مسطح، ليس صورة. مساحة الطباعة كما كُتبت.", 30, H + 58);
    cv.toBlob(function (bl) { if (bl) stampPng(bl, creditLine() + " | flat mockup PNG, print area " + r2(pw()) + "x" + r2(ph()) + " mm").then(function (o) { download(o, fname("-mockup.png")); }); }, "image/png");
  }
  function loadPdfLib() { if (window.PDFLib) return Promise.resolve(window.PDFLib); return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "/assets/vendor/pdf-lib.min.js?v=arabic-cmap-1"; s.onload = function () { window.PDFLib ? res(window.PDFLib) : rej(new Error("pdflib")); }; s.onerror = function () { rej(new Error("pdflib")); }; document.head.appendChild(s); }); }
  function latin(t) { t = String(t || ""); var o = t.replace(/[^\x20-\x7e]/g, ""); return o === t ? o : (o + " [non-Latin text omitted]").trim(); }
  /* Arabic in the print sheet: embedded IBM Plex Sans Arabic (SIL OFL 1.1), whole font, no subsetting. */
  var MF = null;
  function mFonts() {
    if (MF) return MF;
    var kit = window.fontkit ? Promise.resolve(window.fontkit) : new Promise(function (res, rej) {
      var sc = document.createElement("script"); sc.src = "/assets/vendor/fontkit.umd.min.js";
      sc.onload = function () { res(window.fontkit); }; sc.onerror = rej; document.head.appendChild(sc);
    });
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("font"); return r.arrayBuffer(); }); };
    MF = Promise.all([kit, get("/assets/fonts/IBMPlexSansArabic-Regular.ttf"), get("/assets/fonts/IBMPlexSansArabic-Bold.ttf")])
      .then(function (a) { return { kit: a[0], reg: new Uint8Array(a[1]), bold: new Uint8Array(a[2]) }; });
    return MF;
  }
  var MRR = /[\u0590-\u05FF\u0600-\u065F\u066A-\u06FF\u0700-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  var MLL = /[A-Za-z0-9\u00C0-\u024F\u0660-\u0669\u06F0-\u06F9]/;
  var MMIR = { "(": ")", ")": "(", "[": "]", "]": "[", "<": ">", ">": "<", "{": "}", "}": "{" };
  function mMirror(s) { return s.replace(/[()\[\]<>{}]/g, function (c) { return MMIR[c]; }); }
  function mRuns(s, baseR) {
    var ch = Array.from(String(s)), ty = ch.map(function (c, i) {
      if (MRR.test(c)) return "R";
      if (MLL.test(c)) return "L";
      if ((c === "+" || c === "#") && ch[i + 1] && MLL.test(ch[i + 1])) return "L";
      if (c === "%" && ch[i - 1] && MLL.test(ch[i - 1])) return "L";
      return "N";
    }), base = baseR ? "R" : "L", i = 0, n = ch.length;
    while (i < n) {
      if (ty[i] !== "N") { i++; continue; }
      var j = i; while (j < n && ty[j] === "N") j++;
      var pr = i > 0 ? ty[i - 1] : base, q = j < n ? ty[j] : base, r = pr === q ? pr : base;
      for (var k = i; k < j; k++) ty[k] = r;
      i = j;
    }
    var out = [];
    ch.forEach(function (c, k) { var t = ty[k]; if (out.length && out[out.length - 1].r === (t === "R")) out[out.length - 1].s += c; else out.push({ s: c, r: t === "R" }); });
    return baseR ? out.reverse() : out;
  }
  function exportPdf() {
    if (!art) return Promise.reject(new Error("noart"));
    var PRODEN = { shirt: "T-shirt front", mug: "Mug wrap", banner: "Roll-up banner" };
    return loadPdfLib().then(function (PL) {
      var b = bleedMM(), pt = 72 / 25.4, W = pw(), H = ph(), M = b + 18, ar = !en;
      var PRODAR = { shirt: "تي شيرت من الأمام", mug: "لف المج", banner: "بانر رول أب" };
      var MS = { title: "ملف طباعة: التصميم فقط", job: "المشروع", prod: "المنتج", area: "مساحة الطباعة", bleed: "البليد", scale: "مقياس التصميم", date: "التاريخ", res: "الدقة", notSet: "(غير محدد)", note: "هذا الملف يحتوي التصميم فقط، وليس صورة موك أب. التصميم موضوع كما أُرسل، بدون تحويل ألوان." };
      var info = [["Job", S.job || "(not set)"], ["Product", PRODEN[S.prod]], ["Print area", r2(W) + " x " + r2(H) + " mm (1:1)"], ["Bleed", r2(b) + " mm"], ["Artwork scale", (S.scale || 100) + "%"], ["Date", new Date().toISOString().slice(0, 10)]];
      var infoAr = [[MS.job, S.job || MS.notSet], [MS.prod, PRODAR[S.prod] || PRODEN[S.prod]], [MS.area, r2(W) + " × " + r2(H) + " مم (1:1)"], [MS.bleed, r2(b) + " مم"], [MS.scale, (S.scale || 100) + "%"], [MS.date, new Date().toISOString().slice(0, 10)]];
      var printedMM = art ? fitArt(W, H).w : 0, dpi = printedMM ? art.naturalWidth / (printedMM / 25.4) : 0;
      if (dpi && dpi < 200) {
        info.push(["Resolution", Math.round(dpi) + " ppi - below 200 ppi, will print soft"]);
        infoAr.push([MS.res, Math.round(dpi) + " بكسل/بوصة، أقل من 200 وستطبع ناعمة"]);
      }
      var sepMM = H + Math.max(9, b + 5), titleMM = sepMM + 7;
      var rowMM = function (i) { return titleMM + 6.5 + i * 5.5; };
      var noteMM = rowMM(info.length - 1) + 7, creditMM = noteMM + 6;
      var pwmm = W + 2 * M, phmm = creditMM + 14;
      return PL.PDFDocument.create().then(function (doc) {
        return Promise.all([doc.embedFont(PL.StandardFonts.HelveticaBold), doc.embedFont(PL.StandardFonts.Helvetica)]).then(function (f) {
          var af = ar ? mFonts().then(function (B) {
            doc.registerFontkit(B.kit);
            return Promise.all([doc.embedFont(B.reg, { subset: false }), doc.embedFont(B.bold, { subset: false })]);
          }).catch(function () { return null; }) : Promise.resolve(null);
          return af.then(function (ff) {
            return (window.BZCREDIT ? BZCREDIT.embedLogo(doc) : Promise.resolve(null)).then(function (lg) { return { doc: doc, fb: f[0], fr: f[1], AF: ff ? ff[0] : null, AB: ff ? ff[1] : null, logo: lg }; });
          });
        });
      }).then(function (dd) {
        var doc = dd.doc, fb = dd.fb, fr = dd.fr, logo = dd.logo, AF = dd.AF, AB = dd.AB, page = doc.addPage([pwmm * pt, phmm * pt]);
        var rtlOk = ar && AF && AB;
        if (rtlOk) { PL.BZArabicCMap.enable(AF); PL.BZArabicCMap.enable(AB); }
        function drawT(t, x, y, size, bold, color) {
          var s = String(t == null ? "" : t); if (!s) return;
          var font = bold ? AB : AF, runs = mRuns(s, true), ws = runs.map(function (r) { var g = r.r ? mMirror(r.s) : r.s; return font.widthOfTextAtSize(g, size); });
          var tw = ws.reduce(function (z, v) { return z + v; }, 0), x0 = x - tw;
          runs.forEach(function (r, i) { var g = r.r ? mMirror(r.s) : r.s; if (g.trim()) page.drawText(g, { x: x0, y: y, size: size, font: font, color: color }); x0 += ws[i]; });
        }
        var mark = PL.cmyk(1, 1, 1, 1), ink = PL.cmyk(0, 0, 0, 0.85), grey = PL.cmyk(0, 0, 0, 0.62), red = PL.cmyk(0, 1, 1, 0.2);
        function X(mm) { return (M + mm) * pt; }
        function YM(mm) { return (phmm - mm) * pt; }
        page.setTrimBox(X(0), YM(H), W * pt, H * pt);
        page.setBleedBox(X(-b), YM(H + b), (W + 2 * b) * pt, (H + 2 * b) * pt);
        var cv = document.createElement("canvas");
        var px = Math.min(4000, Math.max(1200, Math.round(W * 300 / 25.4)));
        cv.width = px; cv.height = Math.round(px * H / W);
        var c = cv.getContext("2d");
        c.fillStyle = "#ffffff"; c.fillRect(0, 0, cv.width, cv.height);
        var f = fitArt(W, H), aw = f.w * (cv.width / W), ah = f.h * (cv.height / H);
        var cx = cv.width / 2 + (S.ox || 0) * (cv.width / W), cy = cv.height / 2 + (S.oy || 0) * (cv.height / H);
        c.drawImage(art, cx - aw / 2, cy - ah / 2, aw, ah);
        return new Promise(function (res) { cv.toBlob(function (bl) { bl.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }); }, "image/png"); }).then(function (bytes) {
          return doc.embedPng(bytes).then(function (img) {
            page.drawImage(img, { x: X(0), y: YM(H), width: W * pt, height: H * pt });
            if (b > 0) page.drawRectangle({ x: X(-b), y: YM(H + b), width: (W + 2 * b) * pt, height: (H + 2 * b) * pt, borderColor: red, borderWidth: 0.25, borderDashArray: [2, 2] });
            var gap = b + 1.5, len = 5;
            [[0, 0, -1, 1], [W, 0, 1, 1], [0, H, -1, -1], [W, H, 1, -1]].forEach(function (q) {
              var cx2 = X(q[0]), cy2 = YM(q[1]);
              page.drawLine({ start: { x: cx2 + q[2] * gap * pt, y: cy2 }, end: { x: cx2 + q[2] * (gap + len) * pt, y: cy2 }, thickness: 0.25, color: mark });
              page.drawLine({ start: { x: cx2, y: cy2 - q[3] * gap * pt }, end: { x: cx2, y: cy2 - q[3] * (gap + len) * pt }, thickness: 0.25, color: mark });
            });
            page.drawLine({ start: { x: 10 * pt, y: YM(sepMM) }, end: { x: pwmm * pt - 10 * pt, y: YM(sepMM) }, thickness: 0.5, color: ink });
            if (rtlOk) {
              drawT(MS.title, (pwmm - 10) * pt, YM(titleMM), 8, true, ink);
              infoAr.forEach(function (r, i) { drawT(r[0] + ": " + r[1], (pwmm - 10) * pt, YM(rowMM(i)), 6.5, false, ink); });
              drawT(MS.note, (pwmm - 10) * pt, YM(noteMM), 6, false, red);
            } else {
              page.drawText("PRINT FILE: ARTWORK ONLY", { x: 10 * pt, y: YM(titleMM), size: 8, font: fb, color: ink });
              info.forEach(function (r, i) { page.drawText(r[0] + ": " + latin(r[1]), { x: 10 * pt, y: YM(rowMM(i)), size: 6.5, font: fr, color: ink }); });
              page.drawText("Flat mockup is not in this file. Artwork is placed as supplied, no colour conversion.", { x: 10 * pt, y: YM(noteMM), size: 6, font: fr, color: red });
            }
            var tx = 10;
            if (logo) {
              var lh = 5, lw = lh * (logo.width / logo.height);
              page.drawImage(logo, { x: 10 * pt, y: YM(creditMM) - 1.4 * pt, width: lw * pt, height: lh * pt });
              tx = 10 + lw + 2.5;
            }
            var cr = window.BZCREDIT ? BZCREDIT.pdf(page, PL, { doc: doc, x: tx * pt, y: YM(creditMM), arY: YM(creditMM + 6.2), size: 5.6, arSize: 5.6, font: fr, color: grey, logo: false }) : null;
            if (!cr) page.drawText(creditLine(), { x: tx * pt, y: YM(creditMM), size: 5.6, font: fr, color: grey });
            var done = function () {
              doc.setTitle(fname("")); doc.setSubject("Print file: artwork only, 1:1 with bleed and crop marks. " + creditLine()); doc.setAuthor("Beige Studio"); doc.setCreator("Beige Studio mockups tool, mkelwayzy.vercel.app");
              return doc.save();
            };
            return cr ? cr.then(done) : done();
          });
        });
      });
    });
  }

  /* ---------- UI ---------- */
  function field(lbl, key) {
    var row = el("div", "sz-row"); row.appendChild(el("span", "sz-lbl", lbl));
    var inp = document.createElement("input"); inp.className = "sz-num"; inp.setAttribute("inputmode", "decimal"); inp.setAttribute("dir", "ltr"); inp.setAttribute("aria-label", lbl);
    inp.value = S[key]; inp.addEventListener("input", function () { var v = inp.value.replace(/[^0-9.]/g, ""); S[key] = v; inp.value = v; save(); refresh(); });
    row.appendChild(inp); return row;
  }
  var ui = {};
  function refresh() { if (ui.mock) drawMock(ui.mock); if (ui.rows) renderRows(); }
  function renderRows() {
    ui.rows.innerHTML = "";
    checks().forEach(function (r) { var d = el("div", "hf-row " + (r.st === "ok" ? "found" : r.st === "issue" ? "bad" : "missing")); d.appendChild(el("b", "", r.b)); d.appendChild(el("span", "hf-state", r.s)); ui.rows.appendChild(d); });
  }
  function render() {
    root.innerHTML = "";
    var box = el("div", "dl"); root.appendChild(box);
    var c1 = el("div", "sz-card"); box.appendChild(c1);
    c1.appendChild(el("b", "", T.prod));
    var pk = el("div", "dl-pick");
    [["shirt", T.pShirt, T.shirtD], ["mug", T.pMug, T.mugD], ["banner", T.pBanner, T.bannerD]].forEach(function (o) {
      var bt = el("button", "dl-tp" + (S.prod === o[0] ? " on" : ""), ""); bt.type = "button";
      bt.setAttribute("aria-pressed", S.prod === o[0] ? "true" : "false");
      bt.setAttribute("aria-label", o[1] + ". " + o[2]); bt.title = o[1] + ". " + o[2];
      var tc = document.createElement("canvas"); tc.width = 120; tc.height = 100; tc.setAttribute("aria-hidden", "true");
      drawThumb(tc, o[0]); bt.appendChild(tc); bt.appendChild(el("span", "", o[1]));
      bt.addEventListener("click", function () { S.prod = o[0]; S.W = DEF[o[0]][0]; S.H = DEF[o[0]][1]; S.ox = 0; S.oy = 0; save(); render(); });
      pk.appendChild(bt);
    });
    c1.appendChild(pk);
    c1.appendChild(el("p", "co-note", S.prod === "shirt" ? T.shirtD : S.prod === "mug" ? T.mugD : T.bannerD));
    c1.appendChild(el("b", "", T.size));
    c1.appendChild(field(T.w + " (" + T.mm + ")", "W"));
    c1.appendChild(field(T.h + " (" + T.mm + ")", "H"));

    var c2 = el("div", "sz-card"); box.appendChild(c2);
    c2.appendChild(el("b", "", T.art)); c2.appendChild(el("p", "co-note", T.addHint));
    var fi = document.createElement("input"); fi.type = "file"; fi.accept = "image/png,image/jpeg,image/webp"; fi.style.display = "none";
    var add = el("button", "sz-go", T.add); add.type = "button"; add.addEventListener("click", function () { fi.click(); });
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      var im = new Image();
      im.onload = function () { art = im; artFile = f; refresh(); };
      im.onerror = function () { alert(T.errImg); };
      im.src = URL.createObjectURL(f);
    });
    c2.appendChild(add); c2.appendChild(fi);
    if (window.BZP) {
      var sendRow = el("div", "row");
      [["dieline", T.sendDieline], ["palette", T.sendPalette], ["cutout", T.sendCutout]].forEach(function (o) {
        var b = el("button", "pc-mini", o[1]); b.type = "button";
        b.addEventListener("click", function () {
          if (!artFile) { alert(T.none); return; }
          b.disabled = true;
          BZP.send(o[0], { kind: "art", name: artFile.name || "artwork.png", blob: artFile, from: "mockups" }).catch(function () { b.disabled = false; alert(T.errImg); });
        });
        sendRow.appendChild(b);
      });
      c2.appendChild(sendRow);
      c2.appendChild(el("p", "co-note", T.sendNote));
    }
    var sc = document.createElement("input"); sc.type = "range"; sc.min = 20; sc.max = 300; sc.value = S.scale || 100; sc.setAttribute("aria-label", T.scale);
    sc.addEventListener("input", function () { S.scale = +sc.value; save(); refresh(); });
    var rw = el("div", "sz-row"); rw.appendChild(el("span", "sz-lbl", T.scale)); rw.appendChild(sc); c2.appendChild(rw);
    var brow = el("div", "row");
    var bc = el("button", "pc-mini", T.centre); bc.type = "button"; bc.addEventListener("click", function () { S.ox = 0; S.oy = 0; save(); refresh(); });
    var bf = el("button", "pc-mini", T.fit); bf.type = "button"; bf.addEventListener("click", function () {
      if (art) { var r = art.naturalWidth / art.naturalHeight, aw = pw(), ah = ph(), bw = Math.min(aw, ah * r), bh = bw / r; S.scale = Math.min(300, Math.max(100, Math.round(Math.max(aw / bw, ah / bh) * 100))); } else { S.scale = 100; }
      S.ox = 0; S.oy = 0; save(); render();
    });
    var br = el("button", "pc-mini", T.remove); br.type = "button"; br.addEventListener("click", function () { art = null; refresh(); });
    brow.appendChild(bc); brow.appendChild(bf); brow.appendChild(br); c2.appendChild(brow);

    var c3 = el("div", "sz-card"); box.appendChild(c3);
    c3.appendChild(el("b", "", T.preview));
    var wrap = el("div", "dl-view"); ui.mock = document.createElement("canvas"); wrap.appendChild(ui.mock); c3.appendChild(wrap);
    var lab = el("label", "dl-lay"); var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!S.area;
    cb.addEventListener("change", function () { S.area = cb.checked; save(); refresh(); });
    lab.appendChild(cb); lab.appendChild(el("span", "", T.showArea)); c3.appendChild(lab);
    c3.appendChild(el("p", "co-note", T.flat));
    c3.appendChild(el("p", "co-note", T.real));

    var c4 = el("div", "sz-card"); box.appendChild(c4);
    c4.appendChild(el("b", "", T.prof));
    c4.appendChild(field(T.bleed, "bleed"));
    var jr = el("div", "sz-row"); jr.appendChild(el("span", "sz-lbl", T.job));
    var ji = document.createElement("input"); ji.className = "sz-num"; ji.style.width = "170px"; ji.maxLength = 40; ji.value = S.job || ""; ji.setAttribute("aria-label", T.job);
    ji.addEventListener("input", function () { S.job = ji.value; save(); }); jr.appendChild(ji); c4.appendChild(jr);
    c4.appendChild(el("p", "co-note", T.jobHint));

    var c5 = el("div", "sz-card"); box.appendChild(c5);
    c5.appendChild(el("b", "", T.check)); ui.rows = el("div", "hf"); c5.appendChild(ui.rows);
    var brow2 = el("div", "row");
    var p1 = el("button", "sz-go", T.expPng); p1.type = "button"; p1.addEventListener("click", exportPng);
    var p2 = el("button", "sz-go", T.expPdf); p2.type = "button";
    p2.addEventListener("click", function () { p2.disabled = true; var old = p2.textContent; p2.textContent = T.working; exportPdf().then(function (bytes) { download(new Blob([bytes], { type: "application/pdf" }), fname(".pdf")); }, function () { alert(T.errPdf); }).then(function () { p2.disabled = false; p2.textContent = old; }); });
    brow2.appendChild(p1); brow2.appendChild(p2); c5.appendChild(brow2);
    c5.appendChild(el("p", "co-note", T.privacy));
    c5.appendChild(el("p", "co-note", T.pxIn));
    renderRows(); drawMock(ui.mock);
    if (!root._rs) { root._rs = 1; window.addEventListener("resize", function () { if (ui.mock) drawMock(ui.mock); }); }
    var drag = null;
    ui.mock.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, ox: S.ox || 0, oy: S.oy || 0 }; try { ui.mock.setPointerCapture(e.pointerId); } catch (err) {} });
    ui.mock.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var g = drawMock(ui.mock), k = g.k || 1;
      S.ox = drag.ox + (e.clientX - drag.x) / k; S.oy = drag.oy + (e.clientY - drag.y) / k; refresh();
    });
    ui.mock.addEventListener("pointerup", function () { if (drag) { drag = null; save(); } });
    root._dbg = { hasArt: function () { return !!art; }, geometry: function () { var sh = shapes()[S.prod]; return { prod: S.prod, w: pw(), h: ph(), area: areaRect(sh, sh.box[2], sh.box[3]) }; }, checks: checks, state: function () { return S; } };
  }
  function takeFromStore() {
    if (!window.BZP) return;
    BZP.take().then(function (rec) {
      if (!rec) return;
      var f = BZP.file(rec);
      if (!f) return;
      var im = new Image();
      im.onload = function () { art = im; artFile = f; render(); };
      im.onerror = function () {};
      im.src = URL.createObjectURL(rec.blob);
    }).catch(function () {});
  }

  function drawThumb(c, id) {
    var sh = shapes()[id], x = c.getContext("2d"), pad = 6;
    var k = Math.min((c.width - 2 * pad) / sh.box[2], (c.height - 2 * pad) / sh.box[3]);
    x.clearRect(0, 0, c.width, c.height); x.save();
    x.translate((c.width - sh.box[2] * k) / 2, (c.height - sh.box[3] * k) / 2); x.scale(k, k);
    var p = new Path2D(sh.path); x.fillStyle = id === "banner" ? "#fff" : "#f2efe9"; x.fill(p); x.strokeStyle = "#cfcdc6"; x.lineWidth = 1.4; x.stroke(p);
    if (sh.handle) { x.beginPath(); x.lineWidth = 6; x.strokeStyle = "#e7e3db"; x.stroke(new Path2D(sh.handle)); }
    if (sh.stand) { x.beginPath(); x.lineWidth = 2.4; x.strokeStyle = "#b9b6ae"; x.stroke(new Path2D(sh.stand)); }
    var a = sh.area; x.setLineDash([3, 2]); x.strokeStyle = "#e0187c"; x.lineWidth = 1;
    x.strokeRect(a[0] * sh.box[2], a[1] * sh.box[3], a[2] * sh.box[2], a[3] * sh.box[3]);
    x.restore();
  }
  render();
  takeFromStore();
})();
