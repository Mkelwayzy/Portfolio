(function () {
  var root = document.getElementById("ss"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    pick: "Choose files", app: "App", lim: "Limit", st: "Status", ok: "Fits", no: "Too big", tight: "Close to the limit", note: "Limits change with the app and plan. Confirm in the app when it matters. Gmail counts encoding, so the safe file size is about 73% of the limit.",
    tips: "How to shrink it", q: "Quality", dim: "Max width/height (px)", comp: "Compress image", dl: "Download smaller copy", res: "New size", save: "Saved", none: "Pick a file to check its size.", clear: "Clear", tot: "Total size",
    ti: { raster: ["Export as WebP or JPG at about 85% quality. It is usually visually identical and much smaller than PNG.", "Resize to the size the client really needs (for example 2000 px wide for screens).", "Keep PNG only when you need sharp flat colors or transparency, and try WebP with transparency instead."], vector: ["SVG is already small. Minify it and outline or remove unused groups and embedded images.", "For AI and EPS, send an SVG or PDF copy for viewing."], pdf: ["Export the PDF at screen quality (about 150 dpi images) instead of print quality for review copies.", "Remove unused embedded fonts and hidden layers, and flatten large images before export."], src: ["Source files (PSD, FIG, INDD) are large. Send export copies for review and share the source through a link or a ZIP at the end.", "Link or package assets instead of embedding big images."], zip: ["ZIP will not shrink images, PDFs or videos that are already compressed. Split the delivery into parts or use a link."], big: ["Over the limit: split into several messages, send a download link, or send as a document on WhatsApp (higher limit than photos)."], vid: ["Export at 1080p with H.264 and a moderate bitrate. It is much smaller with little visible loss."] }
  } : {
    pick: "اختر ملفات", app: "التطبيق", lim: "الحد", st: "الحالة", ok: "يمر", no: "كبير جداً", tight: "قريب من الحد", note: "الحدود تتغير بحسب التطبيق والخطة. تأكد منها في التطبيق عند الحاجة. جيميل يحسب الترميز، فالحجم الآمن نحو 73% من الحد.",
    tips: "كيف تصغّره", q: "الجودة", dim: "أقصى عرض/ارتفاع (بكسل)", comp: "اضغط الصورة", dl: "حمّل النسخة الأصغر", res: "الحجم الجديد", save: "الوفر", none: "اختر ملفاً لمعرفة حجمه.", clear: "مسح", tot: "الحجم الإجمالي",
    ti: { raster: ["صدّر بصيغة WebP أو JPG بجودة نحو 85%. غالباً تبدو مطابقة وأصغر بكثير من PNG.", "غيّر الأبعاد إلى ما يحتاجه العميل فعلاً (مثلاً عرض 2000 بكسل للشاشات).", "أبقِ PNG فقط عند الحاجة إلى ألوان مسطحة حادة أو شفافية، وجرّب WebP بالشفافية."], vector: ["ملف SVG صغير أصلاً. قلّل حجمه واحذف المجموعات غير المستخدمة والصور المضمنة.", "لملفات AI وEPS أرسل نسخة SVG أو PDF للعرض."], pdf: ["صدّر PDF بجودة الشاشة (صور بدقة نحو 150) بدل جودة الطباعة لنسخ المراجعة.", "احذف الخطوط غير المستخدمة والطبقات المخفية وسطّح الصور الكبيرة قبل التصدير."], src: ["ملفات المصدر (PSD وFIG وINDD) كبيرة. أرسل نسخ تصدير للمراجعة وشارك المصدر برابط أو ZIP في النهاية.", "اربط الملفات أو اجمعها بدل تضمين صور كبيرة."], zip: ["ZIP لا يصغّر الصور وPDF والفيديو المضغوطة أصلاً. قسّم التسليم لأجزاء أو استخدم رابطاً."], big: ["تجاوز الحد: قسّم على عدة رسائل أو أرسل رابط تحميل أو أرسله كمستند في واتساب (حد أعلى من الصور)."], vid: ["صدّر بدقة 1080 وترميز H.264 ومعدل بت متوسط. يصغر كثيراً مع فرق قليل."] }
  };
  var MB = 1048576, APPS = [["WhatsApp (" + (en ? "document" : "مستند") + ")", 2048 * MB], ["WhatsApp (" + (en ? "photo/video" : "صورة/فيديو") + ")", 16 * MB], ["Gmail", 25 * MB, 1], ["Outlook.com", 20 * MB, 1], ["Telegram", 2048 * MB], ["Discord", 10 * MB]];
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function sz(b) { return b >= MB ? (b / MB).toFixed(b >= 10 * MB ? 1 : 2) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  function lm(b) { return b >= 1024 * MB ? (b / 1024 / MB) + " GB" : (b / MB) + " MB"; }
  function ext(n) { var m = /\.([A-Za-z0-9]{1,6})$/.exec(n); return m ? m[1].toLowerCase() : ""; }
  function kind(f) { var e = ext(f.name); if (/^(png|jpg|jpeg|webp|gif|bmp|tif|tiff|heic)$/.test(e)) return "raster"; if (/^(svg|ai|eps)$/.test(e)) return "vector"; if (e === "pdf") return "pdf"; if (/^(psd|fig|indd|sketch|xd|afdesign)$/.test(e)) return "src"; if (/^(zip|rar|7z)$/.test(e)) return "zip"; if (/^(mp4|mov|mkv|avi|webm)$/.test(e)) return "vid"; return ""; }
  var files = [], box = el("div", "pc-c"), res = el("div");
  var inp = el("input"); inp.type = "file"; inp.multiple = true; inp.style.display = "none";
  var pb = el("button", "pc-t", T.pick); pb.type = "button"; pb.onclick = function () { inp.click(); };
  var cb = el("button", "pc-t", T.clear); cb.type = "button"; cb.style.marginInlineStart = "8px"; cb.onclick = function () { files = []; inp.value = ""; draw(); };
  inp.onchange = function () { files = files.concat([].slice.call(inp.files)); draw(); };
  box.appendChild(pb); box.appendChild(cb); box.appendChild(inp); box.appendChild(res); root.appendChild(box);
  function status(b) { var tb = el("table", "ss-lim"), h = el("tr"); [T.app, T.lim, T.st].forEach(function (x) { h.appendChild(el("th", "", x)); }); tb.appendChild(h);
    APPS.forEach(function (a) { var safe = a[2] ? a[1] * 0.73 : a[1], tr = el("tr"); tr.appendChild(el("td", "", a[0])); tr.appendChild(el("td", "", lm(a[1]))); var ok = b <= safe, tight = ok && b > safe * 0.9; tr.appendChild(el("td", ok ? "ss-ok" : "ss-no", ok ? (tight ? T.tight : T.ok) : T.no)); tb.appendChild(tr); }); return tb; }
  function img(f, p) {
    var w = el("div"), qv = 85, mx = 2000, r = el("div", "ss-r"), q = el("input"); q.type = "range"; q.min = 40; q.max = 100; q.value = qv; var ql = el("span", "", T.q + ": " + qv + "%");
    q.oninput = function () { ql.textContent = T.q + ": " + q.value + "%"; }; r.appendChild(ql); r.appendChild(q); w.appendChild(r);
    var r2 = el("div", "ss-r"), m = el("input"); m.type = "number"; m.min = 100; m.max = 12000; m.value = mx; m.style.maxWidth = "110px"; m.setAttribute("inputmode", "numeric"); r2.appendChild(el("span", "", T.dim)); r2.appendChild(m); w.appendChild(r2);
    var b = el("button", "pc-t", T.comp), out = el("p"); b.type = "button"; w.appendChild(b); w.appendChild(out);
    b.onclick = function () {
      var u = URL.createObjectURL(f), im = new Image(); im.onload = function () {
        var s = Math.min(1, (parseInt(m.value, 10) || 2000) / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (bl) { if (!bl) return; out.textContent = ""; out.appendChild(document.createTextNode(T.res + ": " + sz(bl.size) + " (" + c.width + "x" + c.height + ") - " + T.save + ": " + Math.max(0, Math.round((1 - bl.size / f.size) * 100)) + "%  ")); var a = el("a", "", T.dl); a.href = URL.createObjectURL(bl); a.download = f.name.replace(/\.[^.]+$/, "") + "-small.webp"; out.appendChild(a); }, "image/webp", q.value / 100);
      }; im.onerror = function () { URL.revokeObjectURL(u); }; im.src = u;
    }; return w;
  }
  function draw() {
    res.textContent = ""; if (!files.length) { res.appendChild(el("p", "pc-pn", T.none)); return; }
    var tot = 0; files.forEach(function (f) { tot += f.size; });
    files.forEach(function (f) {
      var w = el("div", "ss-f"); w.appendChild(el("b", "", sz(f.size))); w.appendChild(el("small", "", f.name)); w.appendChild(status(f.size));
      var k = kind(f), tips = []; if (k) tips = tips.concat(T.ti[k]); if (f.size > 10 * MB) tips = tips.concat(T.ti.big);
      if (tips.length) { w.appendChild(el("p", "", T.tips + ":")); var ul = el("ul"); tips.forEach(function (t) { ul.appendChild(el("li", "", t)); }); w.appendChild(ul); }
      if (k === "raster" && ext(f.name) !== "heic") w.appendChild(img(f)); res.appendChild(w);
    });
    if (files.length > 1) { var t = el("p", "pc-pn", T.tot + ": " + sz(tot)); res.insertBefore(t, res.firstChild); }
    res.appendChild(el("p", "pc-pn", T.note));
  }
  draw();
})();
