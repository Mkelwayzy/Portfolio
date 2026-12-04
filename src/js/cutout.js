/* Background cutout: a person out of a photo as a transparent PNG, entirely in the browser.
   Engine: Google MediaPipe selfie segmentation (Apache-2.0), model served from /assets/vendor/.
   Runtime: @mediapipe/tasks-vision from jsDelivr CDN. No upload, no server. */
(function () {
  var root = document.getElementById("co"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop a photo of a person here, or choose it",
    pick: "Choose a photo",
    accept: "PNG, JPG or WebP. One photo at a time.",
    engineNote: "First use downloads the cutout engine (about 12 MB), then it works offline.",
    loading: "Loading the cutout engine, first use takes a few seconds…",
    cutting: "Cutting the person out…",
    before: "Before", after: "After",
    bgLbl: "Background", bgT: "Transparent", bgW: "White",
    dl: "Download PNG", sendMk: "Send to mockups", sendDl: "Send to dieline", sendNote: "The cutout goes to the next tool in this browser as a transparent PNG. Nothing is uploaded.",
    dims: "Same dimensions as the original",
    again: "Choose another photo",
    noPerson: "No clear person was found in this photo. The tool is tuned for people, so check the preview before downloading.",
    errEngine: "The cutout engine could not load. Check the internet connection and try again.",
    errRead: "That file could not be read as an image.",
    privacy: "The photo never leaves this device. The cutout runs in your browser on Google's MediaPipe model (Apache-2.0 licence)."
  } : {
    drop: "أفلت صورة فيها شخص هنا، أو اخترها",
    pick: "اختر صورة",
    accept: "PNG أو JPG أو WebP. صورة واحدة في المرة.",
    engineNote: "أول استخدام يحمّل محرك القص (نحو 12 ميجابايت)، وبعدها يعمل بدون إنترنت.",
    loading: "جارٍ تحميل محرك القص، أول مرة تأخذ ثوانٍ…",
    cutting: "جارٍ قص الشخص من الخلفية…",
    before: "قبل", after: "بعد",
    bgLbl: "الخلفية", bgT: "شفافة", bgW: "بيضاء",
    dl: "حمّل PNG", sendMk: "أرسل إلى الموك أب", sendDl: "أرسل إلى الداي لاين", sendNote: "الصورة المقصوصة تنتقل للأداة التالية داخل نفس المتصفح كـPNG شفاف. لا شيء يُرفع.",
    dims: "نفس أبعاد الصورة الأصلية",
    again: "اختر صورة أخرى",
    noPerson: "لم يُعثر على شخص واضح في هذه الصورة. الأداة مضبوطة على صور الأشخاص، فراجع المعاينة قبل التحميل.",
    errEngine: "تعذّر تحميل محرك القص. تحقق من اتصال الإنترنت وحاول مرة أخرى.",
    errRead: "هذا الملف لا يُقرأ كصورة.",
    privacy: "الصورة لا تخرج من جهازك. القص يعمل داخل متصفحك بنموذج MediaPipe من جوجل (رخصة Apache-2.0)."
  };

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }

  var CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  var segmenter = null, engineP = null;
  var img = null, imgName = "", maskCanvas = null, warn = "", srcFile = null;
  var view = "after", bg = "t", bgColor = "#ffffff", busy = false;

  var box = el("div", "co");
  root.appendChild(box);

  function ensureEngine() {
    if (segmenter) return Promise.resolve(segmenter);
    if (engineP) return engineP;
    engineP = import(CDN + "/vision_bundle.mjs").then(function (M) {
      return M.FilesetResolver.forVisionTasks(CDN + "/wasm").then(function (vision) {
        var opts = function (delegate) {
          return { baseOptions: { modelAssetPath: "/assets/vendor/selfie_segmenter.tflite", delegate: delegate }, runningMode: "IMAGE", outputCategoryMask: false, outputConfidenceMasks: true };
        };
        return M.ImageSegmenter.createFromOptions(vision, opts("GPU")).catch(function () {
          return M.ImageSegmenter.createFromOptions(vision, opts("CPU"));
        });
      });
    }).then(function (s) { segmenter = s; return s; }).catch(function (e) { engineP = null; throw e; });
    return engineP;
  }

  function readImage(file) {
    return createImageBitmap(file).then(function (bmp) {
      return { bmp: bmp, w: bmp.width, h: bmp.height };
    });
  }

  function cut() {
    var W = img.w, H = img.h;
    var res = segmenter.segment(img.bmp);
    var masks = res.confidenceMasks || [];
    if (!masks.length) { throw new Error("no masks"); }
    var pm = masks[masks.length - 1], mw = pm.width, mh = pm.height, data = pm.getAsFloat32Array();
    var keep = 0, i;
    for (i = 0; i < data.length; i++) if (data[i] > 0.5) keep++;
    if (keep / data.length < 0.005) warn = T.noPerson; else warn = "";
    var mi = new ImageData(mw, mh), md = mi.data;
    for (i = 0; i < data.length; i++) {
      var v = Math.round(Math.max(0, Math.min(1, data[i])) * 255);
      md[i * 4] = 255; md[i * 4 + 1] = 255; md[i * 4 + 2] = 255; md[i * 4 + 3] = v;
    }
    masks.forEach(function (m) { m.close(); });
    var small = document.createElement("canvas"); small.width = mw; small.height = mh;
    small.getContext("2d").putImageData(mi, 0, 0);
    maskCanvas = document.createElement("canvas"); maskCanvas.width = W; maskCanvas.height = H;
    var mc = maskCanvas.getContext("2d");
    mc.imageSmoothingEnabled = true; mc.imageSmoothingQuality = "high";
    var r = Math.max(1, Math.round(W / 1200));
    mc.filter = "blur(" + r + "px)";
    mc.drawImage(small, -2 * r, -2 * r, W + 4 * r, H + 4 * r);
  }

  function compose(withBg) {
    var W = img.w, H = img.h;
    var out = document.createElement("canvas"); out.width = W; out.height = H;
    var c = out.getContext("2d");
    if (withBg) { c.fillStyle = bgColor; c.fillRect(0, 0, W, H); }
    var cutC = document.createElement("canvas"); cutC.width = W; cutC.height = H;
    var cc = cutC.getContext("2d");
    cc.drawImage(img.bmp, 0, 0);
    cc.globalCompositeOperation = "destination-in";
    cc.drawImage(maskCanvas, 0, 0);
    c.drawImage(cutC, 0, 0);
    return out;
  }

  /* ---------- UI ---------- */
  var status, stage;

  function renderIdle() {
    box.innerHTML = "";
    var d = el("div", "cz-drop");
    d.setAttribute("role", "button"); d.tabIndex = 0;
    d.appendChild(el("p", "cz-drop-t", T.drop));
    d.appendChild(el("p", "cz-drop-h", T.accept));
    var bp = el("button", "sz-pick", T.pick); bp.type = "button";
    d.appendChild(bp);
    d.appendChild(el("p", "co-note", T.engineNote));
    box.appendChild(d);
    var p = el("p", "co-note", T.privacy); box.appendChild(p);
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/png,image/jpeg,image/webp"; inp.style.display = "none";
    box.appendChild(inp);
    function open() { inp.click(); }
    d.addEventListener("click", function (e) { if (e.target !== bp) open(); });
    d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    bp.addEventListener("click", open);
    ["dragover", "dragleave", "drop"].forEach(function (ev) {
      d.addEventListener(ev, function (e) {
        e.preventDefault();
        d.classList.toggle("over", ev === "dragover");
        if (ev === "drop" && e.dataTransfer.files && e.dataTransfer.files[0]) start(e.dataTransfer.files[0]);
      });
    });
    inp.addEventListener("change", function () { if (inp.files && inp.files[0]) start(inp.files[0]); });
  }

  function renderBusy(msg) {
    box.innerHTML = "";
    box.appendChild(el("p", "co-status", msg));
  }

  function renderStage() {
    box.innerHTML = "";
    stage = el("div", "co");
    var card = el("div", "sz-card");
    var vw = el("div", "co-view");
    var badge = el("span", "co-badge", view === "after" ? T.after : T.before);
    vw.appendChild(badge);
    var cv = document.createElement("canvas");
    vw.appendChild(cv);
    card.appendChild(vw);

    var sw = el("div", "co-sw");
    [[T.before, "before"], [T.after, "after"]].forEach(function (x) {
      var b = el("button", "", x[0]); b.type = "button";
      b.setAttribute("aria-pressed", view === x[1] ? "true" : "false");
      b.addEventListener("click", function () { view = x[1]; draw(); });
      sw.appendChild(b);
    });
    var row0 = el("div", "sz-row");
    row0.appendChild(sw);
    var dim = ltr("span", "co-note", img.w + " × " + img.h + " px");
    dim.title = T.dims;
    row0.appendChild(dim);
    card.appendChild(row0);

    var rowBg = el("div", "sz-row");
    rowBg.appendChild(el("span", "sz-lbl", T.bgLbl));
    var opts = el("div", "co-bg");
    var bT = el("button", "t", ""); bT.type = "button"; bT.title = T.bgT; bT.setAttribute("aria-label", T.bgT);
    var bW = el("button", "", ""); bW.type = "button"; bW.style.setProperty("--c", "#ffffff"); bW.title = T.bgW; bW.setAttribute("aria-label", T.bgW);
    var cI = document.createElement("input"); cI.type = "color"; cI.value = bgColor; cI.setAttribute("aria-label", T.bgLbl);
    function markBg() {
      bT.setAttribute("aria-pressed", bg === "t" ? "true" : "false");
      bW.setAttribute("aria-pressed", bg === "w" ? "true" : "false");
    }
    bT.addEventListener("click", function () { bg = "t"; markBg(); draw(); });
    bW.addEventListener("click", function () { bg = "w"; bgColor = "#ffffff"; cI.value = "#ffffff"; markBg(); draw(); });
    cI.addEventListener("input", function () { bg = "c"; bgColor = cI.value; markBg(); draw(); });
    markBg();
    opts.appendChild(bT); opts.appendChild(bW); opts.appendChild(cI);
    rowBg.appendChild(opts);
    card.appendChild(rowBg);

    if (warn) card.appendChild(el("p", "co-warn", warn));

    var rowA = el("div", "sz-row");
    var bDl = el("button", "sz-go", T.dl); bDl.type = "button";
    bDl.addEventListener("click", download);
    var bAgain = el("button", "pc-mini", T.again); bAgain.type = "button";
    bAgain.addEventListener("click", function () { img = null; maskCanvas = null; warn = ""; view = "after"; renderIdle(); });
    rowA.appendChild(bDl); rowA.appendChild(bAgain);
    card.appendChild(rowA);
    if (window.BZP) {
      var rowS = el("div", "row");
      [["mockups", T.sendMk], ["dieline", T.sendDl]].forEach(function (o) {
        var b2 = el("button", "pc-mini", o[1]); b2.type = "button";
        b2.addEventListener("click", function () {
          b2.disabled = true;
          new Promise(function (res) { compose(bg !== "t").toBlob(function (bl) { res(bl); }, "image/png"); }).then(function (bl) {
            if (!bl) { b2.disabled = false; return null; }
            var nm = (imgName || "photo").replace(/\.[a-z0-9]+$/i, "") + "-cutout.png";
            return BZP.send(o[0], { kind: "art", name: nm, blob: bl, from: "cutout" }).catch(function () { b2.disabled = false; });
          });
        });
        rowS.appendChild(b2);
      });
      card.appendChild(rowS);
      card.appendChild(el("p", "co-note", T.sendNote));
    }
    card.appendChild(el("p", "co-note", T.privacy));

    stage.appendChild(card);
    box.appendChild(stage);

    function draw() {
      badge.textContent = view === "after" ? T.after : T.before;
      sw.querySelectorAll("button").forEach(function (b, i) {
        b.setAttribute("aria-pressed", (i === 0 ? view === "before" : view === "after") ? "true" : "false");
      });
      var maxW = 980, sc = Math.min(1, maxW / img.w);
      cv.width = Math.round(img.w * sc); cv.height = Math.round(img.h * sc);
      var c = cv.getContext("2d");
      if (view === "before") {
        c.drawImage(img.bmp, 0, 0, cv.width, cv.height);
      } else {
        var full = compose(bg !== "t");
        c.drawImage(full, 0, 0, cv.width, cv.height);
      }
    }
    draw();
  }

  function download() {
    var out = compose(bg !== "t");
    out.toBlob(function (blob) {
      if (!blob) return;
      if (window.BZCREDIT) { BZCREDIT.stampPng(blob, "transparent PNG cutout").then(function (b) { save(b); }); return; }
      save(blob);
    }, "image/png");
    function save(blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      var base = (imgName || "photo").replace(/\.[a-z0-9]+$/i, "").replace(/[^\w؀-ۿ-]+/g, "-").replace(/^-+|-+$/g, "") || "photo";
      a.download = base + "-cutout.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }
  }

  function start(file) {
    if (busy) return;
    busy = true;
    var stage = "read";
    renderBusy(T.loading);
    readImage(file).then(function (r) {
      img = r; imgName = file.name || "photo"; srcFile = file;
      stage = "engine";
      return ensureEngine();
    }).then(function () {
      stage = "cut";
      renderBusy(T.cutting);
      return new Promise(function (res) { setTimeout(res, 30); });
    }).then(function () {
      cut();
      busy = false;
      view = "after";
      renderStage();
    }).catch(function () {
      busy = false;
      box.innerHTML = "";
      box.appendChild(el("p", "co-warn", stage === "read" ? T.errRead : T.errEngine));
      var b = el("button", "pc-mini", T.again); b.type = "button";
      b.addEventListener("click", renderIdle);
      box.appendChild(b);
    });
  }

  renderIdle();

  if (window.BZP) BZP.take().then(function (rec) {
    if (!rec) return;
    var f = BZP.file(rec);
    if (f) start(f);
  }).catch(function () {});
})();
