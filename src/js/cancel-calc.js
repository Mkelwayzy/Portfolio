(function () {
  var root = document.getElementById("cx"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    s1: "The project", client: "Client name (optional)", project: "Project name (optional)", price: "Project price", cur: "Currency",
    s2: "What happened", dep: "Deposit already received", work: "Share of the work delivered %", kill: "Cancellation fee % (of the project price)", costs: "Your costs already paid (optional)", costsRow: "Your costs already paid (not in the total)",
    s3: "The numbers", workV: "Value of the work delivered", killV: "Cancellation fee", ofPrice: "of the project price", owed: "Total owed to you", depV: "Deposit received", bal: "Still due", refund: "To refund",
    none: "Enter the project price to see the numbers.",
    warnOver: "The total owed is more than the project price. Check the two percentages: they should not add up to more than 100% unless that is what your agreement says.",
    warnNeg: "The deposit covers the whole amount, so there is nothing more to collect.",
    msgH: "The message to the client", copy: "Copy the message", copied: "Copied", toAgr: "Put these terms in the agreement",
    msg: function (c, p, w, k, owed, dep, bal, cur, refund, kp) {
      var g = c ? " " + c : "";
      return "Hi" + g + ",\n\nSince" + (p ? " " + p : " the project") + " is stopping here, this is where the numbers land. The work delivered so far comes to " + w + ", and the cancellation fee we agreed, " + kp + "% of the project price, comes to " + k + ", so the total for the work up to today is " + owed + ". You have paid " + dep + ", so " + (refund ? "there is " + bal + " to refund to you" : "there is " + bal + " still due") + ".\n\nIf that matches your side, I will send the files delivered so far and close the project. Tell me if you read it differently.";
    },
    tip: "Tip: put the cancellation terms in the agreement before the project starts, with the same percentages you use here. Then this message is not a negotiation, it is the clause.",
    href: "/en/agreement/", rel: "Put the clause in the agreement",
    priv: "Computed in your browser. Nothing is uploaded and no account is needed."
  } : {
    s1: "المشروع", client: "اسم العميل (اختياري)", project: "اسم المشروع (اختياري)", price: "سعر المشروع", cur: "العملة",
    s2: "إيه اللي حصل", dep: "العربون المستلم", work: "نسبة الشغل المسلَّم %", kill: "نسبة غرامة الإلغاء % (من سعر المشروع)", costs: "تكاليف دفعتها بالفعل (اختياري)", costsRow: "تكاليف دفعتها بالفعل (مش داخل في الإجمالي)",
    s3: "الأرقام", workV: "قيمة الشغل المسلَّم", killV: "غرامة الإلغاء", ofPrice: "من سعر المشروع", owed: "إجمالي المستحق لك", depV: "العربون المستلم", bal: "الباقي لك", refund: "المطلوب رده",
    none: "اكتب سعر المشروع لتظهر الأرقام.",
    warnOver: "الإجمالي المستحق أكبر من سعر المشروع. راجع النسبتين: مجموعهما مش المفروض يعدّي 100% إلا لو ده اللي مكتوب في اتفاقك.",
    warnNeg: "العربون بيغطي المبلغ كله، فمفيش باقي تحصّله.",
    msgH: "الرسالة للعميل", copy: "انسخ الرسالة", copied: "تم النسخ", toAgr: "حط الشروط دي في الاتفاق",
    msg: function (c, p, w, k, owed, dep, bal, cur, refund, kp) {
      var g = c ? " " + c : "";
      return "أهلاً" + g + "،\n\nبما إن" + (p ? " مشروع " + p : " المشروع") + " واقف هنا، دي الأرقام النهائية. الشغل اللي اتسلّم لحد دلوقتي = " + w + "، وغرامة الإلغاء المتفق عليها (" + kp + "% من سعر المشروع) = " + k + "، فيبقى إجمالي المستحق عن الشغل لحد النهارده " + owed + ". أنت دفعت " + dep + "، فيبقى " + (refund ? "المطلوب أرده لك " + bal : "الباقي ليّا " + bal) + ".\n\nلو ده مطابق للي عندك، هبعت لك الملفات اللي اتسلّمت وأقفل المشروع. قول لي لو شايفها بشكل تاني.";
    },
    tip: "نصيحة: اكتب شروط الإلغاء في الاتفاق قبل ما المشروع يبدأ، وبنفس النسب اللي بتستخدمها هنا. ساعتها الرسالة دي مش تفاوض، دي بند متفق عليه.",
    href: "/agreement/", rel: "حط البند في الاتفاق",
    priv: "الحساب في متصفحك فقط. لا رفع بيانات ولا حساب مطلوب."
  };
  var S = { client: "", project: "", price: "", cur: "SAR", dep: "", work: "50", kill: "50", costs: "" };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function n(v) { var x = parseFloat(String(v).replace(/,/g, ".")); return isFinite(x) && x > 0 ? x : 0; }
  function f(x) { return (Math.round(x * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function amt(x, cur) { return "\u2066" + f(x) + " " + cur + "\u2069"; }
  function cur() { return (String(S.cur).trim() || "SAR").slice(0, 8); }
  function calc() {
    var price = n(S.price), work = Math.min(100, n(S.work)), kill = Math.min(200, n(S.kill));
    var workV = price * work / 100, killV = price * kill / 100, owed = workV + killV, dep = n(S.dep);
    return { price: price, work: work, kill: kill, workV: workV, killV: killV, owed: owed, dep: dep, bal: Math.abs(owed - dep), over: owed > price + 0.005, refund: dep > owed + 0.005, short: dep >= owed - 0.005 };
  }

  var box = el("div", "pc-c"), out = el("div", "pc-c"); out.setAttribute("aria-live", "polite");
  function field(label, key, type) {
    var w = el("label", "ql-f"); w.appendChild(el("span", "", label));
    var i = document.createElement("input"); i.type = type; i.value = S[key];
    if (type === "number") { i.setAttribute("inputmode", "decimal"); i.min = "0"; i.step = "any"; }
    i.maxLength = 60;
    i.addEventListener("input", function () { S[key] = i.value; update(); });
    i.addEventListener("change", function () { S[key] = i.value; update(); });
    w.appendChild(i); return w;
  }
  var g1 = el("div", "mg-in"); g1.appendChild(field(T.client, "client", "text")); g1.appendChild(field(T.project, "project", "text"));
  g1.appendChild(field(T.price, "price", "number")); g1.appendChild(field(T.cur, "cur", "text"));
  box.appendChild(el("h2", "", T.s1)); box.appendChild(g1);
  var g2 = el("div", "mg-in"); g2.appendChild(field(T.dep, "dep", "number")); g2.appendChild(field(T.work, "work", "number"));
  g2.appendChild(field(T.kill, "kill", "number")); g2.appendChild(field(T.costs, "costs", "number"));
  box.appendChild(el("h2", "", T.s2)); box.appendChild(g2);
  var tp = el("p", "pc-pn", T.tip + " "), a = el("a", "", T.rel); a.href = (en ? "/en" : "") + T.href; tp.appendChild(a); box.appendChild(tp);
  box.appendChild(el("p", "pc-pn", T.priv));
  root.appendChild(box); root.appendChild(out);

  function update() {
    out.textContent = ""; var c = calc(), C = cur();
    if (!(c.price > 0)) { out.appendChild(el("p", "pc-pn", T.none)); return; }
    out.appendChild(el("h2", "", T.s3));
    var rows = [[T.workV + " (" + f(c.work) + "% " + T.ofPrice + ")", amt(c.workV, C)], [T.killV + " (" + f(c.kill) + "% " + T.ofPrice + ")", amt(c.killV, C)], [T.owed, amt(c.owed, C)], [T.depV, amt(c.dep, C)]];
    if (n(S.costs) > 0) rows.push([T.costsRow, amt(n(S.costs), C)]);
    rows.forEach(function (x, i) { var w = el("div", "rv-n" + (i === 2 ? "" : " over")); w.appendChild(el("div", "pc-pn", x[0])); w.appendChild(el("div", "", x[1])); out.appendChild(w); });
    var bal = el("div", "rv-n"); bal.appendChild(el("div", "pc-pn", c.refund ? T.refund : T.bal)); bal.appendChild(el("div", "", amt(c.bal, C))); out.appendChild(bal);
    if (c.over) out.appendChild(el("p", "mg-msg bad", T.warnOver));
    else if (c.short && !c.refund) out.appendChild(el("p", "pc-pn", T.warnNeg));
    out.appendChild(el("h2", "", T.msgH));
    var pre = el("pre", "rv-m", T.msg(S.client.trim(), S.project.trim(), amt(c.workV, C), amt(c.killV, C), amt(c.owed, C), amt(c.dep, C), amt(c.bal, C), C, c.refund, f(c.kill)));
    out.appendChild(pre);
    var cb = el("button", "pc-t", T.copy); cb.type = "button";
    cb.onclick = function () {
      var done = function () { cb.textContent = T.copied; setTimeout(function () { cb.textContent = T.copy; }, 1500); };
      var txt = pre.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else { var t2 = el("textarea"); t2.value = txt; document.body.appendChild(t2); t2.select(); try { document.execCommand("copy"); } catch (e) {} t2.remove(); done(); }
    };
    out.appendChild(cb);
    /* the same percentages he just worked out go into the contract, so the two cannot disagree */
    if (window.BZP && BZP.sendData) {
      var ab = el("button", "pc-t", T.toAgr); ab.type = "button"; ab.style.marginTop = "10px";
      ab.onclick = function () {
        var depPct = c.price > 0 ? Math.round((n(S.dep) / c.price) * 1000) / 10 : "";
        BZP.sendData("agreement", { t: "cancel", c: S.client.trim(), p: S.project.trim(), price: c.price, u: C, kill: Math.round(c.kill), dep: depPct });
      };
      out.appendChild(ab);
    }
  }
  /* the agreement hands in the same numbers it will hold the client to */
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || rec.t !== "agr") return;
    if (rec.c) S.client = String(rec.c).slice(0, 60);
    if (rec.p) S.project = String(rec.p).slice(0, 60);
    if (Number(rec.price) > 0) S.price = String(Math.round(Number(rec.price) * 100) / 100);
    if (rec.u) S.cur = String(rec.u).slice(0, 8);
    if (Number(rec.kill) > 0) S.kill = String(Math.round(Number(rec.kill)));
    if (Number(rec.dep) > 0) S.dep = String(Math.round(Number(rec.dep) * 100) / 100);
    var ins = box.querySelectorAll("input"), keys = ["client", "project", "price", "cur", "dep", "work", "kill", "costs"];
    keys.forEach(function (k, i) { if (ins[i]) ins[i].value = S[k]; });
    update();
  });
  update();
})();
