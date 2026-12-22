(function () {
  var root = document.getElementById("fu"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    client: "Client name", me: "Your name", project: "Project name", price: "Quote price", cur: "Currency", tone: "Tone", tones: ["Formal", "Friendly"], rh: "Your messages", copy: "Copy", copied: "Copied", fromSaved: "Start from a saved quote",
    days: ["After 2 days", "After 5 days", "After 10 days", "Polite close"], linkLbl: "Quote link (optional)", linkLine: "If it is easier, here it is again:", tip: "Tip: send one message per stage and wait for a reply. The tool only copies text, you send it yourself.", sample: "the project", cl: "there", sent: "Mark as sent", logged: "Logged", logH: "Quotes you have chased", logNone: "Nothing recorded yet. Copy a message and mark it as sent, and the quote appears here.", logNote: "Saved on this device only. No account, nothing is sent.", due: "ready for the next message", del: "Delete",
    stH: "Where each one stands", qH: "Waiting on you", qRep: "replied, waiting on you", qDue: "past the follow-up date", openQ: "Open the quote", stWait: "No reply", stRep: "Replied", stWon: "Won", stLost: "Lost", stHint: "One tap on a row records where it stands. Tap the same one again to clear it.", stOut: function (w, l) { return w + " won · " + l + " lost"; }
  } : {
    client: "اسم العميل", me: "اسمك", project: "اسم المشروع", price: "سعر العرض", cur: "العملة", tone: "النبرة", tones: ["رسمية", "ودية"], rh: "رسائلك", copy: "نسخ", copied: "تم النسخ", fromSaved: "ابدأ من عرض محفوظ",
    days: ["بعد يومين", "بعد 5 أيام", "بعد 10 أيام", "إغلاق لبق"], linkLbl: "رابط عرض السعر (اختياري)", linkLine: "لو حبيت تفتحه تاني:", tip: "نصيحة: أرسل رسالة واحدة لكل مرحلة وانتظر الرد. الأداة تنسخ النص فقط وأنت من يرسل.", sample: "المشروع", cl: "", sent: "سجّل إنك بعتّها", logged: "تم التسجيل", logH: "عروض تابعت فيها", logNone: "مفيش حاجة متسجلة. انسخ رسالة وسجّل إنك بعتّها، وهتلاقي العرض هنا.", logNote: "محفوظ على الجهاز ده فقط. بلا حساب، ومفيش أي إرسال.", due: "جاهز للرسالة الجاية", del: "حذف",
    stH: "كل عرض واقف فين", qH: "مستنيينك", qRep: "ردّوا ومستنيين ردّك", qDue: "عدّى معاد المتابعة", openQ: "افتح العرض", stWait: "من غير رد", stRep: "ردّ", stWon: "اتفقنا", stLost: "رفض", stHint: "دوسة واحدة على الصف بتسجل واقف فين، ودوسة تانية على نفس الاختيار بترجّعه.", stOut: function (w, l) { return w + " اتفقنا · " + l + " رفض"; }
  };
  var S = { client: "", me: "", project: "", price: "", cur: "SAR", tone: 0, qd: "", qx: "", link: "" };
  /* The tool used to leave no trace of what was chased. Each message he sends can be logged here,
     with the quote it belongs to, so the next nudge knows what already went out and when. */
  var LKEY = "mk_fu_log_v1", LOG = [];
  try { LOG = JSON.parse(localStorage.getItem(LKEY) || "[]"); if (!Array.isArray(LOG)) LOG = []; } catch (e) { LOG = []; }
  function saveLog() { try { localStorage.setItem(LKEY, JSON.stringify(LOG.slice(0, 300))); } catch (e) {} }
  function daysSince(t) { return Math.max(0, Math.floor((Date.now() - t) / 86400000)); }
  function isoOf(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function f(x) { var v = parseFloat(String(x).replace(",", ".")); return isFinite(v) && v > 0 ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : ""; }
  function fmtD(x) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x || "")); if (!m) return ""; var d = new Date(+m[1], +m[2] - 1, +m[3]); try { return d.toLocaleDateString(en ? "en-GB" : "ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function msgs() {
    var c = S.client.trim(), me = S.me.trim(), p = S.project.trim(), pr = f(S.price), cur = (S.cur || "").trim(), money = pr ? pr + " " + cur : "";
    var qd = fmtD(S.qd), qx = fmtD(S.qx), qxPast = !!(S.qx && S.qx < todayISO());
    var enQd = qd ? " on " + qd : "", arQd = qd ? " بتاريخ " + qd : "";
    var enQx = qx ? (qxPast ? " The quote's validity ended on " + qx + ", so I'd need to check the price again." : " The price holds until " + qx + ".") : "";
    var arQx = qx ? (qxPast ? " انتهت صلاحية العرض في " + qx + "، فسأحتاج لمراجعة السعر." : " السعر ساري حتى " + qx + ".") : "";
    var pj = p || T.sample, F = S.tone === 1, sign = me ? "\n" + me : "";
    /* A follow-up that does not carry the link again makes the client go hunting for the first message. */
    var lk = String(S.link || "").trim(), linkLine = lk ? "\n\n" + T.linkLine + " " + lk : "";
    if (en) {
      var hi = F ? "Hi " + (c || "there") + "," : "Dear " + (c || "Sir/Madam") + ",", q = money ? " (" + money + ")" : "";
      return [
        hi + "\n\nI hope you're doing well. I wanted to follow up on the quote I sent" + enQd + " for " + pj + q + ". Did you get a chance to look at it? I'm happy to answer any question." + linkLine + (F ? "\n\nThanks!" : "\n\nBest regards,") + sign,
        hi + "\n\nJust a gentle reminder about the quote for " + pj + q + ". If something needs adjusting, such as scope, timing or budget, tell me and I'll see what I can do. If it's easier, we can talk for 10 minutes." + enQx + linkLine + (F ? "\n\nThanks!" : "\n\nBest regards,") + sign,
        hi + "\n\nI'm checking in one more time on " + pj + q + ". I'm planning my schedule for the coming weeks and want to know if I should keep a slot for you. A quick yes, no or not now helps a lot." + linkLine + (F ? "\n\nThanks!" : "\n\nBest regards,") + sign,
        hi + "\n\nI haven't heard back, so I'll assume the timing isn't right for " + pj + " and I'll close the quote for now. If things change, message me anytime and we'll pick it up. Wishing you all the best with it." + linkLine + (F ? "\n\nTake care!" : "\n\nKind regards,") + sign
      ];
    }
    var q2 = money ? " (" + money + ")" : "", sign2 = me ? "\n" + me : "";
    if (F) {
      /* Friendly: Egyptian colloquial, the way he actually writes to a client he knows. */
      var h2 = ("أهلاً " + (c || "") + "،").replace(/\s+،/, "،"), end = "\n\nتسلم!";
      return [
        h2 + "\n\nأتمنى تكون بخير. حبيت أتابع معاك بخصوص عرض السعر اللي بعتهولك" + arQd + " عن " + pj + q2 + ". هل قدرت تشوفه؟ وأنا جاهز لأي سؤال." + linkLine + end + sign2,
        h2 + "\n\nتذكير بسيط بعرض سعر " + pj + q2 + ". لو في أي حاجة محتاجة تتعدل، زي النطاق أو الموعد أو الميزانية، قولّي وأشوف إيه الممكن. ولو أسهل نتكلم عشر دقايق، أنا موجود." + arQx + linkLine + end + sign2,
        h2 + "\n\nباطمّن عليك مرة أخيرة بخصوص " + pj + q2 + ". بنظّم جدولي للأسابيع الجاية وعايز أعرف لو أحجز لك مكان. كلمة سريعة، آه أو لأ أو مش دلوقتي، هتفيدني جداً." + linkLine + end + sign2,
        h2 + "\n\nلسه ماوصلنيش رد، فهفترض إن التوقيت مش مناسب بخصوص " + pj + " وهقفل العرض مؤقتاً. لو الظروف اتغيرت كلمني في أي وقت ونكمل من عند ما وقفنا. بتمنالك التوفيق." + linkLine + "\n\nتسلم!" + sign2
      ];
    }
    /* Formal: standard Arabic, for a company or a client he has not met. */
    var hf = "السلام عليكم" + (c ? " أستاذ/ة " + c : "") + "،", ef = "\n\nمع خالص التحية،";
    return [
      hf + "\n\nأرجو أن تكون بخير. أتابع معكم بخصوص عرض السعر الذي أرسلته" + arQd + " عن " + pj + q2 + ". هل تمكنتم من الاطلاع عليه؟ وأنا على استعداد للإجابة عن أي سؤال." + linkLine + ef + sign2,
      hf + "\n\nتذكير ودّي بعرض سعر " + pj + q2 + ". إن كان هناك ما يحتاج إلى تعديل، سواء في النطاق أو الموعد أو الميزانية، فأخبروني وسأرى ما يمكن عمله. وإن كان أسهل، يمكننا التحدث عشر دقائق." + arQx + linkLine + ef + sign2,
      hf + "\n\nأتأكد معكم مرة أخيرة بخصوص " + pj + q2 + ". أنظّم جدولي للأسابيع القادمة وأودّ معرفة إن كان عليّ حجز مكان لكم. ردّ سريع بنعم أو لا أو ليس الآن يساعدني كثيراً." + linkLine + ef + sign2,
      hf + "\n\nلم يصلني ردّ، لذا سأفترض أن التوقيت غير مناسب بخصوص " + pj + " وسأغلق العرض مؤقتاً. إن تغيّرت الظروف راسلوني في أي وقت ونكمل من حيث توقفنا. أتمنى لكم التوفيق." + linkLine + ef + sign2
    ];
  }
  var box = el("div", "pc-c"), res = el("div");
  var INP = {};
  function field(label, key, type) { var w = el("label", "ql-f"); w.appendChild(el("span", "", label)); var i = el("input"); i.type = type; if (type === "number") { i.setAttribute("inputmode", "decimal"); i.step = "any"; i.min = "0"; } i.value = S[key]; i.maxLength = 60; i.oninput = function () { S[key] = i.value; update(); }; INP[key] = i; w.appendChild(i); return w; }
  function cp(t, b) { var done = function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else { var ta = el("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); } }
  function update() {
    if (typeof note === "function") note();
    res.textContent = ""; msgs().forEach(function (m, i) {
      var w = el("div", "fu-m"); w.appendChild(el("h3", "", T.days[i])); var pre = el("pre", "", m); pre.setAttribute("dir", "auto"); w.appendChild(pre);
      var b = el("button", "pc-t", T.copy); b.type = "button"; b.onclick = function () { cp(pre.textContent, b); }; w.appendChild(b);
      var sb = el("button", "pc-t", T.sent); sb.type = "button"; sb.style.marginInlineStart = "8px";
      sb.onclick = function () { markSent(i); sb.textContent = T.logged; setTimeout(function () { sb.textContent = T.sent; }, 1600); };
      w.appendChild(sb); res.appendChild(w);
    });
  }
  var g = el("div", "mg-in"); [["client", "text"], ["me", "text"], ["project", "text"], ["price", "number"], ["cur", "text"]].forEach(function (k) { g.appendChild(field(T[k[0]], k[0], k[1])); });
  var linkF = field(T.linkLbl, "link", "text"); g.appendChild(linkF);
  box.appendChild(g);
  var qs = []; try { qs = JSON.parse(localStorage.getItem("mk-pricing-quotes-v1") || "[]"); } catch (e) {}
  qs = qs.filter(function (q) { return q && (q.client || q.project) && q.price; }).slice(0, 4);
  if (qs.length) {
    box.appendChild(el("h2", "", T.fromSaved));
    var qrow = el("div", "fu-q");
    qs.forEach(function (q) {
      var b = el("button", "pc-t", (q.project || q.client) + " · " + q.price); b.type = "button";
      b.onclick = function () {
        S.client = q.client || ""; S.project = q.project || "";
        var m = String(q.price).match(/\d[\d,.]*/g) || [];
        if (m.length) S.price = String(parseFloat(m[0].replace(/,/g, "")));
        var cm = String(q.price).match(/USD|EGP|EUR|SAR|AED|GBP|ج\.م|جنيه|دولار|ريال/);
        if (cm) S.cur = cm[0];
        Object.keys(INP).forEach(function (k) { INP[k].value = S[k]; });
        update();
      };
      qrow.appendChild(b);
    });
    box.appendChild(qrow);
  } box.appendChild(el("h2", "", T.tone));
  var seg = el("div", "pc-seg"); T.tones.forEach(function (t, i) { var b = el("button", "", t); b.type = "button"; b.setAttribute("aria-pressed", i === S.tone ? "true" : "false"); b.onclick = function () { S.tone = i; [].forEach.call(seg.children, function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); }); update(); }; seg.appendChild(b); });
  box.appendChild(seg); box.appendChild(el("p", "pc-pn", T.tip));
  var noteEl = el("p", "pc-pn", ""); noteEl.style.fontWeight = "600"; box.appendChild(noteEl);
  box.appendChild(el("h2", "", T.rh)); box.appendChild(res);
  var logBox = el("div", "pc-c"); root.appendChild(box); root.appendChild(logBox);
  function note() {
    var d = fmtD(S.qd), x = fmtD(S.qx);
    if (!d && !x) { noteEl.textContent = ""; noteEl.style.display = "none"; return; }
    noteEl.style.display = "";
    noteEl.textContent = en ? ("Quote dated " + (d || "-") + (x ? " · valid until " + x : "")) : ("عرض سعر بتاريخ " + (d || "-") + (x ? " · ساري حتى " + x : ""));
  }
  function markSent(stage) {
    var key = (S.client.trim() + "|" + S.project.trim()).toLowerCase();
    /* the document a reply belongs to travels with the row, so the answer and the quote it answered stay together */
    var prev = null;
    LOG.forEach(function (r) { if (!prev && (String(r.c) + "|" + String(r.p)).toLowerCase() === key && r.stage === stage) prev = r; });
    var link = String(S.link || "").trim().slice(0, 900) || (prev && prev.u) || "";
    /* a quote that was won or lost is history, not a draft: sending a new quote for the same client
       and project must not erase the one they said no to, or he loses what he offered and when */
    LOG = LOG.filter(function (r) {
      if ((String(r.c) + "|" + String(r.p)).toLowerCase() !== key || r.stage !== stage) return true;
      return r.st === 2 || r.st === 3;
    });
    LOG.unshift({ id: "f" + Date.now(), c: S.client.trim(), p: S.project.trim(), price: S.price, cur: S.cur, qd: S.qd, qx: S.qx, stage: stage, at: Date.now(), u: link });
    saveLog(); renderLog();
  }
  function renderLog() {
    logBox.textContent = "";
    logBox.appendChild(el("h2", "", T.logH));
    if (LOG.length) logBox.appendChild(el("p", "pc-pn", T.stHint));
    if (!LOG.length) { logBox.appendChild(el("p", "pc-pn", T.logNone)); logBox.appendChild(el("p", "pc-pn", T.logNote)); return; }
    var ul = el("ul", "rc-list");
    /* the queue answers one question: what needs him first tomorrow morning */
    var nWait = 0, nDue = 0;
    LOG.forEach(function (r) {
      if (r.st === 1) nWait++;
      else if (r.st !== 2 && r.st !== 3 && r.stage < 3 && daysSince(r.at) >= 5) nDue++;
    });
    if (nWait || nDue) {
      var qp = el("p", "pc-pn fu-q");
      qp.style.fontWeight = "600";
      qp.textContent = [nWait ? nWait + " " + T.qRep : "", nDue ? nDue + " " + T.qDue : ""].filter(Boolean).join(" · ");
      logBox.appendChild(qp);
    }
    /* replied and unanswered first, then the ones past their date, then the rest; closed ones last */
    function rank(r) { if (r.st === 1) return 0; if (r.st === 2 || r.st === 3) return 3; if (r.stage < 3 && daysSince(r.at) >= 5) return 1; return 2; }
    LOG = LOG.slice().sort(function (a, b) { return rank(a) - rank(b) || (b.at || 0) - (a.at || 0); });
    /* the state is kept on the log row only: the quote's own figures are never touched here */
    var nRep = 0, nWon = 0, nLost = 0;
    LOG.forEach(function (r) { if (r.st === 1) nRep++; else if (r.st === 2) nWon++; else if (r.st === 3) nLost++; });
    /* outcomes only: the queue above already says who is waiting, so this line never repeats it */
    if (nWon || nLost) logBox.appendChild(el("p", "pc-pn", T.stOut(nWon, nLost)));
    LOG.slice(0, 40).forEach(function (r) {
      /* an amount is one left-to-right unit, or the currency jumps in front of the number in Arabic */
      var li = el("li"), money = f(r.price) ? (en ? f(r.price) + " " + r.cur : "\u2066" + f(r.price) + " " + r.cur + "\u2069") : "";
      var line = [(r.c || r.p || "-"), (r.c && r.p ? r.p : ""), money, T.days[r.stage] || "", fmtD(isoOf(r.at))].filter(Boolean).join(" · ");
      li.appendChild(el("span", "", line));
      /* only a link this site could have made is ever drawn, so a tampered row cannot point anywhere else */
      var ql = String(r.u || "").trim();
      if (ql && (/^https?:\/\//i.test(ql) || ql.charAt(0) === "/") && ql.indexOf('"') === -1 && ql.indexOf("<") === -1) {
        var qa = el("a", "pc-lnk rc-open", T.openQ); qa.href = ql; qa.target = "_blank"; qa.rel = "noopener";
        qa.style.marginInlineStart = "10px";
        li.appendChild(qa);
      }
      if (r.stage < 3 && daysSince(r.at) >= 5) li.appendChild(el("span", "mg-neg", " · " + T.due));
      var stb = el("span", "rc-st");
      [[1, T.stRep], [2, T.stWon], [3, T.stLost]].forEach(function (pair, k) {
        var sb = el("button", "pc-lnk rc-stb", pair[1]); sb.type = "button";
        sb.style.marginInlineStart = k ? "12px" : "0";
        var on = r.st === pair[0];
        sb.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) sb.style.fontWeight = "700";
        sb.onclick = function () { r.st = on ? 0 : pair[0]; saveLog(); renderLog(); };
        stb.appendChild(sb);
      });
      li.appendChild(stb);
      var acts = el("span", "rc-acts"), del = el("button", "", T.del); del.type = "button";
      del.onclick = function () { LOG = LOG.filter(function (x) { return x.id !== r.id; }); saveLog(); renderLog(); };
      acts.appendChild(del); li.appendChild(acts); ul.appendChild(li);
    });
    logBox.appendChild(ul); logBox.appendChild(el("p", "pc-pn", T.logNote));
  }
  update(); renderLog();
  if (window.BZP && BZP.takeData) BZP.takeData().then(function (rec) {
    if (!rec || (rec.t !== "follow" && rec.t !== "quote" && rec.t !== "client")) return;
    if (rec.f) S.me = String(rec.f).slice(0, 60);
    if (rec.c) S.client = rec.c;
    var pj = rec.p || rec.title; if (pj) S.project = String(pj).slice(0, 60);
    if (rec.price !== "" && rec.price != null && isFinite(Number(rec.price)) && Number(rec.price) > 0) S.price = String(Number(rec.price));
    var cu = rec.u || rec.cur; if (cu) S.cur = String(cu).slice(0, 8);
    if (rec.d) S.qd = String(rec.d); if (rec.x) S.qx = String(rec.x);
    if (rec.url) S.link = String(rec.url).slice(0, 600);
    Object.keys(INP).forEach(function (k) { INP[k].value = S[k]; });
    update();
  });
})();
