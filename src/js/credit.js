/* Shared "Made by Beige Studio" credit for downloadable files.
   PDFs draw it visibly (logo + one grey line) outside trim and bleed.
   Images carry it in metadata, ZIPs get a CREDITS.txt, text and code files get a comment header. */
(function () {
  var C = {
    brand: "Beige Studio",
    site: "mkelwayzy.vercel.app",
    email: "mkelwayzy@gmail.com",
    wa: "+201002779252",
    logoUrl: "/assets/icon-192.png"
  };
  C.line = function () { return "Made by Beige Studio | " + C.site + " | " + C.email + " | WhatsApp " + C.wa; };
  C.arLine = "\u0635\u064f\u0646\u0639 \u0628\u0648\u0627\u0633\u0637\u0629 \u0628\u064a\u062c \u0627\u0633\u062a\u0648\u062f\u064a\u0648";
  C.logoImage = function () {
    if (!C._p) C._p = new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = C.logoUrl;
    });
    return C._p;
  };
  C.embedLogo = function (doc) {
    if (!doc) return Promise.resolve(null);
    return fetch(C.logoUrl).then(function (r) { return r.ok ? r.arrayBuffer() : null; })
      .then(function (ab) { return ab ? doc.embedPng(new Uint8Array(ab)) : null; })
      .catch(function () { return null; });
  };
  C.loadAr = function () {
    if (C._ar) return C._ar;
    var kit = window.fontkit ? Promise.resolve(window.fontkit) : new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = "/assets/vendor/fontkit.umd.min.js";
      s.onload = function () { res(window.fontkit); }; s.onerror = rej; document.head.appendChild(s);
    });
    C._ar = Promise.all([kit, fetch("/assets/fonts/IBMPlexSansArabic-Regular.ttf").then(function (r) { return r.arrayBuffer(); })])
      .then(function (a) { return { kit: a[0], bytes: new Uint8Array(a[1]) }; })
      .catch(function () { return null; });
    return C._ar;
  };
  C.arText = function (page, PL, o) {
    o = o || {};
    var size = o.size || 5.8, col = o.color || PL.cmyk(0, 0, 0, 0.62);
    if (o.font) { page.drawText(C.arLine, { x: o.x, y: o.y, size: size, font: o.font, color: col }); return Promise.resolve(); }
    return C.loadAr().then(function (ar) {
      if (!ar) return null;
      if (ar.kit && o.doc && !o.doc.__bzar) { try { o.doc.registerFontkit(ar.kit); } catch (e) {} o.doc.__bzar = 1; }
      return o.doc.embedFont(ar.bytes, { subset: false }).then(function (f) {
        page.drawText(C.arLine, { x: o.x, y: o.y, size: size, font: f, color: col });
      });
    }).catch(function () { return null; });
  };
  /* pdf-lib: baseline at (o.x, o.y) in points, logo to the left of the text */
  C.pdf = function (page, PL, o) {
    o = o || {};
    var size = o.size || 5.6, col = o.color || PL.cmyk(0, 0, 0, 0.62), x = o.x, y = o.y;
    var lh = o.logoHeight || 4.4;
    return (o.logo === false ? Promise.resolve(null) : C.embedLogo(o.doc)).then(function (lg) {
      if (lg && lg.width) {
        var lw = lh * (lg.width / lg.height);
        page.drawImage(lg, { x: x, y: y - lh * 0.28, width: lw, height: lh });
        x += lw + 4;
      }
      page.drawText(C.line(), { x: x, y: y, size: size, font: o.font, color: col });
      if (o.ar === false) return null;
      return C.arText(page, PL, { doc: o.doc, font: o.arFont, x: o.x, y: (o.arY != null ? o.arY : y + (o.arGap || 6.4)), size: o.arSize || size, color: col });
    });
  };
  /* 2d canvas: baseline-left at (x, y) in canvas pixels */
  C.canvas = function (ctx, x, y, size, color, img, arY) {
    size = size || 18;
    ctx.save();
    ctx.fillStyle = color || "#8a8d93";
    ctx.font = "400 " + size + "px system-ui,-apple-system,Segoe UI,sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "ltr";
    var tx = x;
    if (img && img.width) {
      var lh = size * 1.15, lw = lh * (img.width / img.height);
      ctx.drawImage(img, x, y - size * 0.86, lw, lh);
      tx = x + lw + size * 0.4;
    }
    ctx.fillText(C.line(), tx, y);
    if (arY != null) {
      ctx.direction = "rtl";
      ctx.textAlign = "left";
      ctx.font = "400 " + Math.round(size * 1.05) + "px 'IBM Plex Sans Arabic', system-ui, sans-serif";
      ctx.fillText(C.arLine, x, arY);
    }
    ctx.restore();
  };
  /* PNG text metadata (tEXt Description), keeps the image valid */
  C.stampPng = function (blob, extra) {
    var text = C.line() + (extra ? " | " + extra : "");
    return blob.arrayBuffer().then(function (ab) {
      var u = new Uint8Array(ab), end = -1, i;
      for (i = u.length - 8; i >= 8; i--) { if (u[i] === 0x49 && u[i + 1] === 0x45 && u[i + 2] === 0x4e && u[i + 3] === 0x44) { end = i - 4; break; } }
      if (end < 8) return blob;
      var data = new TextEncoder().encode("Description\u0000" + text);
      var chunk = new Uint8Array(12 + data.length), dv = new DataView(chunk.buffer);
      dv.setUint32(0, data.length); chunk[4] = 0x74; chunk[5] = 0x45; chunk[6] = 0x58; chunk[7] = 0x74; chunk.set(data, 8);
      dv.setUint32(8 + data.length, C.crc32(chunk.subarray(4, 8 + data.length)));
      var out = new Uint8Array(u.length + chunk.length);
      out.set(u.subarray(0, end), 0); out.set(chunk, end); out.set(u.subarray(end), end + chunk.length);
      return new Blob([out], { type: "image/png" });
    });
  };
  C.stampJpeg = function (blob, extra) {
    var text = C.line() + (extra ? " | " + extra : "");
    return blob.arrayBuffer().then(function (ab) {
      var u = new Uint8Array(ab);
      if (!(u[0] === 0xFF && u[1] === 0xD8)) return blob;
      var b = new TextEncoder().encode(text), seg = new Uint8Array(4 + b.length);
      seg[0] = 0xFF; seg[1] = 0xFE; seg[2] = ((b.length + 2) >> 8) & 0xFF; seg[3] = (b.length + 2) & 0xFF;
      seg.set(b, 4);
      var out = new Uint8Array(2 + seg.length + u.length - 2);
      out.set(u.subarray(0, 2), 0); out.set(seg, 2); out.set(u.subarray(2), 2 + seg.length);
      return new Blob([out], { type: blob.type || "image/jpeg" });
    });
  };
  C.stampAny = function (blob, extra) {
    if (!blob) return Promise.resolve(blob);
    if (/png$/i.test(blob.type || "")) return C.stampPng(blob, extra);
    if (/jpe?g$/i.test(blob.type || "")) return C.stampJpeg(blob, extra);
    return Promise.resolve(blob);
  };
  C.crc32 = function (u8) {
    var t = [], c, n, k;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    var crc = 0xffffffff;
    for (var i = 0; i < u8.length; i++) crc = t[(crc ^ u8[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  };
  C.text = function (kind) { return "Made by Beige Studio | " + C.site + " | " + C.email + " | WhatsApp " + C.wa + (kind ? " | " + kind : ""); };
  C.zipEntry = function (what) {
    return C.line() + "\n\n" + (what || "This file") + " was made with a free tool from Beige Studio.\n" +
      "Site: " + C.site + "\nEmail: " + C.email + "\nWhatsApp: " + C.wa + "\n";
  };
  window.BZCREDIT = C;
})();
