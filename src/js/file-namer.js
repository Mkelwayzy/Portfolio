(function () {
  var root = document.getElementById("fn"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    client: "Client name", project: "Project name", pat: "Name pattern", pats: ["client-project-asset-variant-version-date", "project-asset-variant-version", "client-asset-date"], sep: "Separator", seps: ["Hyphen (-)", "Underscore (_)", "None"], cs: "Letter case", css: ["lowercase", "Capitalized", "Keep as typed"], date: "Add date (YYYYMMDD)", ver: "Version number", tr: "Convert Arabic letters to Latin (safe for any system)",
    add: "Add files", addm: "Add a name manually", clear: "Clear list", rh: "Files", orig: "Original", asset: "Asset", variant: "Variant", result: "New name", empty: "Add the delivery files (they stay on your device) or add names manually.", ph: "e.g. logo", pv: "e.g. dark",
    out: "Export", copy: "Copy name list", copied: "Copied", csv: "Download CSV", bat: "Rename script (Windows .bat)", sh: "Rename script (Mac/Linux .sh)", zip: "ZIP of renamed copies", fold: "Sort the ZIP into folders by file type", busy: "Preparing...", big: "These files are large. The ZIP is built in memory, so use the rename script for big deliveries.", w: "Warnings",
    wlen: "Name is longer than 100 characters", wdup: "Duplicate name, a number was added", wempty: "Asset name is empty", ok: "All names look safe.", priv: "Your files are never uploaded. Names are built in your browser.", folders: ["01_Vector", "02_Raster", "03_Source", "04_PDF", "05_Fonts", "06_Other"], tip: "Tip: send the client one folder with consistent names. It looks professional and avoids \"final_final2.png\"."
  } : {
    client: "اسم العميل", project: "اسم المشروع", pat: "نمط الاسم", pats: ["العميل-المشروع-الملف-النسخة-الإصدار-التاريخ", "المشروع-الملف-النسخة-الإصدار", "العميل-الملف-التاريخ"], sep: "الفاصل", seps: ["شرطة (-)", "شرطة سفلية (_)", "بدون"], cs: "حالة الحروف", css: ["حروف صغيرة", "أول حرف كبير", "كما كُتب"], date: "أضف التاريخ (YYYYMMDD)", ver: "رقم الإصدار", tr: "حوّل الحروف العربية إلى لاتينية (آمن لأي نظام)",
    add: "أضف ملفات", addm: "أضف اسماً يدوياً", clear: "امسح القائمة", rh: "الملفات", orig: "الأصلي", asset: "الملف", variant: "النسخة", result: "الاسم الجديد", empty: "أضف ملفات التسليم (تبقى على جهازك) أو أضف أسماء يدوياً.", ph: "مثال: logo", pv: "مثال: dark",
    out: "التصدير", copy: "انسخ قائمة الأسماء", copied: "تم النسخ", csv: "تحميل CSV", bat: "سكربت إعادة التسمية (ويندوز .bat)", sh: "سكربت إعادة التسمية (ماك/لينكس .sh)", zip: "ZIP بنسخ مُعاد تسميتها", fold: "رتّب ملف ZIP في مجلدات حسب النوع", busy: "جارٍ التجهيز...", big: "الملفات كبيرة. ملف ZIP يُبنى في الذاكرة، فاستخدم سكربت إعادة التسمية للتسليمات الكبيرة.", w: "تنبيهات",
    wlen: "الاسم أطول من 100 حرف", wdup: "اسم مكرر، أُضيف رقم", wempty: "اسم الملف فارغ", ok: "كل الأسماء تبدو آمنة.", priv: "ملفاتك لا تُرفع أبداً. الأسماء تُبنى داخل متصفحك.", folders: ["01_Vector", "02_Raster", "03_Source", "04_PDF", "05_Fonts", "06_Other"], tip: "نصيحة: سلّم العميل مجلداً واحداً بأسماء موحدة. يبدو احترافياً ويمنع \"final_final2.png\"."
  };
  var S = { client: "", project: "", pat: 0, sep: 0, cs: 0, date: true, ver: 1, tr: true, fold: true, rows: [] };
  var AR = { "ا": "a", "أ": "a", "إ": "i", "آ": "a", "ء": "", "ؤ": "o", "ئ": "e", "ب": "b", "ت": "t", "ث": "th", "ج": "g", "ح": "h", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a", "و": "w", "ي": "y", "ى": "a", "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function part(s) {
    s = String(s || "").normalize("NFKD").replace(/[\u064b-\u065f\u0640]/g, "").replace(/[\u0300-\u036f]/g, "");
    if (S.tr) s = tlit(s);
    var sp = [" _-"][0], sepc = ["-", "_", ""][S.sep];
    s = s.replace(/[<>:"\/\\|?*\x00-\x1f]/g, " ").replace(/[^\w\u0600-\u06ff\s.-]/g, " ").trim().replace(/[\s_-]+/g, " ");
    if (S.cs === 0) s = s.toLowerCase(); else if (S.cs === 1) s = s.replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
    return s.replace(/\s+/g, sepc === "" ? "" : sepc).replace(/\.+/g, ".");
  }
  var DICT = { "مكتبة": "maktaba", "الدكتور": "al doctor", "دكتور": "doctor", "حلويات": "halawiyat", "الإسكندرية": "al eskandariya", "الاسكندرية": "al eskandariya", "الأصدقاء": "al asdeqaa", "الاصدقاء": "al asdeqaa", "السعادة": "al saada", "القهوة": "al qahwa", "شركة": "sharkat", "شركه": "sharkat", "هوية": "hawiya", "هويه": "hawiya", "جديدة": "gedida", "جديده": "gedida", "جديد": "gedid", "النور": "al nour", "نور": "nour", "محمد": "mohamed", "احمد": "ahmed", "أحمد": "ahmed", "مصطفى": "mostafa", "مصطفي": "mostafa", "عبد": "abd", "الله": "allah", "مطعم": "mataam", "متجر": "matgar", "موقع": "mawqaa", "تطبيق": "tatbiq", "شعار": "shaar", "لوجو": "logo", "مشروع": "mashroaa", "عيادة": "eyada", "عيادة": "eyada", "مكتب": "maktab", "مؤسسة": "muassasa", "مدرسة": "madrasa", "كافيه": "cafe", "كافي": "cafe", "بيت": "bait", "دار": "dar", "ابن": "ibn", "بن": "bin", "ابو": "abu", "أبو": "abu", "و": "w", "في": "fi", "من": "men", "على": "ala", "عن": "an", "مع": "maa", "تصميم": "tasmim", "هوية بصرية": "hawiya", "بصرية": "basariya", "الجديدة": "al gedida", "الجديد": "al gedid", "القاهرة": "al qahira", "مصر": "masr", "الذهبي": "al dahabi", "الذهبية": "al dahabiya", "الأول": "al awwal", "الاول": "al awwal", "الجديده": "al gedida" };
  var CM = { "ب": "b", "ت": "t", "ث": "s", "ج": "g", "ح": "h", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "پ": "p", "چ": "ch", "ڤ": "v", "گ": "g" };
  function trw(w) {
    if (DICT[w] != null) return DICT[w];
    w = w.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/[ؤئء]/g, "");
    var art = ""; if (/^ال.{2,}/.test(w)) { art = "al "; w = w.slice(2); if (DICT[w] != null) return art + DICT[w]; }
    var o = "", n = w.length;
    for (var i = 0; i < n; i++) {
      var c = w[i], prevC = i > 0 && CM[w[i - 1]] != null, nextC = i + 1 < n && CM[w[i + 1]] != null, last = i === n - 1;
      if (CM[c] != null) { o += CM[c]; if (nextC && CM[c] !== "a") o += "a"; else if (nextC && i > 0) o += ""; }
      else if (c === "ا") o += prevC || i === 0 ? "a" : "";
      else if (c === "و") o += i === 0 ? "w" : (prevC && (nextC || last) ? "o" : "w");
      else if (c === "ي") o += i === 0 ? "y" : (prevC && (nextC || last) ? "i" : "y");
      else if (c === "ة") o += "a";
      else if (/[a-z0-9]/i.test(c)) o += c;
    }
    o = o.replace(/aa+/g, "a").replace(/^a(?=[^aeiou])/, function (m) { return m; });
    return art + o;
  }
  function tlit(s) { return s.replace(/[\u0600-\u06ff]+/g, function (w) { return " " + trw(w) + " "; }).replace(/[\u0600-\u06ff]/g, ""); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dstr() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function detect(n) { var b = n.replace(/\.[^.]+$/, ""), low = b.toLowerCase(), v = ["dark", "light", "white", "black", "mono", "icon", "primary", "secondary", "horizontal", "vertical", "stacked", "transparent", "cmyk", "rgb", "print", "web", "color", "colour"].filter(function (k) { return low.indexOf(k) >= 0; }); var asset = b.replace(/[-_ ]*(v\d+|final\d*|copy|\(\d+\))/gi, " ").replace(new RegExp(v.join("|") || "$^", "gi"), " ").replace(/[-_ ]+/g, " ").trim(); if (!asset && v.length) return { asset: v.join(" "), variant: "" }; return { asset: asset, variant: v.join(" ") }; }
  function ext(n) { var m = /\.([A-Za-z0-9]{1,6})$/.exec(n); return m ? m[1].toLowerCase() : ""; }
  function folder(e) { var F = T.folders; if (/^(svg|ai|eps)$/.test(e)) return ["ai", "eps"].indexOf(e) >= 0 ? F[0] : F[0]; if (/^(png|jpg|jpeg|webp|gif|tif|tiff|bmp|heic)$/.test(e)) return F[1]; if (/^(psd|fig|indd|sketch|xd|afdesign)$/.test(e)) return F[2]; if (e === "pdf") return F[3]; if (/^(ttf|otf|woff|woff2)$/.test(e)) return F[4]; return F[5]; }
  function names() {
    var used = {}, out = [], v = "v" + pad(Math.max(1, parseInt(S.ver, 10) || 1)), dt = dstr();
    S.rows.forEach(function (r) {
      var c = part(S.client), p = part(S.project), a = part(r.asset), va = part(r.variant), seq = [[c, p, a, va, v, dt], [p, a, va, v], [c, a, dt]][S.pat];
      if (!S.date) seq = seq.filter(function (x) { return x !== dt; }); var sepc = ["-", "_", ""][S.sep];
      var base = seq.filter(Boolean).join(sepc), warn = [];
      if (!a) warn.push(T.wempty); var e = r.ext, full = base + (e ? "." + e : ""), k = full.toLowerCase();
      if (used[k]) { var i = 2, stem = base; do { base = stem + sepc + i++; full = base + (e ? "." + e : ""); } while (used[full.toLowerCase()]); warn.push(T.wdup); } used[full.toLowerCase()] = 1;
      if (full.length > 100) warn.push(T.wlen); out.push({ name: full, warn: warn });
    }); return out;
  }
  var list, outBox, msg;
  function dl(blob, n) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = n; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function field(label, key, type, ph) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type || "text"; i.value = S[key]; i.maxLength = 60; i.oninput = function () { S[key] = i.value; update(); }; w.appendChild(i); return w; }
  function sel(label, key, opts) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var s = el("select"); opts.forEach(function (o, i) { var op = el("option", "", o); op.value = i; if (S[key] === i) op.selected = true; s.appendChild(op); }); s.onchange = function () { S[key] = +s.value; update(); }; w.appendChild(s); return w; }
  function chk(label, key) { var w = el("label", "pc-pn"), c = el("input"); c.type = "checkbox"; c.checked = !!S[key]; c.onchange = function () { S[key] = c.checked; update(); }; w.appendChild(c); w.appendChild(document.createTextNode(" " + label)); return w; }
  function buildList() {
    list.textContent = ""; if (!S.rows.length) { list.appendChild(el("p", "pc-pn", T.empty)); return; }
    var nm = names();
    S.rows.forEach(function (r, i) {
      var c = el("div", "fn-row"); c.appendChild(el("small", "", T.orig + ": " + (r.orig || "-")));
      var g = el("div", "mg-in"), a = el("input"), v = el("input"); a.value = r.asset; a.placeholder = T.ph; a.setAttribute("aria-label", T.asset); a.oninput = function () { r.asset = a.value; update(true); }; v.value = r.variant; v.placeholder = T.pv; v.setAttribute("aria-label", T.variant); v.oninput = function () { r.variant = v.value; update(true); };
      g.appendChild(a); g.appendChild(v); c.appendChild(g); var rn = el("div", "fn-new"); rn.setAttribute("data-i", i); rn.textContent = nm[i].name; c.appendChild(rn); var wn = el("div", "fn-w"); wn.setAttribute("data-w", i); wn.textContent = nm[i].warn.join(" | "); c.appendChild(wn);
      var x = el("button", "pc-lnk", en ? "Remove" : "حذف"); x.type = "button"; x.onclick = function () { S.rows.splice(i, 1); update(); }; c.appendChild(x); list.appendChild(c);
    });
  }
  function live() { var nm = names(); nm.forEach(function (n, i) { var a = list.querySelector('[data-i="' + i + '"]'), w = list.querySelector('[data-w="' + i + '"]'); if (a) a.textContent = n.name; if (w) w.textContent = n.warn.join(" | "); }); renderOut(nm); }
  function update(keep) { if (keep) live(); else { buildList(); renderOut(names()); } }
  function renderOut(nm) {
    outBox.textContent = ""; if (!S.rows.length) return;
    var ws = []; nm.forEach(function (n, i) { n.warn.forEach(function (w) { ws.push((S.rows[i].orig || S.rows[i].asset || "#" + (i + 1)) + ": " + w); }); }); outBox.appendChild(el("h2", "", T.w)); outBox.appendChild(el("p", ws.length ? "mg-msg warn" : "mg-msg good", ws.length ? ws.join("  ||  ") : T.ok));
    outBox.appendChild(el("h2", "", T.out)); var r = el("div", "bh-acts");
    function btn(l, cls, fn) { var b = el("button", cls, l); b.type = "button"; b.onclick = async function () { b.disabled = true; var o = b.textContent; b.textContent = T.busy; try { await fn(b); } catch (e) { alert(String(e && e.message || e)); } b.disabled = false; if (b.textContent === T.busy) b.textContent = o; }; return b; }
    var pairs = function () { var nm2 = names(); return S.rows.map(function (r, i) { return { r: r, n: nm2[i].name }; }); };
    r.appendChild(btn(T.copy, "pc-t", function (b) { var t = pairs().map(function (p) { return (p.r.orig || "") + " -> " + p.n; }).join("\n"); return (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }, function () { var ta = el("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }); }));
    r.appendChild(btn(T.csv, "pc-t", function () { var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; }; dl(new Blob(["\ufeff" + ["original,new"].concat(pairs().map(function (p) { return q(p.r.orig || "") + "," + q(p.n); })).join("\r\n")], { type: "text/csv" }), "rename-list.csv"); }));
    r.appendChild(btn(T.bat, "pc-t", function () { var withO = pairs().filter(function (p) { return p.r.orig; }); dl(new Blob(["\ufeff@echo off\r\nchcp 65001 >nul\r\n" + withO.map(function (p) { return 'ren "' + p.r.orig.replace(/"/g, "") + '" "' + p.n + '"'; }).join("\r\n") + "\r\n"], { type: "text/plain" }), "rename.bat"); }));
    r.appendChild(btn(T.sh, "pc-t", function () { var withO = pairs().filter(function (p) { return p.r.orig; }); var q = function (s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }; dl(new Blob(["#!/bin/sh\n" + withO.map(function (p) { return "mv -n " + q(p.r.orig) + " " + q(p.n); }).join("\n") + "\n"], { type: "text/plain" }), "rename.sh"); }));
    var files = S.rows.filter(function (x) { return x.f; });
    if (files.length) { outBox.appendChild(chk(T.fold, "fold")); r.appendChild(btn(T.zip, "pc-cta", async function () { var tot = 0; files.forEach(function (x) { tot += x.f.size; }); if (tot > 200 * 1048576) { alert(T.big); return; } var pr = pairs().filter(function (p) { return p.r.f; }), fl = []; for (var i = 0; i < pr.length; i++) { var d = new Uint8Array(await pr[i].r.f.arrayBuffer()); fl.push({ name: (S.fold ? folder(pr[i].r.ext) + "/" : "") + pr[i].n, data: d }); } if (window.BZCREDIT) fl.push({ name: "CREDITS.txt", data: new TextEncoder().encode(BZCREDIT.zipEntry("This delivery pack")) }); dl(zip(fl), (part(S.project) || "delivery") + ".zip"); })); }
    outBox.appendChild(r); if (files.length && tot() > 200 * 1048576) outBox.appendChild(el("p", "pc-pn", T.big));
  }
  function tot() { var t = 0; S.rows.forEach(function (x) { if (x.f) t += x.f.size; }); return t; }
  var CRC = (function () { var t2 = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t2[n] = c >>> 0; } return t2; })();
  function crc(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) { var enc = new TextEncoder(), parts = [], cd = [], off = 0; files.forEach(function (f) { var nb = enc.encode(f.name), d = f.data, cr = crc(d), lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, cr, true); lh.setUint32(18, d.length, true); lh.setUint32(22, d.length, true); lh.setUint16(26, nb.length, true); parts.push(lh.buffer, nb, d); var ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, cr, true); ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true); cd.push(ch.buffer, nb); off += 30 + nb.length + d.length; }); var cs = 0; cd.forEach(function (x) { cs += x.byteLength || x.length; }); var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true); return new Blob(parts.concat(cd, [e.buffer]), { type: "application/zip" }); }
  var box = el("div", "pc-c"), g = el("div", "mg-in");
  g.appendChild(field(T.client, "client")); g.appendChild(field(T.project, "project")); g.appendChild(sel(T.pat, "pat", T.pats)); g.appendChild(sel(T.sep, "sep", T.seps)); g.appendChild(sel(T.cs, "cs", T.css)); g.appendChild(field(T.ver, "ver", "number")); box.appendChild(g); box.appendChild(chk(T.date, "date")); box.appendChild(chk(T.tr, "tr"));
  box.appendChild(el("h2", "", T.rh)); var ar = el("div", "pc-row"), ab = el("button", "pc-cta", T.add), mb = el("button", "pc-t", T.addm), cb = el("button", "pc-lnk", T.clear); ab.type = mb.type = cb.type = "button";
  ab.onclick = function () { var f = document.createElement("input"); f.type = "file"; f.multiple = true; f.onchange = function () { Array.prototype.forEach.call(f.files, function (x) { var d = detect(x.name); S.rows.push({ f: x, orig: x.name, asset: d.asset, variant: d.variant, ext: ext(x.name) }); }); update(); }; f.click(); };
  mb.onclick = function () { S.rows.push({ f: null, orig: "", asset: "", variant: "", ext: "png" }); update(); }; cb.onclick = function () { S.rows = []; update(); };
  ar.appendChild(ab); ar.appendChild(mb); ar.appendChild(cb); box.appendChild(ar); list = el("div", "fn-list"); box.appendChild(list); outBox = el("div", "fn-out"); box.appendChild(outBox); box.appendChild(el("p", "pc-pn", T.tip)); box.appendChild(el("p", "pc-pn", T.priv)); root.appendChild(box); update();
})();
