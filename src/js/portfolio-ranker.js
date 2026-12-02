(function () {
  var root = document.getElementById("pr"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    add: "Add project", name: "Project name", ph: "e.g. Coffee brand identity", crit: ["Idea", "Execution", "Story", "Client type"],
    cd: ["How fresh and clever is the concept?", "How polished is the final work?", "Can you tell the problem and the result?", "How strong is the client for your target work?"],
    rm: "Remove", res: "Your top projects", none: "Add at least 2 projects to see the ranking.", first: "Open with this", last: "Close with this", mid: "Middle", out: "Leave out for now",
    score: "Score", copy: "Copy ranking as text", copied: "Copied", print: "Print or save as PDF", title: "My portfolio ranking", reset: "Start over", cap: "Rate each from 1 (weak) to 5 (strong).", max: "Up to 12 projects.",
    ok: "Strong overall. Keep it as is.",
    tips: ["Concept is weak: add two lines on the problem and why your idea solves it, or replace it.", "Execution needs polish: fix alignment, spacing and image quality, or show fewer images.", "Story is missing: add a short before/after, the brief and the result.", "Client type is weak for your target: show it as a side project or move it lower."],
    title: "My portfolio order", ex: "Example", exn: ["Bakery identity", "Mobile app UI", "Poster series", "Logo for a friend"]
  } : {
    add: "أضف مشروعاً", name: "اسم المشروع", ph: "مثال: هوية مقهى", crit: ["الفكرة", "التنفيذ", "القصة", "نوع العميل"],
    cd: ["هل المفهوم جديد وذكي؟", "هل الشغل النهائي نظيف ومصقول؟", "هل يظهر المشكلة والنتيجة؟", "هل العميل قوي بالنسبة للشغل الذي تستهدفه؟"],
    rm: "حذف", res: "أقوى مشاريعك", none: "أضف مشروعين على الأقل لتظهر الترتيبات.", first: "ابدأ بهذا", last: "اختم بهذا", mid: "في المنتصف", out: "اتركه الآن خارج البورتفوليو",
    score: "النتيجة", copy: "نسخ الترتيب كنص", copied: "تم النسخ", print: "طباعة أو حفظ PDF", title: "ترتيب أعمالي للبورتفوليو", reset: "ابدأ من جديد", cap: "قيّم كل نقطة من 1 (ضعيف) إلى 5 (قوي).", max: "حتى 12 مشروعاً.",
    ok: "قوي في المجمل. اتركه كما هو.",
    tips: ["الفكرة ضعيفة: اكتب سطرين عن المشكلة ولماذا فكرتك حلّتها، أو استبدل المشروع.", "التنفيذ محتاج تنضيف: اضبط المحاذاة والمسافات وجودة الصور، أو اعرض صوراً أقل.", "القصة ناقصة: أضف قبل وبعد مختصر وطلب العميل والنتيجة.", "نوع العميل ضعيف لما تستهدفه: اعرضه كمشروع جانبي أو أنزله لآخر الترتيب."],
    title: "ترتيب البورتفوليو", ex: "مثال", exn: ["هوية مخبز", "واجهة تطبيق", "سلسلة بوسترات", "لوجو لصديق"]
  };
  var rows = [];
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function sum(r) { return r.s[0] + r.s[1] + r.s[2] + r.s[3]; }
  function add(name) { if (rows.length >= 12) return; rows.push({ n: name || "", s: [3, 3, 3, 3] }); }
  function order() {
    var v = rows.filter(function (r) { return r.n.trim(); }).map(function (r, i) { return { r: r, i: i }; });
    v.sort(function (a, b) { return sum(b.r) - sum(a.r) || a.i - b.i; });
    var top = v.slice(0, 6), rest = v.slice(6);
    if (top.length >= 3) { var second = top.splice(1, 1)[0]; top.push(second); }
    return { top: top, rest: rest };
  }
  function role(k, n) { if (n < 2) return ""; if (k === 0) return T.first; if (k === n - 1) return T.last; return T.mid; }
  function tipsFor(r) {
    var m = Math.min.apply(null, r.s), out = [];
    r.s.forEach(function (x, i) { if (x === m && x <= 3) out.push(T.tips[i]); });
    return out.length ? out : [T.ok];
  }
  function textOut() {
    var o = order(); var L = [T.title];
    o.top.forEach(function (x, k) { L.push((k + 1) + ". " + x.r.n + " (" + sum(x.r) + "/20) - " + role(k, o.top.length)); });
    o.rest.forEach(function (x) { L.push("- " + x.r.n + " (" + sum(x.r) + "/20) - " + T.out); });
    return L.join("\n");
  }
  function render() {
    var keep = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute("data-k");
    root.textContent = "";
    var grid = el("div", "pc-grid"), left = el("div", "pc-c"), right = el("div", "pc-sum");
    left.appendChild(el("p", "pc-pn", T.cap + " " + T.max));
    rows.forEach(function (r, i) {
      var box = el("div", "pr-row"), top = el("div", "pr-top");
      var inp = el("input", "pr-name"); inp.type = "text"; inp.value = r.n; inp.placeholder = T.name; inp.maxLength = 60; inp.setAttribute("aria-label", T.name); inp.setAttribute("data-k", "n" + i);
      inp.oninput = function () { r.n = inp.value; renderRes(); };
      var del = el("button", "pc-lnk", T.rm); del.type = "button"; del.onclick = function () { rows.splice(i, 1); render(); };
      top.appendChild(inp); top.appendChild(del); box.appendChild(top);
      T.crit.forEach(function (c, j) {
        var line = el("div", "pr-crit"), lab = el("span", "pr-cl", c); lab.title = T.cd[j];
        var seg = el("div", "pc-seg");
        for (var v = 1; v <= 5; v++) (function (v) {
          var b = el("button", "", String(v)); b.type = "button"; b.setAttribute("aria-pressed", r.s[j] === v ? "true" : "false"); b.setAttribute("aria-label", c + " " + v);
          b.onclick = function () { r.s[j] = v; var bs = seg.children; for (var q = 0; q < bs.length; q++) bs[q].setAttribute("aria-pressed", q + 1 === v ? "true" : "false"); renderRes(); };
          seg.appendChild(b);
        })(v);
        line.appendChild(lab); line.appendChild(seg); box.appendChild(line);
      });
      left.appendChild(box);
    });
    var ab = el("button", "pc-t", "+ " + T.add); ab.type = "button"; ab.disabled = rows.length >= 12; ab.onclick = function () { add(""); render(); var ins = root.querySelectorAll(".pr-name"); if (ins.length) ins[ins.length - 1].focus(); };
    var ex = el("button", "pc-lnk", T.ex); ex.type = "button"; ex.onclick = function () { rows = T.exn.map(function (n, i) { return { n: n, s: [[5, 4, 4, 3], [4, 3, 2, 4], [3, 5, 4, 2], [2, 2, 1, 1]][i] }; }); render(); };
    var rs = el("button", "pc-lnk", T.reset); rs.type = "button"; rs.onclick = function () { rows = []; add(""); add(""); render(); };
    var act = el("div", "pc-row"); act.appendChild(ab); act.appendChild(ex); act.appendChild(rs); left.appendChild(act);
    right.id = "pr-res"; grid.appendChild(left); grid.appendChild(right); root.appendChild(grid);
    renderRes();
    if (keep) { var k = root.querySelector('[data-k="' + keep + '"]'); if (k) k.focus(); }
  }
  function renderRes() {
    var right = document.getElementById("pr-res"); if (!right) return; right.textContent = "";
    right.appendChild(el("h2", "", T.res));
    var o = order();
    if (o.top.length < 2) { right.appendChild(el("p", "pc-pn", T.none)); return; }
    var ol = el("ol", "pr-list");
    o.top.forEach(function (x, k) {
      var li = el("li", "pr-item"), h = el("div", "pr-h"); h.appendChild(el("b", "", x.r.n)); h.appendChild(el("span", "pr-sc", sum(x.r) + "/20"));
      li.appendChild(h); li.appendChild(el("div", "pr-role", role(k, o.top.length)));
      var ul = el("ul", "pr-tips"); tipsFor(x.r).forEach(function (t) { ul.appendChild(el("li", "", t)); }); li.appendChild(ul); ol.appendChild(li);
    });
    right.appendChild(ol);
    if (o.rest.length) { right.appendChild(el("h2", "", T.out)); var u2 = el("ul", "pr-tips"); o.rest.forEach(function (x) { u2.appendChild(el("li", "", x.r.n + " (" + sum(x.r) + "/20)")); }); right.appendChild(u2); }
    var cp = el("button", "pc-cta", T.copy); cp.type = "button"; cp.style.marginTop = "12px";
    cp.onclick = function () { var t = textOut(); function done() { cp.textContent = T.copied; setTimeout(function () { cp.textContent = T.copy; }, 1500); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {}); };
    right.appendChild(cp);
    var pb = el("button", "pc-t", T.print); pb.type = "button"; pb.style.marginTop = "10px";
    pb.onclick = function () {
      var w = window.open("", "_blank"); if (!w) return;
      var items = o.top.map(function (x, k) { return "<li><b>" + (k + 1) + ". " + x.r.n.replace(/</g, "&lt;") + "</b> — " + sum(x.r) + "/20</li>"; }).join("");
      var rest = o.rest.length ? "<h2>" + T.out + "</h2><ul>" + o.rest.map(function (x) { return "<li>" + x.r.n.replace(/</g, "&lt;") + " (" + sum(x.r) + "/20)</li>"; }).join("") + "</ul>" : "";
      var h = "<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "'><head><meta charset='utf-8'><title>" + T.title + "</title><style>body{font:15px/1.7 system-ui,Segoe UI,Arial;padding:36px;color:#111}h1{font-size:20px;margin:0 0 12px}h2{font-size:15px;margin:20px 0 6px;color:#444}ol,ul{max-width:560px;padding-inline-start:22px}li{margin:6px 0}</style></head><body><h1>" + T.title + "</h1><ol>" + items + "</ol>" + rest + "</body></html>";
      w.document.write(h); w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (x) {} }, 350);
    };
    right.appendChild(pb);
  }
  add(""); add(""); render();
})();
