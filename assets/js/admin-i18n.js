/* Admin language layer: one language at a time, following the site language. */
(function () {
  "use strict";
  var AR_RE = /[\u0600-\u06FF]/;
  var isAr = function () { return document.documentElement.lang === "ar"; };
  window.__admIsAr = isAr;
  window.__L = function (en, ar) { return isAr() ? ar : en; };
  var root = function () { return document.getElementById("adminDashboardView"); };
  var orig = new WeakMap();

  function split(s) {
    var m = s.match(/^(\s*)(\S[\s\S]*?)\s+\/\s+(\S[\s\S]*?)(\s*)$/);
    if (!m) return null;
    var a = AR_RE.test(m[2]), b = AR_RE.test(m[3]);
    if (a === b) return null;
    return { pre: m[1], post: m[4], ar: a ? m[2] : m[3], en: a ? m[3] : m[2] };
  }
  function pick(s) { var p = split(s); var r = p ? p.pre + (isAr() ? p.ar : p.en) + p.post : s; return isAr() && window.__arTr ? window.__arTr(r) : r; }
  function needs(v) { return !!split(v) || (window.__arTr && window.__arTr(v) !== v); }

  function fixAttr(el, name) {
    var key = "__o_" + name;
    var v = el[key] !== undefined ? el[key] : el.getAttribute(name);
    if (v == null) return;
    if (el[key] === undefined) { if (!needs(v)) return; el[key] = v; }
    el.setAttribute(name, pick(v));
  }
  function apply(node) {
    var r = node || root();
    if (!r) return;
    var tt = document.getElementById("cmsToastText"); if (tt && tt.firstChild && tt.firstChild.nodeType === 3 && !tt.firstChild.__chk) { }
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, null);
    var t, list = [];
    while ((t = w.nextNode())) list.push(t);
    list.forEach(function (n) {
      var p = n.parentNode;
      if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
      var o = orig.has(n) ? orig.get(n) : n.nodeValue;
      if (!orig.has(n)) { if (!needs(o)) return; orig.set(n, o); }
      var nv = pick(o);
      if (nv !== n.nodeValue) n.nodeValue = nv;
    });
    r.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (el) {
      ["placeholder", "aria-label", "title"].forEach(function (a) { if (el.hasAttribute(a)) fixAttr(el, a); });
    });
    r.querySelectorAll("[data-en][data-ar]").forEach(function (el) {
      el.textContent = isAr() ? el.getAttribute("data-ar") : el.getAttribute("data-en");
    });
    r.querySelectorAll("[data-en-ph][data-ar-ph]").forEach(function (el) {
      el.setAttribute("placeholder", isAr() ? el.getAttribute("data-ar-ph") : el.getAttribute("data-en-ph"));
    });
    r.querySelectorAll("input[type=text],input:not([type]),input[type=url],input[type=email],input[type=tel]").forEach(function (el) {
      var v = el.value || ""; if (v && !el.hasAttribute("data-ltr")) el.dir = (/[\u0600-\u06FF]/.test(v) ? "auto" : (/[\d@]|https?:/.test(v) ? "ltr" : "auto"));
    });
  }
  var busy = false, timer = null;
  function schedule() {
    if (busy || timer) return;
    timer = setTimeout(function () { timer = null; busy = true; try { apply(); } finally { busy = false; } }, 60);
  }
  var _confirm = window.confirm;
  window.confirm = function (m) { return _confirm.call(window, isAr() && window.__arTr ? window.__arTr(String(m)) : m); };
  window.__admI18n = apply;
  function start() {
    var r = root();
    apply();
    setInterval(function () { if (!busy) { busy = true; try { apply(); } finally { busy = false; } } }, 2000);
    if (r) new MutationObserver(schedule).observe(r, { childList: true, subtree: true, characterData: true });
    new MutationObserver(function () {
      apply();
      if (window.__admRenderStats) try { window.__admRenderStats(); } catch (e) {}
      document.dispatchEvent(new CustomEvent("adm-lang"));
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
