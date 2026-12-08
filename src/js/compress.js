/* Web image compressor: many photos in, web-ready files out, each under a KB target.
   Runs entirely in the browser. No upload, no server, no libraries. */
(function () {
  var root = document.getElementById("cz"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop photos here, or choose them", pick: "Choose photos",
    accept: "PNG, JPG or WebP. Several at once is fine.",
    opts: "Settings", edge: "Longest side (px)", edgeHint: "Empty keeps the original size.",
    target: "Target size per file (KB)", targetHint: "The tool lowers quality until the file fits. Empty means best quality.",
    fmt: "Format", q: "Highest quality allowed",
    run: "Compress", running: "Compressing", again: "Compress again",
    none: "Add at least one photo first.",
    before: "Before", after: "After", saved: "Smaller by", files: "files",
    dl: "Download all as ZIP", dlOne: "Download",
    over: "could not reach the target at the lowest quality",
    same: "kept as is: already under the target size",
    skip: "kept as is: already under the target size, so it was not converted to ",
    keep: "kept as is: re-encoding made it bigger",
    grow: "bigger than the original: WebP or the original format would be smaller",
    privacy: "Photos never leave this device. Everything happens in your browser.",
    errRead: "That file could not be read as an image.",
    clear: "Clear list", big: "Large photo: full resolution may take a few seconds.",
    pngNote: "PNG is lossless, so the KB target does not apply. Use JPEG or WebP to hit a size."
  } : {
    drop: "أفلت الصور هنا أو اخترها", pick: "اختر الصور",
    accept: "PNG أو JPG أو WebP. عدة صور مرة واحدة ممكنة.",
    opts: "الإعدادات", edge: "أطول ضلع بالبكسل", edgeHint: "اتركه فارغاً للمقاس الأصلي.",
    target: "الحجم المطلوب لكل ملف بالكيلوبايت", targetHint: "الأداة تنزّل الجودة لحد ما الملف يدخل في الحجم. اتركه فارغاً لأفضل جودة.",
    fmt: "الصيغة", q: "أعلى جودة مسموحة",
    run: "اضغط الصور", running: "جارٍ الضغط", again: "اضغط مرة أخرى",
    none: "أضف صورة واحدة على الأقل.",
    before: "قبل", after: "بعد", saved: "أصغر بـ", files: "ملفات",
    dl: "حمّل الكل كملف ZIP", dlOne: "تحميل",
    over: "لم يصل للحجم المطلوب بأقل جودة",
    same: "اتحفظ كما هو: أصغر من الحجم المطلوب أصلاً",
    skip: "اتحفظ كما هو: أصغر من الحجم المطلوب أصلاً، فلم يُحوَّل إلى ",
    keep: "اتحفظ كما هو: إعادة الترميز كبّرته",
    grow: "أكبر من الأصل: جرّب WebP أو خلّي الصيغة الأصلية",
    privacy: "الصور لا تخرج من جهازك. كل شيء داخل متصفحك.",
    errRead: "هذا الملف لا يُقرأ كصورة.",
    clear: "تفريغ القائمة", big: "صورة كبيرة: الدقة الكاملة قد تأخذ ثوانٍ.",
    pngNote: "PNG صيغة بلا فقد، فحد الحجم بالكيلوبايت لا يُطبق عليها. استخدم JPEG أو WebP للوصول لحجم محدد."
  };

  var FMTL = { jpeg: "JPEG", webp: "WebP", png: "PNG" };
  var KEY = "mk-compress-v1";
  var S = load();
  var items = [], busy = false, notice = "";

  function blank() { return { v: 1, edge: "", target: "", fmt: "jpeg", q: 0.9 }; }
  function load() {
    var o = blank();
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!r || r.v !== 1) return o;
      if (typeof r.edge === "string") o.edge = r.edge.replace(/[^0-9]/g, "").slice(0, 5);
      if (typeof r.target === "string") o.target = r.target.replace(/[^0-9]/g, "").slice(0, 5);
      if (["jpeg", "webp", "png"].indexOf(r.fmt) >= 0) o.fmt = r.fmt;
      if (typeof r.q === "number" && r.q >= 0.4 && r.q <= 1) o.q = r.q;
    } catch (e) { return blank(); }
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }
  function kb(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : (n / 1048576).toFixed(2) + " MB"; }
  function num(n) { return Number(n).toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn"); }
  function slug(n) { var s = String(n || "image").replace(/\.[a-z0-9]+$/i, "").toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-+|-+$/g, ""); return s || "image"; }
  function ext(t) { return t === "image/png" ? "png" : t === "image/webp" ? "webp" : "jpg"; }

  function decode(f) {
    return new Promise(function (res, rej) {
      if (window.createImageBitmap) {
        createImageBitmap(f, { imageOrientation: "from-image" }).then(res, function () {
          var img = new Image(); img.onload = function () { res(img); }; img.onerror = rej; img.src = URL.createObjectURL(f);
        });
        return;
      }
      var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = URL.createObjectURL(f);
    });
  }
  function dims(s) { return { w: s.width || s.naturalWidth, h: s.height || s.naturalHeight }; }
  function makeCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function drawTo(src, tw, th, type, bg) {
    var c = makeCanvas(tw, th), ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    if (type !== "image/png") { ctx.fillStyle = bg || "#ffffff"; ctx.fillRect(0, 0, tw, th); }
    var cur = src, d = dims(src), sw = d.w, sh = d.h;
    while (sw / 2 >= tw && sh / 2 >= th && sw > 2 && sh > 2) {
      var nw = Math.max(1, Math.floor(sw / 2)), nh = Math.max(1, Math.floor(sh / 2));
      var step = makeCanvas(nw, nh), sctx = step.getContext("2d");
      sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = "high";
      sctx.drawImage(cur, 0, 0, nw, nh);
      cur = step; sw = nw; sh = nh;
    }
    ctx.drawImage(cur, 0, 0, tw, th);
    return c;
  }
  function toBlob(c, type, q) {
    return new Promise(function (res) { c.toBlob(function (b) { res(b); }, type, q); });
  }
  /* find the highest quality that still fits the target */
  function fit(c, type, maxKB, topQ) {
    var steps = [1, 0.95, 0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62, 0.58, 0.54, 0.5, 0.46, 0.42, 0.38, 0.34, 0.3];
    var list = steps.filter(function (q) { return q <= topQ + 1e-9; });
    var i = 0, best = null;
    function next() {
      if (i >= list.length) return Promise.resolve(best ? { blob: best.blob, q: best.q, fits: false } : null);
      var q = list[i++];
      return toBlob(c, type, q).then(function (b) {
        if (!b) return next();
        if (!best || b.size < best.blob.size) best = { blob: b, q: q };
        if (!maxKB || type === "image/png" || b.size <= maxKB * 1024) return { blob: b, q: q, fits: true };
        return next();
      });
    }
    return next().then(function (r) { return r || best; });
  }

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
    if (window.BZCREDIT && blob) { BZCREDIT.stampAny(blob, name).then(function (b) { rawDownload(b, name); }); return; }
    rawDownload(blob, name);
  }
  function rawDownload(blob, name) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }

  function run() {
    notice = "";
    if (!items.length) { notice = T.none; render(); return; }
    busy = true; render();
    var type = S.fmt === "png" ? "image/png" : S.fmt === "webp" ? "image/webp" : "image/jpeg";
    var edge = parseInt(S.edge, 10) || 0, maxKB = parseInt(S.target, 10) || 0;
    var i = 0;
    function step() {
      if (i >= items.length) { busy = false; render(); return; }
      var it = items[i++];
      var d = dims(it.src), w = d.w, h = d.h, resized = false;
      if (edge && Math.max(w, h) > edge) {
        var s = edge / Math.max(w, h);
        w = Math.max(1, Math.round(w * s)); h = Math.max(1, Math.round(h * s));
        resized = w !== d.w || h !== d.h;
      }
      var sameType = (it.file.type || "") === type;
      var c = drawTo(it.src, w, h, type, "#ffffff");
      fit(c, type, maxKB, S.q).then(function (r) {
        if (r && r.blob) {
          /* Never hand back a bigger file: keep the original when no resize was asked
             for, the format is unchanged and the re-encode is not smaller. */
          var underTarget = !!maxKB && it.file.size <= maxKB * 1024;
          /* At or under the target with no resize asked for: hand back the original bytes
             untouched, whatever output format is picked, so a file that was already
             exported once does not lose a generation for nothing. */
          var keep = !resized && (underTarget || (sameType && r.blob.size >= it.file.size));
          it.out = keep ? {
            name: it.file.name, blob: it.file, size: it.file.size,
            w: d.w, h: d.h, fits: true, keep: underTarget ? (sameType ? 1 : 3) : 2, fmt: S.fmt
          } : {
            name: slug(it.file.name) + "-web." + ext(type),
            blob: r.blob, size: r.blob.size, w: w, h: h,
            fits: !maxKB || type === "image/png" ? true : r.fits !== false
          };
        }
        step();
      }, function () { step(); });
    }
    step();
  }

  function render() {
    root.textContent = "";
    var wrap = el("div", "cz");
    var dz = el("div", "cz-drop" + (items.length ? " has" : ""));
    dz.appendChild(el("p", "cz-drop-t", T.drop));
    dz.appendChild(el("p", "cz-drop-h", T.accept));
    var pick = el("button", "sz-pick", T.pick); pick.type = "button";
    var input = el("input"); input.type = "file"; input.accept = "image/*"; input.multiple = true; input.className = "sz-input";
    pick.onclick = function () { input.click(); };
    input.onchange = function () { addFiles(Array.prototype.slice.call(input.files || [])); input.value = ""; };
    dz.appendChild(pick); dz.appendChild(input);
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add("over"); };
    dz.ondragleave = function () { dz.classList.remove("over"); };
    dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove("over"); addFiles(Array.prototype.slice.call((e.dataTransfer && e.dataTransfer.files) || [])); };
    wrap.appendChild(dz);
    wrap.appendChild(el("p", "sz-priv", T.privacy));

    var op = el("section", "sz-card");
    op.appendChild(el("h2", "", T.opts));
    var r1 = el("label", "sz-row");
    r1.appendChild(el("span", "sz-lbl", T.edge));
    var ei = el("input"); ei.type = "text"; ei.inputMode = "numeric"; ei.value = S.edge; ei.placeholder = "—"; ei.className = "sz-num";
    ei.onchange = function () { S.edge = ei.value.replace(/[^0-9]/g, "").slice(0, 5); save(); };
    r1.appendChild(ei); op.appendChild(r1);
    var r2 = el("label", "sz-row");
    r2.appendChild(el("span", "sz-lbl", T.target));
    var ti = el("input"); ti.type = "text"; ti.inputMode = "numeric"; ti.value = S.target; ti.placeholder = "—"; ti.className = "sz-num";
    ti.onchange = function () { S.target = ti.value.replace(/[^0-9]/g, "").slice(0, 5); save(); };
    r2.appendChild(ti); op.appendChild(r2);
    var r3 = el("label", "sz-row");
    r3.appendChild(el("span", "sz-lbl", T.fmt));
    var sel = el("select", "sz-sel");
    [["jpeg", "JPEG"], ["webp", "WebP"], ["png", "PNG"]].forEach(function (o) {
      var x = el("option", "", o[1]); x.value = o[0]; if (S.fmt === o[0]) x.selected = true; sel.appendChild(x);
    });
    sel.onchange = function () { S.fmt = sel.value; save(); render(); };
    r3.appendChild(sel); op.appendChild(r3);
    if (S.fmt !== "png") {
      var r4 = el("label", "sz-row");
      r4.appendChild(el("span", "sz-lbl", T.q));
      var q = el("input"); q.type = "range"; q.min = "50"; q.max = "100"; q.value = String(Math.round(S.q * 100)); q.className = "sz-range";
      var qv = el("b", "sz-qv", Math.round(S.q * 100) + "%");
      q.oninput = function () { qv.textContent = q.value + "%"; };
      q.onchange = function () { S.q = parseInt(q.value, 10) / 100; save(); };
      r4.appendChild(q); r4.appendChild(qv); op.appendChild(r4);
    }
    op.appendChild(el("p", "sz-hint", T.targetHint + " " + T.edgeHint));
    if (S.fmt === "png" && S.target) op.appendChild(el("p", "sz-notice", T.pngNote));
    wrap.appendChild(op);

    var go = el("button", "sz-go", busy ? T.running : (items.some(function (x) { return x.out; }) ? T.again : T.run));
    go.type = "button"; go.disabled = busy || !items.length;
    go.onclick = run;
    wrap.appendChild(go);
    if (notice) wrap.appendChild(el("p", "sz-notice", notice));

    if (items.length) {
      var card = el("section", "sz-card");
      var head = el("div", "sz-head");
      head.appendChild(el("h2", "", items.length + " " + T.files));
      var acts = el("div", "sz-mini");
      var clr = el("button", "pc-mini", T.clear); clr.type = "button";
      clr.onclick = function () { items = []; notice = ""; render(); };
      acts.appendChild(clr);
      if (items.some(function (x) { return x.out; })) {
        var all = el("button", "pc-t", T.dl); all.type = "button";
        all.onclick = function () {
          var outs = items.filter(function (x) { return x.out; }).map(function (x) { return { name: x.out.name, blob: x.out.blob, raw: !!x.out.keep }; });
          if (!outs.length) return;
          if (window.BZCREDIT) outs.push({ name: "CREDITS.txt", blob: new Blob([BZCREDIT.zipEntry("This web pack")], { type: "text/plain" }) });
          all.disabled = true;
          Promise.all(outs.map(function (f) { return f.raw ? f : (window.BZCREDIT && /^image\//.test(f.blob.type || "") ? BZCREDIT.stampAny(f.blob, f.name).then(function (b) { return { name: f.name, blob: b }; }) : f); })).then(function (list) { return zip(list); }).then(function (b) { rawDownload(b, "web-pack.zip"); all.disabled = false; });
        };
        acts.appendChild(all);
      }
      head.appendChild(acts);
      card.appendChild(head);
      var list = el("div", "cz-list");
      items.forEach(function (it, idx) {
        var row = el("div", "cz-item");
        var im = el("img", "sz-res-i"); im.alt = "";
        im.src = it.preview || (it.out ? URL.createObjectURL(it.out.blob) : "");
        row.appendChild(im);
        var m = el("div", "sz-res-m");
        m.appendChild(ltr("b", "sz-fname", it.file.name));
        var line = el("span", "sz-mrow");
        line.appendChild(ltr("span", "sz-iso", num(it.srcW) + " × " + num(it.srcH)));
        line.appendChild(document.createTextNode(" " + T.before + " · "));
        line.appendChild(ltr("span", "sz-iso", kb(it.file.size)));
        m.appendChild(line);
        if (it.out) {
          if (it.out.keep) {
            m.appendChild(el("span", "sz-hint", it.out.keep === 1 ? T.same : it.out.keep === 3 ? T.skip + FMTL[it.out.fmt] : T.keep));
          } else {
            var l2 = el("span", "sz-mrow");
            l2.appendChild(ltr("span", "sz-iso", num(it.out.w) + " × " + num(it.out.h)));
            l2.appendChild(document.createTextNode(" " + T.after + " · "));
            l2.appendChild(ltr("span", "sz-iso", kb(it.out.size)));
            if (it.file.size > it.out.size) {
              l2.appendChild(document.createTextNode(" · " + T.saved + " "));
              l2.appendChild(ltr("b", "sz-iso", Math.round((1 - it.out.size / it.file.size) * 100) + "%"));
            }
            m.appendChild(l2);
            if (!it.out.fits) m.appendChild(el("span", "sz-warn", T.over));
            else if (it.out.size >= it.file.size) m.appendChild(el("span", "sz-hint", T.grow));
          }
        }
        row.appendChild(m);
        if (it.out) {
          var dl = el("button", "pc-mini", T.dlOne); dl.type = "button";
          dl.onclick = function () { if (it.out.keep) rawDownload(it.out.blob, it.out.name); else download(it.out.blob, it.out.name); };
          row.appendChild(dl);
        }
        list.appendChild(row);
      });
      card.appendChild(list);
      wrap.appendChild(card);
    }
    root.appendChild(wrap);
  }

  function addFiles(list) {
    notice = "";
    var queue = list.slice(0, 30);
    if (!queue.length) return;
    var pending = queue.length;
    queue.forEach(function (f) {
      decode(f).then(function (src) {
        var d = dims(src);
        items.push({ file: f, src: src, srcW: d.w, srcH: d.h, out: null });
      }, function () { notice = T.errRead; }).then(function () {
        if (--pending === 0) render();
      });
    });
  }

  render();
})();
