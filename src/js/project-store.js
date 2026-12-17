/* Shared project store: carries artwork from one tool to the next inside this browser.
   Nothing is uploaded. Records live in IndexedDB and are read once by the receiving tool. */
(function () {
  var DB = "bz-projects", STORE = "art", V = 1, mem = null;
  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no-idb"));
      var r = indexedDB.open(DB, V);
      r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "id" }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function store(mode) { return open().then(function (d) { return d.transaction(STORE, mode).objectStore(STORE); }); }
  function lang() { return (document.documentElement.getAttribute("lang") || "en").slice(0, 2) === "ar" ? "ar" : "en"; }
  var P = {
    put: function (rec) {
      rec.id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      rec.ts = Date.now();
      rec.from = rec.from || lang();
      return store("readwrite").then(function (s) {
        return new Promise(function (res, rej) {
          var q = s.put(rec);
          q.onsuccess = function () { res(rec.id); };
          q.onerror = function () { rej(q.error); };
        });
      });
    },
    get: function (id) {
      return store("readonly").then(function (s) {
        return new Promise(function (res, rej) {
          var q = s.get(id);
          q.onsuccess = function () { res(q.result || null); };
          q.onerror = function () { rej(q.error); };
        });
      });
    },
    /* save, then open the next tool with ?p=<id> */
    send: function (slug, rec) {
      return P.put(rec).then(function (id) {
        location.href = "/" + (lang() === "ar" ? "" : "en/") + slug + "/?p=" + id;
      });
    },
    /* data records (a client, a quote) carry no blob; they ride the same store */
    putData: function (rec) {
      rec.kind = "data";
      return P.put(rec);
    },
    sendData: function (slug, rec) {
      return P.putData(rec).then(function (id) {
        location.href = "/" + (lang() === "ar" ? "" : "en/") + slug + "/?p=" + id;
      });
    },
    /* read ?p=<id> once, strip it from the address bar, hand the record back */
    take: function () {
      var m = /[?&]p=([a-z0-9]+)/i.exec(location.search);
      if (!m) return Promise.resolve(null);
      var id = m[1];
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
      return P.get(id).then(function (r) { return r && r.blob ? r : null; });
    },
    takeData: function () {
      var m = /[?&]p=([a-z0-9]+)/i.exec(location.search);
      if (!m) return Promise.resolve(null);
      var id = m[1];
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
      return P.get(id).then(function (r) { return r && r.kind === "data" ? r : null; });
    },
    file: function (rec) {
      try { return new File([rec.blob], rec.name || "artwork.png", { type: rec.blob.type || "image/png" }); } catch (e) { return null; }
    }
  };

  /* His own name, studio and email are the same on every document. They are typed once here and
     filled in the next time any tool asks for them, on this device only. */
  var ME = {
    "اسمك أو اسم الاستوديو": "mk_me_v1", "Your name or studio": "mk_me_v1",
    "اسمك": "mk_me_v1", "Your name": "mk_me_v1",
    "بريدك الإلكتروني (لرد العميل)": "mk_me_mail_v1", "Your email (for the client's reply)": "mk_me_mail_v1"
  };
  function meFill() {
    var ls = document.querySelectorAll("label.ql-f");
    for (var i = 0; i < ls.length; i++) {
      var sp = ls[i].querySelector("span"), inp = ls[i].querySelector("input,textarea");
      if (!sp || !inp || inp.getAttribute("data-me")) continue;
      var key = ME[(sp.textContent || "").trim()];
      if (!key) continue;
      inp.setAttribute("data-me", key);
      var saved = "";
      try { saved = localStorage.getItem(key) || ""; } catch (e) {}
      if (saved && !inp.value) { inp.value = saved; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      inp.addEventListener("input", function () {
        try { localStorage.setItem(this.getAttribute("data-me"), this.value); } catch (e) {}
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", meFill);
  else meFill();
  setTimeout(meFill, 400);
  window.BZP = P;
})();
