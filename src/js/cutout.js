/* Background cutout: a person out of a photo as a transparent PNG, entirely in the browser.
   Person mode: Google MediaPipe selfie segmentation (Apache-2.0), model in /assets/vendor/, runtime @mediapipe/tasks-vision from jsDelivr.
   Object mode: U-2-Net small (u2netp, Apache-2.0), model in /assets/vendor/, runtime onnxruntime-web from jsDelivr.
   No upload, no server: both models run inside the browser. */
(function () {
  var root = document.getElementById("co"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    drop: "Drop a photo of a person here, or choose it",
    dropObj: "Drop a photo of the object here, or choose it",
    modeLbl: "Cut out", modePerson: "A person", modeObject: "An object or product",
    objNote: "Object mode uses a general model. One clear object on a plain background works best; check the edges before you use the result.",
    noObject: "No clear object was found. Object mode expects one subject against a plainer background, so check the preview before downloading.",
    loadingObj: "Loading the object model, first use takes a few seconds…",
    cuttingObj: "Cutting the object out…",
    pick: "Choose a photo",
    accept: "PNG, JPG or WebP. One photo at a time.",
    engineNote: "First use downloads the cutout engine (about 12 MB for people, 9 MB for objects), then it works offline.",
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
    privacy: "The photo never leaves this device. People are cut with Google's MediaPipe model and objects with the U-2-Net model (both Apache-2.0), running in your browser."
  } : {
    drop: "أفلت صورة فيها شخص هنا، أو اخترها",
    dropObj: "أفلت صورة العنصر هنا، أو اخترها",
    modeLbl: "ما تريد قصه", modePerson: "شخص", modeObject: "منتج أو عنصر",
    objNote: "وضع العناصر يستخدم نموذجاً عاماً. الأفضل عنصر واحد واضح على خلفية بسيطة، راجع الحواف قبل استخدام النتيجة.",
    noObject: "لم يُعثر على عنصر واضح. وضع العناصر يتوقع عنصراً واحداً على خلفية أبسط، فراجع المعاينة قبل التحميل.",
    loadingObj: "جارٍ تحميل نموذج العناصر، أول مرة تأخذ ثوانٍ…",
    cuttingObj: "جارٍ قص العنصر…",
    pick: "اختر صورة",
    accept: "PNG أو JPG أو WebP. صورة واحدة في المرة.",
    engineNote: "أول استخدام يحمّل محرك القص (نحو 12 ميجابايت للأشخاص و9 ميجابايت للعناصر)، وبعدها يعمل بدون إنترنت.",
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
    privacy: "الصورة لا تخرج من جهازك. قص الأشخاص يعمل بنموذج MediaPipe من جوجل وقص العناصر بنموذج U-2-Net (كلاهما رخصة Apache-2.0)، داخل متصفحك."
  };

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ltr(t, c, h) { var e = el(t, c, h); e.setAttribute("dir", "ltr"); e.style.unicodeBidi = "isolate"; return e; }

  var CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  var ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/";
  var segmenter = null, engineP = null, ortMod = null, objSess = null, objP = null;
  var mode = "person";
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

  function ensureObject() {
    if (objSess) return Promise.resolve(objSess);
    if (objP) return objP;
    objP = import(ORT + "ort.min.mjs").then(function (ort) {
      ort.env.wasm.wasmPaths = ORT;
      ort.env.wasm.numThreads = 1;
      ortMod = ort;
      return ort.InferenceSession.create("/assets/vendor/u2netp.onnx", { executionProviders: ["wasm"] });
    }).then(function (s) { objSess = s; return s; }).catch(function (e) { objP = null; throw e; });
    return objP;
  }

  /* U-2-Net small: squash to 320x320, normalize, run, stretch the mask back */
  function cutObject() {
    var S = 320, W = img.w, H = img.h;
    var c = document.createElement("canvas"); c.width = S; c.height = S;
    var x = c.getContext("2d");
    x.drawImage(img.bmp, 0, 0, S, S);
    var d = x.getImageData(0, 0, S, S).data;
    var arr = new Float32Array(3 * S * S), mean = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225];
    for (var i = 0; i < S * S; i++) for (var ch = 0; ch < 3; ch++) arr[ch * S * S + i] = ((d[i * 4 + ch] / 255) - mean[ch]) / sd[ch];
    var feed = {};
    feed[objSess.inputNames[0]] = new ortMod.Tensor("float32", arr, [1, 3, S, S]);
    return objSess.run(feed).then(function (out) {
      var o = out[objSess.outputNames[0]].data, mn = Infinity, mx = -Infinity, keep = 0;
      for (i = 0; i < o.length; i++) { if (o[i] < mn) mn = o[i]; if (o[i] > mx) mx = o[i]; }
      var span = (mx - mn) || 1;
      var mi = new ImageData(S, S), md = mi.data;
      for (i = 0; i < S * S; i++) {
        var v = (o[i] - mn) / span;
        if (v > 0.5) keep++;
        md[i * 4] = 255; md[i * 4 + 1] = 255; md[i * 4 + 2] = 255; md[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, v)) * 255);
      }
      warn = keep / (S * S) < 0.005 ? T.noObject : "";
      var small = document.createElement("canvas"); small.width = S; small.height = S;
      small.getContext("2d").putImageData(mi, 0, 0);
      maskCanvas = document.createElement("canvas"); maskCanvas.width = W; maskCanvas.height = H;
      var mc = maskCanvas.getContext("2d");
      mc.imageSmoothingEnabled = true; mc.imageSmoothingQuality = "high";
      var r = Math.max(1, Math.round(W / 1200));
      mc.filter = "blur(" + r + "px)";
      mc.drawImage(small, -2 * r, -2 * r, W + 4 * r, H + 4 * r);
    });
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
    var rowM = el("div", "sz-row");
    rowM.appendChild(el("span", "sz-lbl", T.modeLbl));
    var seg = el("div", "co-sw");
    [["person", T.modePerson], ["object", T.modeObject]].forEach(function (m) {
      var b = el("button", "", m[1]); b.type = "button";
      b.setAttribute("aria-pressed", mode === m[0] ? "true" : "false");
      b.addEventListener("click", function () {
        mode = m[0];
        seg.querySelectorAll("button").forEach(function (x, i) {
          x.setAttribute("aria-pressed", (i === 0 ? mode === "person" : mode === "object") ? "true" : "false");
        });
        dt.textContent = mode === "object" ? T.dropObj : T.drop;
        objN.style.display = mode === "object" ? "" : "none";
      });
      seg.appendChild(b);
    });
    rowM.appendChild(seg);
    box.appendChild(rowM);
    var d = el("div", "cz-drop");
    d.setAttribute("role", "button"); d.tabIndex = 0;
    var dt = el("p", "cz-drop-t", mode === "object" ? T.dropObj : T.drop);
    d.appendChild(dt);
    d.appendChild(el("p", "cz-drop-h", T.accept));
    var bp = el("button", "sz-pick", T.pick); bp.type = "button";
    d.appendChild(bp);
    d.appendChild(el("p", "co-note", T.engineNote));
    box.appendChild(d);
    var objN = el("p", "co-note", T.objNote);
    objN.style.display = mode === "object" ? "" : "none";
    box.appendChild(objN);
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
    var stage = "read", obj = mode === "object";
    renderBusy(obj ? T.loadingObj : T.loading);
    readImage(file).then(function (r) {
      img = r; imgName = file.name || "photo"; srcFile = file;
      stage = "engine";
      return obj ? ensureObject() : ensureEngine();
    }).then(function () {
      stage = "cut";
      renderBusy(obj ? T.cuttingObj : T.cutting);
      return new Promise(function (res) { setTimeout(res, 30); });
    }).then(function () {
      return obj ? cutObject() : Promise.resolve(cut());
    }).then(function () {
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
