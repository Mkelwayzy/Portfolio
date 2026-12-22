(function () {
  var root = document.getElementById("sp"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    sector: "Sector", all: "All sectors", pick: "Tick the work you want in the pack", none: "No work in this sector yet.",
    pickHint: "Nothing is included until you tick it. A pack only ever holds the pieces you chose.",
    me: "Your name or studio", mePh: "Your name", title: "Pack title (optional)", titlePh: "Samples pack",
    client: "Client name (optional)", clientPh: "Company name",
    make: "Make the pack", need: "Tick at least one piece of work.", count: function (n) { return n + (n === 1 ? " piece" : " pieces") + " in the pack"; },
    capt: "Caption from your records", noCapt: "No caption in your records, so this piece goes in bare.",
    print: "Print or save as PDF", note: "Every image and caption here comes from the work already on your site. Nothing is uploaded, nothing is sent, and the PDF is built in your browser.",
    cover: "Samples pack", made: "Prepared", page: "Page", of: "of", sel: "Selected"
  } : {
    sector: "القطاع", all: "كل القطاعات", pick: "اختَر الشغل اللي يدخل الحزمة", none: "مفيش شغل في القطاع ده لسه.",
    pickHint: "مفيش حاجة داخلة الحزمة غير اللي تختارها بنفسك. الحزمة ما بتحتويش غير اللي اخترته.",
    me: "اسمك أو اسم الاستوديو", mePh: "اسمك", title: "عنوان الحزمة (اختياري)", titlePh: "حزمة أعمال",
    client: "اسم العميل (اختياري)", clientPh: "اسم الشركة",
    make: "اصنع الحزمة", need: "اختَر بند واحد على الأقل.", count: function (n) { return n === 1 ? "بند واحد في الحزمة" : n === 2 ? "بندان في الحزمة" : n <= 10 ? n + " بنود في الحزمة" : n + " بنداً في الحزمة"; },
    capt: "الوصف من سجلك", noCapt: "مفيش وصف في سجلك، فالبند ده يدخل من غير كلام.",
    print: "اطبع أو احفظ PDF", note: "كل صورة وكل وصف هنا جاي من الشغل المسجل على موقعك. مفيش رفع ومفيش إرسال، والـ PDF بيتكوّن في متصفحك.",
    cover: "حزمة أعمال", made: "تحضير", page: "صفحة", of: "من", sel: "المختار"
  };
  var DATA = [];
  try { DATA = JSON.parse((document.getElementById("sp-data") || {}).textContent || "[]"); } catch (e) { DATA = []; }
  if (!Array.isArray(DATA)) DATA = [];
  var S = { sector: "", sel: {}, title: "", client: "", me: "" };
  try { S.me = localStorage.getItem("mk_me_v1") || ""; } catch (e) { }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function name(d) { return en ? (d.te || d.ta || "") : (d.ta || d.te || ""); }
  function sector(d) { return en ? (d.ce || d.ca || "") : (d.ca || d.ce || ""); }
  function capt(d) { return en ? (d.de || "") : (d.da || ""); }
  function sectors() {
    var seen = {}, out = [];
    DATA.forEach(function (d) { var s = sector(d); if (s && !seen[s]) { seen[s] = 1; out.push(s); } });
    return out.sort(function (a, b) { return a.localeCompare(b, en ? "en" : "ar"); });
  }
  function shown() { return DATA.filter(function (d) { return !S.sector || sector(d) === S.sector; }); }
  function picked() { return DATA.filter(function (d) { return S.sel[d.id]; }); }
  function fd() { var d = new Date(); return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }

  var box = el("div", "pc-c"), out = el("div", "pc-c");
  var sel = el("select"); sel.setAttribute("aria-label", T.sector);
  var allOpt = el("option", "", T.all); allOpt.value = ""; sel.appendChild(allOpt);
  sectors().forEach(function (s) {
    var n = DATA.filter(function (d) { return sector(d) === s; }).length;
    var o = el("option", "", s + " (" + n + ")"); o.value = s; sel.appendChild(o);
  });
  sel.onchange = function () { S.sector = sel.value; render(); };
  var f1 = el("label", "ql-f"); f1.appendChild(el("span", "", T.sector)); f1.appendChild(sel);
  box.appendChild(f1);
  var listWrap = el("div");
  box.appendChild(el("h2", "", T.pick));
  box.appendChild(el("p", "pc-pn", T.pickHint));
  box.appendChild(listWrap);
  var g = el("div", "mg-in");
  function field(label, key, ph) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = el("input"); i.type = "text"; i.value = S[key]; i.placeholder = ph || ""; i.maxLength = 80;
    i.oninput = function () { S[key] = i.value; };
    w.appendChild(i); return w;
  }
  g.appendChild(field(T.me, "me", T.mePh));
  g.appendChild(field(T.title, "title", T.titlePh));
  g.appendChild(field(T.client, "client", T.clientPh));
  box.appendChild(g);
  var btn = el("button", "pc-cta", T.make); btn.type = "button";
  box.appendChild(btn);
  box.appendChild(out);
  root.appendChild(box);
  box.appendChild(el("p", "pc-pn", T.note));

  function render() {
    listWrap.textContent = "";
    var rows = shown();
    if (!rows.length) { listWrap.appendChild(el("p", "pc-pn", T.none)); }
    rows.forEach(function (d) {
      var row = el("label", "sp-row");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = !!S.sel[d.id];
      cb.onchange = function () { S.sel[d.id] = cb.checked; updateOut(); };
      row.appendChild(cb);
      var im = el("img"); im.src = d.img; im.alt = name(d); im.loading = "lazy"; im.width = 96; im.height = 96; im.className = "sp-th";
      row.appendChild(im);
      var txt = el("div", "sp-tx");
      txt.appendChild(el("b", "", name(d)));
      var meta = [d.c, d.y].filter(Boolean).join(" · ");
      if (meta) txt.appendChild(el("span", "pc-pn", meta));
      var c = capt(d);
      txt.appendChild(el("span", "pc-pn", c ? T.capt + ": " + c : T.noCapt));
      row.appendChild(txt);
      listWrap.appendChild(row);
    });
    updateOut();
  }
  function updateOut() {
    var n = picked().length;
    out.textContent = "";
    out.appendChild(el("p", "pc-pn", n ? T.count(n) : T.need));
    btn.disabled = !n;
  }

  function docHtml(items) {
    var me = String(S.me || "").trim(), title = String(S.title || "").trim() || T.cover, client = String(S.client || "").trim();
    var pages = items.map(function (d, i) {
      var c = capt(d);
      return "<section class='pg'>" +
        "<div class='im'><img src='" + esc(d.img) + "' alt='" + esc(name(d)) + "'></div>" +
        "<h2>" + esc(name(d)) + "</h2>" +
        "<p class='m'>" + esc([d.c, d.y].filter(Boolean).join(" · ")) + "</p>" +
        (c ? "<p class='c'>" + esc(c) + "</p>" : "") +
        "<p class='f'>" + esc(me || "") + (me ? " · " : "") + esc(title) + " · " + (i + 1) + " / " + items.length + "</p></section>";
    }).join("");
    return "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>" + esc(title) + "</title>" +
      "<style>@page{size:A4;margin:14mm}body{font:14px/1.6 system-ui,'Segoe UI',Arial;color:#111;margin:0}.cover{height:265mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}" +
      ".cover h1{font-size:34px;margin:0 0 6px;overflow-wrap:anywhere}.cover .s{font-size:16px;color:#555;margin:0 0 4px}.cover .n{font-size:13px;color:#777;margin-top:26px}" +
      ".pg{page-break-after:always;height:265mm;display:flex;flex-direction:column}.pg:last-child{page-break-after:auto}" +
      ".pg .im{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden}.pg .im img{max-width:100%;max-height:190mm;object-fit:contain}" +
      ".pg h2{font-size:19px;margin:10px 0 2px;overflow-wrap:anywhere}.pg .m{color:#666;font-size:12px;margin:0 0 8px}.pg .c{font-size:13px;line-height:1.7;margin:0}.pg .f{color:#999;font-size:11px;margin-top:auto;padding-top:8px}" +
      "@media screen{body{padding:18px}.cover{height:auto;min-height:70vh;padding:40px 0}.pg{height:auto}}@media(max-width:560px){.pg .im img{max-height:150mm}.cover{height:auto;min-height:0;padding:60px 0}.cover h1{font-size:24px}.pg{height:auto}.pg h2{font-size:16px}.pg .c{font-size:12.5px}}</style></head><body>" +
      "<section class='cover'><h1>" + esc(title) + "</h1>" +
      (S.sector ? "<p class='s'>" + esc(S.sector) + "</p>" : "") +
      (client ? "<p class='s'>" + esc(client) + "</p>" : "") +
      "<p class='n'>" + esc(me || "") + (me ? " · " : "") + esc(fd()) + " · " + items.length + "</p></section>" + pages + "</body></html>";
  }

  btn.onclick = function () {
    var items = picked();
    if (!items.length) { out.textContent = ""; out.appendChild(el("p", "mg-msg bad", T.need)); return; }
    var w = window.open("", "_blank");
    if (!w) return;
    w.document.write(docHtml(items)); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (e) { } }, 400);
  };
  render();
})();
