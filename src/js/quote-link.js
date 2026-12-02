(function () {
  var root = document.getElementById("ql"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    from: "Your name or studio", email: "Your email (for the client's reply)", client: "Client name", cur: "Currency", note: "Note or terms (optional)",
    items: "Line items", desc: "Item", qty: "Qty", price: "Unit price", add: "+ Add item", rm: "Remove", total: "Total", make: "Create quote link",
    link: "Quote link", copy: "Copy link", copied: "Copied", mail: "Open in email", hint: "Send this link to your client. The quote is stored inside the link itself, so it stays exactly as you wrote it. Nothing is saved on the site.",
    need: "Add your name and at least one item with a price.", qt: "Quote", date: "Date", by: "From", to: "For", appr: "Approve this quote", appr2: "Approve by email", copyr: "Copy approval text", ok: "Quote approved on",
    sub: "Approval subject", abody: function (q, tot) { return "I approve the quote from " + q.f + " dated " + q.d + ", total " + tot + ". Please go ahead."; },
    vnote: "This page shows the quote as encoded in its link on the date shown. Approving opens a reply email (or copies text) that you send yourself. Nothing is recorded on the site.",
    bad: "This quote link is not valid.", newq: "Create your own quote link", ph: ["Logo design", "Social media kit"],
    expf: "Quote valid until (optional)", exp: "Valid until", expired: "This quote has expired. Ask for an updated one.", print: "Print or save as PDF", wamsg: "Copy WhatsApp message"
  } : {
    from: "اسمك أو اسم الاستوديو", email: "بريدك الإلكتروني (لرد العميل)", client: "اسم العميل", cur: "العملة", note: "ملاحظة أو شروط (اختياري)",
    items: "البنود", desc: "البند", qty: "الكمية", price: "سعر الوحدة", add: "+ أضف بنداً", rm: "حذف", total: "الإجمالي", make: "أنشئ رابط عرض السعر",
    link: "رابط عرض السعر", copy: "نسخ الرابط", copied: "تم النسخ", mail: "افتح في البريد", hint: "أرسل هذا الرابط لعميلك. عرض السعر محفوظ داخل الرابط نفسه فيبقى كما كتبته. لا يُحفظ شيء على الموقع.",
    need: "اكتب اسمك وبنداً واحداً على الأقل بسعر.", qt: "عرض سعر", date: "التاريخ", by: "من", to: "إلى", appr: "الموافقة على العرض", appr2: "وافق عبر البريد", copyr: "انسخ نص الموافقة", ok: "تمت الموافقة بتاريخ",
    sub: "عنوان الموافقة", abody: function (q, tot) { return "أوافق على عرض السعر المقدم من " + q.f + " بتاريخ " + q.d + " بإجمالي " + tot + ". يرجى البدء."; },
    vnote: "تعرض هذه الصفحة عرض السعر كما هو مشفّر في رابطها بالتاريخ الظاهر. الموافقة تفتح رسالة بريد أو تنسخ نصاً ترسله أنت بنفسك. لا يُسجَّل شيء على الموقع.",
    bad: "رابط عرض السعر غير صالح.", newq: "أنشئ رابط عرض سعر خاص بك", ph: ["تصميم شعار", "حزمة سوشيال ميديا"],
    expf: "العرض صالح حتى (اختياري)", exp: "صالح حتى", expired: "انتهى هذا العرض. اطلب عرضاً محدّثاً.", print: "طباعة أو حفظ PDF", wamsg: "نسخ رسالة واتساب"
  };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function enc(o) { var b = new TextEncoder().encode(JSON.stringify(o)), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(h) { try { var s = atob(h.replace(/-/g, "+").replace(/_/g, "/")), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); var o = JSON.parse(new TextDecoder().decode(b)); if (!o || !o.f || !Array.isArray(o.i) || !o.i.length || o.i.length > 30) return null; return o; } catch (e) { return null; } }
  function fd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); if (!m) return String(s || ""); var d = new Date(+m[1], +m[2] - 1, +m[3]); try { return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return String(s); } }
  function money(n, cur) { var x = Math.round(n * 100) / 100; return x.toLocaleString(en ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: 2 }) + (cur ? " " + cur : ""); }
  function field(label, v, ph, type, cb) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el(type === "ta" ? "textarea" : "input"); if (type !== "ta") i.type = type || "text"; i.value = v || ""; if (ph) i.placeholder = ph; i.maxLength = type === "ta" ? 400 : 80; i.oninput = function () { cb(i.value); }; w.appendChild(i); return w; }
  function copyBtn(text, label, done) { var b = el("button", "pc-cta", label); b.type = "button"; b.onclick = function () { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { b.textContent = done; setTimeout(function () { b.textContent = label; }, 1500); }); }; return b; }
  var q = null, hash = location.hash.replace(/^#q=/, "");
  if (location.hash.indexOf("#q=") === 0) { q = dec(hash); if (!q) { root.appendChild(el("p", "pc-pn", T.bad)); root.appendChild(link()); return; } view(q); return; }
  function link() { var a = el("a", "pc-lnk", T.newq); a.href = location.pathname; return a; }
  function tot(o) { return o.i.reduce(function (a, r) { return a + (Number(r[1]) || 0) * (Number(r[2]) || 0); }, 0); }
  function view(o) {
    var box = el("div", "pc-c ql-doc");
    var d = el("div", "ql-top"); d.appendChild(el("h2", "", T.qt)); d.appendChild(el("span", "ql-d", T.date + ": " + fd(o.d))); box.appendChild(d);
    box.appendChild(el("p", "ql-m", T.by + ": " + o.f + (o.c ? "   |   " + T.to + ": " + o.c : "")));
    var tb = el("table", "ql-t"), hd = el("tr"); [T.desc, T.qty, T.price, T.total].forEach(function (h) { hd.appendChild(el("th", "", h)); }); tb.appendChild(hd);
    o.i.forEach(function (r) { var tr = el("tr"); tr.appendChild(el("td", "", String(r[0]))); tr.appendChild(el("td", "", String(r[1]))); tr.appendChild(el("td", "", money(Number(r[2]) || 0))); tr.appendChild(el("td", "", money((Number(r[1]) || 0) * (Number(r[2]) || 0)))); tb.appendChild(tr); });
    box.appendChild(tb);
    var total = money(tot(o), o.u); box.appendChild(el("p", "ql-tot", T.total + ": " + total));
    if (o.x) { var ex = fd(o.x), td = new Date(), expd = new Date(o.x) < new Date(td.getFullYear(), td.getMonth(), td.getDate()); box.appendChild(el("p", "ql-exp" + (expd ? " ql-exp-bad" : ""), T.exp + ": " + ex + (expd ? " - " + T.expired : ""))); }
    if (o.n) box.appendChild(el("p", "pc-pn", o.n));
    var body = T.abody(o, total), subj = T.qt + " - " + o.f + " - " + o.d;
    var row = el("div", "ql-acts");
    if (o.e && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.e)) { var a = el("a", "pc-cta", T.appr2); a.href = "mailto:" + o.e + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body); row.appendChild(a); }
    row.appendChild(copyBtn(body, T.copyr, T.copied));
    var pb = el("button", "pc-lnk", T.print); pb.type = "button";
    pb.onclick = function () { var w = window.open("", "_blank"); if (!w) return;
      var rows = o.i.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + money(Number(r[2]) || 0) + "</td><td>" + money((Number(r[1]) || 0) * (Number(r[2]) || 0)) + "</td></tr>"; }).join("");
      var h = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + (T.qt + " - " + o.f) + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:21px;margin:0 0 6px}table{border-collapse:collapse;width:100%;max-width:640px;margin-top:14px}th,td{text-align:start;padding:8px 6px;border-bottom:1px solid #e6e6e6;font-size:14px}th{color:#666;font-weight:600}.tot{font-size:20px;font-weight:800;margin-top:12px}.note{color:#666;font-size:13px;max-width:640px}</style></head><body><h1>" + T.qt + "</h1><p>" + T.by + ": " + o.f + (o.c ? " · " + T.to + ": " + o.c : "") + "<br>" + T.date + ": " + fd(o.d) + (o.x ? " · " + T.exp + ": " + fd(o.x) : "") + "</p><table><tr><th>" + T.desc + "</th><th>" + T.qty + "</th><th>" + T.price + "</th><th>" + T.total + "</th></tr>" + rows + "</table><p class='tot'>" + T.total + ": " + total + "</p>" + (o.n ? "<p class='note'>" + o.n + "</p>" : "") + "</body></html>";
      w.document.write(h); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350); };
    row.appendChild(pb); box.appendChild(row);
    box.appendChild(el("p", "pc-pn", T.vnote)); root.appendChild(box); root.appendChild(link());
  }
  var s = { f: "", e: "", c: "", u: en ? "USD" : "EGP", n: "", x: "", i: [["", 1, ""], ["", 1, ""]] };
  var out = el("div", "ql-out");
  function build() {
    root.textContent = ""; var box = el("div", "pc-c");
    box.appendChild(field(T.from, s.f, "", "text", function (v) { s.f = v; }));
    box.appendChild(field(T.email, s.e, "", "email", function (v) { s.e = v; }));
    box.appendChild(field(T.client, s.c, "", "text", function (v) { s.c = v; }));
    box.appendChild(field(T.cur, s.u, "", "text", function (v) { s.u = v.slice(0, 6); }));
    box.appendChild(field(T.expf, s.x, "", "date", function (v) { s.x = v; }));
    box.appendChild(el("h2", "", T.items));
    s.i.forEach(function (r, k) {
      var line = el("div", "ql-line");
      var a = el("input"); a.type = "text"; a.placeholder = T.desc + (T.ph[k] ? ": " + T.ph[k] : ""); a.value = r[0]; a.maxLength = 80; a.setAttribute("aria-label", T.desc); a.oninput = function () { r[0] = a.value; };
      var b = el("input"); b.type = "number"; b.min = "1"; b.value = r[1]; b.setAttribute("aria-label", T.qty); b.oninput = function () { r[1] = b.value; };
      var c = el("input"); c.type = "number"; c.min = "0"; c.step = "any"; c.placeholder = T.price; c.value = r[2]; c.setAttribute("aria-label", T.price); c.oninput = function () { r[2] = c.value; };
      var x = el("button", "pc-lnk", T.rm); x.type = "button"; x.onclick = function () { if (s.i.length > 1) { s.i.splice(k, 1); build(); } };
      line.appendChild(a); line.appendChild(b); line.appendChild(c); line.appendChild(x); box.appendChild(line);
    });
    var ab = el("button", "pc-t", T.add); ab.type = "button"; ab.onclick = function () { if (s.i.length < 30) { s.i.push(["", 1, ""]); build(); } }; box.appendChild(ab);
    box.appendChild(field(T.note, s.n, "", "ta", function (v) { s.n = v; }));
    var mk = el("button", "pc-cta", T.make); mk.type = "button"; mk.style.marginTop = "12px"; mk.onclick = make; box.appendChild(mk);
    root.appendChild(box); out = el("div", "ql-out"); root.appendChild(out);
  }
  function make() {
    out.textContent = "";
    var items = s.i.filter(function (r) { return r[0].trim() && Number(r[2]) >= 0 && String(r[2]) !== ""; }).map(function (r) { return [r[0].trim(), Math.max(1, Number(r[1]) || 1), Number(r[2])]; });
    if (!s.f.trim() || !items.length) { out.appendChild(el("p", "pc-pn", T.need)); return; }
    var o = { f: s.f.trim(), c: s.c.trim(), e: s.e.trim(), u: s.u.trim(), n: s.n.trim(), x: s.x, d: (function () { var t = new Date(); return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); })(), i: items };
    var url = location.origin + (root.getAttribute("data-base") || location.pathname) + "#q=" + enc(o);
    var box = el("div", "pc-sum"); box.appendChild(el("h2", "", T.link));
    var pre = el("pre", "pc-pre", url); pre.style.wordBreak = "break-all"; pre.style.whiteSpace = "pre-wrap"; box.appendChild(pre);
    box.appendChild(copyBtn(url, T.copy, T.copied));
    box.appendChild(copyBtn((en ? "Quote from " : "عرض سعر من ") + o.f + (o.c ? (en ? " for " : " لـ ") + o.c : "") + "\n" + url, T.wamsg, T.copied));
    var m = el("a", "pc-lnk", T.mail); m.href = "mailto:?subject=" + encodeURIComponent(T.qt + " - " + o.f) + "&body=" + encodeURIComponent(url); m.style.display = "inline-block"; m.style.marginTop = "10px"; box.appendChild(m);
    box.appendChild(el("p", "pc-pn", T.hint)); out.appendChild(box);
    var pv = el("a", "pc-lnk", T.qt); pv.href = url; pv.style.display = "inline-block"; if (root.getAttribute("data-base")) { pv.target = "_blank"; pv.rel = "noopener"; } box.appendChild(pv);
  }
  window.addEventListener("hashchange", function () {
    root.textContent = "";
    var h = location.hash.replace(/^#q=/, "");
    if (location.hash.indexOf("#q=") === 0) {
      var v = dec(h);
      if (!v) { root.appendChild(el("p", "pc-pn", T.bad)); root.appendChild(link()); return; }
      view(v); return;
    }
    build();
  });
  build();
})();
