(function () {
  var root = document.getElementById("bf"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    s1: "The project", me: "Your name or studio", client: "Client name", project: "Project name", date: "Brief date",
    cem: "Client email (optional, to send the questions)", sendAsk: "Send the questions by email",
    s2: "What they need", biz: "What the business does", aud: "Who it speaks to", refs: "References and competitors", win: "What success looks like",
    s3: "The work", deliv: "Deliverables, one per line", deadline: "Deadline", budget: "Budget they mentioned",
    out: "The brief", copy: "Copy the brief", copied: "Copied", print: "Print or save as PDF", title: "Design brief",
    askH: "Ask the client", ask: "Copy the questions", asked: "Copied",
    askBody: function (c, p) {
      return (en ? "Hi" + (c ? " " + c : "") + ",\n\nBefore I start" + (p ? " on " + p : "") + ", these are the questions I need answered so the work lands right the first time. Short answers are fine.\n\n" : "") ;
    },
    none: "Add the client and the project to see the brief.",
    tip: "Tip: send these questions before you quote, not after. The answers decide the scope, and the scope decides the price.",
    priv: "Computed in your browser. Nothing is uploaded and no account is needed.",
    rel: "Next: price the scope in a quote", href: "/en/quote-link/",
    toQuote: "Put this brief in a quote", toQuoteNeed: "Add the deliverables first: they become the quote line items.",
    qs: ["What does the business do, and what is changing that made you look for design now?",
         "Who is this for? Describe one real customer.",
         "Which three brands do you like, and what exactly do you like about each?",
         "What must this work achieve in six months for you to call it a success?",
         "What exactly do you need: logo, identity, packaging, social, 3D? List everything you expect.",
         "When do you need it, and is that date fixed or a preference?",
         "What budget have you set aside for this?",
         "Who signs it off, and how many people will give feedback?"]
  } : {
    s1: "المشروع", me: "اسمك أو اسم الاستوديو", client: "اسم العميل", project: "اسم المشروع", date: "تاريخ البريف",
    cem: "بريد العميل (اختياري، لإرسال الأسئلة)", sendAsk: "أرسل الأسئلة بالإيميل",
    s2: "إيه اللي محتاجينه", biz: "الشركة بتعمل إيه", aud: "بتكلم مين", refs: "مراجع ومنافسين", win: "النجاح شكله إيه",
    s3: "الشغل", deliv: "المخرجات، كل واحد في سطر", deadline: "الموعد النهائي", budget: "الميزانية اللي ذكروها",
    out: "البريف", copy: "انسخ البريف", copied: "تم النسخ", print: "طباعة أو حفظ PDF", title: "بريف تصميم",
    askH: "اسأل العميل", ask: "انسخ الأسئلة", asked: "تم النسخ",
    askBody: function (c, p) {
      return "أهلاً" + (c ? " " + c : "") + "،\n\nقبل ما أبدأ" + (p ? " في " + p : "") + "، دي الأسئلة اللي محتاج إجاباتها عشان الشغل يطلع صح من أول مرة. إجابات قصيرة تكفي.\n\n";
    },
    none: "اكتب اسم العميل والمشروع عشان يظهر البريف.",
    tip: "نصيحة: ابعت الأسئلة دي قبل ما تسعّر، مش بعدها. الإجابات بتحدد النطاق، والنطاق بيحدد السعر.",
    priv: "الحساب في متصفحك فقط. لا رفع بيانات ولا حساب مطلوب.",
    rel: "التالي: سعّر النطاق في عرض سعر", href: "/quote-link/",
    toQuote: "حط البريف في عرض سعر", toQuoteNeed: "اكتب المخرجات الأول، هما اللي بيبقوا بنود العرض.",
    qs: ["الشركة بتعمل إيه، وإيه اللي اتغير عشان تدور على تصميم دلوقتي؟",
         "لمين الشغل ده؟ اوصف لي عميل حقيقي واحد.",
         "إيه تلات براندات بتحبها، وإيه بالظبط اللي بتحبه في كل واحد؟",
         "الشغل ده لازم يحقق إيه في ٦ شهور عشان تعتبره ناجح؟",
         "إيه بالظبط اللي محتاجه: لوجو، هوية، عبوات، سوشيال، 3D؟ اكتب كل حاجة متوقعها.",
         "محتاجه إمتى، والتاريخ ده ثابت ولا تفضيل؟",
         "إيه الميزانية اللي محدداها للمشروع ده؟",
         "مين اللي بيوافق، وكام واحد هيبعت ملاحظات؟"]
  };
  var S = { me: "", client: "", project: "", cem: "", date: (function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); })(), biz: "", aud: "", refs: "", win: "", deliv: "", deadline: "", budget: "" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function fd(s) { var p = String(s || "").split("-"); if (p.length !== 3) return String(s || ""); var d = new Date(+p[0], +p[1] - 1, +p[2]); if (isNaN(d)) return String(s || ""); return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); }
  function cp(txt, b, done) { var d = function () { b.textContent = done; setTimeout(function () { b.textContent = b.getAttribute("data-l") || b.textContent; }, 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(d, d); else { var ta = el("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); d(); } }
  var box = el("div", "pc-c"), out = el("div", "pc-c"); out.setAttribute("aria-live", "polite");
  function field(label, key, type) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = type === "ta" ? document.createElement("textarea") : document.createElement("input");
    if (type !== "ta") i.type = type; else { i.rows = 3; i.style.minHeight = "84px"; i.style.width = "100%"; }
    i.value = S[key]; i.maxLength = type === "ta" ? 600 : 90;
    i.addEventListener("input", function () { S[key] = i.value; update(); });
    w.appendChild(i); return w;
  }
  var g1 = el("div", "mg-in");
  g1.appendChild(field(T.me, "me", "text")); g1.appendChild(field(T.client, "client", "text"));
  g1.appendChild(field(T.cem, "cem", "email"));
  g1.appendChild(field(T.project, "project", "text")); g1.appendChild(field(T.date, "date", "date"));
  box.appendChild(el("h2", "", T.s1)); box.appendChild(g1);
  box.appendChild(el("h2", "", T.s2));
  var g2 = el("div", "mg-in");
  [["biz", T.biz], ["aud", T.aud], ["refs", T.refs], ["win", T.win]].forEach(function (p) { var w = el("label", "ql-f"); w.appendChild(el("span", "", p[1])); var i = document.createElement("textarea"); i.rows = 3; i.style.minHeight = "84px"; i.style.width = "100%"; i.maxLength = 600; i.value = S[p[0]]; i.addEventListener("input", function () { S[p[0]] = i.value; update(); }); w.appendChild(i); g2.appendChild(w); });
  box.appendChild(g2);
  box.appendChild(el("h2", "", T.s3));
  var g3 = el("div", "mg-in");
  g3.appendChild(field(T.deliv, "deliv", "ta")); g3.appendChild(field(T.deadline, "deadline", "text")); g3.appendChild(field(T.budget, "budget", "text"));
  box.appendChild(g3);
  box.appendChild(el("p", "pc-pn", T.tip));
  root.appendChild(box); root.appendChild(out);

  function briefText() {
    var L = [T.title + (S.project.trim() ? ": " + S.project.trim() : ""), ""];
    if (S.client.trim()) L.push((en ? "Client" : "العميل") + ": " + S.client.trim());
    if (S.me.trim()) L.push((en ? "From" : "من") + ": " + S.me.trim());
    if (S.date) L.push((en ? "Date" : "التاريخ") + ": " + fd(S.date));
    function sec(h, v) { if (!String(v).trim()) return; L.push("", h); String(v).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { L.push((en ? "- " : "- ") + x); }); }
    sec(T.biz, S.biz); sec(T.aud, S.aud); sec(T.refs, S.refs); sec(T.win, S.win); sec(T.deliv, S.deliv);
    if (S.deadline.trim()) L.push("", T.deadline + ": " + (/^\d{4}-\d{2}-\d{2}$/.test(S.deadline.trim()) ? fd(S.deadline.trim()) : S.deadline.trim()));
    if (S.budget.trim()) L.push(T.budget + ": " + S.budget.trim());
    return L.join("\n");
  }
  function askText() {
    var L = [T.askBody(S.client.trim(), S.project.trim()).trimEnd()];
    T.qs.forEach(function (q, i) { L.push((i + 1) + ". " + q); });
    L.push("", en ? "Thank you." : "شكراً لك.");
    if (S.me.trim()) L.push("", S.me.trim());
    return L.join("\n");
  }
  var note = el("p", "pc-pn", "");
  function update() {
    out.textContent = "";
    if (!S.client.trim() && !S.project.trim()) { out.appendChild(el("p", "pc-pn", T.none)); return; }
    out.appendChild(el("h2", "", T.out));
    var pre = el("pre", "rv-m", briefText()); pre.setAttribute("dir", "auto"); out.appendChild(pre);
    var row = el("div", "pc-row");
    var cb = el("button", "pc-t", T.copy); cb.type = "button"; cb.setAttribute("data-l", T.copy);
    cb.onclick = function () { cp(pre.textContent, cb, T.copied); };
    var pb = el("button", "pc-t", T.print); pb.type = "button";
    pb.onclick = function () {
      var w = window.open("", "_blank"); if (!w) return;
      var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
      var body = briefText().split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("");
      w.document.write("<!doctype html><html dir='" + (en ? "ltr" : "rtl") + "' lang='" + (en ? "en" : "ar") + "'><head><meta charset='utf-8'><title>" + T.title + "</title><style>body{font:14px/1.8 system-ui,'Segoe UI',Arial;padding:36px;color:#111;max-width:640px}p{margin:0 0 4px}</style></head><body>" + body + "</body></html>");
      w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (e) {} }, 300);
    };
    row.appendChild(cb); row.appendChild(pb);
    if (window.BZP && BZP.sendData) {
      var qb = el("button", "pc-t", T.toQuote); qb.type = "button";
      qb.onclick = function () {
        var lines = String(S.deliv).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 30);
        if (!lines.length) { note.textContent = T.toQuoteNeed; return; }
        BZP.sendData("quote-link", { t: "brief", f: S.me.trim(), c: S.client.trim(), p: S.project.trim(), u: "SAR", i: lines });
      };
      row.appendChild(qb);
    }
    out.appendChild(row);
    note.textContent = "";
    out.appendChild(note);
    out.appendChild(el("h2", "", T.askH));
    var pre2 = el("pre", "rv-m", askText()); pre2.setAttribute("dir", "auto"); out.appendChild(pre2);
    var ab = el("button", "pc-t", T.ask); ab.type = "button"; ab.setAttribute("data-l", T.ask);
    ab.onclick = function () { cp(pre2.textContent, ab, T.asked); };
    /* the questions are the first thing he sends a new client, so they go out from here rather
       than through a copy and a paste into another window */
    var mail = el("a", "pc-t", T.sendAsk);
    mail.href = "mailto:" + (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.cem.trim()) ? S.cem.trim() : "") +
      "?subject=" + encodeURIComponent(T.title + (S.project.trim() ? " - " + S.project.trim() : "")) +
      "&body=" + encodeURIComponent(askText());
    mail.style.textDecoration = "none";
    var askRow = el("div", "pc-row"); askRow.appendChild(ab); askRow.appendChild(mail);
    out.appendChild(askRow);
    var tip = el("p", "pc-pn", T.rel + " "); var a = el("a", "", T.rel.split(":")[1] ? T.rel.split(":")[1].trim() : ""); a.href = T.href; tip.textContent = T.rel.split(":")[0] + ": "; tip.appendChild(a); out.appendChild(tip);
    out.appendChild(el("p", "pc-pn", T.priv));
  }
  update();
  /* a project picked in the studio arrives here as the client and the project, so the
     brief never starts from a retyped name */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || (rec.t !== "client" && rec.t !== "brief")) return;
    var put = function (label, val) {
      if (!val) return;
      var ls = root.querySelectorAll("label.ql-f");
      for (var i = 0; i < ls.length; i++) {
        var sp = ls[i].querySelector("span"), inp = ls[i].querySelector("input,textarea");
        if (sp && inp && sp.textContent === label) { inp.value = val; inp.dispatchEvent(new Event("input", { bubbles: true })); return; }
      }
    };
    put(T.client, rec.c);
    put(T.project, rec.p);
    put(T.me, rec.f || "");
    put(T.cem, rec.em || "");
  });
})();
