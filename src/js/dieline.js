/* Packaging dieline placer: box or label dieline from dimensions, artwork placed in mm,
   cut/fold/glue on separate PDF layers, checks against a printer profile, PNG fold preview.
   Runs in the browser. pdf-lib is loaded from /assets/vendor on first export. */
(function () {
  var root = document.getElementById("dl"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    tpl: "Template", tBox: "Straight tuck-end box", tRte: "Reverse tuck-end box", tSleeve: "Sleeve (open ends)", tLabel: "Flat label", tHint: "Pick a template. Each picture is the real flat shape of that template.",
    tBoxD: "One piece, tuck flap top and bottom, glue flap on one long edge. Glued into a tube, opens from one end.",
    tRteD: "Same one-piece carton, but the top tuck is on one face and the bottom tuck on the opposite face.",
    tSleeveD: "A tube with no tuck flaps, open at both ends. Slides over a tray or an inner box.",
    tLabelD: "A single rectangle with bleed and safe margin, for a jar, bottle or sticker sheet.",
    tCarton: "Shipping carton (RSC-style)", tTag: "Hang tag (hole)", tWrap: "Bottle or can wrap label",
    tCartonD: "Regular slotted carton: four body panels, a top and a bottom flap on each panel that meet in the middle, and a glue tab on one edge. The slots between neighbouring flaps are cuts, not folds.",
    tTagD: "A rectangle with a round hang hole near the top edge, cut out on the cut layer.",
    tWrapD: "A wrap label with a glue strip on one end. The strip folds under the label and is not printed.",
    w: "Width", h: "Height", d: "Depth", tuck: "Tuck flap", glue: "Glue tab", hole: "Hole diameter", glueStrip: "Glue strip", mm: "mm",
    fromTool: "Artwork received from another tool in this browser.", sendCutout: "Send art to cutout", job: "Job name", printerName: "Printer name", jobHint: "Job and printer names print as typed. Arabic is set in an embedded Arabic font, in its own reading direction.",
    d3title: "3D fold preview", d3open: "Open 3D preview", d3loading: "Loading 3D...", d3none: "3D is not available in this browser. The flat preview and the PDF still work.", d3box: "3D preview is available for the box template.", d3fold: "Fold", d3fold0: "Flat", d3fold1: "Closed", d3play: "Fold it", d3note: "Drag to rotate, pinch or scroll to zoom. Your art is drawn from the same numbers as the flat file. Simplified: tucks and glue tab are plain rectangles, no thickness, no dust flaps.",
    pHole: "Hole diameter must be a number of at least 1 mm.", holeArt: "covers the hang hole", d3tpl: "3D preview is built for the straight tuck-end, reverse tuck-end and sleeve templates. This template is flat only.",
    pWidth: "Width must be a number of at least 5 mm.", pHeight: "Height must be a number of at least 5 mm.", pDepth: "Depth must be at least 1 mm. A box needs depth.", pTuck: "Tuck flap is not a valid number.", pGlue: "Glue tab is not a valid number.", pBleed: "Bleed is not a valid number.", pBig: "The flat size with bleed is over 1500 mm. Reduce the size.", pBlock: "Fix the size above before exporting. Nothing was exported.",
    prodNote: "NOT A PRODUCTION DIELINE. Simplified: flaps are plain rectangles (no dust flaps, no curved tucks, no lock tabs). The fold preview is a flat oblique sketch, not a 3D render. Cut and fold are CMYK lines on named layers, not spot colours. Artwork is placed as-is, with no colour conversion. Panel sizes are used exactly as typed: no board thickness, tuck gap or glue taper is added. Send your printer's own dieline for production.",
    prof: "Printer profile", bleed: "Bleed (mm)", margin: "Safe margin (mm)", marginHint: "Distance art must keep from folds and cuts. Leave empty if you have no profile yet.",
    dims: "Dimensions", preview: "Preview", layers: "Layers",
    lArt: "Artwork", lCut: "Cut", lFold: "Fold", lGlue: "Glue", lNames: "Names", lPrinter: "Printer dieline",
    art: "Artwork", add: "Add artwork", addHint: "PNG, JPG or WebP. Each image is placed in millimetres and can fill a panel.",
    panel: "Panel", fill: "Fill panel", center: "Centre in panel", fit: "Fit", cover: "Cover box", contain: "Fit inside box",
    x: "X", y: "Y", bw: "Width", bh: "Height", remove: "Remove", nudge: "Move 1 mm",
    none: "No artwork yet. Add an image and place it on a panel.",
    printerLoad: "Load printer's dieline (reference)", printerHint: "PNG, JPG or SVG, scaled to the flat size. Shown on its own layer. Not measured.",
    printerRemove: "Remove printer dieline",
    check: "Check", ok: "Found", issue: "Issue", nc: "Not checked",
    expPdf: "Download print PDF", expPng: "Download fold preview PNG",
    working: "Building the file…", errImg: "That file could not be read as an image.", errPdf: "The PDF could not be built.",
    privacy: "Files never leave this device. Everything is drawn in your browser.",
    pxIn: "Panels are named in English in the exported files so the printer can read them.",
    noMargin: "No safe margin set, so distance to folds and cuts was not checked.",
    crossFold: "crosses the fold", nearFold: "is near the fold", nearCut: "is near the cut", pastBleed: "goes past the bleed by", outside: "is outside the dieline",
    ppi: "effective resolution", lowRes: "below 200 ppi, will print soft", small: "no art placed", printerNC: "Printer dieline is loaded as a reference. Its lines were not measured."
  } : {
    tpl: "القالب", tBox: "علبة مستقيمة بلسان إغلاق", tRte: "علبة بلسان عكسي", tSleeve: "سليف (غلاف مفتوح الطرفين)", tLabel: "ليبل مسطح", tHint: "اختر قالباً. كل صورة هي الشكل المسطح الحقيقي لذلك القالب.",
    tBoxD: "قطعة واحدة، لسان طي أعلى وأسفل ولسان غراء على أحد الجانبين الطويلين. تُلصق أنبوباً وتُفتح من جهة واحدة.",
    tRteD: "نفس العلبة، لكن لسان الأعلى على وجه ولسان الأسفل على الوجه المقابل.",
    tSleeveD: "أنبوب بلا ألسنة طي، مفتوح من الجهتين، ينزلق على صينية أو علبة داخلية.",
    tLabelD: "مستطيل واحد بهوامش قص وأمان، لبرطمان أو زجاجة أو ورقة استيكرات.",
    tCarton: "كرتونة شحن بألسنة علوية وسفلية", tTag: "تاج تعليق بفتحة", tWrap: "ليبل لف لزجاجة أو علبة صفيح",
    tCartonD: "كرتونة بأربعة أوجه، ولكل وجه لسان علوي ولسان سفلي يتقابلان في المنتصف، ولسان غراء على أحد الجانبين. الفراغات بين الألسنة قص وليست طيّات.",
    tTagD: "مستطيل بفتحة تعليق دائرية قريبة من الحرف العلوي، تُقص على طبقة القص.",
    tWrapD: "ليبل لف بلسان غراء على طرفه. الشريط يُطوى تحت الليبل ولا يُطبع.",
    w: "العرض", h: "الارتفاع", d: "العمق", tuck: "لسان الإغلاق", glue: "لسان الغراء", hole: "قطر الفتحة", glueStrip: "شريط الغراء", mm: "مم",
    fromTool: "وصل تصميم من أداة أخرى في نفس المتصفح.", sendCutout: "أرسل التصميم إلى قص الخلفية", job: "اسم الشغل", printerName: "اسم المطبعة", jobHint: "اسم الشغل واسم المطبعة يُطبعان كما تكتبهما. العربي يُكتب بخط عربي مضمَّن داخل الملف وباتجاه قراءته.",
    d3title: "معاينة الطي 3D", d3open: "افتح معاينة 3D", d3loading: "جارٍ تحميل 3D...", d3none: "3D غير متاح في هذا المتصفح. المعاينة المسطحة والـPDF يعملان.", d3box: "معاينة 3D متاحة لقالب العلبة.", d3fold: "الطي", d3fold0: "مسطح", d3fold1: "مغلقة", d3play: "اطوِها", d3note: "اسحب للتدوير والمس بإصبعين أو مرّر للتكبير. التصميم يُرسم من نفس أرقام الملف المسطح. مبسّط: الألسنة ولسان الغراء مستطيلات بدون سُمك وبدون أجنحة غبار.",
    pHole: "قطر الفتحة لازم يكون رقماً لا يقل عن 1 مم.", holeArt: "يغطي فتحة التعليق", d3tpl: "معاينة 3D مبنية لقوالب العلبة بلسان طي والسليف. هذا القالب مسطح فقط.",
    pWidth: "العرض لازم يكون رقماً لا يقل عن 5 مم.", pHeight: "الارتفاع لازم يكون رقماً لا يقل عن 5 مم.", pDepth: "العمق لازم يكون 1 مم على الأقل. العلبة تحتاج عمقاً.", pTuck: "لسان الإغلاق ليس رقماً صحيحاً.", pGlue: "لسان الغراء ليس رقماً صحيحاً.", pBleed: "البليد ليس رقماً صحيحاً.", pBig: "المقاس المسطح مع البليد يتجاوز 1500 مم. صغّر المقاس.", pBlock: "صحّح المقاس أعلاه قبل التصدير. لم يُصدَّر شيء.",
    prodNote: "هذا ليس داي لاين للإنتاج. مبسّط: الألسنة مستطيلات عادية (بدون أجنحة غبار ولا أطراف مقوسة ولا ألسنة قفل). معاينة الطي رسم مائل مسطح وليست 3D. القص والطي خطوط CMYK على طبقات مسماة وليست ألواناً خاصة. التصميم يوضع كما هو بدون تحويل ألوان. أبعاد الأوجه تُستخدم كما كتبتها تماماً: لا يُضاف سُمك كرتون ولا فراغ للسان ولا تدريج للغراء. أرسل للمطبعة الداي لاين الخاص بها للإنتاج.",
    prof: "إعدادات المطبعة", bleed: "البليد (مم)", margin: "الهامش الآمن (مم)", marginHint: "المسافة التي يلزم أن يبتعدها التصميم عن الطيات والقص. اتركه فارغاً لو ما عندك إعدادات المطبعة.",
    dims: "الأبعاد", preview: "المعاينة", layers: "الطبقات",
    lArt: "التصميم", lCut: "القص", lFold: "الطي", lGlue: "الغراء", lNames: "الأسماء", lPrinter: "داي لاين المطبعة",
    art: "التصميم", add: "أضف تصميماً", addHint: "PNG أو JPG أو WebP. كل صورة تُوضع بالمليمتر ويمكن أن تملأ وجهاً.",
    panel: "الوجه", fill: "املأ الوجه", center: "في منتصف الوجه", fit: "الملاءمة", cover: "تغطية الصندوق", contain: "داخل الصندوق",
    x: "س", y: "ص", bw: "العرض", bh: "الارتفاع", remove: "حذف", nudge: "حرّك 1 مم",
    none: "لا يوجد تصميم بعد. أضف صورة وضعها على وجه.",
    printerLoad: "حمّل داي لاين المطبعة (مرجع)", printerHint: "PNG أو JPG أو SVG، يُمدَّد على مقاس القالب ويظهر في طبقة مستقلة. لا يُقاس.",
    printerRemove: "أزل داي لاين المطبعة",
    check: "الفحص", ok: "سليم", issue: "مشكلة", nc: "لم يُفحص",
    expPdf: "حمّل PDF الطباعة", expPng: "حمّل معاينة الطي PNG",
    working: "جارٍ بناء الملف…", errImg: "هذا الملف لا يُقرأ كصورة.", errPdf: "تعذّر بناء الـPDF.",
    privacy: "الملفات لا تخرج من جهازك. كل شيء يُرسم داخل متصفحك.",
    pxIn: "أسماء الأوجه بالإنجليزية في الملفات المصدّرة ليقرأها المطبعجي.",
    noMargin: "لم تحدد هامشاً آمناً، فلم تُفحص المسافة عن الطيات والقص.",
    crossFold: "يعبر خط الطي", nearFold: "قريب من خط الطي", nearCut: "قريب من خط القص", pastBleed: "يتجاوز البليد بمقدار", outside: "خارج الداي لاين",
    ppi: "الدقة الفعلية", lowRes: "أقل من 200 بكسل/بوصة وستطبع ناعمة", small: "لم يوضع تصميم",
    printerNC: "داي لاين المطبعة محمّل كمرجع فقط، ولم تُقَس خطوطه."
  };

  var KEY = "mk-dieline-v1";
  var S = load();
  var items = [], printer = null, busy = "", uid = 0;
  var vis = { art: true, cut: true, fold: true, glue: true, names: true, printer: true };
  var EPS = 0.01;

  function blank() { return { v: 1, tpl: "box", W: "80", H: "120", D: "40", T: "15", G: "15", bleed: "3", margin: "", job: "", printer: "" }; }
  function load() {
    var o = blank();
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!r || r.v !== 1) return o;
      ["W", "H", "D", "T", "G", "bleed", "margin"].forEach(function (k) { if (typeof r[k] === "string") o[k] = r[k].replace(/[^0-9.]/g, "").slice(0, 6); });
      if (TPLS.indexOf(r.tpl) >= 0) o.tpl = r.tpl;
    } catch (e) { return blank(); }
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }
  function num(v, d) { var n = parseFloat(v); return isFinite(n) && n >= 0 ? n : d; }
  function clean(v) {
    v = String(v == null ? "" : v).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[\u06f0-\u06f9]/g, function (c) { return c.charCodeAt(0) - 0x6f0; })
      .replace(/[\u066b\u066c,]/g, ".").replace(/[^0-9.]/g, "");
    var i = v.indexOf("."); if (i >= 0) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, "");
    return v.slice(0, 7);
  }
  function raw(k) { var v = parseFloat(S[k]); return isFinite(v) ? v : NaN; }
  function problems() {
    var P = [], box = hasDepth(S.tpl), w = raw("W"), h = raw("H"), d = raw("D");
    if (!(w >= 5)) P.push(T.pWidth); if (!(h >= 5)) P.push(T.pHeight);
    if (box && !(d >= 1)) P.push(T.pDepth);
    if (hasTuck(S.tpl) && !isFinite(raw("T"))) P.push(T.pTuck);
    if (hasHole(S.tpl) && !(raw("T") >= 1)) P.push(T.pHole);
    if (hasGlue(S.tpl) && !isFinite(raw("G"))) P.push(T.pGlue);
    if (!isFinite(raw("bleed"))) P.push(T.pBleed);
    if (isFinite(w) && isFinite(h)) { var gg = geometry(); if (gg.w + 2 * (bleedMM() + 8) > 1500 || gg.h + 2 * (bleedMM() + 8) > 1500) P.push(T.pBig); }
    return P;
  }
  function r2(n) { return Math.round(n * 100) / 100; }

  /* ---------- geometry ---------- */
  var TN = { box: "Straight tuck-end box", rte: "Reverse tuck-end box", sleeve: "Sleeve (open ends)", label: "Flat label", carton: "Shipping carton (RSC-style)", tag: "Hang tag (hole)", wrap: "Bottle or can wrap label" };
  var TPLS = ["box", "rte", "sleeve", "label", "carton", "tag", "wrap"];
  function hasDepth(t) { return t === "box" || t === "rte" || t === "sleeve" || t === "carton"; }
  function hasTuck(t) { return t === "box" || t === "rte"; }
  function hasGlue(t) { return t === "box" || t === "rte" || t === "sleeve" || t === "carton" || t === "wrap"; }
  function hasHole(t) { return t === "tag"; }
  function has3d(t) { return t === "box" || t === "rte" || t === "sleeve"; }
  function geometry() { return geomFor(S.tpl, Math.max(5, num(S.W, 80)), Math.max(5, num(S.H, 120)), Math.max(5, num(S.D, 40)), num(S.T, 15), num(S.G, 15)); }
  function geomFor(tpl, W, H, D, Tk, G) {
    var P = [], holes = [];
    if (tpl === "label") {
      P.push({ id: "label", name: "LABEL", x: 0, y: 0, w: W, h: H, row: true, col: true });
    } else if (tpl === "wrap") {
      P.push({ id: "wrap", name: "LABEL", x: 0, y: 0, w: W, h: H, row: true, col: true });
      if (G > 0) P.push({ id: "glue", name: "GLUE", x: W, y: 0, w: G, h: H, glue: true, row: true });
    } else if (tpl === "tag") {
      var hr = Math.max(0.5, Tk / 2);
      P.push({ id: "tag", name: "TAG", x: 0, y: 0, w: W, h: H, row: true, col: true });
      holes.push({ x: W / 2, y: 5 + hr, r: hr });
    } else if (tpl === "carton") {
      var fl = Math.max(1, D / 2);
      var cbx = [0, W, W + D, 2 * W + D, 2 * W + 2 * D, 2 * W + 2 * D + G];
      P.push({ id: "back", name: "BACK", x: cbx[0], y: fl, w: W, h: H, row: true, col: true });
      P.push({ id: "sideA", name: "SIDE A", x: cbx[1], y: fl, w: D, h: H, row: true });
      P.push({ id: "front", name: "FRONT", x: cbx[2], y: fl, w: W, h: H, row: true });
      P.push({ id: "sideB", name: "SIDE B", x: cbx[3], y: fl, w: D, h: H, row: true });
      if (G > 0) P.push({ id: "glue", name: "GLUE TAB", x: cbx[4], y: fl, w: G, h: H, glue: true, row: true });
      P.push({ id: "flapTb", name: "TOP B", x: cbx[0], y: 0, w: W, h: fl, col: true, cuts: ["r"] });
      P.push({ id: "flapTa", name: "TOP A", x: cbx[1], y: 0, w: D, h: fl, col: true, cuts: ["l", "r"] });
      P.push({ id: "flapTf", name: "TOP F", x: cbx[2], y: 0, w: W, h: fl, col: true, cuts: ["l", "r"] });
      P.push({ id: "flapTs", name: "TOP S", x: cbx[3], y: 0, w: D, h: fl, col: true, cuts: ["l"] });
      P.push({ id: "flapBb", name: "BOT B", x: cbx[0], y: fl + H, w: W, h: fl, col: true, cuts: ["r"] });
      P.push({ id: "flapBa", name: "BOT A", x: cbx[1], y: fl + H, w: D, h: fl, col: true, cuts: ["l", "r"] });
      P.push({ id: "flapBf", name: "BOT F", x: cbx[2], y: fl + H, w: W, h: fl, col: true, cuts: ["l", "r"] });
      P.push({ id: "flapBs", name: "BOT S", x: cbx[3], y: fl + H, w: D, h: fl, col: true, cuts: ["l"] });
    } else {
      var bx = [0, W, W + D, 2 * W + D, 2 * W + 2 * D, 2 * W + 2 * D + G];
      var tk = hasTuck(tpl) ? Tk : 0, lidH = hasTuck(tpl) ? D : 0;
      var yb = tk + lidH;
      P.push({ id: "back", name: "BACK", x: bx[0], y: yb, w: W, h: H, row: true, col: true });
      P.push({ id: "sideA", name: "SIDE A", x: bx[1], y: yb, w: D, h: H, row: true });
      P.push({ id: "front", name: "FRONT", x: bx[2], y: yb, w: W, h: H, row: true });
      P.push({ id: "sideB", name: "SIDE B", x: bx[3], y: yb, w: D, h: H, row: true });
      if (G > 0) P.push({ id: "glue", name: "GLUE TAB", x: bx[4], y: yb, w: G, h: H, glue: true, row: true });
      if (hasTuck(tpl)) {
        P.push({ id: "lid", name: "TOP", x: 0, y: tk, w: W, h: D, col: true });
        if (Tk > 0) P.push({ id: "tuckT", name: "TOP TUCK", x: 0, y: 0, w: W, h: Tk, col: true });
        var bxo = tpl === "rte" ? bx[2] : 0, onBack = tpl !== "rte";
        P.push({ id: "bottom", name: "BOTTOM", x: bxo, y: yb + H, w: W, h: D, col: onBack });
        if (Tk > 0) P.push({ id: "tuckB", name: "BOTTOM TUCK", x: bxo, y: yb + H + D, w: W, h: Tk, col: onBack });
      }
    }
    var cnt = {}, segs = {};
    function key(a) { return a.map(function (v) { return r2(v); }).join(","); }
    P.forEach(function (p) {
      var es = { t: [p.x, p.y, p.x + p.w, p.y], b: [p.x, p.y + p.h, p.x + p.w, p.y + p.h], l: [p.x, p.y, p.x, p.y + p.h], r: [p.x + p.w, p.y, p.x + p.w, p.y + p.h] };
      p.ek = {};
      Object.keys(es).forEach(function (s) { var k = key(es[s]); p.ek[s] = k; cnt[k] = (cnt[k] || 0) + 1; segs[k] = es[s]; });
    });
    var forceCut = {};
    P.forEach(function (p) { (p.cuts || []).forEach(function (e) { if (p.ek[e]) forceCut[p.ek[e]] = 1; }); });
    var cut = [], fold = [];
    Object.keys(cnt).forEach(function (k) { (forceCut[k] ? cut : cnt[k] > 1 ? fold : cut).push(segs[k]); });
    var x2 = 0, y2 = 0; P.forEach(function (p) { x2 = Math.max(x2, p.x + p.w); y2 = Math.max(y2, p.y + p.h); });
    return { panels: P, cut: cut, fold: fold, cnt: cnt, w: x2, h: y2, holes: holes };
  }
  function bleedMM() { return S.bleed === "" ? 0 : num(S.bleed, 0); }
  function fillRect(g, p) {
    var b = bleedMM(), x = p.x, y = p.y, w = p.w, h = p.h;
    if (g.cnt[p.ek.l] === 1) { x -= b; w += b; }
    if (g.cnt[p.ek.r] === 1) { w += b; }
    if (g.cnt[p.ek.t] === 1) { y -= b; h += b; }
    if (g.cnt[p.ek.b] === 1) { h += b; }
    return { x: x, y: y, w: w, h: h };
  }
  function drawn(it) {
    var s = it.fit === "contain" ? Math.min(it.w / it.pw, it.h / it.ph) : Math.max(it.w / it.pw, it.h / it.ph);
    var dw = it.pw * s, dh = it.ph * s;
    return { s: s, dw: dw, dh: dh, dx: it.x + (it.w - dw) / 2, dy: it.y + (it.h - dh) / 2 };
  }
  function artRect(it) {
    var d = drawn(it);
    if (it.fit === "contain") return { x1: d.dx, y1: d.dy, x2: d.dx + d.dw, y2: d.dy + d.dh };
    return { x1: it.x, y1: it.y, x2: it.x + it.w, y2: it.y + it.h };
  }
  function placeFill(g, it, pid) {
    var p = g.panels.filter(function (q) { return q.id === pid; })[0]; if (!p) return;
    var f = fillRect(g, p); it.x = r2(f.x); it.y = r2(f.y); it.w = r2(f.w); it.h = r2(f.h); it.fit = "cover";
  }
  function panelOf(g, it) {
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2, i, p;
    for (i = 0; i < g.panels.length; i++) { p = g.panels[i]; if (cx >= p.x && cx <= p.x + p.w && cy >= p.y && cy <= p.y + p.h) return p.id; }
    return "";
  }
  function placeCenter(g, it, pid) {
    var p = g.panels.filter(function (q) { return q.id === pid; })[0]; if (!p) return;
    var m = num(S.margin, 0);
    it.w = r2(Math.max(1, p.w - 2 * m)); it.h = r2(Math.max(1, p.h - 2 * m));
    it.x = r2(p.x + m); it.y = r2(p.y + m); it.fit = "contain";
  }

  /* ---------- checks ---------- */
  function checks(g) {
    var rows = [], m = S.margin === "" ? null : num(S.margin, 0), b = bleedMM();
    if (!items.length) rows.push({ st: "nc", t: T.small });
    items.forEach(function (it) {
      var a = artRect(it), d = drawn(it), nm = it.name, issues = 0;
      var ppi = Math.round(25.4 / d.s);
      var fine = ppi >= 200;
      rows.push({ st: fine ? "ok" : "issue", t: nm + ": " + T.ppi + " " + ppi + " ppi" + (fine ? "" : ", " + T.lowRes) });
      if (!fine) issues++;
      g.fold.forEach(function (s) {
        var vert = Math.abs(s[0] - s[2]) < EPS;
        var cross = vert
          ? (a.x1 < s[0] - EPS && a.x2 > s[0] + EPS && a.y1 < s[3] - EPS && a.y2 > s[1] + EPS)
          : (a.y1 < s[1] - EPS && a.y2 > s[1] + EPS && a.x1 < s[2] - EPS && a.x2 > s[0] + EPS);
        if (cross) { issues++; rows.push({ st: "issue", t: nm + " " + T.crossFold + " (" + (vert ? "x " : "y ") + r2(vert ? s[0] : s[1]) + " " + T.mm + ")" }); }
        else if (m !== null && m > 0) {
          var dx = Math.max(a.x1 - s[2], s[0] - a.x2, 0), dy = Math.max(a.y1 - s[3], s[1] - a.y2, 0), dist = Math.hypot(dx, dy);
          if (dist > EPS && dist < m - EPS) { issues++; rows.push({ st: "issue", t: nm + " " + T.nearFold + ": " + r2(dist) + " " + T.mm + " < " + m + " " + T.mm }); }
        }
      });
      if (m !== null && m > 0) {
        g.cut.forEach(function (s) {
          var dx = Math.max(a.x1 - s[2], s[0] - a.x2, 0), dy = Math.max(a.y1 - s[3], s[1] - a.y2, 0), dist = Math.hypot(dx, dy);
          var vert = Math.abs(s[0] - s[2]) < EPS;
          var inside = vert ? (a.x1 >= s[0] - EPS && a.x2 <= s[0] + 1e9) : (a.y1 >= s[1] - EPS);
          var overlaps = dx < EPS && dy < EPS;
          if (!overlaps && dist < m - EPS) { issues++; rows.push({ st: "issue", t: nm + " " + T.nearCut + ": " + r2(dist) + " " + T.mm + " < " + m + " " + T.mm }); }
        });
      }
      var maxOut = 0, step = 2, x, y;
      for (x = a.x1; x <= a.x2 + 1e-6; x += step) for (y = a.y1; y <= a.y2 + 1e-6; y += step) {
        var best = 1e9;
        for (var i = 0; i < g.panels.length; i++) {
          var p = g.panels[i];
          var ox = Math.max(p.x - x, x - (p.x + p.w), 0), oy = Math.max(p.y - y, y - (p.y + p.h), 0);
          var dd = Math.hypot(ox, oy); if (dd < best) best = dd;
          if (best === 0) break;
        }
        if (best > maxOut) maxOut = best;
      }
      if (maxOut > b + 1) { issues++; rows.push({ st: "issue", t: nm + " " + T.pastBleed + " " + r2(maxOut - b) + " " + T.mm }); }
      (g.holes || []).forEach(function (h) {
        var nx = Math.max(a.x1, h.x - h.r), ny = Math.max(a.y1, h.y - h.r);
        if (nx < Math.min(a.x2, h.x + h.r) - EPS && ny < Math.min(a.y2, h.y + h.r) - EPS) { issues++; rows.push({ st: "issue", t: nm + " " + T.holeArt }); }
      });
      if (!issues) rows.push({ st: "ok", t: nm + ": " + T.ok });
    });
    if (m === null) rows.push({ st: "nc", t: T.noMargin });
    if (printer) rows.push({ st: "nc", t: T.printerNC });
    return rows;
  }

  /* ---------- drawing ---------- */
  function drawFlat(ctx, g, sc, pad, o) {
    var b = bleedMM();
    ctx.save(); ctx.translate(pad * sc, pad * sc);
    if (o.art !== false) {
      items.forEach(function (it) {
        var d = drawn(it);
        ctx.save(); ctx.beginPath(); ctx.rect(it.x * sc, it.y * sc, it.w * sc, it.h * sc); ctx.clip();
        ctx.drawImage(it.bmp, d.dx * sc, d.dy * sc, d.dw * sc, d.dh * sc);
        ctx.restore();
      });
    }
    if (o.printer && printer) {
      ctx.save(); ctx.globalAlpha = 0.55; ctx.drawImage(printer.bmp, 0, 0, g.w * sc, g.h * sc); ctx.restore();
    }
    var lw = Math.max(1, sc * 0.25);
    function seg(s) { ctx.beginPath(); ctx.moveTo(s[0] * sc, s[1] * sc); ctx.lineTo(s[2] * sc, s[3] * sc); ctx.stroke(); }
    if (o.glue) {
      g.panels.forEach(function (p) {
        if (!p.glue) return;
        ctx.save(); ctx.fillStyle = "rgba(120,200,60,.18)"; ctx.fillRect(p.x * sc, p.y * sc, p.w * sc, p.h * sc);
        ctx.strokeStyle = "#5aa02c"; ctx.lineWidth = lw; ctx.strokeRect(p.x * sc, p.y * sc, p.w * sc, p.h * sc); ctx.restore();
      });
    }
    if (o.fold) { ctx.save(); ctx.strokeStyle = "#0aa6d6"; ctx.lineWidth = lw; ctx.setLineDash([sc * 2.2, sc * 1.6]); g.fold.forEach(seg); ctx.restore(); }
    if (o.cut) { ctx.save(); ctx.strokeStyle = "#e0187c"; ctx.lineWidth = lw * 1.2; g.cut.forEach(seg); (g.holes || []).forEach(function (h) { ctx.beginPath(); ctx.arc(h.x * sc, h.y * sc, h.r * sc, 0, Math.PI * 2); ctx.stroke(); }); ctx.restore(); }
    if (o.bleed) {
      ctx.save(); ctx.strokeStyle = "rgba(17,18,20,.35)"; ctx.lineWidth = Math.max(1, sc * 0.15); ctx.setLineDash([sc * 1, sc * 1]);
      ctx.strokeRect(-b * sc, -b * sc, (g.w + 2 * b) * sc, (g.h + 2 * b) * sc); ctx.restore();
    }
    if (o.names) {
      ctx.save(); ctx.fillStyle = "rgba(17,18,20,.7)"; ctx.font = "600 " + Math.max(8, Math.min(sc * 4, 14 * (o.fontk || 1))) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "ltr";
      g.panels.forEach(function (p) {
        var tx = (p.x + p.w / 2) * sc, ty = (p.y + p.h / 2) * sc;
        ctx.save(); ctx.translate(tx, ty); if (p.h > p.w * 1.6) ctx.rotate(-Math.PI / 2);
        ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 4; ctx.fillText(p.name, 0, 0); ctx.restore();
      });
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPreview(cv, g) {
    var b = bleedMM(), pad = b + 4, wmm = g.w + 2 * pad, hmm = g.h + 2 * pad;
    var cssW = Math.min(root.clientWidth || 340, 980), sc = cssW / wmm, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = cssW + "px"; cv.style.height = Math.round(hmm * sc) + "px";
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(hmm * sc * dpr);
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cssW, hmm * sc);
    drawFlat(ctx, g, sc, pad, { art: vis.art, printer: vis.printer, glue: vis.glue, fold: vis.fold, cut: vis.cut, bleed: true, names: vis.names });
  }

  /* ---------- exports ---------- */
  function download(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function sizeText() {
    if (!hasDepth(S.tpl)) return r2(raw("W")) + " x " + r2(raw("H")) + " mm";
    return "W " + r2(raw("W")) + " x H " + r2(raw("H")) + " x D " + r2(raw("D")) + " mm";
  }
  function fname(ext) {
    var base = hasDepth(S.tpl) ? S.tpl + "-" + S.W + "x" + S.H + "x" + S.D : S.tpl + "-" + S.W + "x" + S.H;
    return "dieline-" + base + "mm" + ext;
  }

  function exportPng() {
    var g = geometry(), W = 2000, flatSc, c = document.createElement("canvas"), ctx;
    var b = bleedMM(), pad = b + 6;
    var hasIso = S.tpl === "box" || S.tpl === "rte";
    var flatW = W - 100, fw = g.w + 2 * pad, fh = g.h + 2 * pad; flatSc = flatW / fw;
    var isoH = hasIso ? 1000 : 0, top = 110;
    c.width = W; c.height = Math.round(top + isoH + fh * flatSc + 70);
    ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#111214"; ctx.font = "700 40px sans-serif"; ctx.textAlign = "left"; ctx.direction = "ltr";
    var title = TN[S.tpl] + " " + sizeText();
    ctx.fillText(title, 50, 62);
    ctx.fillStyle = "#6b6e74"; ctx.font = "400 24px sans-serif"; ctx.fillText("Fold preview. NOT A PRODUCTION FILE. Simplified flat sketch, not 3D. Bleed " + r2(bleedMM()) + " mm.", 50, 98);
    if (hasIso) drawIso(ctx, g, 50, top, W - 100, isoH);
    ctx.save(); ctx.translate(50, top + isoH);
    drawFlat(ctx, g, flatSc, pad, { art: true, glue: true, fold: true, cut: true, bleed: false, names: true, fontk: 3, printer: false });
    ctx.restore();
    ctx.fillStyle = "#6b6e74"; ctx.font = "400 22px sans-serif"; ctx.fillText("Magenta: cut   Cyan dashed: fold   Green: glue", 50, c.height - 24);
    c.toBlob(function (bl) { if (bl) download(bl, fname("-fold-preview.png")); }, "image/png");
  }

  function drawIso(ctx, g, ox, oy, aw, ah) {
    var W = num(S.W, 80), H = num(S.H, 120), D = num(S.D, 40);
    var kx = 0.55, ky = 0.36;
    var totalW = W + D * kx, totalH = H + D * ky;
    var s = Math.min((aw - 40) / totalW, (ah - 60) / totalH);
    var fx = ox + (aw - totalW * s) / 2, fy = oy + 20 + D * ky * s;
    var sc = 6; /* flat art raster at 6 px/mm, capped */
    var pad = 0, fwmm = g.w, fhmm = g.h;
    while (fwmm * sc > 3200) sc -= 0.5;
    var fc = document.createElement("canvas"); fc.width = Math.round(fwmm * sc); fc.height = Math.round(fhmm * sc);
    var fctx = fc.getContext("2d"); fctx.fillStyle = "#fff"; fctx.fillRect(0, 0, fc.width, fc.height);
    drawFlat(fctx, g, sc, 0, { art: true });
    function P(id) { return g.panels.filter(function (p) { return p.id === id; })[0]; }
    function face(p, mat) {
      ctx.save(); ctx.setTransform.apply(ctx, mat);
      ctx.beginPath(); ctx.rect(0, 0, p.w, p.h); ctx.clip();
      ctx.drawImage(fc, p.x * sc, p.y * sc, p.w * sc, p.h * sc, 0, 0, p.w, p.h);
      ctx.restore();
    }
    var front = P("front"), side = P("sideB"), lid = P("lid");
    face(front, [s, 0, 0, s, fx, fy]);
    face(side, [kx * s, -ky * s, 0, s, fx + W * s, fy]);
    face(lid, [-s, 0, kx * s, -ky * s, fx + W * s, fy]);
    ctx.save(); ctx.strokeStyle = "rgba(17,18,20,.55)"; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.rect(fx, fy, W * s, H * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + W * s, fy); ctx.lineTo(fx + W * s + D * kx * s, fy - D * ky * s); ctx.lineTo(fx + W * s + D * kx * s, fy + H * s - D * ky * s); ctx.lineTo(fx + W * s, fy + H * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + D * kx * s, fy - D * ky * s); ctx.lineTo(fx + W * s + D * kx * s, fy - D * ky * s); ctx.lineTo(fx + W * s, fy); ctx.stroke();
    ctx.restore();
  }

  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = "/assets/vendor/pdf-lib.min.js?v=arabic-cmap-1";
      s.onload = function () { window.PDFLib ? res(window.PDFLib) : rej(new Error("pdflib")); };
      s.onerror = function () { rej(new Error("pdflib")); };
      document.head.appendChild(s);
    });
  }
  function jpegOrient(b) {
    try {
      if (b[0] !== 0xFF || b[1] !== 0xD8) return 1; var i = 2;
      while (i < b.length - 4) {
        if (b[i] !== 0xFF) return 1; var m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
        if (m === 0xE1 && b[i + 4] === 0x45 && b[i + 5] === 0x78) {
          var t = i + 10, le = b[t] === 0x49, rd16 = function (o) { return le ? b[o] | (b[o + 1] << 8) : (b[o] << 8) | b[o + 1]; };
          var rd32 = function (o) { return le ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) : ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]); };
          var ifd = t + rd32(t + 4), n = rd16(ifd);
          for (var k = 0; k < n; k++) { var e = ifd + 2 + k * 12; if (rd16(e) === 0x0112) return rd16(e + 8); }
          return 1;
        }
        if (m === 0xDA) return 1; i += 2 + len;
      }
    } catch (e) {}
    return 1;
  }
  function bmpBytes(it) {
    if ((it.mime === "image/jpeg" && jpegOrient(it.bytes) <= 1) || it.mime === "image/png") return Promise.resolve({ bytes: it.bytes, png: it.mime === "image/png" });
    var c = document.createElement("canvas"); c.width = it.pw; c.height = it.ph; c.getContext("2d").drawImage(it.bmp, 0, 0);
    return new Promise(function (res) { c.toBlob(function (bl) { bl.arrayBuffer().then(function (ab) { res({ bytes: new Uint8Array(ab), png: true }); }); }, "image/png"); });
  }
  function rasterPrinter() {
    if (!printer) return Promise.resolve(null);
    var c = document.createElement("canvas"), g = geometry(), k = 6;
    c.width = Math.round(g.w * k); c.height = Math.round(g.h * k);
    var x = c.getContext("2d"); x.drawImage(printer.bmp, 0, 0, c.width, c.height);
    return new Promise(function (res) { c.toBlob(function (bl) { bl.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }); }, "image/png"); });
  }

  /* ---------- Arabic text in the PDF: embedded IBM Plex Sans Arabic (SIL OFL 1.1) ---------- */
  /* pdf-lib + fontkit shape and order a pure Arabic run correctly on its own, but they reverse
     digits and Latin runs too, so mixed text is split into runs and placed right to left by hand. */
  function arIsAr(cp) { return (cp >= 0x0600 && cp <= 0x06FF) || (cp >= 0xFB50 && cp <= 0xFDFF) || (cp >= 0xFE70 && cp <= 0xFEFF); }
  function arKind(cp) { if (arIsAr(cp)) return "ar"; if ((cp >= 0x30 && cp <= 0x39) || (cp >= 0x41 && cp <= 0x5A) || (cp >= 0x61 && cp <= 0x7A) || cp === 0x2F || cp === 0x2D || cp === 0x2E) return "ltr"; return "n"; }
  function arHas(t) { return /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(t || "")); }
  function arSegments(txt) {
    var cps = Array.from(String(txt)), runs = [], cur = null;
    cps.forEach(function (ch) {
      var cp = ch.codePointAt(0), k = arKind(cp);
      if (k === "n" && cur) { cur.text += ch; return; }
      if (!cur || cur.ar !== (k === "ar")) { cur = { ar: k === "ar", text: ch }; runs.push(cur); } else cur.text += ch;
    });
    return runs;
  }
  var ARF = null;
  function loadArabic() {
    if (ARF) return Promise.resolve(ARF);
    var kit = window.fontkit ? Promise.resolve(window.fontkit) : loadScript("/assets/vendor/fontkit.umd.min.js").then(function () { return window.fontkit; });
    return Promise.all([kit,
      fetch("/assets/fonts/IBMPlexSansArabic-Regular.ttf").then(function (r) { return r.arrayBuffer(); })
    ]).then(function (a) { ARF = { kit: a[0], reg: new Uint8Array(a[1]) }; return ARF; });
  }

  function latin(t) { t = String(t || ""); var o = t.replace(/[^\x20-\x7e]/g, ""); return o === t ? o : (o + " [non-Latin text omitted]").trim(); }
  function exportPdf() {
    if (problems().length) return Promise.reject(new Error("invalid"));
    var g = geometry(), b = bleedMM(), L = null;
    var AR = null;
    return loadPdfLib().then(function (lib) {
      L = lib;
      return loadArabic().catch(function () { return null; });
    }).then(function (ar) {
      AR = ar;
      return Promise.all([rasterPrinter()].concat(items.map(bmpBytes)));
    }).then(function (all) {
      var pr = all[0], imgs = all.slice(1), PL = L, pt = 72 / 25.4, mark = PL.cmyk(1, 1, 1, 1), ink = PL.cmyk(0, 0, 0, 0.85), grey = PL.cmyk(0, 0, 0, 0.6);
      return PL.PDFDocument.create().then(function (doc) {
        if (AR && AR.kit) doc.registerFontkit(AR.kit);
        var jobs = [doc.embedFont(PL.StandardFonts.HelveticaBold), doc.embedFont(PL.StandardFonts.Helvetica)];
        if (AR && (arHas(S.job) || arHas(S.printer))) jobs.push(doc.embedFont(AR.reg));
        return Promise.all(jobs).then(function (f) { return [doc, f[0], f[1], f[2] || null]; });
      }).then(function (dd) {
        var doc = dd[0], fb = dd[1], fr = dd[2], arR = dd[3];
        if (arR) PL.BZArabicCMap.enable(arR);
        function segFont(sg) { return sg.ar && arR ? arR : fr; }
        function vWidth(v) {
          if (!arHas(v) || !arR) { try { return fr.widthOfTextAtSize(latin(v), 6.5); } catch (e) { return 0; } }
          return arSegments(v).reduce(function (t, sg) { return t + segFont(sg).widthOfTextAtSize(sg.text, 6.5); }, 0);
        }
        function drawVal(v, xLeft, y, col) {
          if (!arHas(v) || !arR) { tx(latin(v), xLeft, y, 6.5, fr, col); return; }
          var segs = arSegments(v), x = xLeft + vWidth(v);
          segs.forEach(function (sg) {
            var f2 = segFont(sg), w = f2.widthOfTextAtSize(sg.text, 6.5);
            x -= w;
            page.drawText(sg.text, { x: x, y: y, size: 6.5, font: f2, color: col || ink });
          });
        }
        var M = b + 20, pwmm = Math.max(130, g.w + 2 * M), margin = S.margin === "" ? null : num(S.margin, 0);
        var today = new Date().toISOString().slice(0, 10), tplName = TN[S.tpl];
        var sizeTxt = !hasDepth(S.tpl) ? r2(raw("W")) + " x " + r2(raw("H")) + " mm" : "W " + r2(raw("W")) + " x H " + r2(raw("H")) + " x D " + r2(raw("D")) + " mm";
        var info = [
          ["Job", S.job || "(not set)"], ["Printer", S.printer || "(not set)"], ["Template", tplName + " (simplified)"], ["Size", sizeTxt],
          ["Flat size", r2(g.w) + " x " + r2(g.h) + " mm  (scale 1:1, units mm)"], ["Bleed", r2(b) + " mm"],
          ["Safe margin", margin == null ? "not set (not checked)" : r2(margin) + " mm"], ["Date", today]
        ];
        if (hasHole(S.tpl)) info.splice(4, 0, ["Hole", r2(raw("T")) + " mm diameter, top edge 5 mm from the top cut"]);
        if (S.tpl === "wrap") info.splice(4, 0, ["Glue strip", r2(raw("G")) + " mm wide, not printed"]);
        var TWARN = {
          carton: "Carton notes: the flaps are half the depth each, so the two flaps on one edge meet in the middle. The slot lines between neighbouring flaps are drawn as cuts on the cut layer, not as folds. There are no dust flaps, no hand holes, no lock tabs and no manufacturer's joint beyond the glue tab.",
          tag: "Hang tag notes: the hole is a cut circle, centred horizontally, with its top edge 5 mm below the top cut edge. No eyelet, reinforcement or string slot is drawn.",
          wrap: "Wrap label notes: the glue strip is a fold-off area that is not printed. Keep artwork on the label panel and stop it at the fold line. The wrap length is the circumference exactly as typed; it is not calculated from a diameter."
        };
        var WARN = "NOT A PRODUCTION DIELINE. Simplified template: flaps are plain rectangles, no dust flaps, no curved tucks, no lock tabs. Cut and fold are process CMYK lines on named layers, not spot colours. Artwork is placed as supplied, with no colour conversion or ICC profile. Panel sizes are used exactly as typed (no board thickness, tuck gap or glue taper added). The bleed line is an offset of the cut edges. Confirm every dimension against your printer's own dieline before print.";
        var WARNALL = WARN + (TWARN[S.tpl] ? " " + TWARN[S.tpl] : "");
        var innerW = pwmm * pt - 24 * pt, lines = [], cur = "";
        WARNALL.split(" ").forEach(function (w) { var t = cur ? cur + " " + w : w; if (fr.widthOfTextAtSize(t, 6.5) > innerW && cur) { lines.push(cur); cur = w; } else cur = t; });
        if (cur) lines.push(cur);
        var colW0 = (pwmm * pt - 20 * pt) / 2;
        var rowW = function (r) { return vWidth(r[1]); };
        var longRows = info.filter(function (r) { return rowW(r) > colW0 - 60; });
        var shortRows = info.filter(function (r) { return rowW(r) <= colW0 - 60; });
        var infoRows = Math.ceil(shortRows.length / 2) + longRows.length;
        var infoH = 12 + infoRows * 9 / pt * 1 + 4 + lines.length * 8.5 / pt + 26;
        var topM = M + 8, pw = pwmm * pt, phmm = topM + g.h + M + infoH, ph = phmm * pt;
        var ox = (pwmm - g.w) / 2, oy = topM;
        var page = doc.addPage([pw, ph]);
        function X(mm) { return (ox + mm) * pt; }
        function Y(mm) { return ph - (oy + mm) * pt; }
        page.setTrimBox(X(0), Y(g.h), g.w * pt, g.h * pt);
        page.setBleedBox(X(-b), Y(g.h + b), (g.w + 2 * b) * pt, (g.h + 2 * b) * pt);
        var ctx = doc.context, names = ["Artwork", "Printer dieline", "Glue", "Fold", "Cut", "Bleed line", "Safe zone", "Dimensions", "Marks", "Names", "Job info"], ocg = {}, refs = [];
        names.forEach(function (n, i) { var ref = ctx.register(ctx.obj({ Type: "OCG", Name: PL.PDFString.of(n) })); ocg[n] = { ref: ref, tag: "L" + i }; refs.push(ref); });
        var props = ctx.obj({}); names.forEach(function (n) { props.set(PL.PDFName.of(ocg[n].tag), ocg[n].ref); });
        page.node.Resources().set(PL.PDFName.of("Properties"), props);
        doc.catalog.set(PL.PDFName.of("OCProperties"), ctx.obj({ OCGs: refs, D: { Order: refs, ON: refs } }));
        function begin(n) { page.pushOperators(PL.PDFOperator.of("BDC", [PL.PDFName.of("OC"), PL.PDFName.of(ocg[n].tag)])); }
        function end() { page.pushOperators(PL.PDFOperator.of("EMC", [])); }
        function ln(x1, y1, x2, y2, th, col, dash) { page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: th, color: col, dashArray: dash }); }
        function tx(t, x, y, size, font, col, rot) { var o = { x: x, y: y, size: size, font: font, color: col || ink }; if (rot) o.rotate = PL.degrees(rot); page.drawText(t, o); }
        var p1 = Promise.resolve();
        begin("Artwork");
        items.forEach(function (it, i) {
          p1 = p1.then(function () {
            var im = imgs[i];
            return (im.png ? doc.embedPng(im.bytes) : doc.embedJpg(im.bytes)).then(function (img) {
              var d = drawn(it);
              page.pushOperators(PL.pushGraphicsState());
              page.pushOperators(PL.rectangle(X(it.x), Y(it.y + it.h), it.w * pt, it.h * pt), PL.clip(), PL.endPath());
              page.drawImage(img, { x: X(d.dx), y: Y(d.dy + d.dh), width: d.dw * pt, height: d.dh * pt });
              page.pushOperators(PL.popGraphicsState());
            });
          });
        });
        return p1.then(function () {
          end();
          if (!pr) return null;
          return doc.embedPng(pr).then(function (pim) { begin("Printer dieline"); page.drawImage(pim, { x: X(0), y: Y(g.h), width: g.w * pt, height: g.h * pt, opacity: 0.6 }); end(); });
        }).then(function () {
          begin("Glue");
          g.panels.forEach(function (p) { if (!p.glue) return; page.drawRectangle({ x: X(p.x), y: Y(p.y + p.h), width: p.w * pt, height: p.h * pt, color: PL.cmyk(0.35, 0, 0.7, 0), opacity: 0.25 }); });
          end();
          begin("Fold"); g.fold.forEach(function (s) { ln(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 0.5, PL.cmyk(1, 0, 0, 0), [4, 2.5]); }); end();
          begin("Cut"); g.cut.forEach(function (s) { ln(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), 0.75, PL.cmyk(0, 1, 0, 0)); });
          (g.holes || []).forEach(function (h) { page.drawCircle({ x: X(h.x), y: Y(h.y), size: h.r * pt, borderColor: PL.cmyk(0, 1, 0, 0), borderWidth: 0.75 }); });
          end();
          begin("Bleed line");
          if (b > 0) g.panels.forEach(function (p) {
            [["t", p.x, p.y - b, p.x + p.w, p.y - b], ["b", p.x, p.y + p.h + b, p.x + p.w, p.y + p.h + b], ["l", p.x - b, p.y, p.x - b, p.y + p.h], ["r", p.x + p.w + b, p.y, p.x + p.w + b, p.y + p.h]].forEach(function (e) {
              if (g.cnt[p.ek[e[0]]] === 1) ln(X(e[1]), Y(e[2]), X(e[3]), Y(e[4]), 0.25, PL.cmyk(0, 0.6, 1, 0), [2, 2]);
            });
          });
          end();
          begin("Safe zone");
          if (margin != null && margin > 0) g.panels.forEach(function (p) {
            if (p.w <= 2 * margin || p.h <= 2 * margin) return;
            page.drawRectangle({ x: X(p.x + margin), y: Y(p.y + p.h - margin), width: (p.w - 2 * margin) * pt, height: (p.h - 2 * margin) * pt, borderColor: PL.cmyk(0.8, 0, 0.9, 0), borderWidth: 0.25, borderDashArray: [1.5, 1.5] });
          });
          end();
          /* dimension callouts: top row (panel widths) and left column (panel heights) */
          begin("Dimensions");
          var dc = PL.cmyk(0, 0, 0, 1);
          function dimH(x1, x2, label) { var y = Y(0) + (b + 10) * pt; ln(X(x1), y, X(x2), y, 0.25, dc); ln(X(x1), y - 2, X(x1), y + 2, 0.25, dc); ln(X(x2), y - 2, X(x2), y + 2, 0.25, dc); var w = fr.widthOfTextAtSize(label, 6); tx(label, (X(x1) + X(x2)) / 2 - w / 2, y + 2.5, 6, fr, dc); }
          function dimV(y1, y2, label) { var x = X(0) - (b + 10) * pt; ln(x, Y(y1), x, Y(y2), 0.25, dc); ln(x - 2, Y(y1), x + 2, Y(y1), 0.25, dc); ln(x - 2, Y(y2), x + 2, Y(y2), 0.25, dc); var w = fr.widthOfTextAtSize(label, 6); tx(label, x - 2.5, (Y(y1) + Y(y2)) / 2 - w / 2, 6, fr, dc, 90); }
          var xs = [0], ys = [0];
          g.panels.forEach(function (p) { [p.x, p.x + p.w].forEach(function (v) { if (xs.indexOf(r2(v)) < 0 && p.row) xs.push(r2(v)); }); [p.y, p.y + p.h].forEach(function (v) { if (ys.indexOf(r2(v)) < 0 && p.col) ys.push(r2(v)); }); });
          xs.sort(function (a, c) { return a - c; }); ys.sort(function (a, c) { return a - c; });
          for (var i = 0; i < xs.length - 1; i++) dimH(xs[i], xs[i + 1], r2(xs[i + 1] - xs[i]) + "");
          for (var j = 0; j < ys.length - 1; j++) dimV(ys[j], ys[j + 1], r2(ys[j + 1] - ys[j]) + "");
          end();
          /* crop marks (trim bbox corners) and registration marks (sheet corners) */
          begin("Marks");
          var gap = b + 1.5, len = 5;
          [[0, 0, -1, 1], [g.w, 0, 1, 1], [0, g.h, -1, -1], [g.w, g.h, 1, -1]].forEach(function (c) {
            var cx = X(c[0]), cy = Y(c[1]);
            ln(cx + c[2] * gap * pt, cy, cx + c[2] * (gap + len) * pt, cy, 0.25, mark);
            ln(cx, cy + c[3] * gap * pt * -1 * -1, cx, cy + c[3] * (gap + len) * pt * -1 * -1, 0.25, mark);
          });
          [[7, 7], [pwmm - 7, 7], [7, topM + g.h + M - 7], [pwmm - 7, topM + g.h + M - 7]].forEach(function (c) {
            var cx = c[0] * pt, cy = ph - c[1] * pt; page.drawCircle({ x: cx, y: cy, size: 2 * pt, borderColor: mark, borderWidth: 0.25 });
            ln(cx - 3 * pt, cy, cx + 3 * pt, cy, 0.25, mark); ln(cx, cy - 3 * pt, cx, cy + 3 * pt, 0.25, mark);
          });
          end();
          begin("Names");
          g.panels.forEach(function (p) {
            var sz = Math.max(5, Math.min(11, Math.min(p.w, p.h) * pt / 5)), w = fb.widthOfTextAtSize(p.name, sz), cx = X(p.x + p.w / 2), cy = Y(p.y + p.h / 2);
            if (p.h > p.w * 1.6) tx(p.name, cx + sz / 3, cy - w / 2, sz, fb, PL.cmyk(0, 0, 0, 0.7), 90); else tx(p.name, cx - w / 2, cy - sz / 3, sz, fb, PL.cmyk(0, 0, 0, 0.7));
          });
          end();
          begin("Job info");
          var bx = 10 * pt, top = infoH * pt;
          ln(bx, top, pw - 10 * pt, top, 0.5, ink);
          tx("DIELINE JOB SHEET", bx, top - 11, 8, fb, ink);
          var colW = (pw - 20 * pt) / 2;
          shortRows.forEach(function (r, k) { var cx = bx + (k % 2) * colW, cy = top - 22 - Math.floor(k / 2) * 9; tx(r[0] + ":", cx, cy, 6.5, fb, ink); drawVal(r[1], cx + 54, cy, ink); });
          var ly0 = top - 22 - Math.ceil(shortRows.length / 2) * 9;
          longRows.forEach(function (r, k) { var cy = ly0 - k * 9; tx(r[0] + ":", bx, cy, 6.5, fb, ink); drawVal(r[1], bx + 54, cy, ink); });
          var wy = ly0 - longRows.length * 9 - 4;
          lines.forEach(function (l, k) { tx(l, bx, wy - k * 8.5, 6.5, fr, PL.cmyk(0, 1, 1, 0.2)); });
          var ly = wy - lines.length * 8.5 - 2;
          tx("Layers: Cut (magenta, solid)  Fold (cyan, dashed)  Glue (green tint)  Bleed line (orange, dotted)  Safe zone (green, dotted)", bx, ly, 5.5, fr, grey);
          var cr = window.BZCREDIT ? BZCREDIT.pdf(page, PL, { doc: doc, x: bx, y: ly - 9, arY: ly - 17, arFont: arR, size: 5.4, arSize: 5.4, font: fr }) : Promise.resolve();
          end();
          return cr.then(function () {
          doc.setTitle(fname("")); doc.setSubject("NOT A PRODUCTION DIELINE: simplified template, confirm with printer dieline"); doc.setKeywords(["not-production", "simplified-dieline"]); doc.setProducer("mkelwayzy dieline placer"); doc.setCreator("mkelwayzy dieline placer");
          return doc.save();
          });
        });
      });
    }).then(function (bytes) { download(new Blob([bytes], { type: "application/pdf" }), fname(".pdf")); });
  }

  /* ---------- images ---------- */
  function takeFromStore() {
    if (!window.BZP) return;
    BZP.take().then(function (rec) {
      if (!rec) return;
      var f = BZP.file(rec);
      if (!f) return;
      return readFile(f).then(function (r) {
        var g = geometry(), it = { id: ++uid, name: (f.name || "art").slice(0, 40), bmp: r.bmp, bytes: r.bytes, mime: r.mime, pw: r.pw, ph: r.ph, x: 0, y: 0, w: 10, h: 10, fit: "cover" };
        var pan = g.panels.filter(function (q) { return q.id === "front" || q.id === "label"; })[0];
        if (pan) placeFill(g, it, pan.id);
        items.push(it); msg = T.fromTool; render();
      });
    }).catch(function () {});
  }

  function readFile(file) {
    return file.arrayBuffer().then(function (ab) {
      var bytes = new Uint8Array(ab), mime = file.type || "";
      if (!/^image\/(png|jpeg|webp)$/.test(mime)) { var n = (file.name || "").toLowerCase(); mime = /\.png$/.test(n) ? "image/png" : /\.jpe?g$/.test(n) ? "image/jpeg" : /\.webp$/.test(n) ? "image/webp" : mime; }
      return createImageBitmap(new Blob([bytes], { type: mime })).then(function (bmp) { return { bmp: bmp, bytes: bytes, mime: mime, pw: bmp.width, ph: bmp.height }; });
    });
  }
  function readPrinter(file) {
    var isSvg = /svg/.test(file.type) || /\.svg$/i.test(file.name || "");
    if (!isSvg) return createImageBitmap(file).then(function (bmp) { return { bmp: bmp }; });
    return file.text().then(function (txt) {
      return new Promise(function (res, rej) {
        var u = URL.createObjectURL(new Blob([txt], { type: "image/svg+xml" })), im = new Image();
        im.onload = function () { var c = document.createElement("canvas"); c.width = im.naturalWidth || 1200; c.height = im.naturalHeight || 800; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); createImageBitmap(c).then(function (bmp) { res({ bmp: bmp }); }); };
        im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("svg")); };
        im.src = u;
      });
    });
  }

  /* ---------- UI ---------- */
  var msg = "";
  function field(lbl, key, hint) {
    var row = el("div", "sz-row"); row.appendChild(el("span", "sz-lbl", lbl));
    var inp = document.createElement("input"); inp.className = "sz-num"; inp.setAttribute("inputmode", "decimal"); inp.value = S[key]; inp.setAttribute("dir", "ltr");
    inp.addEventListener("input", function () { S[key] = clean(inp.value); inp.value = S[key]; save(); render2(); });
    row.appendChild(inp); return row;
  }
  /* ---------- 3D fold preview (three.js, self-hosted, lazy) ---------- */
  var V3 = { wrap: null, ready: false, loading: false, renderer: null, scene: null, cam: null, ctrl: null, group: null, t: 1, raf: 0, timer: 0, msg: null, slider: null, anim: 0 };
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load3d() {
    if (window.THREE && THREE.OrbitControls) return Promise.resolve();
    return loadScript("/assets/vendor/three.min.js").then(function () { return loadScript("/assets/vendor/OrbitControls.js"); });
  }
  function panelTexture(p) {
    var ppm = Math.min(14, 2048 / Math.max(p.w, p.h)), c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(p.w * ppm)); c.height = Math.max(2, Math.round(p.h * ppm));
    var x = c.getContext("2d"); x.fillStyle = "#fbfaf7"; x.fillRect(0, 0, c.width, c.height);
    items.forEach(function (it) {
      var d = drawn(it); x.save(); x.beginPath(); x.rect((it.x - p.x) * ppm, (it.y - p.y) * ppm, it.w * ppm, it.h * ppm); x.clip();
      x.drawImage(it.bmp, (d.dx - p.x) * ppm, (d.dy - p.y) * ppm, d.dw * ppm, d.dh * ppm); x.restore();
    });
    var tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; if ("encoding" in tex) tex.encoding = THREE.sRGBEncoding; return tex;
  }
  function build3d() {
    if (!V3.ready) return;
    var g = geometry(), THREEj = THREE;
    if (V3.group) { V3.scene.remove(V3.group); V3.group.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    var byId = {}; g.panels.forEach(function (p) { byId[p.id] = p; });
    var root3 = new THREEj.Group(); V3.group = root3; V3.pivots = {};
    var spec = [["back", null, 0, 0, null, 0], ["sideA", "back", "sideA", "top", "y", 1], ["front", "sideA", "front", "top", "y", 1], ["sideB", "front", "sideB", "top", "y", 1], ["glue", "sideB", "glue", "top", "y", 1],
      ["lid", "back", "lid", "lidhinge", "x", -1], ["tuckT", "lid", "tuckT", "tuckThinge", "x", -1], ["bottom", S.tpl === "rte" ? "front" : "back", "bottom", "top", "x", 1], ["tuckB", "bottom", "tuckB", "top", "x", 1]];
    var hinge = {};
    function hingeOf(id) {
      var p = byId[id], b = byId.back;
      if (id === "back") return [p.x, p.y];
      if (id === "lid") return [p.x, p.y + p.h];
      if (id === "tuckT") return [p.x, p.y + p.h];
      return [p.x, p.y];
    }
    var made = {};
    spec.forEach(function (s) {
      var id = s[0], p = byId[id]; if (!p) return;
      var pv = new THREEj.Group(), h = hingeOf(id); hinge[id] = h;
      var par = s[1] ? made[s[1]] : null, ph = s[1] ? hinge[s[1]] : [0, 0];
      if (par) pv.position.set(h[0] - ph[0], -(h[1] - ph[1]), 0);
      var geo = new THREEj.PlaneGeometry(p.w, p.h);
      var tex = panelTexture(p);
      var mFront = new THREEj.Mesh(geo, new THREEj.MeshBasicMaterial({ map: tex, side: THREEj.FrontSide }));
      var mBack = new THREEj.Mesh(geo.clone(), new THREEj.MeshBasicMaterial({ color: 0xe9e6df, side: THREEj.BackSide }));
      var zoff = (id === "glue" || id === "tuckT" || id === "tuckB") ? -0.5 : 0;
      [mFront, mBack].forEach(function (m) { m.position.set(p.x + p.w / 2 - h[0], -(p.y + p.h / 2 - h[1]), zoff); pv.add(m); });
      var edges = new THREEj.LineSegments(new THREEj.EdgesGeometry(geo), new THREEj.LineBasicMaterial({ color: 0x555555 })); edges.position.copy(mFront.position); pv.add(edges);
      pv.userData = { axis: s[4], sign: s[5] };
      (par || root3).add(pv); made[id] = pv; V3.pivots[id] = pv;
    });
    var bk = byId.back; V3.center = new THREEj.Vector3(0, 0, 0);
    root3.position.set(-(bk.x + bk.w / 2 + 0), (bk.y + bk.h / 2), 0);
    V3.scene.add(root3); applyFold();
    V3.size = Math.max(g.w, g.h);
  }
  function applyFold() {
    if (!V3.group) return; var a = V3.t * Math.PI / 2;
    Object.keys(V3.pivots).forEach(function (id) { var pv = V3.pivots[id], u = pv.userData; if (!u.axis) return; pv.rotation.set(0, 0, 0); if (u.axis === "y") pv.rotation.y = u.sign * a; else pv.rotation.x = u.sign * a; });
    // keep the model centred as it folds
    var g = geometry(), bk = g.panels.filter(function (p) { return p.id === "back"; })[0];
    if (bk) { var D = hasDepth(S.tpl) ? num(S.D, 0) : 0; V3.group.position.set(-(bk.w / 2) , (bk.h / 2), V3.t * D / 2); }
  }
  function renderLoop() {
    V3.raf = requestAnimationFrame(renderLoop);
    if (!V3.renderer || !document.body.contains(V3.renderer.domElement)) return;
    if (V3.anim) { V3.t += V3.anim * 0.012; if (V3.t >= 1) { V3.t = 1; V3.anim = 0; } if (V3.t <= 0) { V3.t = 0; V3.anim = 0; } if (V3.slider) V3.slider.value = Math.round(V3.t * 100); applyFold(); }
    V3.ctrl.update(); V3.renderer.render(V3.scene, V3.cam);
  }
  function fit3d() {
    if (!V3.renderer) return; var w = V3.holder.clientWidth || 320, h = Math.round(Math.min(480, Math.max(260, w * 0.8)));
    V3.renderer.setSize(w, h, false); V3.renderer.domElement.style.width = "100%"; V3.renderer.domElement.style.height = h + "px"; V3.cam.aspect = w / h; V3.cam.updateProjectionMatrix();
  }
  function init3d() {
    if (V3.ready || V3.loading) return; V3.loading = true; V3.msg.textContent = T.d3loading;
    load3d().then(function () {
      var r;
      try { r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (e) { V3.msg.textContent = T.d3none; V3.loading = false; return; }
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setClearColor(0xf1f1f3, 1); V3.renderer = r; V3.holder.appendChild(r.domElement);
      V3.scene = new THREE.Scene(); V3.cam = new THREE.PerspectiveCamera(35, 1, 1, 8000);
      var ctrl = new THREE.OrbitControls(V3.cam, r.domElement); ctrl.enableDamping = true; ctrl.dampingFactor = 0.12; V3.ctrl = ctrl;
      V3.ready = true; V3.loading = false; V3.msg.textContent = ""; fit3d(); build3d(); frame3d(); renderLoop();
      window.addEventListener("resize", fit3d);
    }, function () { V3.msg.textContent = T.d3none; V3.loading = false; });
  }
  function frame3d() {
    var g = geometry(), s = Math.max(g.w, g.h) || 200, D = num(S.D, 40);
    V3.cam.position.set(s * 0.35, s * 0.25, s * 1.55); V3.ctrl.target.set(0, 0, 0); V3.ctrl.update();
  }
  function update3d() { if (!V3.ready) return; clearTimeout(V3.timer); V3.timer = setTimeout(function () { if (problems().length) return; build3d(); }, 120); }
  function make3dCard() {
    var card = el("div", "sz-card"); card.appendChild(el("b", "", T.d3title));
    if (!hasDepth(S.tpl)) { card.appendChild(el("p", "co-note", T.d3box)); return card; }
    if (!has3d(S.tpl)) { card.appendChild(el("p", "co-note", T.d3tpl)); return card; }
    if (!V3.wrap) {
      var w = el("div", "dl-3d"); V3.holder = el("div", "dl-3dview"); w.appendChild(V3.holder);
      V3.msg = el("p", "co-note", ""); w.appendChild(V3.msg);
      var row = el("div", "dl-3dctl"); var sl = document.createElement("input"); sl.type = "range"; sl.min = 0; sl.max = 100; sl.value = 100; sl.setAttribute("aria-label", T.d3fold); V3.slider = sl;
      sl.addEventListener("input", function () { V3.anim = 0; V3.t = sl.value / 100; applyFold(); });
      var b1 = el("button", "pc-mini", T.d3fold0); b1.type = "button"; b1.addEventListener("click", function () { V3.t = 0; V3.anim = 0; sl.value = 0; applyFold(); });
      var b2 = el("button", "pc-mini", T.d3play); b2.type = "button"; b2.addEventListener("click", function () { if (!V3.ready) return; V3.t = 0; sl.value = 0; V3.anim = 1; });
      var b3 = el("button", "pc-mini", T.d3fold1); b3.type = "button"; b3.addEventListener("click", function () { V3.t = 1; V3.anim = 0; sl.value = 100; applyFold(); });
      row.appendChild(b1); row.appendChild(b2); row.appendChild(b3); row.appendChild(sl); w.appendChild(row);
      w.appendChild(el("p", "co-note", T.d3note)); V3.wrap = w;
    }
    card.appendChild(V3.wrap);
    if (!V3.ready && !V3.loading) { var bo = el("button", "sz-go", T.d3open); bo.type = "button"; bo.addEventListener("click", function () { bo.remove(); init3d(); }); card.insertBefore(bo, V3.wrap); }
    return card;
  }

  function drawThumb(c, id) {
    var g = id === "label" ? geomFor(id, 90, 60, 0, 0, 0)
      : id === "tag" ? geomFor(id, 90, 55, 0, 10, 0)
      : id === "wrap" ? geomFor(id, 90, 55, 0, 0, 14)
      : id === "carton" ? geomFor(id, 55, 70, 34, 0, 12)
      : geomFor(id, 60, 90, 30, 12, 12), x = c.getContext("2d"), pad = 8;
    var k = Math.min((c.width - 2 * pad) / g.w, (c.height - 2 * pad) / g.h), ox = (c.width - g.w * k) / 2, oy = (c.height - g.h * k) / 2;
    x.clearRect(0, 0, c.width, c.height);
    g.panels.forEach(function (p) { x.fillStyle = p.glue ? "#e8f3dc" : "#ffffff"; x.fillRect(ox + p.x * k, oy + p.y * k, p.w * k, p.h * k); });
    x.lineWidth = 1; x.strokeStyle = "#1aa7d6"; x.setLineDash([3, 2]);
    g.fold.forEach(function (sg) { x.beginPath(); x.moveTo(ox + sg[0] * k, oy + sg[1] * k); x.lineTo(ox + sg[2] * k, oy + sg[3] * k); x.stroke(); });
    x.setLineDash([]); x.lineWidth = 1.6; x.strokeStyle = "#d4167f";
    g.cut.forEach(function (sg) { x.beginPath(); x.moveTo(ox + sg[0] * k, oy + sg[1] * k); x.lineTo(ox + sg[2] * k, oy + sg[3] * k); x.stroke(); });
    (g.holes || []).forEach(function (h) { x.beginPath(); x.arc(ox + h.x * k, oy + h.y * k, h.r * k, 0, Math.PI * 2); x.stroke(); });
  }
  function render() {
    root.innerHTML = "";
    var box = el("div", "dl"); root.appendChild(box);
    var card = el("div", "sz-card"); box.appendChild(card);

    card.appendChild(el("b", "", T.tpl)); card.appendChild(el("p", "co-note", T.tHint));
    var pk = el("div", "dl-pick");
    var tNames = { box: T.tBox, rte: T.tRte, sleeve: T.tSleeve, label: T.tLabel, carton: T.tCarton, tag: T.tTag, wrap: T.tWrap };
    var tDescs = { box: T.tBoxD, rte: T.tRteD, sleeve: T.tSleeveD, label: T.tLabelD, carton: T.tCartonD, tag: T.tTagD, wrap: T.tWrapD };
    var tName = function (id) { return tNames[id] || id; };
    var tDesc = function (id) { return tDescs[id] || ""; };
    TPLS.forEach(function (id) {
      var bt = el("button", "dl-tp" + (S.tpl === id ? " on" : ""), ""); bt.type = "button"; bt.setAttribute("aria-pressed", S.tpl === id ? "true" : "false");
      bt.setAttribute("aria-label", tName(id) + ". " + tDesc(id));
      bt.title = tName(id) + ". " + tDesc(id);
      var tc = document.createElement("canvas"); tc.width = 160; tc.height = 120; tc.setAttribute("aria-hidden", "true"); drawThumb(tc, id); bt.appendChild(tc);
      bt.appendChild(el("span", "", tName(id)));
      bt.addEventListener("click", function () { if (id === "tag" && (!S.T || S.T === "15")) S.T = "8"; S.tpl = id; save(); render(); });
      pk.appendChild(bt);
    });
    card.appendChild(pk);
    card.appendChild(el("p", "co-note", tDesc(S.tpl)));

    card.appendChild(field(T.w + " (" + T.mm + ")", "W"));
    card.appendChild(field(T.h + " (" + T.mm + ")", "H"));
    if (hasDepth(S.tpl)) card.appendChild(field(T.d + " (" + T.mm + ")", "D"));
    if (hasTuck(S.tpl)) card.appendChild(field(T.tuck + " (" + T.mm + ")", "T"));
    if (hasHole(S.tpl)) card.appendChild(field(T.hole + " (" + T.mm + ")", "T"));
    if (hasGlue(S.tpl)) card.appendChild(field((S.tpl === "wrap" ? T.glueStrip : T.glue) + " (" + T.mm + ")", "G"));

    var card2 = el("div", "sz-card"); box.appendChild(card2);
    card2.appendChild(el("b", "", T.prof));
    card2.appendChild(field(T.bleed, "bleed"));
    card2.appendChild(field(T.margin, "margin"));
    [["job", T.job], ["printer", T.printerName]].forEach(function (f) {
      var rw = el("div", "sz-row"); rw.appendChild(el("span", "sz-lbl", f[1])); var ti = document.createElement("input"); ti.className = "sz-num"; ti.style.width = "170px"; ti.maxLength = 40; ti.value = S[f[0]] || "";
      ti.addEventListener("input", function () { S[f[0]] = ti.value; save(); }); rw.appendChild(ti); card2.appendChild(rw);
    });
    card2.appendChild(el("p", "co-note", T.jobHint));
    card2.appendChild(el("p", "co-note", T.marginHint));

    var card3 = el("div", "sz-card"); box.appendChild(card3);
    card3.appendChild(el("b", "", T.preview));
    var cvWrap = el("div", "dl-view"); var cv = document.createElement("canvas"); cvWrap.appendChild(cv); card3.appendChild(cvWrap);
    var lay = el("div", "dl-layers");
    [["art", T.lArt], ["cut", T.lCut], ["fold", T.lFold], ["glue", T.lGlue], ["names", T.lNames]].concat(printer ? [["printer", T.lPrinter]] : []).forEach(function (l) {
      var lb = el("label", "dl-lay"); var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = vis[l[0]];
      cb.addEventListener("change", function () { vis[l[0]] = cb.checked; refresh(); });
      lb.appendChild(cb); lb.appendChild(el("span", "", l[1])); lay.appendChild(lb);
    });
    card3.appendChild(lay);
    box.appendChild(make3dCard());

    var card4 = el("div", "sz-card"); box.appendChild(card4);
    card4.appendChild(el("b", "", T.art));
    card4.appendChild(el("p", "co-note", T.addHint));
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/png,image/jpeg,image/webp"; inp.multiple = true; inp.style.display = "none";
    var bAdd = el("button", "sz-pick", T.add); bAdd.type = "button"; bAdd.addEventListener("click", function () { inp.click(); });
    card4.appendChild(bAdd); card4.appendChild(inp);
    if (window.BZP) {
      var bSc = el("button", "pc-mini", T.sendCutout); bSc.type = "button";
      bSc.addEventListener("click", function () {
        if (!items.length) { msg = T.none; render(); return; }
        var it0 = items[0], bl = new Blob([it0.bytes], { type: it0.mime || "image/png" });
        bSc.disabled = true;
        BZP.send("cutout", { kind: "art", name: it0.name || "artwork.png", blob: bl, from: "dieline" }).catch(function () { bSc.disabled = false; });
      });
      card4.appendChild(bSc);
    }
    inp.addEventListener("change", function () {
      var fs = Array.prototype.slice.call(inp.files || []); msg = "";
      var p = Promise.resolve();
      fs.forEach(function (f) {
        p = p.then(function () { return readFile(f).then(function (r) {
          var g = geometry(), it = { id: ++uid, name: (f.name || "art").slice(0, 40), bmp: r.bmp, bytes: r.bytes, mime: r.mime, pw: r.pw, ph: r.ph, x: 0, y: 0, w: 10, h: 10, fit: "cover" };
          placeFill(g, it, g.panels.filter(function (q) { return q.id === "front" || q.id === "label"; })[0].id);
          items.push(it);
        }); }).catch(function () { msg = T.errImg; });
      });
      p.then(function () { render(); });
    });
    if (msg) card4.appendChild(el("p", "co-warn", msg));
    var g = geometry();
    if (!items.length) card4.appendChild(el("p", "co-note", T.none));
    items.forEach(function (it) { card4.appendChild(itemCard(it, g)); });

    var pr = el("div", "sz-row");
    var pin = document.createElement("input"); pin.type = "file"; pin.accept = "image/png,image/jpeg,image/svg+xml,.svg"; pin.style.display = "none";
    var bp = el("button", "pc-mini", printer ? T.printerRemove : T.printerLoad); bp.type = "button";
    bp.addEventListener("click", function () { if (printer) { printer = null; render(); } else pin.click(); });
    pin.addEventListener("change", function () { if (pin.files && pin.files[0]) readPrinter(pin.files[0]).then(function (r) { printer = r; render(); }).catch(function () { msg = T.errImg; render(); }); });
    pr.appendChild(bp); pr.appendChild(pin); card4.appendChild(pr); card4.appendChild(el("p", "co-note", T.printerHint));

    var card5 = el("div", "sz-card"); box.appendChild(card5);
    card5.appendChild(el("b", "", T.check));
    var rep = el("div", "hf-check"); rep.id = "dlRep"; card5.appendChild(rep);

    var card6 = el("div", "sz-card"); box.appendChild(card6);
    var bPdf = el("button", "sz-go", busy === "pdf" ? T.working : T.expPdf); bPdf.type = "button";
    var bPng = el("button", "pc-mini", busy === "png" ? T.working : T.expPng); bPng.type = "button";
    bPdf.addEventListener("click", function () {
      if (busy) return; busy = "pdf"; bPdf.textContent = T.working;
      exportPdf().catch(function () { msg = T.errPdf; }).then(function () { busy = ""; render(); });
    });
    bPng.addEventListener("click", function () { if (busy) return; busy = "png"; setTimeout(function () { try { exportPng(); } catch (e) { msg = T.errPdf; } busy = ""; render(); }, 30); });
    card6.appendChild(bPdf); card6.appendChild(bPng); root._bPdf = bPdf; root._bPng = bPng;
    card6.appendChild(el("p", "co-warn", T.prodNote));
    card6.appendChild(el("p", "co-note", T.pxIn));
    card6.appendChild(el("p", "co-note", T.privacy));
    root._cv = cv; refresh();
  }

  function itemCard(it, g) {
    var c = el("div", "dl-item");
    var top = el("div", "sz-row"); top.appendChild(ltr("b", "", it.name));
    var rm = el("button", "pc-mini", T.remove); rm.type = "button";
    rm.addEventListener("click", function () { items = items.filter(function (x) { return x !== it; }); render(); });
    top.appendChild(rm); c.appendChild(top);
    var pr = el("div", "sz-row"); pr.appendChild(el("span", "sz-lbl", T.panel));
    var sel = el("select", "sz-sel"); g.panels.forEach(function (p) { var o = el("option", "", p.name); o.value = p.id; sel.appendChild(o); });
    /* Show the panel the artwork actually sits on, not the first panel in the list, so
       fill and centre act where the designer can see the art. */
    function syncPanel() { var id = panelOf(geometry(), it); if (id) sel.value = id; }
    syncPanel();
    pr.appendChild(sel); c.appendChild(pr);
    var ar = el("div", "sz-row");
    var b1 = el("button", "pc-mini", T.fill); b1.type = "button"; b1.addEventListener("click", function () { placeFill(geometry(), it, sel.value); sync(); });
    var b2 = el("button", "pc-mini", T.center); b2.type = "button"; b2.addEventListener("click", function () { placeCenter(geometry(), it, sel.value); sync(); });
    ar.appendChild(b1); ar.appendChild(b2); c.appendChild(ar);
    var inputs = {};
    var grid = el("div", "dl-grid");
    [["x", T.x], ["y", T.y], ["w", T.bw], ["h", T.bh]].forEach(function (k) {
      var l = el("label", "dl-f"); l.appendChild(el("span", "", k[1]));
      var i = document.createElement("input"); i.className = "sz-num"; i.setAttribute("inputmode", "decimal"); i.setAttribute("dir", "ltr"); i.value = it[k[0]];
      i.addEventListener("input", function () { var v = parseFloat(clean(i.value)); if (isFinite(v) && (k[0] === "x" || k[0] === "y" || v > 0)) { it[k[0]] = v; syncPanel(); refresh(); } });
      inputs[k[0]] = i; l.appendChild(i); grid.appendChild(l);
    });
    c.appendChild(grid);
    var fr = el("div", "sz-row"); fr.appendChild(el("span", "sz-lbl", T.fit));
    var fs = el("select", "sz-sel");
    [["cover", T.cover], ["contain", T.contain]].forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; if (it.fit === o[0]) op.selected = true; fs.appendChild(op); });
    fs.addEventListener("change", function () { it.fit = fs.value; refresh(); });
    fr.appendChild(fs); c.appendChild(fr);
    var nr = el("div", "dl-nudge");
    [["←", -1, 0], ["→", 1, 0], ["↑", 0, -1], ["↓", 0, 1]].forEach(function (n) {
      var b = el("button", "pc-mini", n[0]); b.type = "button"; b.setAttribute("aria-label", T.nudge); b.setAttribute("dir", "ltr");
      b.addEventListener("click", function () { it.x = r2(it.x + n[1]); it.y = r2(it.y + n[2]); sync(); });
      nr.appendChild(b);
    });
    c.appendChild(nr);
    function sync() { ["x", "y", "w", "h"].forEach(function (k) { inputs[k].value = it[k]; }); syncPanel(); refresh(); }
    return c;
  }

  function render2() { refresh(); }
  function refresh() {
    var g = geometry(), cv = root._cv; if (!cv) return;
    var pb = problems(), rep = document.getElementById("dlRep");
    if (root._bPdf) { root._bPdf.disabled = !!pb.length; root._bPng.disabled = !!pb.length; }
    if (pb.length) {
      var cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height);
      if (!rep) return; rep.innerHTML = "";
      pb.forEach(function (t) { var row = el("div", "hf-row bad"); row.appendChild(el("b", "", t)); row.appendChild(el("span", "hf-state", T.issue)); rep.appendChild(row); });
      var r = el("div", "hf-row missing"); r.appendChild(el("b", "", T.pBlock)); r.appendChild(el("span", "hf-state", T.nc)); rep.appendChild(r);
      return;
    }
    drawPreview(cv, g); update3d();
    if (!rep) return;
    rep.innerHTML = "";
    checks(g).forEach(function (r) {
      var row = el("div", "hf-row " + (r.st === "ok" ? "found" : r.st === "issue" ? "bad" : "missing"));
      row.appendChild(el("b", "", r.t));
      row.appendChild(el("span", "hf-state", r.st === "ok" ? T.ok : r.st === "issue" ? T.issue : T.nc));
      rep.appendChild(row);
    });
  }

  render();
  takeFromStore();
  window.addEventListener("resize", function () { refresh(); });
  root._dbg = { v3: function () { return V3; }, setFold: function (t) { V3.t = t; V3.anim = 0; applyFold(); }, drawn: function (i) { return drawn(items[i]); }, geometry: geometry, checks: function () { return checks(geometry()); }, items: function () { return items; } };
})();
