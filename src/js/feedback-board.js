(function () {
  var root = document.getElementById("fb"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop an image here, paste one, or choose a file", choose: "Choose image", hint: "Tap or click on the image to drop a numbered note. Drag a pin to move it.",
    notes: "Notes", ph: "Write your note...", del: "Delete", empty: "No notes yet. Tap the image to add the first one.", png: "Save as image", copy: "Copy notes as text", share: "Share image", copied: "Copied", reset: "Start over", bad: "Please choose an image file.", priv: "Your image stays in this browser. Nothing is uploaded.", title: "Feedback notes", pin: "Pin"
  } : {
    drop: "أسقط صورة هنا أو الصقها أو اختر ملفاً", choose: "اختر صورة", hint: "اضغط على الصورة لإضافة ملاحظة مرقّمة. اسحب الدبوس لتحريكه.",
    notes: "الملاحظات", ph: "اكتب ملاحظتك...", del: "حذف", empty: "لا توجد ملاحظات بعد. اضغط على الصورة لإضافة أولها.", png: "حفظ كصورة", copy: "نسخ الملاحظات كنص", share: "مشاركة الصورة", copied: "تم النسخ", reset: "ابدأ من جديد", bad: "اختر ملف صورة من فضلك.", priv: "صورتك تبقى في هذا المتصفح ولا يُرفع شيء.", title: "ملاحظات المراجعة", pin: "دبوس"
  };
  var img = null, url = "", pins = [], active = -1, drag = null;
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function load(file) {
    if (!file || !/^image\//.test(file.type)) { alert(T.bad); return; }
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file);
    var i = new Image(); i.onload = function () { img = i; pins = []; active = -1; render(); }; i.src = url;
  }
  function pasteH(e) { var it = (e.clipboardData || {}).items || []; for (var k = 0; k < it.length; k++) if (it[k].type.indexOf("image") === 0) { load(it[k].getAsFile()); e.preventDefault(); return; } }
  document.addEventListener("paste", pasteH);
  function picker() { var f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.onchange = function () { load(f.files[0]); }; f.click(); }
  function textOut() { return T.title + "\n" + pins.map(function (p, i) { return (i + 1) + ". " + (p.t || "-"); }).join("\n"); }
  function wrap(ctx, text, w) {
    var words = String(text || "-").split(/\s+/), lines = [], cur = "";
    words.forEach(function (x) { var t = cur ? cur + " " + x : x; if (ctx.measureText(t).width > w && cur) { lines.push(cur); cur = x; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function draw() {
    var W = Math.min(img.naturalWidth, 1800), sc = W / img.naturalWidth, H = Math.round(img.naturalHeight * sc);
    var fs = Math.max(18, Math.round(W / 55)), r = Math.max(14, Math.round(W / 70)), pad = fs, rtl = !en;
    var tmp = document.createElement("canvas").getContext("2d"); tmp.font = fs + "px system-ui,Tahoma,sans-serif";
    var rows = pins.map(function (p, i) { return wrap(tmp, p.t, W - 2 * pad - r * 3); });
    var lh = Math.round(fs * 1.5), ph = pins.length ? pad * 2 + rows.reduce(function (a, l) { return a + l.length * lh + Math.round(fs * 0.5); }, 0) : 0;
    var c = document.createElement("canvas"); c.width = W; c.height = H + ph; var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, W, H);
    function disc(cx, cy, n) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = "#e5322d"; x.fill(); x.lineWidth = Math.max(2, r / 7); x.strokeStyle = "#fff"; x.stroke(); x.fillStyle = "#fff"; x.font = "700 " + Math.round(r * 1.1) + "px system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), cx, cy + 1); }
    pins.forEach(function (p, i) { disc(p.x * W, p.y * H, i + 1); });
    var y = H + pad; x.textBaseline = "top";
    pins.forEach(function (p, i) {
      var cx = rtl ? W - pad - r : pad + r; disc(cx, y + r, i + 1);
      x.fillStyle = "#111"; x.font = fs + "px system-ui,Tahoma,sans-serif"; x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left"; x.textBaseline = "top";
      var tx = rtl ? W - pad - r * 2 - pad / 2 : pad + r * 2 + pad / 2;
      rows[i].forEach(function (ln, k) { x.fillText(ln, tx, y + k * lh); }); y += rows[i].length * lh + Math.round(fs * 0.5);
    });
    return c;
  }
  function blob(cb) { draw().toBlob(cb, "image/png"); }
  function stamped(cb) { blob(function (b) { (window.BZCREDIT && BZCREDIT.stampAny ? BZCREDIT.stampAny(b, "Feedback notes") : Promise.resolve(b)).then(cb); }); }
  function savePng() { stamped(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "feedback-notes.png"; document.body.appendChild(a); a.click(); a.remove(); }); }
  function share() { stamped(function (b) { var f = new File([b], "feedback-notes.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: T.title, text: textOut() }).catch(function () {}); else savePng(); }); }
  function render() {
    root.textContent = "";
    if (!img) {
      var z = el("div", "fb-drop"); z.tabIndex = 0; z.setAttribute("role", "button"); z.appendChild(el("p", "fb-dt", T.drop));
      var b = el("button", "pc-cta", T.choose); b.type = "button"; b.onclick = picker; z.appendChild(b); z.appendChild(el("p", "pc-pn", T.priv));
      z.ondragover = function (e) { e.preventDefault(); z.classList.add("on"); }; z.ondragleave = function () { z.classList.remove("on"); };
      z.ondrop = function (e) { e.preventDefault(); z.classList.remove("on"); load(e.dataTransfer.files[0]); };
      z.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") picker(); };
      root.appendChild(z); return;
    }
    var g = el("div", "fb-grid"), left = el("div", "fb-left"); left.appendChild(el("p", "fb-h", T.hint));
    var stage = el("div", "fb-stage"); stage.dir = "ltr"; var im = document.createElement("img"); im.src = url; im.alt = ""; im.draggable = false; im.width = img.naturalWidth; im.height = img.naturalHeight; stage.appendChild(im);
    function pos(e) { var r = stage.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; }
    stage.onclick = function (e) { if (e.target !== im) return; var p = pos(e); pins.push({ x: p.x, y: p.y, t: "" }); active = pins.length - 1; render(); var ta = root.querySelectorAll(".fb-note textarea"); if (ta[active]) ta[active].focus(); };
    pins.forEach(function (p, i) {
      var d = el("button", "fb-pin" + (i === active ? " on" : ""), String(i + 1)); d.type = "button"; d.setAttribute("aria-label", T.pin + " " + (i + 1)); d.style.left = p.x * 100 + "%"; d.style.top = p.y * 100 + "%";
      d.onpointerdown = function (e) { drag = { i: i, moved: false, el: d }; d.setPointerCapture(e.pointerId); e.preventDefault(); };
      d.onpointermove = function (e) { if (!drag || drag.i !== i) return; var q = pos(e); p.x = q.x; p.y = q.y; d.style.left = q.x * 100 + "%"; d.style.top = q.y * 100 + "%"; drag.moved = true; };
      d.onpointerup = function () { var m = drag && drag.moved; drag = null; if (!m) { active = i; var ta = root.querySelectorAll(".fb-note textarea"); if (ta[i]) { ta[i].focus(); ta[i].scrollIntoView({ block: "nearest" }); } } };
      d.onclick = function (e) { e.stopPropagation(); };
      stage.appendChild(d);
    });
    left.appendChild(stage); g.appendChild(left);
    var right = el("div", "fb-right"); right.appendChild(el("h2", "", T.notes));
    if (!pins.length) right.appendChild(el("p", "pc-pn", T.empty));
    pins.forEach(function (p, i) {
      var n = el("div", "fb-note"), badge = el("span", "fb-b", String(i + 1)), ta = document.createElement("textarea"); ta.value = p.t; ta.placeholder = T.ph; ta.rows = 2;
      ta.oninput = function () { p.t = ta.value; }; ta.onfocus = function () { active = i; };
      var rm = el("button", "pc-lnk", T.del); rm.type = "button"; rm.onclick = function () { pins.splice(i, 1); active = -1; render(); };
      n.appendChild(badge); n.appendChild(ta); n.appendChild(rm); right.appendChild(n);
    });
    var acts = el("div", "fb-acts");
    var b1 = el("button", "pc-cta", T.png); b1.type = "button"; b1.onclick = savePng; acts.appendChild(b1);
    if (navigator.canShare) { var b2 = el("button", "pc-lnk", T.share); b2.type = "button"; b2.onclick = share; acts.appendChild(b2); }
    var b3 = el("button", "pc-lnk", T.copy); b3.type = "button"; b3.onclick = function () { var t = textOut(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b3.textContent = T.copied; }).catch(function () {}); }; acts.appendChild(b3);
    var b4 = el("button", "pc-lnk", T.reset); b4.type = "button"; b4.onclick = function () { img = null; pins = []; render(); }; acts.appendChild(b4);
    right.appendChild(acts); g.appendChild(right); root.appendChild(g);
  }
  render();
  window.__fbTest = { load: load, pins: function () { return pins; }, draw: function () { return draw(); } };
})();
