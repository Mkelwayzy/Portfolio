/* Social size pack: one design file in, every platform size out, as a ZIP.
   Runs entirely in the browser. No upload, no server, no libraries. */
(function () {
  var root = document.getElementById("sz"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop a design file here, or choose one",
    pick: "Choose a file",
    accept: "PNG, JPG, WebP or GIF. One file is enough; the pack is built from it.",
    presets: "Sizes to export",
    all: "All", none: "None", social: "Social", print: "Web and print",
    fit: "How it fills the frame", cover: "Fill and crop (no empty edges)", contain: "Fit whole design (adds background)",
    bg: "Background for fitted edges", format: "Format", quality: "JPEG quality",
    maxkb: "Max KB per file (optional)", maxkbHint: "Leave empty for full quality.",
    build: "Build the pack", rebuild: "Build again",
    building: "Building", done: "Ready", downloadAll: "Download all as ZIP",
    empty: "Choose a design first.", noPresets: "Pick at least one size.",
    results: "Your files", px: "px", file: "file", original: "Original",
    size: "Size", ok: "exact size", big: "over the KB limit at lowest quality",
    alphaNote: "PNG keeps transparency. JPEG fills the background colour.",
    privacy: "The file never leaves this device. Everything is drawn and zipped in your browser.",
    errRead: "That file could not be read as an image.",
    name: "File name", custom: "Custom size", width: "Width", height: "Height",
    addCustom: "Add this size",
    warnBig: "Large file: working at full resolution may take a few seconds."
  } : {
    drop: "أفلت ملف التصميم هنا أو اختر ملفاً",
    pick: "اختر ملفاً",
    accept: "PNG أو JPG أو WebP أو GIF. ملف واحد يكفي، والحزمة تُبنى منه.",
    presets: "المقاسات المطلوبة",
    all: "الكل", none: "لا شيء", social: "سوشيال", print: "ويب وطباعة",
    fit: "طريقة ملء الإطار", cover: "ملء وقص (بلا حواف فارغة)", contain: "التصميم كامل (يضيف خلفية)",
    bg: "خلفية الحواف عند التصميم الكامل", format: "الصيغة", quality: "جودة JPEG",
    maxkb: "أقصى حجم للملف بالكيلوبايت (اختياري)", maxkbHint: "اتركه فارغاً للجودة الكاملة.",
    build: "ابنِ الحزمة", rebuild: "ابنِ مرة أخرى",
    building: "جارٍ البناء", done: "جاهزة", downloadAll: "حمّل الكل كملف ZIP",
    empty: "اختر تصميماً أولاً.", noPresets: "اختر مقاساً واحداً على الأقل.",
    results: "ملفاتك", px: "بكسل", file: "ملف", original: "الأصل",
    size: "الحجم", ok: "بالمقاس بالضبط", big: "أكبر من الحد بأقل جودة",
    alphaNote: "PNG يحفظ الشفافية. JPEG يملأ الخلفية باللون المختار.",
    privacy: "الملف لا يخرج من جهازك. الرسم والضغط والـZIP كله داخل متصفحك.",
    errRead: "هذا الملف لا يُقرأ كصورة.",
    name: "اسم الملف", custom: "مقاس مخصص", width: "العرض", height: "الارتفاع",
    addCustom: "أضف هذا المقاس",
    warnBig: "ملف كبير: العمل بالدقة الكاملة قد يأخذ ثوانٍ."
  };

  var KEY = "mk-sizepack-v1";
  var PRESETS = [
    { k: "ig-post", g: "social", w: 1080, h: 1080, ar: "انستجرام بوست", en: "Instagram post" },
    { k: "ig-portrait", g: "social", w: 1080, h: 1350, ar: "انستجرام طولي", en: "Instagram portrait" },
    { k: "ig-story", g: "social", w: 1080, h: 1920, ar: "ستوري / ريلز", en: "Story / Reels" },
    { k: "fb-feed", g: "social", w: 1200, h: 630, ar: "فيسبوك بوست", en: "Facebook post" },
    { k: "fb-cover", g: "social", w: 820, h: 312, ar: "فيسبوك غلاف", en: "Facebook cover" },
    { k: "li-post", g: "social", w: 1200, h: 627, ar: "لينكدإن بوست", en: "LinkedIn post" },
    { k: "li-banner", g: "social", w: 1584, h: 396, ar: "لينكدإن بانر", en: "LinkedIn banner" },
    { k: "x-post", g: "social", w: 1600, h: 900, ar: "إكس (تويتر)", en: "X post" },
    { k: "yt-thumb", g: "social", w: 1280, h: 720, ar: "يوتيوب ثامبنيل", en: "YouTube thumbnail" },
    { k: "pin", g: "social", w: 1000, h: 1500, ar: "بينترست", en: "Pinterest" },
    { k: "og", g: "print", w: 1200, h: 630, ar: "صورة مشاركة الموقع", en: "Website share card" },
    { k: "hero", g: "print", w: 1920, h: 1080, ar: "هيرو للموقع", en: "Website hero" },
    { k: "a4-300", g: "print", w: 2480, h: 3508, ar: "A4 طباعة 300dpi", en: "A4 print 300dpi" }
  ];
  var DEFAULT_ON = ["ig-post", "ig-portrait", "ig-story", "fb-feed", "li-post", "x-post", "yt-thumb", "og"];

  var S = load();
  var file = null, srcBitmap = null, results = [], busy = false, notice = "";

  function blank() { return { v: 1, on: DEFAULT_ON.slice(), mode: "cover", format: "jpeg", q: 0.92, maxkb: "", bg: "#ffffff", custom: [] }; }
  function load() {
    var o = blank();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw || raw.v !== 1) return o;
      if (Array.isArray(raw.on)) o.on = raw.on.filter(function (k) { return typeof k === "string"; });
      if (raw.mode === "cover" || raw.mode === "contain") o.mode = raw.mode;
      if (["jpeg", "png", "webp"].indexOf(raw.format) >= 0) o.format = raw.format;
      if (typeof raw.q === "number" && raw.q >= 0.4 && raw.q <= 1) o.q = raw.q;
      if (typeof raw.maxkb === "string") o.maxkb = raw.maxkb.replace(/[^0-9]/g, "").slice(0, 5);
      if (typeof raw.bg === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.bg)) o.bg = raw.bg;
      if (Array.isArray(raw.custom)) o.custom = raw.custom.filter(function (c) {
        return c && typeof c.w === "number" && typeof c.h === "number" && c.w > 0 && c.h > 0 && c.w <= 12000 && c.h <= 12000;
      }).slice(0, 8);
    } catch (e) { return blank(); }
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }
  function slug(n) {
    var s = String(n || "design").replace(/\.[a-z0-9]+$/i, "").toLowerCase();
    s = s.replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-+|-+$/g, "");
    return s || "design";
  }
  function kb(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : (n / 1048576).toFixed(2) + " MB"; }
  function num(n) { return Number(n).toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn"); }
  function label(p) { return en ? p.en : p.ar; }
  function allPresets() { return PRESETS.concat(S.custom.map(function (c, i) { return { k: "custom" + i, g: "custom", w: c.w, h: c.h, ar: c.w + "×" + c.h, en: c.w + "×" + c.h }; })); }
  function chosen() { return allPresets().filter(function (p) { return S.on.indexOf(p.k) >= 0; }); }

  /* ---- decoding: keep the full resolution, respect EXIF rotation ---- */
  function decode(f) {
    return new Promise(function (res, rej) {
      if (window.createImageBitmap) {
        createImageBitmap(f, { imageOrientation: "from-image" }).then(res, function () {
          var img = new Image();
          img.onload = function () { res(img); };
          img.onerror = rej;
          img.src = URL.createObjectURL(f);
        });
        return;
      }
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = rej;
      im.src = URL.createObjectURL(f);
    });
  }
  function dims(src) { return { w: src.width || src.naturalWidth, h: src.height || src.naturalHeight }; }

  /* ---- drawing: stepped downscale so big reductions stay sharp ---- */
  function makeCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function drawScaled(src, tw, th) {
    var d = dims(src), sw = d.w, sh = d.h;
    var cur = src;
    // halve repeatedly while still more than 2x the target, then a final exact pass
    while (sw / 2 >= tw && sh / 2 >= th && sw > 2 && sh > 2) {
      var nw = Math.max(1, Math.floor(sw / 2)), nh = Math.max(1, Math.floor(sh / 2));
      var step = makeCanvas(nw, nh), sctx = step.getContext("2d");
      sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = "high";
      sctx.drawImage(cur, 0, 0, nw, nh);
      cur = step; sw = nw; sh = nh;
    }
    return { src: cur, w: sw, h: sh };
  }
  function drawOut(src, tw, th, mode, bg, type) {
    var c = makeCanvas(tw, th), ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    if (type !== "image/png") { ctx.fillStyle = bg || "#ffffff"; ctx.fillRect(0, 0, tw, th); }
    var d = dims(src), sw = d.w, sh = d.h;
    var pre = drawScaled(src, tw, th);
    var ps = pre.w, ph = pre.h;
    if (mode === "cover") {
      var scale = Math.max(tw / ps, th / ph);
      var dw = Math.round(ps * scale), dh = Math.round(ph * scale);
      ctx.drawImage(pre.src, Math.round((tw - dw) / 2), Math.round((th - dh) / 2), dw, dh);
    } else {
      var s2 = Math.min(tw / ps, th / ph);
      var w2 = Math.round(ps * s2), h2 = Math.round(ph * s2);
      ctx.drawImage(pre.src, Math.round((tw - w2) / 2), Math.round((th - h2) / 2), w2, h2);
    }
    return c;
  }
  function toBlob(c, type, q) {
    return new Promise(function (res) {
      if (c.toBlob) c.toBlob(function (b) { res(b); }, type, q);
      else { try { res(dataURLtoBlob(c.toDataURL(type, q))); } catch (e) { res(null); } }
    });
  }
  function dataURLtoBlob(u) {
    var p = u.split(","), m = /:(.*?);/.exec(p[0])[1], bs = atob(p[1]), n = bs.length, a = new Uint8Array(n);
    for (var i = 0; i < n; i++) a[i] = bs.charCodeAt(i);
    return new Blob([a], { type: m });
  }
  function ext(type) { return type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"; }

  /* ---- encode with an optional KB ceiling ---- */
  function encodeUnder(c, type, q, maxKB) {
    return toBlob(c, type, q).then(function (b) {
      if (!b) return null;
      if (!maxKB || type === "image/png" || b.size <= maxKB * 1024) return { blob: b, q: q };
      var qs = [0.9, 0.85, 0.8, 0.75, 0.7, 0.62, 0.55, 0.45, 0.35];
      var i = 0;
      function next() {
        if (i >= qs.length) return { blob: b, q: q, over: true };
        var qq = qs[i++];
        return toBlob(c, type, qq).then(function (bb) {
          if (bb && bb.size <= maxKB * 1024) return { blob: bb, q: qq };
          return next();
        });
      }
      return next();
    });
  }

  /* ---- ZIP (store only: the images are already compressed) ---- */
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) { var c = 0xffffffff; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    return Promise.all(files.map(function (f) {
      return f.blob.arrayBuffer().then(function (ab) { return { name: f.name, data: new Uint8Array(ab) }; });
    })).then(function (list) {
      var enc = new TextEncoder(), chunks = [], central = [], offset = 0;
      list.forEach(function (f) {
        var nameB = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
        var lh = new DataView(new ArrayBuffer(30));
        lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
        lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0, true);
        lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
        lh.setUint16(26, nameB.length, true); lh.setUint16(28, 0, true);
        chunks.push(new Uint8Array(lh.buffer), nameB, f.data);
        var ch = new DataView(new ArrayBuffer(46));
        ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
        ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0, true);
        ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
        ch.setUint16(28, nameB.length, true); ch.setUint16(30, 0, true); ch.setUint16(32, 0, true);
        ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
        central.push(new Uint8Array(ch.buffer), nameB);
        offset += 30 + nameB.length + size;
      });
      var cdSize = central.reduce(function (n, u) { return n + u.length; }, 0);
      var eocd = new DataView(new ArrayBuffer(22));
      eocd.setUint32(0, 0x06054b50, true); eocd.setUint16(8, list.length, true); eocd.setUint16(10, list.length, true);
      eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true);
      return new Blob(chunks.concat(central, [new Uint8Array(eocd.buffer)]), { type: "application/zip" });
    });
  }
  function download(blob, name) {
    if (window.BZCREDIT && blob) { BZCREDIT.stampAny(blob, name).then(function (b) { rawDownload(b, name); }); return; }
    rawDownload(blob, name);
  }
  function rawDownload(blob, name) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }

  /* ---- build ---- */
  function build() {
    notice = "";
    if (!srcBitmap) { notice = T.empty; render(); return; }
    var list = chosen();
    if (!list.length) { notice = T.noPresets; render(); return; }
    busy = true; results = []; render();
    var type = S.format === "png" ? "image/png" : S.format === "webp" ? "image/webp" : "image/jpeg";
    var maxKB = parseInt(S.maxkb, 10) || 0;
    var base = slug(file.name);
    var i = 0;
    function step() {
      if (i >= list.length) {
        busy = false; render();
        return;
      }
      var p = list[i++];
      var c = drawOut(srcBitmap, p.w, p.h, S.mode, S.bg, type);
      encodeUnder(c, type, S.q, maxKB).then(function (r) {
        if (r && r.blob) {
          results.push({
            name: base + "-" + p.k + "-" + p.w + "x" + p.h + "." + ext(type),
            w: p.w, h: p.h, size: r.blob.size, blob: r.blob, over: !!r.over, q: r.q
          });
        }
        step();
      }, function () { step(); });
    }
    step();
  }

  /* ---- UI ---- */
  function render() {
    root.textContent = "";
    var wrap = el("div", "sz");
    // drop zone
    var dz = el("div", "sz-drop" + (file ? " has" : ""));
    if (!file) {
      dz.appendChild(el("p", "sz-drop-t", T.drop));
      dz.appendChild(el("p", "sz-drop-h", T.accept));
    } else {
      var d = dims(srcBitmap || {});
      var row = el("div", "sz-file");
      var thumb = el("img", "sz-thumb"); thumb.alt = "";
      thumb.src = URL.createObjectURL(file);
      row.appendChild(thumb);
      var meta = el("div", "sz-file-m");
      meta.appendChild(ltr("b", "sz-fname", file.name));
      var mrow = el("span", "sz-mrow");
      mrow.appendChild(ltr("span", "sz-iso", num(d.w) + " × " + num(d.h)));
      mrow.appendChild(document.createTextNode(" " + T.px + " · "));
      mrow.appendChild(ltr("span", "sz-iso", kb(file.size)));
      meta.appendChild(mrow);
      row.appendChild(meta);
      dz.appendChild(row);
    }
    var pick = el("button", "sz-pick", file ? (en ? "Change file" : "غيّر الملف") : T.pick);
    pick.type = "button";
    pick.onclick = function () { input.click(); };
    dz.appendChild(pick);
    var input = el("input"); input.type = "file"; input.accept = "image/*"; input.className = "sz-input"; input.setAttribute("aria-label", T.pick);
    input.onchange = function () {
      var f = input.files && input.files[0]; if (!f) return;
      loadFile(f);
    };
    dz.appendChild(input);
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add("over"); };
    dz.ondragleave = function () { dz.classList.remove("over"); };
    dz.ondrop = function (e) {
      e.preventDefault(); dz.classList.remove("over");
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFile(f);
    };
    wrap.appendChild(dz);
    wrap.appendChild(el("p", "sz-priv", T.privacy));

    // presets
    var ps = el("section", "sz-card");
    var ph = el("div", "sz-head");
    ph.appendChild(el("h2", "", T.presets));
    var btns = el("div", "sz-mini");
    var bAll = el("button", "pc-mini", T.all); bAll.type = "button";
    bAll.onclick = function () { S.on = allPresets().map(function (p) { return p.k; }); save(); render(); };
    var bNone = el("button", "pc-mini", T.none); bNone.type = "button";
    bNone.onclick = function () { S.on = []; save(); render(); };
    btns.appendChild(bAll); btns.appendChild(bNone);
    ph.appendChild(btns);
    ps.appendChild(ph);
    var grid = el("div", "sz-presets");
    allPresets().forEach(function (p) {
      var on = S.on.indexOf(p.k) >= 0;
      var b = el("button", "sz-preset" + (on ? " on" : ""));
      b.type = "button";
      b.appendChild(el("b", "", label(p)));
      b.appendChild(ltr("span", "", p.w + " × " + p.h));
      b.onclick = function () {
        var i = S.on.indexOf(p.k);
        if (i >= 0) S.on.splice(i, 1); else S.on.push(p.k);
        save(); render();
      };
      grid.appendChild(b);
    });
    ps.appendChild(grid);
    // custom size
    var cf = el("div", "sz-custom");
    cf.appendChild(el("span", "sz-lbl", T.custom));
    var wi = el("input"); wi.type = "number"; wi.min = "1"; wi.max = "12000"; wi.placeholder = T.width; wi.className = "sz-num"; wi.setAttribute("aria-label", T.width);
    var hi = el("input"); hi.type = "number"; hi.min = "1"; hi.max = "12000"; hi.placeholder = T.height; hi.className = "sz-num"; hi.setAttribute("aria-label", T.height);
    var add = el("button", "pc-mini", T.addCustom); add.type = "button";
    add.onclick = function () {
      var w = parseInt(wi.value, 10), h = parseInt(hi.value, 10);
      if (!w || !h || w < 1 || h < 1 || w > 12000 || h > 12000) return;
      S.custom.push({ w: w, h: h }); S.on.push("custom" + (S.custom.length - 1)); save(); render();
    };
    cf.appendChild(wi); cf.appendChild(hi); cf.appendChild(add);
    ps.appendChild(cf);
    wrap.appendChild(ps);

    // options
    var op = el("section", "sz-card");
    op.appendChild(el("h2", "", T.fit));
    var modes = el("div", "sz-modes");
    [["cover", T.cover], ["contain", T.contain]].forEach(function (m) {
      var b = el("button", "sz-mode" + (S.mode === m[0] ? " on" : ""), m[1]); b.type = "button";
      b.onclick = function () { S.mode = m[0]; save(); render(); };
      modes.appendChild(b);
    });
    op.appendChild(modes);
    var bgRow = el("label", "sz-row");
    bgRow.appendChild(el("span", "sz-lbl", T.bg));
    var bg = el("input"); bg.type = "color"; bg.value = S.bg; bg.className = "sz-color";
    bg.onchange = function () { S.bg = bg.value; save(); };
    bgRow.appendChild(bg);
    op.appendChild(bgRow);
    var fRow = el("label", "sz-row");
    fRow.appendChild(el("span", "sz-lbl", T.format));
    var sel = el("select", "sz-sel");
    [["jpeg", "JPEG"], ["png", "PNG"], ["webp", "WebP"]].forEach(function (o) {
      var op2 = el("option", "", o[1]); op2.value = o[0]; if (S.format === o[0]) op2.selected = true; sel.appendChild(op2);
    });
    sel.onchange = function () { S.format = sel.value; save(); render(); };
    fRow.appendChild(sel);
    op.appendChild(fRow);
    if (S.format === "jpeg" || S.format === "webp") {
      var qRow = el("label", "sz-row");
      qRow.appendChild(el("span", "sz-lbl", T.quality));
      var q = el("input"); q.type = "range"; q.min = "50"; q.max = "100"; q.step = "1"; q.value = String(Math.round(S.q * 100)); q.className = "sz-range";
      var qv = el("b", "sz-qv", Math.round(S.q * 100) + "%");
      q.oninput = function () { qv.textContent = q.value + "%"; };
      q.onchange = function () { S.q = parseInt(q.value, 10) / 100; save(); };
      qRow.appendChild(q); qRow.appendChild(qv);
      op.appendChild(qRow);
    }
    var kbRow = el("label", "sz-row");
    kbRow.appendChild(el("span", "sz-lbl", T.maxkb));
    var kbi = el("input"); kbi.type = "text"; kbi.inputMode = "numeric"; kbi.value = S.maxkb; kbi.className = "sz-num"; kbi.placeholder = "—";
    kbi.onchange = function () { S.maxkb = kbi.value.replace(/[^0-9]/g, "").slice(0, 5); save(); };
    kbRow.appendChild(kbi);
    op.appendChild(kbRow);
    op.appendChild(el("p", "sz-hint", T.maxkbHint + " " + T.alphaNote));
    wrap.appendChild(op);

    // build
    var go = el("button", "sz-go", busy ? T.building : (results.length ? T.rebuild : T.build));
    go.type = "button";
    go.disabled = busy;
    go.onclick = build;
    wrap.appendChild(go);
    if (notice) wrap.appendChild(el("p", "sz-notice", notice));

    // results
    if (results.length) {
      var rc = el("section", "sz-card");
      var rh = el("div", "sz-head");
      rh.appendChild(el("h2", "", T.results + " (" + results.length + ")"));
      var all = el("button", "pc-t", T.downloadAll);
      all.type = "button";
      all.onclick = function () {
        all.disabled = true;
        var pkg = results.map(function (r) { return { name: r.name, blob: r.blob }; });
        if (window.BZCREDIT) {
          pkg.push({ name: "CREDITS.txt", blob: new Blob([BZCREDIT.zipEntry("This size pack")], { type: "text/plain" }) });
          pkg = pkg.map(function (f) { return /png$/i.test(f.name) ? { name: f.name, blob: f.blob } : f; });
        }
        Promise.all(pkg.map(function (f) { return window.BZCREDIT && /^(image)\//.test(f.blob.type || "") ? BZCREDIT.stampAny(f.blob, f.name).then(function (b) { return { name: f.name, blob: b }; }) : f; })).then(function (list) { return zip(list); }).then(function (b) {
          download(b, slug(file.name) + "-pack.zip");
          all.disabled = false;
        });
      };
      rh.appendChild(all);
      rc.appendChild(rh);
      var rg = el("div", "sz-results");
      results.forEach(function (r) {
        var it = el("div", "sz-res");
        var im = el("img", "sz-res-i"); im.alt = "";
        im.src = URL.createObjectURL(r.blob);
        it.appendChild(im);
        var m = el("div", "sz-res-m");
        m.appendChild(ltr("b", "sz-fname", r.name));
        var mrow2 = el("span", "sz-mrow");
        mrow2.appendChild(ltr("span", "sz-iso", r.w + " × " + r.h));
        mrow2.appendChild(document.createTextNode(" " + T.px + " · "));
        mrow2.appendChild(ltr("span", "sz-iso", kb(r.size)));
        if (r.over) mrow2.appendChild(document.createTextNode(" · " + T.big));
        m.appendChild(mrow2);
        it.appendChild(m);
        var dl = el("button", "pc-mini", en ? "Download" : "تحميل");
        dl.type = "button";
        dl.onclick = function () { download(r.blob, r.name); };
        it.appendChild(dl);
        rg.appendChild(it);
      });
      rc.appendChild(rg);
      wrap.appendChild(rc);
    }
    root.appendChild(wrap);
  }

  function loadFile(f) {
    notice = "";
    if (!/^image\//.test(f.type) && !/\.(png|jpe?g|webp|gif)$/i.test(f.name)) { notice = T.errRead; render(); return; }
    decode(f).then(function (bmp) {
      srcBitmap = bmp; file = f; results = []; notice = "";
      render();
    }, function () { notice = T.errRead; render(); });
  }

  render();
})();
