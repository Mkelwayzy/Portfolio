/* Handoff pack builder: finished project files in, the folder a client receives out.
   Renames and versions every file, checks them against a template, writes a one-page
   PDF guide, and packs the lot into one ZIP. All in the browser. */
(function () {
  var root = document.getElementById("hf"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop the project files here", pick: "Choose files",
    accept: "SVG, PNG, JPG, PDF, AI, EPS, TXT. Mixed is expected.",
    setup: "Project", name: "Project name", namePh: "sitt-cafe-brand", version: "Version", ver: "v",
    tpl: "Template", tplHint: "The template decides the folder structure and what a complete handoff contains.",
    run: "Build the pack", again: "Build again", running: "Building",
    slots: "What this template expects", found: "found", missing: "missing", wrong: "wrong file type",
    unverif: "found, contents not checked", none: "no file",
    assign: "Put it in", extra: "Extra files", unassigned: "not in the template, goes to 99-extra",
    guide: "One-page guide", guideNote: "A printable A4 page listing every file and what it is for, real text you can select and search.",
    dl: "Download the pack (ZIP)", dlHint: "Files keep their folders, so the client sees a tidy structure, not a heap.",
    needName: "Give the project a name first.", needFiles: "Add at least one file.",
    files: "files", check: "Check", all: "All good", privacy: "Files never leave this device. Renaming, checking, the guide and the ZIP all happen in your browser.",
    report: "What the check found", ok: "Every slot in this template is filled.",
    typeOk: "right type", dims: "px", page: "pages",
    tpls: { brand: "Brand identity", social: "Social media kit", print: "Print job" }
  } : {
    drop: "أفلت ملفات المشروع هنا", pick: "اختر الملفات",
    accept: "SVG أو PNG أو JPG أو PDF أو AI أو EPS أو TXT. الخلط طبيعي.",
    setup: "المشروع", name: "اسم المشروع", namePh: "sitt-cafe-brand", version: "الإصدار", ver: "v",
    tpl: "القالب", tplHint: "القالب هو اللي بيحدد شكل الفولدرات وإيه اللي لازم يكون موجود في التسليم.",
    run: "ابنِ الحزمة", again: "ابنِ مرة أخرى", running: "جارٍ البناء",
    slots: "اللي القالب مستنيه", found: "موجود", missing: "ناقص", wrong: "نوع الملف غلط",
    unverif: "موجود، والمحتوى لم يُفحص", none: "لا يوجد ملف",
    assign: "حطه في", extra: "ملفات زيادة", unassigned: "مش في القالب، هيروح على 99-extra",
    guide: "صفحة الدليل", guideNote: "صفحة A4 للطبع فيها كل ملف ومعناه، نص حقيقي تقدر تحدده وتدوّر عليه.",
    dl: "حمّل الحزمة (ZIP)", dlHint: "الملفات بتحفظ فولدراتها، فالعميل يشوف ترتيب مش كومة.",
    needName: "اكتب اسم المشروع الأول.", needFiles: "أضف ملفاً واحداً على الأقل.",
    files: "ملفات", check: "الفحص", all: "كله تمام", privacy: "الملفات لا تخرج من جهازك. التسمية والفحص والدليل والـZIP كله داخل متصفحك.",
    report: "نتيجة الفحص", ok: "كل خانة في القالب مليانة.",
    typeOk: "النوع صح", dims: "بكسل", page: "صفحات",
    tpls: { brand: "هوية بصرية", social: "حزمة سوشيال", print: "شغل طباعة" }
  };

  var KEY = "mk-handoff-v1";
  var TP = {
    brand: [
      { k: "logo-primary", f: "01-logos", ex: ["svg", "ai", "eps", "pdf", "png"], kw: ["primary", "main", "logo", "اساسي", "أساسي"], ar: "الشعار الأساسي", en: "Primary logo", pa: "الشعار الرسمي، يُستخدم في كل مكان.", pe: "The official logo. Use this one by default." },
      { k: "logo-mono", f: "01-logos", ex: ["svg", "ai", "eps", "pdf", "png"], kw: ["mono", "onecolor", "1color", "احادي", "أحادي"], ar: "الشعار أحادي اللون", en: "One-colour logo", pa: "نسخة بلون واحد للطباعة والتطبيقات الصغيرة.", pe: "Single-colour version for print and tiny sizes." },
      { k: "logo-mark", f: "01-logos", ex: ["svg", "ai", "eps", "png"], kw: ["mark", "icon", "symbol", "رمز", "علامة"], ar: "الرمز وحده", en: "Logo mark", pa: "الرمز بدون الاسم، للصور الرمزية والأيقونات.", pe: "Symbol without the name, for avatars and icons." },
      { k: "logo-white", f: "01-logos", ex: ["svg", "ai", "eps", "png"], kw: ["white", "reverse", "negative", "ابيض", "أبيض"], ar: "الشعار الأبيض", en: "White logo", pa: "نسخة بيضاء للخلفيات الغامقة والصور.", pe: "White version for dark backgrounds and photos." },
      { k: "brand-guidelines", f: "02-guidelines", ex: ["pdf"], kw: ["guideline", "guide", "brand", "دليل", "هوية"], ar: "دليل الهوية", en: "Brand guidelines", pa: "الملف اللي بيشرح الاستخدام والمسافات والألوان.", pe: "Explains usage, clear space and colour rules." },
      { k: "colour-palette", f: "03-colour", ex: ["png", "jpg", "jpeg", "ase", "pdf"], kw: ["color", "colour", "palette", "الوان", "ألوان"], ar: "لوحة الألوان", en: "Colour palette", pa: "أكواد الألوان ودرجاتها.", pe: "Colour codes and tints." },
      { k: "typography", f: "04-type", ex: ["pdf", "txt", "png"], kw: ["type", "font", "خط", "خطوط"], ar: "الخطوط", en: "Typography", pa: "أسماء الخطوط وأوزانها وطريقة استخدامها.", pe: "Font names, weights and how to use them." },
      { k: "social-avatar", f: "05-social", ex: ["png", "jpg", "jpeg"], kw: ["avatar", "profile", "بروفايل"], ar: "صورة البروفايل", en: "Profile image", pa: "مربعة أو دائرية للحسابات.", pe: "Square or round image for accounts." }
    ],
    social: [
      { k: "post-square", f: "01-posts", ex: ["png", "jpg", "jpeg", "pdf"], kw: ["square", "post", "1080", "بوست"], ar: "بوست مربع", en: "Square post", pa: "1080×1080 لانستجرام وفيسبوك.", pe: "1080x1080 for Instagram and Facebook." },
      { k: "post-portrait", f: "01-posts", ex: ["png", "jpg", "jpeg", "pdf"], kw: ["portrait", "1350", "طولي"], ar: "بوست طولي", en: "Portrait post", pa: "1080×1350 لزيادة المساحة.", pe: "1080x1350 for more room." },
      { k: "story", f: "02-stories", ex: ["png", "jpg", "jpeg", "mp4", "pdf"], kw: ["story", "reel", "ستوري", "ريل"], ar: "ستوري / ريلز", en: "Story / Reels", pa: "1080×1920 رأسية.", pe: "1080x1920 vertical." },
      { k: "cover", f: "03-covers", ex: ["png", "jpg", "jpeg", "pdf"], kw: ["cover", "banner", "غلاف", "بانر"], ar: "غلاف", en: "Cover", pa: "غلاف الصفحة أو البانر.", pe: "Page cover or banner." },
      { k: "caption", f: "04-copy", ex: ["txt", "docx", "pdf"], kw: ["caption", "copy", "text", "كابشن", "كلام"], ar: "نص الكابشن", en: "Caption copy", pa: "النص الجاهز للنشر مع الهاشتاجات.", pe: "Ready-to-post copy with hashtags." }
    ],
    print: [
      { k: "print-ready", f: "01-print", ex: ["pdf"], kw: ["print", "ready", "bleed", "طبع", "طباعة"], ar: "ملف الطباعة", en: "Print-ready file", pa: "PDF بالبليد والعلامات وبألوان الطبع.", pe: "PDF with bleed, marks and print colour." },
      { k: "spec-sheet", f: "02-spec", ex: ["pdf", "txt"], kw: ["spec", "sheet", "مواصفات"], ar: "ورقة المواصفات", en: "Spec sheet", pa: "المقاس والورق والتشطيب والكمية.", pe: "Size, stock, finish and quantity." },
      { k: "mockup", f: "03-mockup", ex: ["png", "jpg", "jpeg"], kw: ["mockup", "موك"], ar: "موك أب", en: "Mockup", pa: "صورة توضيحية للشكل النهائي.", pe: "A visual of the finished piece." },
      { k: "source", f: "04-source", ex: ["ai", "indd", "psd", "pdf"], kw: ["source", "master", "مصدر"], ar: "الملف المصدر", en: "Source file", pa: "الملف اللي يتعدل عليه لاحقاً.", pe: "The editable master." }
    ]
  };

  var S = load();
  var items = [], out = null, busy = false, notice = "";

  function blank() { return { v: 1, name: "", ver: "1", tpl: "brand" }; }
  function load() {
    var o = blank();
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!r || r.v !== 1) return o;
      if (typeof r.name === "string") o.name = r.name.slice(0, 40);
      if (typeof r.ver === "string" && /^[0-9]{1,2}$/.test(r.ver)) o.ver = r.ver;
      if (TP[r.tpl]) o.tpl = r.tpl;
    } catch (e) { return blank(); }
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }
  function kb(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : (n / 1048576).toFixed(2) + " MB"; }
  function num(n) { return Number(n).toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn"); }
  function slug(n) { var s = String(n || "").replace(/\.[a-z0-9]+$/i, "").toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-+|-+$/g, ""); return s; }
  function extOf(n) { var m = /\.([a-z0-9]+)$/i.exec(n || ""); return m ? m[1].toLowerCase() : ""; }
  function slotOf(k) { var l = TP[S.tpl] || []; for (var i = 0; i < l.length; i++) if (l[i].k === k) return l[i]; return null; }
  function slots() { return TP[S.tpl] || []; }
  function tplLabel() { return T.tpls[S.tpl] || S.tpl; }

  /* ---- file reading ---- */
  function readText(f) { return f.text().catch(function () { return ""; }); }
  function readHead(f, n) { return f.slice(0, n).arrayBuffer().then(function (b) { return new Uint8Array(b); }).catch(function () { return null; }); }
  function probe(it) {
    var e = extOf(it.file.name);
    if (e === "svg") return readText(it.file).then(function (t) { return { ok: /<svg[\s>]/i.test(t), note: /<svg[\s>]/i.test(t) ? "" : "no <svg> tag" }; });
    if (e === "pdf") return readHead(it.file, 8).then(function (u) { var s = u ? String.fromCharCode.apply(null, u) : ""; return { ok: s.indexOf("%PDF") === 0, note: s.indexOf("%PDF") === 0 ? "" : "no %PDF header" }; });
    if (["png", "jpg", "jpeg", "gif", "webp"].indexOf(e) >= 0) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { res({ ok: true, w: im.naturalWidth, h: im.naturalHeight }); };
        im.onerror = function () { res({ ok: false, note: "image did not decode" }); };
        im.src = URL.createObjectURL(it.file);
      });
    }
    if (e === "txt") return readText(it.file).then(function (t) { return { ok: t.length > 0, note: t.length ? "" : "empty" }; });
    return Promise.resolve({ ok: true, unverified: true });
  }
  function autoMatch(it) {
    var e = extOf(it.file.name), base = it.file.name.toLowerCase();
    var best = null, bestScore = 0;
    slots().forEach(function (s) {
      if (s.ex.indexOf(e) < 0) return;
      var score = 0;
      // the slot's own name in the file name is decisive: logo-mono.png is the mono logo
      if (base.indexOf(s.k) >= 0 || base.indexOf(s.k.replace(/-/g, "")) >= 0) score += 10;
      s.kw.forEach(function (k) { if (base.indexOf(k) >= 0) score += 3; });
      if (!score) score = 1; // right type, nothing else to go on: a weak candidate
      if (score > bestScore) { bestScore = score; best = s.k; }
    });
    return best;
  }
  function taken(k) { for (var i = 0; i < items.length; i++) if (items[i].slot === k) return true; return false; }

  /* ---- naming and folders ---- */
  function targetName(it) {
    var project = slug(S.name) || "project";
    var e = extOf(it.file.name);
    var s = it.slot ? slotOf(it.slot) : null;
    var mid = s ? s.k : (slug(it.file.name) || "file");
    return project + "-" + mid + "-v" + (S.ver || "1") + (e ? "." + e : "");
  }
  function targetPath(it) {
    var s = it.slot ? slotOf(it.slot) : null;
    return (s ? s.f : "99-extra") + "/" + targetName(it);
  }

  /* ---- check ---- */
  function check() {
    var rows = [], used = {};
    items.forEach(function (it) { if (it.slot) used[it.slot] = it; });
    slots().forEach(function (s) {
      var it = used[s.k];
      if (!it) { rows.push({ slot: s, state: "missing" }); return; }
      var e = extOf(it.file.name);
      if (s.ex.indexOf(e) < 0) { rows.push({ slot: s, state: "wrong", it: it, got: e }); return; }
      var p = it.probe || {};
      if (p.ok === false) { rows.push({ slot: s, state: "bad", it: it, why: p.note || "" }); return; }
      if (p.unverified) { rows.push({ slot: s, state: "unverif", it: it }); return; }
      rows.push({ slot: s, state: "found", it: it, w: p.w, h: p.h });
    });
    return rows;
  }

  /* ---- the guide page, drawn at 300dpi and embedded as a PDF image ---- */
  var CRED_IMG = null;
  if (window.BZCREDIT) BZCREDIT.logoImage().then(function (im) { CRED_IMG = im; });
  function drawGuide(rows) {
    var W = 2480, H = 3508, c = document.createElement("canvas");
    c.width = W; c.height = H;
    var x = c.getContext("2d");
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
    var ink = "#111214", soft = "#6b6560", rule = "#d9d2c7", accent = "#b4542f";
    var M = 200, y = M, rtl = !en;
    if ("direction" in x) x.direction = rtl ? "rtl" : "ltr";
    function font(px, w) { x.font = (w || 400) + " " + px + "px system-ui, 'Segoe UI', 'Noto Sans Arabic', Arial, sans-serif"; }
    function text(t, px, w, col, dy) {
      font(px, w); x.fillStyle = col || ink; x.textAlign = rtl ? "right" : "left";
      x.fillText(t, rtl ? W - M : M, y + (dy || 0));
    }
    function ruleLine() { x.strokeStyle = rule; x.lineWidth = 3; x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke(); }
    function wrapText(t, px, maxW) {
      font(px, 400);
      var words = String(t).split(/\s+/), out = [], cur = "";
      words.forEach(function (w) { var q = cur ? cur + " " + w : w; if (x.measureText(q).width > maxW && cur) { out.push(cur); cur = w; } else cur = q; });
      if (cur) out.push(cur); return out;
    }
    text(en ? "Handoff pack" : "حزمة التسليم", 54, 600, accent, 0); y += 90;
    text(S.name || (en ? "Project" : "مشروع"), 108, 700, ink, 0); y += 90;
    var iso = new Date().toISOString().slice(0, 10);
text((tplLabel()) + "  ·  v" + (S.ver || "1") + "  ·  " + iso, 44, 400, soft, 0); y += 80;
    ruleLine(); y += 70;
    text(en ? "What is in this folder" : "اللي جوه الفولدر", 54, 700, ink, 0); y += 70;
    /* The guide goes to the client. It lists what is in the pack; the empty slots are his own
       checklist on screen and must not print as "not included" on the client's page. */
    rows.filter(function (r) { return r.it && (r.state === "found" || r.state === "unverif"); }).forEach(function (r) {
      if (y > H - 720) return;
      var s = r.slot;
      var title = en ? s.en : s.ar;
      var file = targetPath(r.it);
      var purpose = en ? s.pe : s.pa;
      text(title, 48, 700, ink, 0); y += 52;
      // a file path is Latin: draw it left to right so "01-logos/..." keeps its order
      if ("direction" in x) x.direction = "ltr";
      font(36, 400); x.fillStyle = soft; x.textAlign = rtl ? "right" : "left";
      x.fillText(file, rtl ? W - M : M, y);
      if ("direction" in x) x.direction = rtl ? "rtl" : "ltr";
      y += 46;
      font(36, 400); x.fillStyle = soft; x.textAlign = rtl ? "right" : "left";
      x.fillText(purpose, rtl ? W - M : M, y); y += 66;
      x.strokeStyle = "#efe9df"; x.lineWidth = 2; x.beginPath(); x.moveTo(M, y - 20); x.lineTo(W - M, y - 20); x.stroke();
      y += 10;
    });
    var extra = items.filter(function (it) { return !it.slot; });
    if (extra.length) {
      y += 20;
      text(en ? "Also included" : "وموجود كذلك", 44, 700, ink, 0); y += 56;
      extra.forEach(function (it) { text(targetPath(it), 34, 400, soft, 0); y += 44; });
    }
    var how = en ? ["Start with folder 01: the primary logo is what every design begins with.", "Every file name carries the project and the version, so the newest one is obvious.", "If a file is missing or you need another format, message Beige Studio on WhatsApp +201002779252."]
                  : ["ابدأ من فولدر 01: الشعار الأساسي هو اللي تبدأ بيه أي تصميم.", "كل ملف اسمه فيه المشروع والنسخة، فتقدر تعرف أحدث نسخة من الاسم.", "لو ملف ناقص أو محتاج صيغة تانية، كلّم بيج استوديو على واتساب +201002779252."];
    var howLines = [];
    how.forEach(function (ln) { wrapText(ln, 34, W - 2 * M).forEach(function (piece) { howLines.push(piece); }); howLines.push(""); });
    y = Math.min(Math.max(y + 40, H - 300 - (140 + howLines.length * 46)), H - 260 - (140 + howLines.length * 46));
    x.strokeStyle = rule; x.lineWidth = 3; x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke(); y += 70;
    text(en ? "How to use this pack" : "إزاي تستخدم الحزمة", 54, 700, ink, 0); y += 70;
    howLines.forEach(function (piece, i) {
      if (!piece) return;
      font(34, 400); x.fillStyle = soft; x.textAlign = rtl ? "right" : "left";
      x.fillText(piece, rtl ? W - M : M, y + i * 46);
    });
    y += howLines.length * 46;
    font(30, 400); x.fillStyle = soft; x.textAlign = "center";
    x.fillText(en ? "Beige Studio · Mostafa Khaled · mkelwayzy.vercel.app" : "استوديو بيج · مصطفى خالد · mkelwayzy.vercel.app", W / 2, H - 190);
    if (window.BZCREDIT) BZCREDIT.canvas(x, M, H - 120, 30, "#8a8d93", CRED_IMG, H - 74);
    return c;
  }
  function canvasJPEG(c, q) { return new Promise(function (res) { c.toBlob(function (b) { res(b); }, "image/jpeg", q); }); }
  function imagePDF(jpegBytes, wPx, hPx) {
    var enc = new TextEncoder();
    function bytes(str) { return enc.encode(str); }
    var parts = [], offs = [], pos = 0;
    function push(u) { parts.push(u); pos += u.length; }
    function obj(n, dict, stream) {
      offs[n] = pos;
      push(bytes(n + " 0 obj\n" + dict + "\n"));
      if (stream) { push(bytes("stream\n")); push(stream); push(bytes("\nendstream\n")); }
      push(bytes("endobj\n"));
    }
    push(bytes("%PDF-1.4\n"));
    var pageW = 595.28, pageH = 842; // A4 points
    obj(1, "<</Type/Catalog/Pages 2 0 R>>");
    obj(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>");
    obj(3, "<</Type/Page/Parent 2 0 R/MediaBox[0 0 " + pageW + " " + pageH + "]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>");
    obj(4, "<</Type/XObject/Subtype/Image/Width " + wPx + "/Height " + hPx + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + jpegBytes.length + ">>", jpegBytes);
    var content = "q " + pageW + " 0 0 " + pageH + " 0 0 cm /Im0 Do Q";
    obj(5, "<</Length " + content.length + ">>", bytes(content));
    var xref = pos;
    var t = "xref\n0 6\n0000000000 65535 f \n";
    for (var i = 1; i <= 5; i++) t += ("0000000000" + offs[i]).slice(-10) + " 00000 n \n";
    t += "trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n" + xref + "\n%%EOF";
    push(bytes(t));
    return new Blob(parts, { type: "application/pdf" });
  }

  /* ---- ZIP ---- */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xffffffff; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    return Promise.all(files.map(function (f) { return f.blob.arrayBuffer().then(function (ab) { return { name: f.name, data: new Uint8Array(ab) }; }); }))
      .then(function (list) {
        var enc = new TextEncoder(), chunks = [], central = [], offset = 0;
        list.forEach(function (f) {
          var nb = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
          var lh = new DataView(new ArrayBuffer(30));
          lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
          lh.setUint16(8, 0, true); lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
          lh.setUint16(26, nb.length, true);
          chunks.push(new Uint8Array(lh.buffer), nb, f.data);
          var ch = new DataView(new ArrayBuffer(46));
          ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
          ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
          ch.setUint16(28, nb.length, true); ch.setUint32(42, offset, true);
          central.push(new Uint8Array(ch.buffer), nb);
          offset += 30 + nb.length + size;
        });
        var cdSize = central.reduce(function (n, u) { return n + u.length; }, 0);
        var eo = new DataView(new ArrayBuffer(22));
        eo.setUint32(0, 0x06054b50, true); eo.setUint16(8, list.length, true); eo.setUint16(10, list.length, true);
        eo.setUint32(12, cdSize, true); eo.setUint32(16, offset, true);
        return new Blob(chunks.concat(central, [new Uint8Array(eo.buffer)]), { type: "application/zip" });
      });
  }
  function download(blob, name) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }

  /* ---- the guide page as real embedded text (pdf-lib), same layout as drawGuide ---- */
  var HP = null, HF = null;
  function hPdfLib() {
    if (HP) return HP;
    HP = new Promise(function (res, rej) {
      if (window.PDFLib) return res(window.PDFLib);
      var s = document.createElement("script"); s.src = "/assets/vendor/pdf-lib.min.js?v=arabic-cmap-1";
      s.onload = function () { res(window.PDFLib); }; s.onerror = rej; document.head.appendChild(s);
    });
    return HP;
  }
  function hFonts() {
    if (HF) return HF;
    var kit = window.fontkit ? Promise.resolve(window.fontkit) : new Promise(function (res, rej) {
      var sc = document.createElement("script"); sc.src = "/assets/vendor/fontkit.umd.min.js";
      sc.onload = function () { res(window.fontkit); }; sc.onerror = rej; document.head.appendChild(sc);
    });
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("font"); return r.arrayBuffer(); }); };
    HF = Promise.all([kit, get("/assets/fonts/IBMPlexSansArabic-Regular.ttf"), get("/assets/fonts/IBMPlexSansArabic-Bold.ttf")])
      .then(function (a) { return { kit: a[0], reg: new Uint8Array(a[1]), bold: new Uint8Array(a[2]) }; });
    return HF;
  }
  var HRR = /[\u0590-\u05FF\u0600-\u065F\u066A-\u06FF\u0700-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  var HLL = /[A-Za-z0-9\u00C0-\u024F\u0660-\u0669\u06F0-\u06F9]/;
  var HMIR = { "(": ")", ")": "(", "[": "]", "]": "[", "<": ">", ">": "<", "{": "}", "}": "{" };
  function hMirror(s) { return s.replace(/[()\[\]<>{}]/g, function (c) { return HMIR[c]; }); }
  function hRuns(s, baseR) {
    var ch = Array.from(String(s)), ty = ch.map(function (c, i) {
      if (HRR.test(c)) return "R";
      if (HLL.test(c)) return "L";
      if ((c === "+" || c === "#") && ch[i + 1] && HLL.test(ch[i + 1])) return "L";
      if (c === "%" && ch[i - 1] && HLL.test(ch[i - 1])) return "L";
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
  function pdfGuide(rows) {
    var k = 595.28 / 2480, W = 595.28, H = 841.89, M = 200 * k, rtl = !en;
    var ink = "#111214", soft = "#6b6560", rule = "#d9d2c7", accent = "#b4542f", faint = "#efe9df";
    function col(P, h) { var m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(h); return P.rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255); }
    return Promise.all([hPdfLib(), hFonts()]).then(function (a) {
      var P = a[0], B = a[1];
      return P.PDFDocument.create().then(function (doc) {
        doc.registerFontkit(B.kit);
        return Promise.all([doc.embedFont(B.reg), doc.embedFont(B.bold)]).then(function (ff) {
        if (!en) { P.BZArabicCMap.enable(ff[0]); P.BZArabicCMap.enable(ff[1]); }
          var F = { regular: ff[0], bold: ff[1] };
          var page = doc.addPage([W, H]);
          function draw(t, x, py, size, bold, color, align, forceLtr) {
            var s = String(t == null ? "" : t); if (!s) return 0;
            var font = F[bold ? "bold" : "regular"], baseR = forceLtr ? false : rtl, runs = hRuns(s, baseR);
            var ws = runs.map(function (r) { var g = r.r ? hMirror(r.s) : r.s; return font.widthOfTextAtSize(g, size); });
            var tw = ws.reduce(function (z, v) { return z + v; }, 0);
            var x0 = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
            runs.forEach(function (r, i) { var g = r.r ? hMirror(r.s) : r.s; if (g.trim()) page.drawText(g, { x: x0, y: py, size: size, font: font, color: col(P, color || ink) }); x0 += ws[i]; });
            return tw;
          }
          var y = 200, lx = rtl ? W - M : M, al = rtl ? "right" : "left";
          function wrap(s2, size, maxW) {
            var words = String(s2).split(/\s+/), out = [], cur = "";
            words.forEach(function (w) { var q = cur ? cur + " " + w : w; if (F.regular.widthOfTextAtSize(q, size) > maxW && cur) { out.push(cur); cur = w; } else cur = q; });
            if (cur) out.push(cur); return out;
          }
          draw(en ? "Handoff pack" : "حزمة التسليم", lx, H - y * k, 54 * k, true, accent, al); y += 90;
          draw(S.name || (en ? "Project" : "مشروع"), lx, H - y * k, 108 * k, true, ink, al); y += 90;
          var iso = new Date().toISOString().slice(0, 10);
          draw(tplLabel() + "  ·  v" + (S.ver || "1") + "  ·  " + iso, lx, H - y * k, 44 * k, false, soft, al); y += 80;
          page.drawLine({ start: { x: M, y: H - y * k }, end: { x: W - M, y: H - y * k }, thickness: 0.7, color: col(P, rule) }); y += 70;
          draw(en ? "What is in this folder" : "اللي جوه الفولدر", lx, H - y * k, 54 * k, true, ink, al); y += 70;
          rows.filter(function (r) { return r.it && (r.state === "found" || r.state === "unverif"); }).forEach(function (r) {
            if (y > 3508 - 720) return;
            var s = r.slot, title = en ? s.en : s.ar;
            var file = targetPath(r.it);
            var purpose = en ? s.pe : s.pa;
            draw(title, lx, H - y * k, 48 * k, true, ink, al); y += 52;
            draw(file, lx, H - y * k, 36 * k, false, soft, al, true); y += 46;
            draw(purpose, lx, H - y * k, 36 * k, false, soft, al); y += 66;
            page.drawLine({ start: { x: M, y: H - (y - 20) * k }, end: { x: W - M, y: H - (y - 20) * k }, thickness: 0.5, color: col(P, faint) }); y += 10;
          });
          var extra = items.filter(function (it) { return !it.slot; });
          if (extra.length) {
            y += 20;
            draw(en ? "Also included" : "وموجود كذلك", lx, H - y * k, 44 * k, true, ink, al); y += 56;
            extra.forEach(function (it) { draw(targetPath(it), lx, H - y * k, 34 * k, false, soft, al, true); y += 44; });
          }
          var how = en ? ["Start with folder 01: the primary logo is what every design begins with.", "Every file name carries the project and the version, so the newest one is obvious.", "If a file is missing or you need another format, message Beige Studio on WhatsApp +201002779252."]
                        : ["ابدأ من فولدر 01: الشعار الأساسي هو اللي تبدأ بيه أي تصميم.", "كل ملف اسمه فيه المشروع والنسخة، فتقدر تعرف أحدث نسخة من الاسم.", "لو ملف ناقص أو محتاج صيغة تانية، كلّم بيج استوديو على واتساب +201002779252."];
          var howLines = [];
          how.forEach(function (ln) { wrap(ln, 34 * k, W - 2 * M).forEach(function (piece) { howLines.push(piece); }); howLines.push(""); });
          y = Math.min(Math.max(y + 40, 3508 - 300 - (140 + howLines.length * 46)), 3508 - 260 - (140 + howLines.length * 46));
          page.drawLine({ start: { x: M, y: H - y * k }, end: { x: W - M, y: H - y * k }, thickness: 0.7, color: col(P, rule) }); y += 70;
          draw(en ? "How to use this pack" : "إزاي تستخدم الحزمة", lx, H - y * k, 54 * k, true, ink, al); y += 70;
          howLines.forEach(function (piece, i) { if (piece) draw(piece, lx, H - (y + i * 46) * k, 34 * k, false, soft, al); });
          y += howLines.length * 46;
          draw(en ? "Beige Studio · Mostafa Khaled · mkelwayzy.vercel.app" : "استوديو بيج · مصطفى خالد · mkelwayzy.vercel.app", W / 2, 190 * k, 30 * k, false, soft, "center");
          var cr = window.BZCREDIT ? BZCREDIT.pdf(page, P, { doc: doc, x: M, y: 120 * k, arY: 74 * k, size: 30 * k, arSize: 30 * k, font: F.regular }) : Promise.resolve();
          doc.setTitle((S.name || (en ? "Handoff" : "مشروع")) + " - " + (en ? "handoff guide" : "دليل التسليم"));
          doc.setAuthor(window.BZCREDIT ? BZCREDIT.brand : "Beige Studio");
          doc.setSubject(window.BZCREDIT ? BZCREDIT.line() : "Handoff pack guide");
          doc.setCreator("Beige Studio handoff tool, mkelwayzy.vercel.app");
          doc.setProducer("Beige Studio");
          return cr.then(function () { return doc.save(); });
        });
      });
    });
  }
  function guideBlob(rows) {
    return pdfGuide(rows).then(function (u8) { return new Blob([u8], { type: "application/pdf" }); })
      .catch(function () {
        var gc = drawGuide(rows);
        return canvasJPEG(gc, 0.9).then(function (jpeg) { return jpeg.arrayBuffer(); }).then(function (ab) { return imagePDF(new Uint8Array(ab), gc.width, gc.height); });
      });
  }

  /* ---- build ---- */
  function build() {
    notice = "";
    if (!S.name.trim()) { notice = T.needName; render(); return; }
    if (!items.length) { notice = T.needFiles; render(); return; }
    busy = true; render();
    var rows = check();
    guideBlob(rows).then(function (pdf) {
      var list = items.map(function (it) { return { name: targetPath(it), blob: it.file }; });
      list.push({ name: "guide.pdf", blob: pdf });
      if (window.BZCREDIT) list.push({ name: "CREDITS.txt", blob: new Blob([BZCREDIT.zipEntry("This handoff pack")], { type: "text/plain" }) });
      return zip(list).then(function (blob) {
        out = { blob: blob, rows: rows, guide: pdf, count: items.length };
        busy = false; render();
      });
    }).catch(function () { busy = false; notice = T.needFiles; render(); });
  }

  /* ---- UI ---- */
  function render() {
    root.textContent = "";
    var wrap = el("div", "hf");
    var dz = el("div", "cz-drop" + (items.length ? " has" : ""));
    dz.appendChild(el("p", "cz-drop-t", T.drop));
    dz.appendChild(el("p", "cz-drop-h", T.accept));
    var pick = el("button", "sz-pick", T.pick); pick.type = "button";
    var input = el("input"); input.type = "file"; input.multiple = true; input.className = "sz-input";
    pick.onclick = function () { input.click(); };
    input.onchange = function () { addFiles(Array.prototype.slice.call(input.files || [])); input.value = ""; };
    dz.appendChild(pick); dz.appendChild(input);
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add("over"); };
    dz.ondragleave = function () { dz.classList.remove("over"); };
    dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove("over"); addFiles(Array.prototype.slice.call((e.dataTransfer && e.dataTransfer.files) || [])); };
    wrap.appendChild(dz);
    wrap.appendChild(el("p", "sz-priv", T.privacy));

    var setup = el("section", "sz-card");
    setup.appendChild(el("h2", "", T.setup));
    var r1 = el("label", "sz-row");
    r1.appendChild(el("span", "sz-lbl", T.name));
    var ni = el("input"); ni.type = "text"; ni.value = S.name; ni.placeholder = T.namePh; ni.className = "sz-name";
    ni.oninput = function () { S.name = ni.value.slice(0, 40); save(); };
    r1.appendChild(ni); setup.appendChild(r1);
    var r2 = el("label", "sz-row");
    r2.appendChild(el("span", "sz-lbl", T.version));
    var vi = el("input"); vi.type = "text"; vi.inputMode = "numeric"; vi.value = S.ver; vi.className = "sz-num";
    vi.onchange = function () { var v = vi.value.replace(/[^0-9]/g, "").slice(0, 2) || "1"; S.ver = v; vi.value = v; save(); };
    r2.appendChild(vi); setup.appendChild(r2);
    var r3 = el("label", "sz-row");
    r3.appendChild(el("span", "sz-lbl", T.tpl));
    var sel = el("select", "sz-sel");
    Object.keys(TP).forEach(function (k) {
      var o = el("option", "", T.tpls[k] || k); o.value = k; if (S.tpl === k) o.selected = true; sel.appendChild(o);
    });
    sel.onchange = function () {
      S.tpl = sel.value; save();
      items.forEach(function (it) { it.slot = ""; });
      items.forEach(function (it) { var m = autoMatch(it); if (m && !taken(m)) it.slot = m; });
      out = null; render();
    };
    r3.appendChild(sel); setup.appendChild(r3);
    setup.appendChild(el("p", "sz-hint", T.tplHint));
    wrap.appendChild(setup);

    if (items.length) {
      var listCard = el("section", "sz-card");
      var head = el("div", "sz-head");
      head.appendChild(el("h2", "", items.length + " " + T.files));
      listCard.appendChild(head);
      var list = el("div", "hf-list");
      items.forEach(function (it, idx) {
        var row = el("div", "hf-item");
        var top = el("div", "hf-top");
        top.appendChild(ltr("b", "sz-fname", it.file.name));
        top.appendChild(el("span", "sz-mrow", kb(it.file.size)));
        row.appendChild(top);
        var sel2 = el("select", "sz-sel hf-slot");
        var none = el("option", "", T.unassigned); none.value = ""; sel2.appendChild(none);
        slots().forEach(function (s) {
          var o = el("option", "", en ? s.en : s.ar); o.value = s.k;
          if (it.slot === s.k) o.selected = true;
          sel2.appendChild(o);
        });
        sel2.onchange = function () {
          var v = sel2.value;
          if (v) items.forEach(function (o) { if (o !== it && o.slot === v) o.slot = ""; });
          it.slot = v; out = null; render();
        };
        row.appendChild(sel2);
        if (it.slot) {
          var dest = el("span", "hf-dest");
          dest.appendChild(ltr("span", "sz-iso", targetPath(it)));
          row.appendChild(dest);
        }
        list.appendChild(row);
      });
      listCard.appendChild(list);
      wrap.appendChild(listCard);
    }

    var go = el("button", "sz-go", busy ? T.running : (out ? T.again : T.run));
    go.type = "button"; go.disabled = busy;
    go.onclick = build;
    wrap.appendChild(go);
    if (notice) wrap.appendChild(el("p", "sz-notice", notice));

    // check report
    var rows = check();
    var card = el("section", "sz-card");
    card.appendChild(el("h2", "", T.report));
    var missing = rows.filter(function (r) { return r.state !== "found" && r.state !== "unverif"; }).length;
    card.appendChild(el("p", "sz-hint", missing ? (missing + " " + T.missing) : T.ok));
    var table = el("div", "hf-check");
    rows.forEach(function (r) {
      var line = el("div", "hf-row " + r.state);
      line.appendChild(el("b", "", en ? r.slot.en : r.slot.ar));
      var stateTxt = r.state === "found" ? T.found : r.state === "missing" ? T.missing : r.state === "wrong" ? (T.wrong + " (" + r.got + ")") : r.state === "bad" ? (r.why || T.wrong) : T.unverif;
      line.appendChild(el("span", "hf-state", stateTxt));
      if (r.it) line.appendChild(ltr("span", "hf-file", targetName(r.it)));
      if (r.w) line.appendChild(ltr("span", "hf-dim", r.w + " × " + r.h));
      table.appendChild(line);
    });
    card.appendChild(table);
    wrap.appendChild(card);

    if (out) {
      var dlCard = el("section", "sz-card");
      var dh = el("div", "sz-head");
      dh.appendChild(el("h2", "", T.guide));
      var dl = el("button", "pc-t", T.dl); dl.type = "button";
      dl.onclick = function () { download(out.blob, (slug(S.name) || "handoff") + "-v" + (S.ver || "1") + ".zip"); };
      dh.appendChild(dl);
      dlCard.appendChild(dh);
      dlCard.appendChild(el("p", "sz-hint", T.guideNote + " " + T.dlHint));
      var g = el("a", "hf-guide");
      var gu = URL.createObjectURL(out.guide);
      g.href = gu; g.target = "_blank"; g.rel = "noopener";
      g.appendChild(el("span", "", en ? "Open the guide (PDF)" : "افتح الدليل (PDF)"));
      dlCard.appendChild(g);
      dlCard.appendChild(el("p", "sz-hint", (en ? "Pack: " : "الحزمة: ") + out.count + " " + T.files + " + guide.pdf · " + kb(out.blob.size)));
      wrap.appendChild(dlCard);
    }
    root.appendChild(wrap);
  }

  function addFiles(list) {
    notice = "";
    var queue = list.slice(0, 40);
    if (!queue.length) return;
    var pending = queue.length;
    queue.forEach(function (f) {
      var it = { file: f, slot: "", probe: null };
      probe(it).then(function (p) { it.probe = p; }).then(function () {
        items.push(it);
        var m = autoMatch(it);
        if (m && !taken(m)) it.slot = m;
        if (--pending === 0) { out = null; render(); }
      });
    });
  }

  render();
})();
