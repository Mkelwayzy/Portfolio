/* Colour palette spec sheet: pick or extract colours from a logo/brand image, show HEX/RGB/HSL,
   WCAG contrast per colour and pair, export a one-page PDF, CSS variables and JSON tokens.
   Runs in the browser. pdf-lib is loaded from /assets/vendor on first export. */
(function () {
  var root = document.getElementById("pl"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    img: "Brand image", add: "Add logo or brand image", addHint: "PNG, JPG or WebP. Tap the image to pick a colour, or extract the main colours.",
    extract: "Extract main colours", tapHint: "Tap the image to add the colour under your finger.", noImg: "No image loaded. You can also add colours by typing a HEX.",
    pal: "Palette", addHex: "Add colour (HEX)", addBtn: "Add", name: "Name", hex: "HEX", cmyk: "CMYK (typed by you)", pms: "Pantone / spot name (typed by you)",
    remove: "Remove", max: "Up to 8 colours.", empty: "No colours yet.",
    onWhite: "White text", onBlack: "Black text", normal: "Normal text (4.5:1)", large: "Large text (3:1)", pass: "Pass", issue: "Issue", nc: "Not checked",
    pairs: "Text on colour pairs", pairsHint: "Every palette colour as text on every other colour.", textOn: "text", on: "on",
    printNote: "Print values (CMYK, Pantone) appear only where you typed them. Nothing is converted from screen colour.",
    exp: "Export", sendMk: "Send logo to mockups", needLogo: "Upload a logo first.", pdf: "Download one-page PDF", css: "Copy CSS variables", json: "Download JSON tokens", copied: "Copied", cssDl: "Download CSS",
    docTitle: "Colour palette", brandName: "Brand name", brandPh: "Brand name (optional)", wcagNote: "Contrast follows WCAG 2.x (AA: 4.5:1 normal text, 3:1 large text).",
    working: "Building PDF...", fail: "Could not read this image.", ratio: "Ratio"
  } : {
    img: "صورة الهوية", add: "أضف لوجو أو صورة الهوية", addHint: "PNG أو JPG أو WebP. المس الصورة لتلتقط لوناً، أو استخرج الألوان الرئيسية.",
    extract: "استخرج الألوان الرئيسية", tapHint: "المس الصورة لإضافة اللون الذي تحت إصبعك.", noImg: "لا توجد صورة. يمكنك إضافة ألوان بكتابة HEX.",
    pal: "اللوحة", addHex: "أضف لوناً (HEX)", addBtn: "أضف", name: "الاسم", hex: "HEX", cmyk: "CMYK (تكتبه أنت)", pms: "اسم بانتون أو لون خاص (تكتبه أنت)",
    remove: "حذف", max: "حتى 8 ألوان.", empty: "لا توجد ألوان بعد.",
    onWhite: "نص أبيض", onBlack: "نص أسود", normal: "نص عادي (4.5:1)", large: "نص كبير (3:1)", pass: "سليم", issue: "مشكلة", nc: "لم يُفحص",
    pairs: "النص على أزواج الألوان", pairsHint: "كل لون في اللوحة كنص فوق كل لون آخر.", textOn: "نص", on: "على",
    printNote: "قيم الطباعة (CMYK وبانتون) تظهر فقط حيث كتبتها أنت. لا يُحوَّل شيء من لون الشاشة.",
    exp: "التصدير", sendMk: "أرسل اللوجو إلى الموك أب", needLogo: "ارفع اللوجو أولاً.", pdf: "حمّل PDF صفحة واحدة", css: "انسخ متغيرات CSS", json: "حمّل JSON للقيم", copied: "تم النسخ", cssDl: "حمّل CSS",
    docTitle: "لوحة الألوان", brandName: "اسم العلامة", brandPh: "اسم العلامة (اختياري)", wcagNote: "التباين حسب معيار WCAG 2.x. الحد الأدنى للمستوى AA هو 4.5 إلى 1 للنص العادي و3 إلى 1 للنص الكبير.",
    working: "جارٍ بناء PDF...", fail: "تعذّرت قراءة هذه الصورة.", ratio: "النسبة"
  };
  var KEY = "mk-palette-v1";
  var S = { brand: "", colors: [] };
  try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && o.colors) S = o; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function isHex(h) { return /^#[0-9a-f]{6}$/i.test(h); }
  function normHex(v) { v = String(v || "").trim().replace(/^#/, ""); if (/^[0-9a-f]{3}$/i.test(v)) v = v.replace(/(.)/g, "$1$1"); return /^[0-9a-f]{6}$/i.test(v) ? "#" + v.toUpperCase() : null; }
  function rgbOf(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hexOf(r, g, b) { return "#" + [r, g, b].map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join("").toUpperCase(); }
  function hslOf(h) {
    var c = rgbOf(h).map(function (v) { return v / 255; }), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]), l = (mx + mn) / 2, d = mx - mn, hh = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === c[0]) hh = ((c[1] - c[2]) / d) % 6; else if (mx === c[1]) hh = (c[2] - c[0]) / d + 2; else hh = (c[0] - c[1]) / d + 4; hh *= 60; if (hh < 0) hh += 360; }
    return [Math.round(hh), Math.round(s * 100), Math.round(l * 100)];
  }
  function lum(h) { var c = rgbOf(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ratio(a, b) { if (!isHex(a) || !isHex(b)) return null; var x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + 0.05) / (lo + 0.05); }
  function verdict(r, min) { return r == null ? "nc" : (r >= min ? "pass" : "issue"); }
  function r2(r) { return r == null ? "-" : (Math.floor(r * 100) / 100).toFixed(2) + ":1"; }
  function slug(n, i) { var s = String(n || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); return s || "color-" + (i + 1); }
  function uniqSlugs() { var seen = {}; return S.colors.map(function (c, i) { var s = slug(c.name, i); if (seen[s]) { seen[s]++; s += "-" + seen[s]; } else seen[s] = 1; return s; }); }
  function cname(c, i) { return c.name || (en ? "Colour " : "لون ") + (i + 1); }

  var img = null, cv = null, imgFile = null;
  function addColor(hex, name) {
    if (S.colors.length >= 8) return false; hex = normHex(hex); if (!hex) return false;
    if (S.colors.some(function (c) { var x = rgbOf(c.hex), y = rgbOf(hex); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) < 24; })) return false;
    S.colors.push({ hex: hex, name: name || "", cmyk: "", pms: "" }); save(); return true;
  }

  function extract(image) {
    var w = 120, h = Math.max(1, Math.round(120 * image.naturalHeight / image.naturalWidth)); if (h > 160) { h = 160; w = Math.round(160 * image.naturalWidth / image.naturalHeight); }
    var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(image, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, px = [];
    for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
    if (!px.length) return [];
    var boxes = [px];
    while (boxes.length < 12) {
      var bi = -1, bn = 1; boxes.forEach(function (b, k) { if (b.length > bn) { bn = b.length; bi = k; } }); if (bi < 0) break;
      var b = boxes[bi], mn = [255, 255, 255], mx = [0, 0, 0];
      b.forEach(function (p) { for (var j = 0; j < 3; j++) { if (p[j] < mn[j]) mn[j] = p[j]; if (p[j] > mx[j]) mx[j] = p[j]; } });
      var ch = 0, rg = -1; for (var j = 0; j < 3; j++) if (mx[j] - mn[j] > rg) { rg = mx[j] - mn[j]; ch = j; }
      if (rg < 8) break;
      b.sort(function (p, q) { return p[ch] - q[ch]; }); var m = b.length >> 1;
      boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
    }
    var cols = boxes.map(function (b) { var s = [0, 0, 0]; b.forEach(function (p) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return { n: b.length, rgb: [s[0] / b.length, s[1] / b.length, s[2] / b.length] }; });
    cols.sort(function (a, b) { return b.n - a.n; });
    var out = [];
    cols.forEach(function (c) {
      var ok = out.every(function (o) { var dr = o.rgb[0] - c.rgb[0], dg = o.rgb[1] - c.rgb[1], db = o.rgb[2] - c.rgb[2]; return Math.sqrt(dr * dr + dg * dg + db * db) > 38; });
      if (ok && c.n >= px.length * 0.02 && out.length < 6) out.push(c);
    });
    return out.map(function (c) { return hexOf(c.rgb[0], c.rgb[1], c.rgb[2]); });
  }

  function chip(state) { var s = el("span", "pl-chip " + state, state === "pass" ? T.pass : state === "issue" ? T.issue : T.nc); return s; }

  function render() {
    root.innerHTML = "";
    var box = el("div", "pl"); root.appendChild(box);

    var c1 = el("div", "sz-card"); box.appendChild(c1);
    c1.appendChild(el("b", "", T.img));
    var fl = el("label", "sz-pick pl-add", T.add); var fi = document.createElement("input"); fi.type = "file"; fi.accept = "image/*"; fi.hidden = true; fl.appendChild(fi); c1.appendChild(fl);
    c1.appendChild(el("p", "co-note", T.addHint));
    var vw = el("div", "pl-view"); c1.appendChild(vw);
    if (img) {
      cv = document.createElement("canvas"); var mw = 640, sc = Math.min(1, mw / img.naturalWidth); cv.width = Math.round(img.naturalWidth * sc); cv.height = Math.round(img.naturalHeight * sc);
      cv.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, cv.width, cv.height); vw.appendChild(cv);
      function pick(ev) {
        var r = cv.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) * cv.width / r.width), y = Math.floor((ev.clientY - r.top) * cv.height / r.height);
        var d = cv.getContext("2d").getImageData(Math.max(0, Math.min(cv.width - 1, x)), Math.max(0, Math.min(cv.height - 1, y)), 1, 1).data;
        if (d[3] < 200) return; if (addColor(hexOf(d[0], d[1], d[2]))) renderPal();
      }
      cv.addEventListener("click", pick);
      c1.appendChild(el("p", "co-note", T.tapHint));
      var ex = el("button", "sz-pick", T.extract); ex.type = "button";
      ex.addEventListener("click", function () { extract(img).forEach(function (h) { if (!S.colors.some(function (c) { return c.hex === h; })) addColor(h); }); renderPal(); });
      c1.appendChild(ex);
    } else vw.appendChild(el("p", "co-note", T.noImg));
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { img = im; imgFile = f; render(); renderPal(); }; im.onerror = function () { alert(T.fail); }; im.src = u;
    });

    var c2 = el("div", "sz-card"); box.appendChild(c2); c2.id = "plPal";
    var c3 = el("div", "sz-card"); box.appendChild(c3); c3.id = "plPairs";
    var c4 = el("div", "sz-card"); box.appendChild(c4); c4.id = "plExp";
    renderPal();
  }

  function renderPal() {
    var c2 = document.getElementById("plPal"); if (!c2) return; c2.innerHTML = "";
    c2.appendChild(el("b", "", T.pal));
    var br = el("div", "sz-row"); br.appendChild(el("span", "sz-lbl", T.brandName));
    var bi = document.createElement("input"); bi.className = "sz-num pl-txt"; bi.value = S.brand || ""; bi.placeholder = T.brandPh; bi.maxLength = 40;
    bi.addEventListener("input", function () { S.brand = bi.value; save(); }); br.appendChild(bi); c2.appendChild(br);
    var ar = el("div", "sz-row"); ar.appendChild(el("span", "sz-lbl", T.addHex));
    var hi = document.createElement("input"); hi.className = "sz-num"; hi.setAttribute("dir", "ltr"); hi.placeholder = "#B4472A"; hi.maxLength = 7; hi.id = "plHex";
    var ab = el("button", "sz-pick", T.addBtn); ab.type = "button";
    ab.addEventListener("click", function () { if (addColor(hi.value)) renderPal(); else hi.focus(); });
    ar.appendChild(hi); ar.appendChild(ab); c2.appendChild(ar);
    c2.appendChild(el("p", "co-note", T.max + " " + T.printNote));
    if (!S.colors.length) c2.appendChild(el("p", "co-note", T.empty));
    S.colors.forEach(function (c, i) {
      var it = el("div", "pl-item"); c2.appendChild(it);
      var top = el("div", "pl-top"); it.appendChild(top);
      var sw = el("div", "pl-sw"); sw.style.background = c.hex; top.appendChild(sw);
      var nm = document.createElement("input"); nm.className = "sz-num pl-txt"; nm.value = c.name; nm.placeholder = T.name + " " + (i + 1); nm.maxLength = 30;
      nm.addEventListener("input", function () { c.name = nm.value; save(); renderOut(); }); top.appendChild(nm);
      var rm = el("button", "pc-mini pl-rm", T.remove); rm.type = "button"; rm.addEventListener("click", function () { S.colors.splice(i, 1); save(); renderPal(); }); top.appendChild(rm);
      var rgb = rgbOf(c.hex), hsl = hslOf(c.hex);
      var vals = el("div", "pl-vals"); it.appendChild(vals);
      var hx = document.createElement("input"); hx.className = "sz-num"; hx.setAttribute("dir", "ltr"); hx.value = c.hex; hx.maxLength = 7;
      hx.addEventListener("change", function () { var n = normHex(hx.value); if (n) { c.hex = n; save(); renderPal(); } else hx.value = c.hex; }); 
      var hw = el("label", "dl-f", T.hex); hw.appendChild(hx); vals.appendChild(hw);
      var rr = el("div", "pl-val", "RGB " + rgb.join(", ")); rr.setAttribute("dir", "ltr"); vals.appendChild(rr);
      var hh = el("div", "pl-val", "HSL " + hsl[0] + ", " + hsl[1] + "%, " + hsl[2] + "%"); hh.setAttribute("dir", "ltr"); vals.appendChild(hh);
      var pr = el("div", "dl-grid"); it.appendChild(pr);
      [["cmyk", T.cmyk, "C0 M80 Y90 K10"], ["pms", T.pms, "PANTONE ..."]].forEach(function (f) {
        var lb = el("label", "dl-f", f[1]); var inp = document.createElement("input"); inp.className = "sz-num pl-txt"; inp.setAttribute("dir", "ltr"); inp.maxLength = 40; inp.value = c[f[0]] || ""; inp.placeholder = f[2];
        inp.addEventListener("input", function () { c[f[0]] = inp.value; save(); }); lb.appendChild(inp); pr.appendChild(lb);
      });
      var ct = el("div", "pl-ct"); it.appendChild(ct);
      [["#FFFFFF", T.onWhite], ["#000000", T.onBlack]].forEach(function (t) {
        var r = ratio(t[0], c.hex), row = el("div", "pl-crow");
        var smp = el("span", "pl-smp", "Aa"); smp.style.background = c.hex; smp.style.color = t[0]; row.appendChild(smp);
        var tx = el("span", "pl-ctx"); tx.appendChild(el("b", "", t[1])); var rv = el("span", "", " " + r2(r)); rv.setAttribute("dir", "ltr"); tx.appendChild(rv); row.appendChild(tx);
        var ch = el("span", "pl-chips"); var a = el("span", "pl-cl", T.normal.split(" (")[0]); ch.appendChild(a); ch.appendChild(chip(verdict(r, 4.5)));
        var b = el("span", "pl-cl", T.large.split(" (")[0]); ch.appendChild(b); ch.appendChild(chip(verdict(r, 3))); row.appendChild(ch); ct.appendChild(row);
      });
    });
    renderOut();
  }

  function cssText() {
    var sl = uniqSlugs(), L = [window.BZCREDIT ? "/* " + BZCREDIT.line() + " */" : "/* Beige Studio */", ":root {"];
    S.colors.forEach(function (c, i) { var r = rgbOf(c.hex); L.push("  --" + sl[i] + ": " + c.hex.toLowerCase() + ";"); L.push("  --" + sl[i] + "-rgb: " + r.join(" ") + ";"); });
    L.push("}"); return L.join("\n");
  }
  function jsonObj() {
    var sl = uniqSlugs();
    return { name: S.brand || "", credit: window.BZCREDIT ? BZCREDIT.line() : "Made by Beige Studio", generated: new Date().toISOString().slice(0, 10), wcag: "WCAG 2.x; AA normal 4.5, AA large 3", colors: S.colors.map(function (c, i) {
      var rgb = rgbOf(c.hex), hsl = hslOf(c.hex), o = { token: sl[i], name: c.name || null, hex: c.hex, rgb: rgb, hsl: { h: hsl[0], s: hsl[1], l: hsl[2] }, contrast: {} };
      [["whiteText", "#FFFFFF"], ["blackText", "#000000"]].forEach(function (t) { var r = ratio(t[0] === "whiteText" ? "#FFFFFF" : "#000000", c.hex); o.contrast[t[0]] = { ratio: Math.floor(r * 100) / 100, aaNormal: verdict(r, 4.5), aaLarge: verdict(r, 3) }; });
      var pr = {}; if (String(c.cmyk || "").trim()) pr.cmyk = c.cmyk.trim(); if (String(c.pms || "").trim()) pr.pantone = c.pms.trim(); if (Object.keys(pr).length) o.print = pr;
      return o; }) };
  }

  function renderOut() {
    var c3 = document.getElementById("plPairs"), c4 = document.getElementById("plExp"); if (!c3 || !c4) return;
    c3.innerHTML = ""; c3.appendChild(el("b", "", T.pairs)); c3.appendChild(el("p", "co-note", T.pairsHint));
    if (S.colors.length < 2) c3.appendChild(el("p", "co-note", T.empty));
    S.colors.forEach(function (a, i) { S.colors.forEach(function (b, j) {
      if (i === j) return; var r = ratio(a.hex, b.hex), row = el("div", "pl-pair");
      var smp = el("span", "pl-smp", "Aa"); smp.style.background = b.hex; smp.style.color = a.hex; row.appendChild(smp);
      var tx = el("span", "pl-ctx"); tx.appendChild(document.createTextNode(cname(a, i) + " " + T.on + " " + cname(b, j) + " ")); var rv = el("b", "", r2(r)); rv.setAttribute("dir", "ltr"); tx.appendChild(rv); row.appendChild(tx);
      var ch = el("span", "pl-chips"); ch.appendChild(el("span", "pl-cl", T.normal.split(" (")[0])); ch.appendChild(chip(verdict(r, 4.5))); ch.appendChild(el("span", "pl-cl", T.large.split(" (")[0])); ch.appendChild(chip(verdict(r, 3))); row.appendChild(ch); c3.appendChild(row);
    }); });
    c4.innerHTML = ""; c4.appendChild(el("b", "", T.exp)); c4.appendChild(el("p", "co-note", T.wcagNote));
    var msg = el("p", "co-note", ""); msg.id = "plMsg";
    function btn(t, fn) { var b = el("button", "sz-pick", t); b.type = "button"; b.disabled = !S.colors.length; b.addEventListener("click", fn); c4.appendChild(b); return b; }
    btn(T.pdf, function () { exportPdf(msg); });
    btn(T.css, function () { var t = cssText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { msg.textContent = T.copied; }, function () { dl(new Blob([t], { type: "text/css" }), "palette.css"); }); });
    btn(T.cssDl, function () { dl(new Blob([cssText()], { type: "text/css" }), "palette.css"); });
    btn(T.json, function () { dl(new Blob([JSON.stringify(jsonObj(), null, 2)], { type: "application/json" }), "palette-tokens.json"); });
    if (window.BZP) btn(T.sendMk, function () {
      if (!imgFile) { msg.textContent = T.needLogo; return; }
      BZP.send("mockups", { kind: "art", name: imgFile.name || "logo.png", blob: imgFile, from: "palette" }).catch(function () { msg.textContent = T.fail; });
    });
    c4.appendChild(msg);
  }
  function dl(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

  function loadPdfLib() {
    return new Promise(function (res, rej) {
      if (window.PDFLib) return res(window.PDFLib);
      var s = document.createElement("script"); s.src = "/assets/vendor/pdf-lib.min.js"; s.onload = function () { res(window.PDFLib); }; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function sheetCanvas() {
    var W = 1654, H = 2339, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var FONT = "Helvetica, Arial, 'Noto Sans Arabic', 'Segoe UI', Tahoma, sans-serif"; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    function txt(t, px, py, size, wt, col, align) { x.font = (wt || 400) + " " + size + "px " + FONT; x.fillStyle = col || "#111214"; x.textAlign = align || "left"; x.textBaseline = "alphabetic"; x.direction = /[\u0600-\u06FF]/.test(t) ? "rtl" : "ltr"; x.fillText(t, px, py); }
    txt(S.brand || T.docTitle, 90, 140, 64, 700); if (S.brand) txt(T.docTitle, 90, 195, 34, 400, "#666");
    txt(new Date().toISOString().slice(0, 10), W - 90, 140, 30, 400, "#666", "right");
    var n = S.colors.length, cw = 730, ch = 480, gx = 54, y0 = 240;
    S.colors.forEach(function (col, i) {
      var cx = 90 + (en ? (i % 2) : 1 - (i % 2)) * (cw + gx), cy = y0 + Math.floor(i / 2) * (ch + 24);
      x.fillStyle = "#fff"; x.strokeStyle = "#d8d9dd"; x.lineWidth = 2; x.fillRect(cx, cy, cw, ch); x.strokeRect(cx, cy, cw, ch);
      x.fillStyle = col.hex; x.fillRect(cx, cy, cw, 130); x.strokeStyle = "#d8d9dd"; x.strokeRect(cx, cy, cw, 130);
      var wr = ratio("#FFFFFF", col.hex), kr = ratio("#000000", col.hex);
      x.font = "700 40px " + FONT; var tc = wr >= kr ? "#fff" : "#000"; txt(cname(col, i), cx + 28, cy + 80, 40, 700, tc);
      var rgb = rgbOf(col.hex), hsl = hslOf(col.hex), yy = cy + 178;
      txt("HEX  " + col.hex, cx + 28, yy, 30, 700); yy += 40;
      txt("RGB  " + rgb.join(", "), cx + 28, yy, 28); yy += 34;
      txt("HSL  " + hsl[0] + ", " + hsl[1] + "%, " + hsl[2] + "%", cx + 28, yy, 28); yy += 34;
      if (String(col.cmyk || "").trim()) { txt("CMYK  " + col.cmyk.trim(), cx + 28, yy, 28); yy += 34; }
      if (String(col.pms || "").trim()) { txt(col.pms.trim(), cx + 28, yy, 28); yy += 34; }
      var by = cy + ch - 112;
      [["#FFFFFF", T.onWhite], ["#000000", T.onBlack]].forEach(function (t, k) {
        var r = ratio(t[0], col.hex), ry = by + k * 58;
        x.fillStyle = col.hex; x.fillRect(cx + 28, ry, 70, 44); x.strokeStyle = "#d8d9dd"; x.strokeRect(cx + 28, ry, 70, 44); txt("Aa", cx + 63, ry + 32, 28, 700, t[0], "center");
        txt(t[1] + "  " + r2(r), cx + 116, ry + 32, 24);
        var a = verdict(r, 4.5), b = verdict(r, 3);
        txt((en ? "Normal " : "عادي ") + (a === "pass" ? T.pass : T.issue) + "   " + (en ? "Large " : "كبير ") + (b === "pass" ? T.pass : T.issue), cx + cw - 28, ry + 32, 22, 600, a === "pass" && b === "pass" ? "#2f6b4f" : "#a3352a", "right");
      });
    });
    txt(T.wcagNote, 90, H - 130, 22, 400, "#666"); txt(T.printNote, 90, H - 96, 22, 400, "#666");
    if (window.BZCREDIT) BZCREDIT.canvas(x, 90, H - 56, 19, "#8a8d93", CRED_IMG, H - 26);
    return c;
  }
  var CRED_IMG = null;
  function exportPdf(msg) {
    msg.textContent = T.working;
    (window.BZCREDIT ? BZCREDIT.logoImage().then(function (im) { CRED_IMG = im; }) : Promise.resolve()).then(function () { return loadPdfLib(); }).then(function (P) {
      var c = sheetCanvas(); return P.PDFDocument.create().then(function (doc) {
        return new Promise(function (res) { c.toBlob(res, "image/png"); }).then(function (b) { return b.arrayBuffer(); }).then(function (buf) { return doc.embedPng(buf); }).then(function (im) {
          var pg = doc.addPage([595.28, 841.89]); pg.drawImage(im, { x: 0, y: 0, width: 595.28, height: 841.89 });
          doc.setTitle((S.brand || "Colour palette")); doc.setAuthor("Beige Studio"); doc.setSubject(window.BZCREDIT ? BZCREDIT.line() : ""); doc.setCreator("Beige Studio palette sheet, mkelwayzy.vercel.app"); return doc.save();
        });
      });
    }).then(function (bytes) { dl(new Blob([bytes], { type: "application/pdf" }), "palette-spec-sheet.pdf"); msg.textContent = ""; }, function () { msg.textContent = T.fail; });
  }

  root._dbg = { state: function () { return S; }, css: cssText, json: jsonObj, extract: function () { return img ? extract(img) : []; } };
  render();
})();
