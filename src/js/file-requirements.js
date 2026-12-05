(function () {
  var root = document.getElementById("fr"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    types: ["Logo / identity", "Website", "Social media", "Packaging / print"], pt: "Project type", client: "Client name", me: "Your name", dl: "Send files by", items: "What you need", add: "Add your own item", addb: "Add", msg: "Message to copy", copy: "Copy message", copied: "Copied", none: "Tick at least one item.",
    L: [["Business name and a short description", "Old logo files (AI, SVG or PNG) if any", "Texts that must appear (tagline, contact details)", "Colors or fonts you already use", "Examples of designs you like and dislike", "Target audience and main competitors"], ["Page texts (Word or Google Doc)", "Logo files (SVG or PNG)", "Photos and videos in original quality", "Brand colors and fonts", "Reference websites you like", "Domain and hosting access details"], ["Logo files (PNG with transparent background)", "Brand colors and fonts", "Text or topics for each post", "Photos in original quality", "Reference accounts you like", "Posting schedule and platforms"], ["Final logo files (SVG, PDF or AI)", "Dimensions and printing specs from the printer", "All required texts and legal information", "Barcode or QR content", "Product photos if needed", "Material and finish preferences"]],
    make: function (c, me, dl, items) { return "Hi" + (c ? " " + c : "") + ",\n\nTo start your project smoothly, please send me the following:\n\n" + items.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") + "\n\n" + (dl ? "Please send them by " + dl + " so I can keep the schedule we agreed on. " : "") + "If something is not available yet, just tell me and we can work around it.\n\nThank you!" + (me ? "\n" + me : ""); },
    lc: "en-GB"
  } : {
    types: ["شعار / هوية", "موقع إلكتروني", "سوشيال ميديا", "تغليف / طباعة"], pt: "نوع المشروع", client: "اسم العميل", me: "اسمك", dl: "موعد إرسال الملفات", items: "ما تحتاجه", add: "أضف بنداً خاصاً بك", addb: "أضف", msg: "الرسالة للنسخ", copy: "انسخ الرسالة", copied: "تم النسخ", none: "علّم بنداً واحداً على الأقل.",
    L: [["اسم النشاط ونبذة قصيرة عنه", "ملفات الشعار القديم (AI أو SVG أو PNG) إن وجد", "النصوص الواجب ظهورها (الشعار اللفظي وبيانات التواصل)", "الألوان أو الخطوط المستخدمة حالياً", "أمثلة لتصاميم تعجبك وأخرى لا تعجبك", "الجمهور المستهدف وأهم المنافسين"], ["نصوص الصفحات (Word أو Google Doc)", "ملفات الشعار (SVG أو PNG)", "الصور والفيديوهات بجودتها الأصلية", "ألوان وخطوط الهوية", "مواقع مرجعية تعجبك", "بيانات الدخول للدومين والاستضافة"], ["ملفات الشعار (PNG بخلفية شفافة)", "ألوان وخطوط الهوية", "النصوص أو المواضيع لكل منشور", "الصور بجودتها الأصلية", "حسابات مرجعية تعجبك", "جدول النشر والمنصات"], ["ملفات الشعار النهائية (SVG أو PDF أو AI)", "الأبعاد ومواصفات الطباعة من المطبعة", "كل النصوص والبيانات القانونية المطلوبة", "محتوى الباركود أو QR", "صور المنتج إن لزم", "تفضيلات الخامة والتشطيب"]],
    make: function (c, me, dl, items) { return "أهلاً" + (c ? " " + c : "") + "،\n\nعشان نبدأ مشروعك بشكل سلس، محتاج منك الآتي:\n\n" + items.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") + "\n\n" + (dl ? "يا ريت تبعتهم قبل " + dl + " عشان نلتزم بالجدول المتفق عليه. " : "") + "ولو في حاجة مش متوفرة لسه قولّي ونشوف بديل.\n\nشكراً لك!" + (me ? "\n" + me : ""); },
    lc: "ar-EG-u-nu-latn"
  };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  var S = { type: 0, client: "", me: "", dl: "", items: [], custom: [] };
  function reset() { S.items = T.L[S.type].map(function () { return true; }); }
  reset();
  var box = el("div", "pc-c"), g = el("div", "mg-in"), list = el("div", "fr-c"), out = el("div");
  box.appendChild(el("h2", "", T.pt)); var seg = el("div", "pc-seg");
  T.types.forEach(function (t, i) { var b = el("button", "", t); b.type = "button"; b.setAttribute("aria-pressed", i === 0 ? "true" : "false"); b.onclick = function () { S.type = i; reset(); S.custom = []; [].forEach.call(seg.children, function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); }); draw(); }; seg.appendChild(b); }); box.appendChild(seg);
  function field(label, key, type) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; i.maxLength = 60; i.oninput = function () { S[key] = i.value; msg(); }; w.appendChild(i); g.appendChild(w); }
  field(T.client, "client", "text"); field(T.me, "me", "text"); field(T.dl, "dl", "date"); box.appendChild(g);
  box.appendChild(el("h2", "", T.items)); box.appendChild(list);
  var ar = el("div", "fr-add"), ai = el("input"); ai.type = "text"; ai.maxLength = 100; ai.placeholder = T.add; ai.setAttribute("aria-label", T.add); var ab = el("button", "pc-t", T.addb); ab.type = "button";
  ab.onclick = function () { var v = ai.value.trim(); if (v) { S.custom.push({ t: v, on: true }); ai.value = ""; draw(); } }; ai.onkeydown = function (e) { if (e.key === "Enter") ab.onclick(); }; ar.appendChild(ai); ar.appendChild(ab); box.appendChild(ar);
  box.appendChild(el("h2", "", T.msg)); box.appendChild(out); root.appendChild(box);
  function chosen() { var a = T.L[S.type].filter(function (x, i) { return S.items[i]; }); return a.concat(S.custom.filter(function (c) { return c.on; }).map(function (c) { return c.t; })); }
  function msg() {
    out.textContent = ""; var it = chosen(); if (!it.length) { out.appendChild(el("p", "pc-pn", T.none)); return; }
    var d = ""; if (S.dl) { var x = new Date(S.dl + "T12:00:00"); if (!isNaN(x)) d = x.toLocaleDateString(T.lc, { weekday: "long", day: "numeric", month: "long" }); }
    var pre = el("pre", "fr-m", T.make(S.client.trim(), S.me.trim(), d, it)); pre.setAttribute("dir", "auto"); out.appendChild(pre);
    var b = el("button", "pc-t", T.copy); b.type = "button"; b.onclick = function () { var done = function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, done); else done(); }; out.appendChild(b);
  }
  function row(txt, on, fn) { var l = el("label"), c = el("input"); c.type = "checkbox"; c.checked = on; c.onchange = function () { fn(c.checked); msg(); }; l.appendChild(c); l.appendChild(el("span", "", txt)); list.appendChild(l); }
  function draw() { list.textContent = ""; T.L[S.type].forEach(function (t, i) { row(t, S.items[i], function (v) { S.items[i] = v; }); }); S.custom.forEach(function (c) { row(c.t, c.on, function (v) { c.on = v; }); }); msg(); }
  draw();
})();
