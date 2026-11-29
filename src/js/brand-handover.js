(function () {
  var root = document.getElementById("bh"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    name: "Brand name", logo: "Upload logo (PNG, JPG, SVG)", choose: "Choose logo", cols: "Brand colors", addc: "+ Add color", rmc: "Remove", ext: "Pick colors from logo", minpx: "Minimum size on screen (px)", minmm: "Minimum size in print (mm)",
    gen: "Generate handover page", priv: "Your logo never leaves this browser. Nothing is uploaded.", need: "Choose a logo and enter the brand name first.", bad: "This file is not an image.",
    hTitle: "Brand handover", logoUse: "Logo on backgrounds", light: "On light", dark: "On dark (white version)", color: "On brand color (white version)", clear: "Clear space", clearN: "Keep a clear space around the logo equal to X, where X is one quarter of the logo height. Nothing else enters this area.",
    min: "Minimum size", minN: function (a, b) { return "Do not use the logo smaller than " + a + " px wide on screen or " + b + " mm wide in print."; }, palette: "Color palette", dl: "Download logo files", orig: "Original", white: "White", black: "Black", transp: "Transparent",
    html: "Download handover page (HTML)", print: "Open print view", dont: "Please do not", donts: ["Stretch or squash the logo.", "Change its colors outside this palette.", "Add shadows or effects.", "Place it on busy backgrounds with low contrast."], gen2: "Prepared with the free brand handover tool at mkelwayzy.vercel.app", px: "px", mm: "mm", copy: "Copy", copied: "Copied", note: "Transparent: near-white background removed. White and black: solid versions; a filled background is removed so only the mark remains."
  } : {
    name: "اسم العلامة", logo: "ارفع الشعار (PNG أو JPG أو SVG)", choose: "اختر الشعار", cols: "ألوان العلامة", addc: "+ أضف لوناً", rmc: "حذف", ext: "استخرج الألوان من الشعار", minpx: "أصغر حجم على الشاشة (بكسل)", minmm: "أصغر حجم في الطباعة (مم)",
    gen: "أنشئ صفحة التسليم", priv: "شعارك لا يغادر هذا المتصفح. لا يُرفع شيء.", need: "اختر الشعار واكتب اسم العلامة أولاً.", bad: "هذا الملف ليس صورة.",
    hTitle: "تسليم الهوية البصرية", logoUse: "الشعار على الخلفيات", light: "على خلفية فاتحة", dark: "على خلفية داكنة (نسخة بيضاء)", color: "على لون العلامة (نسخة بيضاء)", clear: "المساحة الآمنة", clearN: "اترك حول الشعار مساحة فارغة تساوي X، وX ربع ارتفاع الشعار. لا يدخل هذه المساحة أي عنصر آخر.",
    min: "أصغر حجم", minN: function (a, b) { return "لا تستخدم الشعار بعرض أقل من " + a + " بكسل على الشاشة أو " + b + " مم في الطباعة."; }, palette: "لوحة الألوان", dl: "تحميل ملفات الشعار", orig: "الأصلي", white: "أبيض", black: "أسود", transp: "شفاف",
    html: "تحميل صفحة التسليم (HTML)", print: "افتح نسخة الطباعة", dont: "من فضلك لا", donts: ["تمدّد الشعار أو تضغطه.", "تغيّر ألوانه خارج هذه اللوحة.", "تضيف عليه ظلالاً أو مؤثرات.", "تضعه على خلفيات مزدحمة ضعيفة التباين."], gen2: "أُعدّت بأداة تسليم الهوية المجانية على mkelwayzy.vercel.app", px: "بكسل", mm: "مم", copy: "نسخ", copied: "تم النسخ", note: "الشفاف: تمت إزالة الخلفية القريبة من الأبيض. الأبيض والأسود: نسخ مصمتة."
  };
  var S = { name: "", img: null, url: "", cols: ["#111214", "#0e7a5a"], minpx: 32, minmm: 20 }, V = null, out = null;
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hex2rgb(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h); if (!m) return [0, 0, 0]; var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r, g, b) { return "#" + [r, g, b].map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").toUpperCase(); }
  function lum(h) { var c = hex2rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function slug(s) { return (s || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, "-").replace(/^-+|-+$/g, "") || "logo"; }
  function canvasOf(img, max) { var w = img.naturalWidth || 1000, h = img.naturalHeight || 1000, k = Math.min(1, max / Math.max(w, h)); var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c; }
  function transparentOf(src) {
    var c = document.createElement("canvas"); c.width = src.width; c.height = src.height; var x = c.getContext("2d"); x.drawImage(src, 0, 0); var d = x.getImageData(0, 0, c.width, c.height), p = d.data, n = p.length, opaque = 0;
    for (var i = 3; i < n; i += 4) if (p[i] > 250) opaque++;
    if (opaque > (n / 4) * 0.98) { for (var j = 0; j < n; j += 4) { var m = Math.min(p[j], p[j + 1], p[j + 2]); if (m > 245) p[j + 3] = 0; else if (m > 225) p[j + 3] = Math.round(p[j + 3] * (245 - m) / 20); } x.putImageData(d, 0, 0); }
    return c;
  }
  function markOf(src) {
    var w = src.width, h = src.height, x0 = src.getContext("2d"), d = x0.getImageData(0, 0, w, h), p = d.data, X0 = w, Y0 = h, X1 = 0, Y1 = 0, y, x, i;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 128) { if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; }
    if (X1 <= X0 || Y1 <= Y0) return src;
    var mx = Math.max(2, Math.round((X1 - X0) * 0.06)), my = Math.max(2, Math.round((Y1 - Y0) * 0.06)), b = {}, tot = 0, ring = 0;
    for (y = Y0; y <= Y1; y++) for (x = X0; x <= X1; x++) { if (x - X0 > mx && X1 - x > mx && y - Y0 > my && Y1 - y > my) continue; ring++; i = (y * w + x) * 4; if (p[i + 3] < 200) continue; var k = (p[i] >> 4) + "," + (p[i + 1] >> 4) + "," + (p[i + 2] >> 4); b[k] = b[k] || { n: 0, r: 0, g: 0, b: 0 }; b[k].n++; b[k].r += p[i]; b[k].g += p[i + 1]; b[k].b += p[i + 2]; tot++; }
    var best = null; for (var q in b) if (!best || b[q].n > best.n) best = b[q];
    if (!best || tot < 20 || tot < ring * 0.6 || best.n / tot < 0.6 || S.nobg) return src;
    var bg = [best.r / best.n, best.g / best.n, best.b / best.n], c = document.createElement("canvas"); c.width = w; c.height = h; var cx = c.getContext("2d"), o = cx.createImageData(w, h), q2 = o.data, keep = 0, all = 0;
    for (i = 0; i < p.length; i += 4) { q2[i] = p[i]; q2[i + 1] = p[i + 1]; q2[i + 2] = p[i + 2]; var a = p[i + 3]; if (a > 0) { var dd = Math.abs(p[i] - bg[0]) + Math.abs(p[i + 1] - bg[1]) + Math.abs(p[i + 2] - bg[2]); if (dd < 60) a = 0; else if (dd < 130) a = Math.round(a * (dd - 60) / 70); } q2[i + 3] = a; if (p[i + 3] > 128) { all++; if (a > 128) keep++; } }
    if (keep < all * 0.01) return src;
    cx.putImageData(o, 0, 0); return c;
  }
  function solid(src, rgb) { var c = document.createElement("canvas"); c.width = src.width; c.height = src.height; var x = c.getContext("2d"); x.drawImage(src, 0, 0); var d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (var i = 0; i < p.length; i += 4) { p[i] = rgb[0]; p[i + 1] = rgb[1]; p[i + 2] = rgb[2]; } x.putImageData(d, 0, 0); return c; }
  function extract(src, k) {
    var c = document.createElement("canvas"), s = 64, w = src.width, h = src.height, r = Math.min(1, s / Math.max(w, h)); c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r)); var x = c.getContext("2d"); x.drawImage(src, 0, 0, c.width, c.height);
    var p = x.getImageData(0, 0, c.width, c.height).data, b = {};
    for (var i = 0; i < p.length; i += 4) { if (p[i + 3] < 200) continue; var R = p[i] >> 5, G = p[i + 1] >> 5, B = p[i + 2] >> 5, key = R * 64 + G * 8 + B; if (Math.min(p[i], p[i + 1], p[i + 2]) > 235) continue; var o = b[key] || (b[key] = { n: 0, r: 0, g: 0, b: 0 }); o.n++; o.r += p[i]; o.g += p[i + 1]; o.b += p[i + 2]; }
    var arr = Object.keys(b).map(function (q) { return b[q]; }).sort(function (a, z) { return z.n - a.n; }), res = [];
    for (var j = 0; j < arr.length && res.length < k; j++) { var a = arr[j], col = [Math.round(a.r / a.n), Math.round(a.g / a.n), Math.round(a.b / a.n)], ok = res.every(function (e) { return Math.abs(e[0] - col[0]) + Math.abs(e[1] - col[1]) + Math.abs(e[2] - col[2]) > 90; }); if (ok) res.push(col); }
    return res.map(function (c) { return rgb2hex(c[0], c[1], c[2]); });
  }
  function load(file) {
    if (!file || !/^image\//.test(file.type)) { alert(T.bad); return; }
    if (S.url) URL.revokeObjectURL(S.url); S.url = URL.createObjectURL(file);
    var i = new Image(); i.onload = function () { S.img = i; render(); }; i.src = S.url;
  }
  function pngUrl(c) { return c.toDataURL("image/png"); }
  function build() {
    var base = canvasOf(S.img, 2000), tr = transparentOf(base);
    V = { orig: pngUrl(base), tr: pngUrl(tr), white: pngUrl(solid(markOf(tr), [255, 255, 255])), black: pngUrl(solid(markOf(tr), [0, 0, 0])), small: pngUrl(transparentOf(canvasOf(S.img, 900))) };
    V.smallW = pngUrl(solid(markOf(transparentOf(canvasOf(S.img, 900))), [255, 255, 255]));
    return V;
  }
  function docHtml(forPrint) {
    var cols = S.cols, name = esc(S.name), brand = cols[0] || "#111214", dir = en ? "ltr" : "rtl", lang = en ? "en" : "ar";
    var sw = cols.map(function (h) { var r = hex2rgb(h); return '<div class="sw"><div class="c" style="background:' + h + ';color:' + (lum(h) > 0.6 ? "#111" : "#fff") + '">' + h.toUpperCase() + '</div><div class="t">RGB ' + r.join(", ") + "</div></div>"; }).join("");
    return '<!DOCTYPE html><html lang="' + lang + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + name + " | " + T.hTitle + '</title><style>*{box-sizing:border-box}body{font:16px/1.7 system-ui,Tahoma,sans-serif;margin:0;color:#111214;background:#fff}main{max-width:900px;margin:0 auto;padding:32px 20px}h1{font-size:34px;margin:0 0 4px}h2{font-size:20px;margin:32px 0 12px;border-bottom:1px solid #e3e3e6;padding-bottom:6px}.sub{color:#6b6e75;margin:0 0 20px}.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.tile{border:1px solid #e3e3e6;border-radius:14px;height:170px;display:flex;align-items:center;justify-content:center;padding:20px}.tile img{max-width:80%;max-height:100%}.tl{font-size:13px;color:#6b6e75;margin-top:6px;text-align:center}.cs{display:inline-block;border:1px dashed #9a9da4;padding:25px;position:relative}.cs img{display:block;height:80px;width:auto;max-width:100%}.cs:after{content:"X";position:absolute;top:4px;left:50%;transform:translateX(-50%);font-size:12px;color:#9a9da4}.sws{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.sw .c{height:90px;border-radius:12px 12px 0 0;display:flex;align-items:flex-end;padding:10px;font-weight:700;border:1px solid #e3e3e6}.sw .t{border:1px solid #e3e3e6;border-top:0;border-radius:0 0 12px 12px;padding:6px 10px;font-size:13px;color:#555}ul{margin:0;padding-inline-start:20px}.ft{margin-top:40px;font-size:12px;color:#9a9da4}.btn{margin:16px 0;padding:10px 18px;border:0;border-radius:99px;background:#111214;color:#fff;font-size:15px;cursor:pointer}@media(max-width:640px){.tiles{grid-template-columns:1fr}}@media print{.btn{display:none}.tile,.sw .c{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><main>' +
      (forPrint ? '<button class="btn" onclick="print()">' + (en ? "Print / Save as PDF" : "طباعة / حفظ PDF") + "</button>" : "") +
      "<h1>" + name + '</h1><p class="sub">' + T.hTitle + "</p><h2>" + T.logoUse + '</h2><div class="tiles"><div><div class="tile"><img alt="" src="' + V.small + '"></div><div class="tl">' + T.light + '</div></div><div><div class="tile" style="background:#111214"><img alt="" src="' + V.smallW + '"></div><div class="tl">' + T.dark + '</div></div><div><div class="tile" style="background:' + brand + '"><img alt="" src="' + V.smallW + '"></div><div class="tl">' + T.color + "</div></div></div><h2>" + T.clear + '</h2><div class="cs"><img alt="" src="' + V.small + '"></div><p>' + T.clearN + "</p><h2>" + T.min + "</h2><p>" + T.minN(S.minpx, S.minmm) + "</p><h2>" + T.palette + '</h2><div class="sws">' + sw + "</div><h2>" + T.dont + "</h2><ul>" + T.donts.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul><p class="ft">' + T.gen2 + "</p></main></body></html>";
  }
  function dlLink(label, url, fname) { var a = el("a", "pc-t", label); a.href = url; a.download = fname; a.style.textDecoration = "none"; a.style.display = "inline-flex"; a.style.alignItems = "center"; return a; }
  function field(label, v, type, cb, extra) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type || "text"; i.value = v; i.maxLength = 60; if (extra) for (var k in extra) i.setAttribute(k, extra[k]); i.oninput = function () { cb(i.value); }; w.appendChild(i); return w; }
  function render() {
    root.textContent = ""; var box = el("div", "pc-c");
    box.appendChild(field(T.name, S.name, "text", function (v) { S.name = v; }));
    var up = el("div", "bh-up"); var fb = el("button", "pc-t", T.choose); fb.type = "button"; fb.onclick = function () { var f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.onchange = function () { load(f.files[0]); }; f.click(); }; up.appendChild(fb);
    if (S.img) { var im = el("img", "bh-prev"); im.src = S.url; im.alt = ""; up.appendChild(im); } else up.appendChild(el("span", "pc-pn", T.logo)); box.appendChild(up);
    box.appendChild(el("h2", "", T.cols));
    var cr = el("div", "bh-cols");
    S.cols.forEach(function (h, i) { var w = el("div", "bh-col"), p = el("input"); p.type = "color"; p.value = h; p.setAttribute("aria-label", T.cols + " " + (i + 1)); p.oninput = function () { S.cols[i] = p.value; hx.value = p.value.toUpperCase(); }; var hx = el("input", "bh-hex"); hx.type = "text"; hx.value = h.toUpperCase(); hx.maxLength = 7; hx.oninput = function () { if (/^#[0-9a-f]{6}$/i.test(hx.value)) { S.cols[i] = hx.value; p.value = hx.value; } }; var x = el("button", "pc-lnk", T.rmc); x.type = "button"; x.onclick = function () { if (S.cols.length > 1) { S.cols.splice(i, 1); render(); } }; w.appendChild(p); w.appendChild(hx); w.appendChild(x); cr.appendChild(w); });
    box.appendChild(cr);
    var row = el("div", "pc-row"); var ac = el("button", "pc-t", T.addc); ac.type = "button"; ac.disabled = S.cols.length >= 6; ac.onclick = function () { S.cols.push("#888888"); render(); }; row.appendChild(ac);
    var ex = el("button", "pc-lnk", T.ext); ex.type = "button"; ex.onclick = function () { if (!S.img) { alert(T.need); return; } var r = extract(transparentOf(canvasOf(S.img, 200)), 5); if (r.length) { S.cols = r; render(); } }; row.appendChild(ex); box.appendChild(row);
    box.appendChild(field(T.minpx, S.minpx, "number", function (v) { S.minpx = Math.max(1, parseInt(v, 10) || 32); }, { min: "1" }));
    box.appendChild(field(T.minmm, S.minmm, "number", function (v) { S.minmm = Math.max(1, parseInt(v, 10) || 20); }, { min: "1" }));
    var g = el("button", "pc-cta", T.gen); g.type = "button"; g.style.marginTop = "12px"; g.onclick = gen; box.appendChild(g);
    box.appendChild(el("p", "pc-pn", T.priv)); root.appendChild(box);
    out = el("div", "bh-out"); root.appendChild(out); if (V) showOut();
  }
  function gen() { if (!S.img || !S.name.trim()) { alert(T.need); return; } S.name = S.name.trim(); build(); showOut(); out.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function showOut() {
    out.textContent = ""; var box = el("div", "pc-sum"); box.appendChild(el("h2", "", S.name + " | " + T.hTitle));
    var f = el("iframe", "bh-frame"); f.title = T.hTitle; f.setAttribute("sandbox", ""); f.srcdoc = docHtml(false); box.appendChild(f);
    box.appendChild(el("h2", "", T.dl)); var r = el("div", "pc-row"), s = slug(S.name);
    r.appendChild(dlLink(T.orig + " PNG", V.orig, s + "-logo-original.png")); r.appendChild(dlLink(T.transp + " PNG", V.tr, s + "-logo-transparent.png")); r.appendChild(dlLink(T.white + " PNG", V.white, s + "-logo-white.png")); r.appendChild(dlLink(T.black + " PNG", V.black, s + "-logo-black.png")); box.appendChild(r);
    box.appendChild(el("p", "pc-pn", T.note));
    var tg = el("label", "pc-pn"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!S.nobg; cb.onchange = function () { S.nobg = cb.checked; build(); showOut(); }; tg.appendChild(cb); tg.appendChild(document.createTextNode(" " + (document.documentElement.lang === "ar" ? "الشعار فيه خلفية ملونة: لا تزيل الخلفية في النسخ البيضاء والسوداء" : "Keep the logo background in white and black versions"))); box.appendChild(tg);
    var r2 = el("div", "bh-acts");
    var h = el("a", "pc-cta", T.html); h.href = URL.createObjectURL(new Blob([docHtml(true)], { type: "text/html" })); h.download = s + "-brand-handover.html"; r2.appendChild(h);
    var p = el("button", "pc-lnk", T.print); p.type = "button"; p.onclick = function () { window.open(URL.createObjectURL(new Blob([docHtml(true)], { type: "text/html" })), "_blank"); }; r2.appendChild(p); box.appendChild(r2); out.appendChild(box);
  }
  render();
})();
