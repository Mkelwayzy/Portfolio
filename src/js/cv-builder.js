/* CV builder: runs fully in the browser. No data leaves the device. */
(function () {
  "use strict";
  var root = document.getElementById("cvb");
  if (!root) return;
  var UI = root.getAttribute("data-ui") === "ar" ? "ar" : "en";
  var PW = 595.28, PH = 841.89, MUT = "#5f6368", MIN_SC = 0.8;
  var KEY = "mk-cvb-data-v1", KSAVE = "mk-cvb-save-v1";

  /* ---------- text ---------- */
  var I18N = {
    ar: {
      tpl: "القالب", tpls: { classic: "كلاسيك", modern: "مودرن", compact: "مضغوط" }, cvl: "لغة السيرة", cvls: { ar: "العربية", en: "الإنجليزية" }, color: "اللون",
      sample: "تحميل مثال", clear: "مسح كل البيانات", save: "احفظ بياناتي في هذا المتصفح فقط", saveNote: "الحفظ اختياري ويبقى على جهازك. لا يُرسل شيء إلى أي خادم.",
      edit: "التعديل", prev: "المعاينة", pdf: "تحميل PDF", docx: "تحميل Word", fit1: "تتسع في صفحة A4 واحدة", fitN: "أطول من صفحة واحدة، اختصر النص لتتسع في صفحة", zoom: "تكبير المعاينة", building: "جارٍ التجهيز...", err: "تعذر إنشاء الملف. حدّث الصفحة وجرّب مرة أخرى.",
      sampleNote: "هذه بيانات مثال. استبدلها ببياناتك أو امسحها.", cleared: "تم مسح البيانات.",
      s: { p: "البيانات الشخصية", sum: "الملخص المهني", exp: "الخبرة العملية", edu: "التعليم", skills: "المهارات", langs: "اللغات", courses: "الدورات والشهادات" },
      f: { name: "الاسم الكامل", title: "المسمى الوظيفي", email: "البريد الإلكتروني", phone: "الهاتف", loc: "المدينة والدولة", link: "رابط (لينكدإن أو موقع)", sum: "ثلاثة أسطر على الأكثر: مجالك وخبرتك وأقوى إنجاز لك.", role: "المسمى الوظيفي", org: "الشركة", eloc: "المدينة", from: "من", to: "إلى (أو الآن)", bul: "الإنجازات، كل سطر نقطة", deg: "الدرجة والتخصص", uni: "الجامعة", skills: "افصل بين المهارات بفاصلة أو بسطر جديد", ln: "اللغة", lv: "المستوى", cn: "اسم الدورة أو الشهادة", co: "الجهة", cy: "السنة" },
      add: { exp: "إضافة خبرة", edu: "إضافة تعليم", langs: "إضافة لغة", courses: "إضافة دورة" }, rm: "حذف", up: "أعلى", dn: "أسفل", item: "عنصر"
    },
    en: {
      tpl: "Template", tpls: { classic: "Classic", modern: "Modern", compact: "Compact" }, cvl: "CV language", cvls: { ar: "Arabic", en: "English" }, color: "Color",
      sample: "Load sample", clear: "Clear all data", save: "Save my data in this browser only", saveNote: "Saving is optional and stays on your device. Nothing is sent to any server.",
      edit: "Edit", prev: "Preview", pdf: "Download PDF", docx: "Download Word", fit1: "Fits on one A4 page", fitN: "Longer than one page, shorten the text to fit one page", zoom: "Zoom preview", building: "Preparing...", err: "Could not create the file. Reload the page and try again.",
      sampleNote: "This is sample data. Replace it with yours or clear it.", cleared: "Data cleared.",
      s: { p: "Personal details", sum: "Professional summary", exp: "Work experience", edu: "Education", skills: "Skills", langs: "Languages", courses: "Courses and certificates" },
      f: { name: "Full name", title: "Job title", email: "Email", phone: "Phone", loc: "City and country", link: "Link (LinkedIn or website)", sum: "Three lines at most: your field, your experience and your strongest result.", role: "Job title", org: "Company", eloc: "City", from: "From", to: "To (or Present)", bul: "Achievements, one bullet per line", deg: "Degree and major", uni: "University", skills: "Separate skills with a comma or a new line", ln: "Language", lv: "Level", cn: "Course or certificate", co: "Issuer", cy: "Year" },
      add: { exp: "Add experience", edu: "Add education", langs: "Add language", courses: "Add course" }, rm: "Remove", up: "Up", dn: "Down", item: "Item"
    }
  };
  var T_ = I18N[UI];
  var HEAD = {
    ar: { sum: "الملخص المهني", exp: "الخبرة العملية", edu: "التعليم", skills: "المهارات", langs: "اللغات", courses: "الدورات والشهادات", contact: "التواصل" },
    en: { sum: "Professional Summary", exp: "Work Experience", edu: "Education", skills: "Skills", langs: "Languages", courses: "Courses and Certificates", contact: "Contact" }
  };
  var SAMPLE = {
    ar: {
      p: { name: "أحمد محمود السيد", title: "مدير تسويق رقمي", email: "ahmed.elsayed@example.com", phone: "+20 100 123 4567", loc: "القاهرة، مصر", link: "linkedin.com/in/ahmed-elsayed" },
      summary: "مدير تسويق رقمي بخبرة ثماني سنوات في إدارة الحملات الإعلانية وبناء خطط النمو لعلامات تجارية في مصر والخليج. رفعت عائد الإنفاق الإعلاني بنسبة 30% وخفضت تكلفة اكتساب العميل بنسبة 22% خلال عامين.",
      exp: [
        { role: "مدير التسويق الرقمي", org: "شركة النيل للتجارة", loc: "القاهرة", from: "يناير 2021", to: "الآن", bul: "قدت فريقاً من ستة أفراد وأدرت ميزانية إعلانية شهرية على Meta Ads وGoogle Ads.\nرفعت المبيعات من القناة الإلكترونية بنسبة 45% في اثني عشر شهراً.\nبنيت لوحة متابعة أسبوعية بـ Google Analytics قلّصت وقت إعداد التقارير إلى النصف." },
        { role: "أخصائي تسويق إلكتروني", org: "وكالة إبداع", loc: "الإسكندرية", from: "يونيو 2017", to: "ديسمبر 2020", bul: "أدرت حملات لأكثر من عشرين عميلاً في قطاعات التجزئة والعقارات والتعليم.\nحسّنت ترتيب مواقع العملاء في نتائج البحث وضاعفت الزيارات العضوية." }
      ],
      edu: [{ deg: "بكالوريوس إدارة الأعمال، تخصص تسويق", org: "جامعة القاهرة", from: "2012", to: "2016" }],
      skills: "تخطيط الحملات، تحليل البيانات، تحسين محركات البحث SEO، إدارة الفرق، Google Analytics، Meta Ads، Excel",
      langs: [{ n: "العربية", l: "لغة أم" }, { n: "الإنجليزية", l: "جيد جداً" }],
      courses: [{ n: "Google Analytics Certification", org: "Google", y: "2023" }, { n: "دبلومة التسويق الرقمي", org: "الجامعة الأمريكية بالقاهرة", y: "2019" }]
    },
    en: {
      p: { name: "Sara Hassan", title: "Digital Marketing Manager", email: "sara.hassan@example.com", phone: "+20 100 123 4567", loc: "Cairo, Egypt", link: "linkedin.com/in/sara-hassan" },
      summary: "Digital marketing manager with eight years of experience running paid campaigns and building growth plans for brands in Egypt and the Gulf. Raised return on ad spend by 30% and cut customer acquisition cost by 22% in two years.",
      exp: [
        { role: "Digital Marketing Manager", org: "Nile Trading Co.", loc: "Cairo", from: "Jan 2021", to: "Present", bul: "Led a team of six and managed the monthly ad budget across Meta Ads and Google Ads.\nGrew online sales by 45% in twelve months.\nBuilt a weekly Google Analytics dashboard that cut reporting time in half." },
        { role: "Online Marketing Specialist", org: "Ibdaa Agency", loc: "Alexandria", from: "Jun 2017", to: "Dec 2020", bul: "Ran campaigns for more than twenty clients in retail, real estate and education.\nImproved client rankings in search results and doubled organic visits." }
      ],
      edu: [{ deg: "BA Business Administration, Marketing", org: "Cairo University", from: "2012", to: "2016" }],
      skills: "Campaign planning, Data analysis, SEO, Team leadership, Google Analytics, Meta Ads, Excel",
      langs: [{ n: "Arabic", l: "Native" }, { n: "English", l: "Very good" }],
      courses: [{ n: "Google Analytics Certification", org: "Google", y: "2023" }, { n: "Digital Marketing Diploma", org: "American University in Cairo", y: "2019" }]
    }
  };
  var TPL = {
    classic: { m: 42, mb: 40, base: 10, ac: "#111214" },
    modern: { m: 34, mb: 34, base: 9.8, ac: "#0f6b66", side: 196 },
    compact: { m: 34, mb: 32, base: 9, ac: "#1f3a8a" }
  };
  var SW = ["#111214", "#0f6b66", "#1f3a8a", "#8b1e3f", "#166534"];

  /* ---------- state ---------- */
  var S, dirty = false, saveOn = false;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh(cl) { var s = clone(SAMPLE[cl]); s.cl = cl; s.tpl = "classic"; s.accent = TPL.classic.ac; s.accentCustom = false; return s; }
  function empty(cl, tpl, accent, custom) { return { cl: cl, tpl: tpl, accent: accent, accentCustom: custom, p: { name: "", title: "", email: "", phone: "", loc: "", link: "" }, summary: "", exp: [{ role: "", org: "", loc: "", from: "", to: "", bul: "" }], edu: [{ deg: "", org: "", from: "", to: "" }], skills: "", langs: [{ n: "", l: "" }], courses: [{ n: "", org: "", y: "" }] }; }
  try { saveOn = localStorage.getItem(KSAVE) === "1"; if (saveOn) { var raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); dirty = true; } } } catch (e) {}
  if (!S || !S.p || !S.exp) { S = fresh(UI); dirty = false; }

  /* ---------- bidi runs (shared by preview, PDF and DOCX) ---------- */
  var RR = /[\u0590-\u05FF\u0600-\u065F\u066A-\u06FF\u0700-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  var LL = /[A-Za-z0-9\u00C0-\u024F\u0660-\u0669\u06F0-\u06F9]/;
  function logicalRuns(s, baseR) {
    var ch = Array.from(String(s)), ty = ch.map(function (c, i) {
      if (RR.test(c)) return "R";
      if (LL.test(c)) return "L";
      if ((c === "+" || c === "#") && ch[i + 1] && LL.test(ch[i + 1])) return "L";
      if (c === "%" && ch[i - 1] && LL.test(ch[i - 1])) return "L";
      return "N";
    }), base = baseR ? "R" : "L", i = 0, n = ch.length;
    while (i < n) {
      if (ty[i] !== "N") { i++; continue; }
      var j = i; while (j < n && ty[j] === "N") j++;
      var p = i > 0 ? ty[i - 1] : base, q = j < n ? ty[j] : base, r = p === q ? p : base;
      for (var k = i; k < j; k++) ty[k] = r;
      i = j;
    }
    var out = [];
    ch.forEach(function (c, k) { var t = ty[k]; if (out.length && out[out.length - 1].r === (t === "R")) out[out.length - 1].s += c; else out.push({ s: c, r: t === "R" }); });
    return out;
  }
  function visualRuns(s, baseR) { var r = logicalRuns(s, baseR); return baseR ? r.reverse() : r; }
  var MIR = { "(": ")", ")": "(", "[": "]", "]": "[", "<": ">", ">": "<", "{": "}", "}": "{" };
  function mirror(s) { return s.replace(/[()\[\]<>{}]/g, function (c) { return MIR[c]; }); }

  /* ---------- measuring ---------- */
  var mctx = document.createElement("canvas").getContext("2d"), mcache = {};
  function M(s, size, bold) {
    var k = (bold ? "b" : "r") + size + "|" + s, v = mcache[k];
    if (v === undefined) { mctx.font = (bold ? "700 " : "400 ") + size + "px CVPlex, sans-serif"; v = mcache[k] = mctx.measureText(s).width; }
    return v;
  }
  function breakLong(word, size, bold, w) {
    var out = [], cur = "";
    Array.from(word).forEach(function (c) { if (cur && M(cur + c, size, bold) > w) { out.push(cur); cur = c; } else cur += c; });
    if (cur) out.push(cur); return out;
  }
  function wrap(s, size, bold, w) {
    var out = [];
    String(s).split(/\n/).forEach(function (par) {
      var words = par.split(/\s+/).filter(Boolean), cur = "";
      words.forEach(function (wd) {
        if (M(wd, size, bold) > w) { if (cur) { out.push(cur); cur = ""; } var parts = breakLong(wd, size, bold, w); cur = parts.pop(); out = out.concat(parts); return; }
        var t = cur ? cur + " " + wd : wd;
        if (M(t, size, bold) <= w * 0.992) cur = t; else { out.push(cur); cur = wd; }
      });
      if (cur) out.push(cur);
    });
    return out;
  }

  /* ---------- layout ---------- */
  function split(s) { return String(s || "").split(/[,\u060C;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function has(x) { return x && String(x).trim().length > 0; }
  function dates(a, b) { a = (a || "").trim(); b = (b || "").trim(); return a && b ? a + " - " + b : a || b; }
  function join(arr, sep) { return arr.filter(has).join(sep); }

  function build(S, sc) {
    var rtl = S.cl === "ar", CS = rtl ? "\u060C " : ", ", H = HEAD[S.cl], T = TPL[S.tpl], AC = S.accent || T.ac, B = T.base * sc;
    var pages = [{ ops: [] }], pg = 0, ovf = false, lhk = rtl ? 1.62 : 1.46;
    var full = [T.m, PW - T.m], X0 = full[0], X1 = full[1], Y = T.m, bot = PH - T.mb, side = false;
    function op(o) { pages[pg].ops.push(o); }
    function newPage() { if (side) { ovf = true; return; } pg++; pages.push({ ops: [] }); X0 = full[0]; X1 = full[1]; Y = T.m; }
    function need(h) { if (Y + h > bot + 0.5) newPage(); }
    function gap(h) { Y += h * sc; }
    function place(s, size, bold, color, a, b, align) {
      var lh = size * lhk; need(lh);
      op({ t: "t", s: s, x0: a, x1: b, y: Y + lh * 0.5 + size * 0.3, size: size, bold: bold, color: color, align: align, rtl: rtl });
      Y += lh;
    }
    function txt(s, o) {
      if (!has(s)) return;
      var sz = o.size * sc, a = o.x0 !== undefined ? o.x0 : X0, b = o.x1 !== undefined ? o.x1 : X1, ind = (o.ind || 0) * sc;
      var ta = rtl ? a : a + ind, tb = rtl ? b - ind : b;
      wrap(s, sz, o.bold, tb - ta).forEach(function (l, i) {
        place(l, sz, o.bold, o.color || "#1b1c1e", ta, tb, o.align || "start");
      });
    }
    /* bullets must be placed after any page break, so handle bullet glyph with its first line */
    function bullet(s, o) {
      var sz = o.size * sc, ind = 11 * sc, a = X0, b = X1, ta = rtl ? a : a + ind, tb = rtl ? b - ind : b, lines = wrap(s, sz, false, tb - ta);
      lines.forEach(function (l, i) {
        var lh = sz * lhk; need(lh);
        if (i === 0) op({ t: "t", s: "\u2022", x0: rtl ? b - ind : a, x1: rtl ? b : a + ind, y: Y + lh * 0.5 + sz * 0.3, size: sz, bold: false, color: o.bcolor || AC, align: "start", rtl: rtl });
        place(l, sz, false, o.color || "#1b1c1e", ta, tb, "start");
      });
    }
    function rule(w, color, y0) { need(2); op({ t: "l", x0: X0, x1: X1, y: y0 === undefined ? Y : y0, w: w, color: color }); }
    function keep(h) { if (Y + h > bot) newPage(); }

    function list(items, o) { items.forEach(function (it) { bullet(it, o); }); }
    function expBlock(o) {
      S.exp.filter(function (e) { return has(e.role) || has(e.org) || has(e.bul); }).forEach(function (e) {
        keep(B * lhk * 3.2);
        txt(e.role, { size: B + 0.6, bold: true });
        txt(join([join([e.org, e.loc], CS), dates(e.from, e.to)], "  |  "), { size: B - 0.7, color: MUT });
        gap(1.5);
        list(String(e.bul || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean), { size: B - (S.tpl === "compact" ? 0.1 : 0) });
        gap(S.tpl === "compact" ? 3.5 : 5.5);
      });
    }
    function eduBlock() {
      S.edu.filter(function (e) { return has(e.deg) || has(e.org); }).forEach(function (e) {
        keep(B * lhk * 2.2);
        txt(e.deg, { size: B + 0.6, bold: true });
        txt(join([e.org, dates(e.from, e.to)], "  |  "), { size: B - 0.7, color: MUT });
        gap(S.tpl === "compact" ? 3 : 5);
      });
    }
    function courseBlock() { S.courses.filter(function (c) { return has(c.n); }).forEach(function (c) { bullet(join([c.n, join([c.org, c.y], CS)], " - "), { size: B }); }); }
    function langLines() { return S.langs.filter(function (l) { return has(l.n); }).map(function (l) { return has(l.l) ? l.n + ": " + l.l : l.n; }); }
    var has_ = {
      sum: has(S.summary), exp: S.exp.some(function (e) { return has(e.role) || has(e.org) || has(e.bul); }), edu: S.edu.some(function (e) { return has(e.deg) || has(e.org); }),
      skills: split(S.skills).length > 0, langs: langLines().length > 0, courses: S.courses.some(function (c) { return has(c.n); })
    };
    var contact = [S.p.loc, S.p.phone, S.p.email, S.p.link].filter(has);
    var up = function (s) { return rtl ? s : s.toUpperCase(); };

    if (S.tpl === "classic") {
      txt(S.p.name, { size: 25, bold: true, color: "#111214", align: "center" });
      txt(S.p.title, { size: 12.5, color: MUT, align: "center" });
      gap(2); txt(contact.join("  |  "), { size: B - 0.5, color: MUT, align: "center" }); gap(4);
      rule(1.3, AC, Y); gap(4);
      var head = function (k) { keep(B * lhk * 4); gap(7); txt(up(H[k]), { size: B + 0.7, bold: true, color: AC }); gap(0.5); rule(0.6, "#c9cacc", Y); gap(4.5); };
      if (has_.sum) { head("sum"); txt(S.summary, { size: B }); }
      if (has_.exp) { head("exp"); expBlock(); }
      if (has_.edu) { head("edu"); eduBlock(); }
      if (has_.skills) { head("skills"); txt(split(S.skills).join("  \u2022  "), { size: B }); }
      if (has_.langs) { head("langs"); txt(langLines().join("  |  "), { size: B }); }
      if (has_.courses) { head("courses"); courseBlock(); }
    } else if (S.tpl === "compact") {
      txt(S.p.name, { size: 22, bold: true, color: AC });
      txt(S.p.title, { size: 11.5, color: "#33363a", bold: true });
      txt(contact.join("  |  "), { size: B - 0.2, color: MUT }); gap(3);
      rule(1.6, AC, Y); gap(2);
      var headC = function (k) {
        keep(B * lhk * 3.6); gap(6);
        var h = (B + 1.2) * lhk, a = rtl ? X1 - 3 : X0;
        need(h); op({ t: "r", x: a, y: Y + h * 0.12, w: 3, h: h * 0.76, color: AC });
        txt(up(H[k]), { size: B + 1.2, bold: true, color: AC, ind: 8 }); gap(1.5);
      };
      if (has_.sum) { headC("sum"); txt(S.summary, { size: B }); }
      if (has_.exp) { headC("exp"); expBlock(); }
      if (has_.edu) { headC("edu"); eduBlock(); }
      if (has_.skills) { headC("skills"); txt(split(S.skills).join("  \u2022  "), { size: B }); }
      if (has_.langs) { headC("langs"); txt(langLines().join("  |  "), { size: B }); }
      if (has_.courses) { headC("courses"); courseBlock(); }
    } else {
      var sw = T.side, sx0 = rtl ? PW - sw : 0;
      op({ t: "r", x: sx0, y: 0, w: sw, h: PH, color: AC });
      var s0 = rtl ? PW - sw + 18 : 20, s1 = rtl ? PW - 20 : sw - 18;
      var m0 = rtl ? T.m : sw + 26, m1 = rtl ? PW - sw - 26 : PW - T.m;
      /* sidebar */
      side = true; X0 = s0; X1 = s1; Y = T.m + 4;
      var sh = function (k) { gap(11); txt(up(H[k]), { size: B + 0.2, bold: true, color: "#ffffff" }); gap(0.5); rule(0.6, "rgba(255,255,255,0.45)", Y); gap(3.5); };
      if (contact.length) { sh("contact"); contact.forEach(function (c) { txt(c, { size: B - 1.3, color: "#ffffff" }); gap(2.5); }); }
      if (has_.skills) { sh("skills"); split(S.skills).forEach(function (c) { txt(c, { size: B - 0.2, color: "#ffffff", bullet: 0 }); gap(1.2); }); }
      if (has_.langs) { sh("langs"); langLines().forEach(function (c) { txt(c, { size: B - 0.2, color: "#ffffff" }); gap(1.2); }); }
      /* main */
      side = false; X0 = m0; X1 = m1; Y = T.m;
      full = [T.m, PW - T.m];
      txt(S.p.name, { size: 24, bold: true, color: AC });
      txt(S.p.title, { size: 12.5, color: MUT }); gap(5);
      var headM = function (k) { keep(B * lhk * 4); gap(7); txt(up(H[k]), { size: B + 1.2, bold: true, color: AC }); gap(0.5); rule(0.8, AC, Y); gap(4.5); };
      if (has_.sum) { headM("sum"); txt(S.summary, { size: B }); }
      if (has_.exp) { headM("exp"); expBlock(); }
      if (has_.edu) { headM("edu"); eduBlock(); }
      if (has_.courses) { headM("courses"); courseBlock(); }
    }
    return { pages: pages, n: pages.length, ovf: ovf, sc: sc };
  }
  /* sidebar white text with white bullets: bullet glyph colour follows text colour */
  function layout(S) {
    for (var sc = 1.14; sc >= MIN_SC - 0.001; sc -= 0.02) { var r = build(S, sc); if (r.n === 1 && !r.ovf) { r.fit = true; return r; } }
    var r2 = build(S, 0.92); r2.fit = false; return r2;
  }

  /* ---------- preview ---------- */
  var prevBox, fitEl, timer = 0, cur = null, fontsReady = false;
  function rgba(c) { return c; }
  function drawPage(cv, page, w) {
    var k = w / PW, ctx = cv.getContext("2d");
    cv.width = Math.round(w); cv.height = Math.round(PH * k);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
    page.ops.forEach(function (o) {
      if (o.t === "r") { ctx.fillStyle = o.color; ctx.fillRect(o.x * k, o.y * k, o.w * k, o.h * k); }
      else if (o.t === "l") { ctx.strokeStyle = o.color; ctx.lineWidth = Math.max(0.5, o.w * k); ctx.beginPath(); ctx.moveTo(o.x0 * k, o.y * k); ctx.lineTo(o.x1 * k, o.y * k); ctx.stroke(); }
      else {
        var runs = visualRuns(o.s, o.rtl), sz = o.size * k, tw = 0;
        ctx.font = (o.bold ? "700 " : "400 ") + sz + "px CVPlex, sans-serif"; ctx.fillStyle = o.color; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
        var ws = runs.map(function (r) { return ctx.measureText(r.s).width; }); ws.forEach(function (x) { tw += x; });
        var a = o.x0 * k, b = o.x1 * k, x = o.align === "center" ? (a + b - tw) / 2 : (o.rtl ? b - tw : a);
        runs.forEach(function (r, i) { ctx.direction = r.r ? "rtl" : "ltr"; ctx.fillText(r.s, x, o.y * k); x += ws[i]; });
      }
    });
  }
  function render() {
    if (!fontsReady || !prevBox) return;
    cur = layout(S);
    var w = Math.min(1400, Math.round(prevBox.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5)) || 700);
    while (prevBox.children.length > cur.n) prevBox.removeChild(prevBox.lastChild);
    while (prevBox.children.length < cur.n) { var c = document.createElement("canvas"); c.className = "cvb-page"; c.setAttribute("role", "img"); prevBox.appendChild(c); }
    cur.pages.forEach(function (p, i) { prevBox.children[i].setAttribute("aria-label", (UI === "ar" ? "معاينة السيرة الذاتية، صفحة " : "CV preview, page ") + (i + 1)); drawPage(prevBox.children[i], p, w); });
    fitEl.textContent = cur.fit ? T_.fit1 : T_.fitN; fitEl.setAttribute("data-fit", cur.fit ? "1" : "0");
    if (saveOn) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function sched() { clearTimeout(timer); timer = setTimeout(render, 90); }

  /* ---------- fonts ---------- */
  var FB = {};
  function loadFonts() {
    var files = { r: "/assets/cv/fonts/IBMPlexSansArabic-Regular.ttf", b: "/assets/cv/fonts/IBMPlexSansArabic-Bold.ttf" };
    return Promise.all(["r", "b"].map(function (k) { return fetch(files[k]).then(function (r) { return r.arrayBuffer(); }).then(function (buf) { FB[k] = buf; var f = new FontFace("CVPlex", buf.slice(0), { weight: k === "r" ? "400" : "700" }); return f.load().then(function (ff) { document.fonts.add(ff); }); }); }));
  }

  /* ---------- PDF ---------- */
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var libs;
  function loadLibs() { if (!libs) libs = loadScript("/assets/vendor/pdf-lib.min.js").then(function () { return loadScript("/assets/vendor/fontkit.umd.min.js"); }); return libs; }
  function hex(c) { var m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c); return PDFLib.rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255); }
  function buildPdf(St) {
    return loadLibs().then(function () {
      var L = layout(St), doc;
      return PDFLib.PDFDocument.create().then(function (d) {
        doc = d; doc.registerFontkit(fontkit);
        return Promise.all([doc.embedFont(FB.r, { subset: true }), doc.embedFont(FB.b, { subset: true })]);
      }).then(function (f) {
        L.pages.forEach(function (pg) {
          var page = doc.addPage([PW, PH]);
          pg.ops.forEach(function (o) {
            if (o.t === "r") { var col = o.color; page.drawRectangle({ x: o.x, y: PH - o.y - o.h, width: o.w, height: o.h, color: hex(col) }); }
            else if (o.t === "l") { if (/^#/.test(o.color)) page.drawLine({ start: { x: o.x0, y: PH - o.y }, end: { x: o.x1, y: PH - o.y }, thickness: o.w, color: hex(o.color) }); else page.drawLine({ start: { x: o.x0, y: PH - o.y }, end: { x: o.x1, y: PH - o.y }, thickness: o.w, color: PDFLib.rgb(1, 1, 1), opacity: 0.45 }); }
            else {
              var font = o.bold ? f[1] : f[0], runs = visualRuns(o.s, o.rtl), ws = runs.map(function (r) { return font.widthOfTextAtSize(r.r ? mirror(r.s) : r.s, o.size); }), tw = 0;
              ws.forEach(function (x) { tw += x; });
              var x = o.align === "center" ? (o.x0 + o.x1 - tw) / 2 : (o.rtl ? o.x1 - tw : o.x0);
              runs.forEach(function (r, i) { var t = r.r ? mirror(r.s) : r.s; if (t.trim()) page.drawText(t, { x: x, y: PH - o.y, size: o.size, font: font, color: hex(o.color) }); x += ws[i]; });
            }
          });
        });
        var nm = (St.p.name || "CV").trim();
        doc.setTitle((St.cl === "ar" ? "السيرة الذاتية - " : "CV - ") + nm); doc.setAuthor(nm); doc.setCreator("mkelwayzy.vercel.app CV builder"); doc.setProducer("pdf-lib");
        if (window.BZCREDIT) { doc.setSubject(BZCREDIT.line()); doc.setKeywords(["CV", "resume", "Beige Studio", "mkelwayzy.vercel.app", "mkelwayzy@gmail.com", "+201002779252"]); }
        doc.setSubject("Made with the free CV builder at mkelwayzy.vercel.app (Beige Studio) | mkelwayzy@gmail.com | WhatsApp +201002779252");
        doc.setKeywords(["cv", "mkelwayzy.vercel.app", "Beige Studio"]);
        try { doc.setLanguage(St.cl); } catch (e) {}
        return doc.save();
      });
    });
  }

  /* ---------- DOCX (single column, ATS friendly) ---------- */
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), chunks = [], cd = [], off = 0;
    function u16(v) { return [v & 255, (v >> 8) & 255]; } function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var lh = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nm.length), u16(0));
      chunks.push(new Uint8Array(lh), nm, data);
      cd.push({ nm: nm, crc: crc, len: data.length, off: off });
      off += lh.length + nm.length + data.length;
    });
    var cdStart = off, cdLen = 0;
    cd.forEach(function (e) {
      var h = [0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(e.crc), u32(e.len), u32(e.len), u16(e.nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(e.off));
      chunks.push(new Uint8Array(h), e.nm); cdLen += h.length + e.nm.length;
    });
    chunks.push(new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(cd.length), u16(cd.length), u32(cdLen), u32(cdStart), u16(0))));
    var tot = 0; chunks.forEach(function (c) { tot += c.length; });
    var out = new Uint8Array(tot), p = 0; chunks.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }
  function X(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ""); }
  function buildDocx(St) {
    var rtl = St.cl === "ar", CS = rtl ? "\u060C " : ", ", H = HEAD[St.cl], AC = (St.accent || "#111214").replace("#", "").toUpperCase(), body = [];
    var langTag = rtl ? "ar-EG" : "en-US";
    function runs(text, o) {
      o = o || {};
      return logicalRuns(text, rtl).map(function (r) {
        var sz = Math.round((o.size || 10) * 2);
        return '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/>' + (o.b ? "<w:b/><w:bCs/>" : "") + (o.color ? '<w:color w:val="' + o.color + '"/>' : "") + '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>' + (r.r ? "<w:rtl/>" : "") + '<w:lang w:val="en-US" w:bidi="ar-EG"/></w:rPr><w:t xml:space="preserve">' + X(r.s) + "</w:t></w:r>";
      }).join("");
    }
    function para(text, o) {
      o = o || {};
      var ppr = (o.style ? '<w:pStyle w:val="' + o.style + '"/>' : "") + (o.keep ? "<w:keepNext/>" : "") + (o.num ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : "") + (rtl ? "<w:bidi/>" : "") + '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after === undefined ? 40 : o.after) + '" w:line="' + (o.line || 264) + '" w:lineRule="auto"/>' + (o.center ? '<w:jc w:val="center"/>' : "");
      body.push("<w:p><w:pPr>" + ppr + "</w:pPr>" + runs(text, o) + "</w:p>");
    }
    function head(k) { para(H[k], { style: "Heading1", b: true, size: 11, color: AC, before: 200, after: 80, keep: 1 }); }
    var contact = [St.p.loc, St.p.phone, St.p.email, St.p.link].filter(has);
    para(St.p.name || " ", { style: "Title", b: true, size: 22, color: "111214", center: 1, after: 20 });
    if (has(St.p.title)) para(St.p.title, { size: 12, color: "5F6368", center: 1, after: 20 });
    if (contact.length) para(contact.join("  |  "), { size: 9.5, color: "5F6368", center: 1, after: 60 });
    if (has(St.summary)) { head("sum"); para(St.summary, { size: 10 }); }
    var ex = St.exp.filter(function (e) { return has(e.role) || has(e.org) || has(e.bul); });
    if (ex.length) {
      head("exp");
      ex.forEach(function (e) {
        para(e.role, { b: true, size: 10.5, keep: 1, before: 60, after: 0 });
        var m = join([join([e.org, e.loc], CS), dates(e.from, e.to)], "  |  "); if (m) para(m, { size: 9.5, color: "5F6368", keep: 1, after: 30 });
        String(e.bul || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (b) { para(b, { size: 10, num: 1, after: 20 }); });
      });
    }
    var ed = St.edu.filter(function (e) { return has(e.deg) || has(e.org); });
    if (ed.length) { head("edu"); ed.forEach(function (e) { para(e.deg, { b: true, size: 10.5, keep: 1, before: 40, after: 0 }); var m = join([e.org, dates(e.from, e.to)], "  |  "); if (m) para(m, { size: 9.5, color: "5F6368", after: 30 }); }); }
    var sk = split(St.skills); if (sk.length) { head("skills"); para(sk.join("  \u2022  "), { size: 10 }); }
    var lg = St.langs.filter(function (l) { return has(l.n); }).map(function (l) { return has(l.l) ? l.n + ": " + l.l : l.n; }); if (lg.length) { head("langs"); para(lg.join("  |  "), { size: 10 }); }
    var cs = St.courses.filter(function (c) { return has(c.n); }); if (cs.length) { head("courses"); cs.forEach(function (c) { para(join([c.n, join([c.org, c.y], CS)], " - "), { size: 10, num: 1, after: 20 }); }); }
    var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + "><w:body>" + body.join("") + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="1000" w:bottom="850" w:left="1000" w:header="400" w:footer="400" w:gutter="0"/>' + (rtl ? "<w:bidi/>" : "") + "</w:sectPr></w:body></w:document>";
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="' + langTag + '" w:eastAsia="en-US" w:bidi="ar-EG"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:rPr><w:b/><w:bCs/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="' + AC + '"/></w:pBdr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="' + AC + '"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style></w:styles>';
    var num = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering ' + NS + '><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="\u2022"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="230"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    var drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>';
    var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + X((rtl ? "السيرة الذاتية - " : "CV - ") + (St.p.name || "")) + "</dc:title><dc:creator>" + X(St.p.name || "") + '</dc:creator><dc:language>' + langTag + "</dc:language></cp:coreProperties>";
    return zip([["[Content_Types].xml", ct], ["_rels/.rels", rels], ["word/document.xml", doc], ["word/styles.xml", styles], ["word/numbering.xml", num], ["word/_rels/document.xml.rels", drels], ["docProps/core.xml", core]]);
  }

  /* ---------- UI ---------- */
  var uid = 0;
  function E(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function inp(label, path, val, o) {
    o = o || {}; var id = "cvb" + (++uid), d = o.dir ? ' dir="' + o.dir + '"' : ' dir="auto"';
    var ctl = o.area ? '<textarea id="' + id + '" rows="' + (o.rows || 3) + '" data-p="' + path + '"' + d + (o.ph ? ' placeholder="' + E(o.ph) + '"' : "") + ">" + E(val) + "</textarea>" : '<input id="' + id + '" type="' + (o.type || "text") + '" data-p="' + path + '"' + d + ' value="' + E(val) + '"' + (o.ac ? ' autocomplete="' + o.ac + '"' : ' autocomplete="off"') + (o.im ? ' inputmode="' + o.im + '"' : "") + ">";
    return '<div class="cvb-f' + (o.wide ? " w2" : "") + (o.short ? " short" : "") + '"><label for="' + id + '">' + E(label) + "</label>" + ctl + "</div>";
  }
  function getp(path) { var a = path.split("."), o = S; for (var i = 0; i < a.length - 1; i++) o = o[a[i]]; return { o: o, k: a[a.length - 1] }; }
  function itemTools(kind, i, n) { return '<div class="cvb-t"><button type="button" data-a="up" data-k="' + kind + '" data-i="' + i + '" aria-label="' + T_.up + '"' + (i === 0 ? " disabled" : "") + '>\u2191</button><button type="button" data-a="dn" data-k="' + kind + '" data-i="' + i + '" aria-label="' + T_.dn + '"' + (i === n - 1 ? " disabled" : "") + '>\u2193</button><button type="button" data-a="rm" data-k="' + kind + '" data-i="' + i + '" aria-label="' + T_.rm + '">\u00D7</button></div>'; }
  function sect(k, inner, open) { return '<details class="cvb-s"' + (open ? " open" : "") + "><summary>" + E(T_.s[k]) + "</summary><div class=\"cvb-b\">" + inner + "</div></details>"; }
  function formHtml() {
    var f = T_.f, h = "";
    h += sect("p", '<div class="cvb-g">' + inp(f.name, "p.name", S.p.name, { ac: "name" }) + inp(f.title, "p.title", S.p.title) + inp(f.email, "p.email", S.p.email, { type: "email", dir: "ltr", ac: "email" }) + inp(f.phone, "p.phone", S.p.phone, { type: "tel", dir: "ltr", ac: "tel", im: "tel" }) + inp(f.loc, "p.loc", S.p.loc) + inp(f.link, "p.link", S.p.link, { dir: "ltr" }) + "</div>", 1);
    h += sect("sum", inp(T_.s.sum, "summary", S.summary, { area: 1, rows: 4, ph: f.sum, wide: 1 }), 1);
    var ex = S.exp.map(function (e, i) { var b = "exp." + i + "."; return '<div class="cvb-i"><div class="cvb-g">' + inp(f.role, b + "role", e.role, { wide: 1 }) + inp(f.org, b + "org", e.org) + inp(f.eloc, b + "loc", e.loc) + inp(f.from, b + "from", e.from, { short: 1 }) + inp(f.to, b + "to", e.to, { short: 1 }) + inp(f.bul, b + "bul", e.bul, { area: 1, rows: 4, wide: 1 }) + "</div>" + itemTools("exp", i, S.exp.length) + "</div>"; }).join("");
    h += sect("exp", ex + '<button type="button" class="cvb-add" data-a="add" data-k="exp">+ ' + T_.add.exp + "</button>");
    var ed = S.edu.map(function (e, i) { var b = "edu." + i + "."; return '<div class="cvb-i"><div class="cvb-g">' + inp(f.deg, b + "deg", e.deg, { wide: 1 }) + inp(f.uni, b + "org", e.org, { wide: 1 }) + inp(f.from, b + "from", e.from, { short: 1 }) + inp(f.to, b + "to", e.to, { short: 1 }) + "</div>" + itemTools("edu", i, S.edu.length) + "</div>"; }).join("");
    h += sect("edu", ed + '<button type="button" class="cvb-add" data-a="add" data-k="edu">+ ' + T_.add.edu + "</button>");
    h += sect("skills", inp(T_.s.skills, "skills", S.skills, { area: 1, rows: 3, ph: f.skills, wide: 1 }));
    var lg = S.langs.map(function (e, i) { var b = "langs." + i + "."; return '<div class="cvb-i"><div class="cvb-g">' + inp(f.ln, b + "n", e.n) + inp(f.lv, b + "l", e.l) + "</div>" + itemTools("langs", i, S.langs.length) + "</div>"; }).join("");
    h += sect("langs", lg + '<button type="button" class="cvb-add" data-a="add" data-k="langs">+ ' + T_.add.langs + "</button>");
    var cs = S.courses.map(function (e, i) { var b = "courses." + i + "."; return '<div class="cvb-i"><div class="cvb-g">' + inp(f.cn, b + "n", e.n, { wide: 1 }) + inp(f.co, b + "org", e.org) + inp(f.cy, b + "y", e.y, { short: 1 }) + "</div>" + itemTools("courses", i, S.courses.length) + "</div>"; }).join("");
    h += sect("courses", cs + '<button type="button" class="cvb-add" data-a="add" data-k="courses">+ ' + T_.add.courses + "</button>");
    return h;
  }
  var EMPTY = { exp: { role: "", org: "", loc: "", from: "", to: "", bul: "" }, edu: { deg: "", org: "", from: "", to: "" }, langs: { n: "", l: "" }, courses: { n: "", org: "", y: "" } };
  var formEl, noteEl;
  function openState() { var a = []; formEl.querySelectorAll("details").forEach(function (d) { a.push(d.open); }); return a; }
  function renderForm() { var o = openState(); formEl.innerHTML = formHtml(); formEl.querySelectorAll("details").forEach(function (d, i) { if (o[i] !== undefined) d.open = o[i]; }); }
  function setNote(t) { noteEl.textContent = t || ""; }
  function syncTop() {
    root.querySelectorAll("[data-tpl]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tpl") === S.tpl ? "true" : "false"); });
    root.querySelectorAll("[data-cl]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cl") === S.cl ? "true" : "false"); });
    root.querySelectorAll("[data-ac]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-ac") === S.accent ? "true" : "false"); });
  }
  function dl(bytes, name, type) {
    var u = URL.createObjectURL(new Blob([bytes], { type: type })), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }
  /* pdf-lib builds each font's ToUnicode map from the shaped glyphs it draws, so text copied
     out of the PDF comes back as presentation forms ("المهين" for "المهني"). Rewrite every map
     so each entry points at the letters the reader actually typed. */
  function hexToStr(h) { var s = ""; for (var i = 0; i + 4 <= h.length; i += 4) s += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return s; }
  function strToHex(s) { var o = ""; for (var i = 0; i < s.length; i++) o += ("0000" + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4); return o; }
  function inflate(buf) { return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("deflate"))).text(); }
  function deflateStr(txt) { return new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function fixToUnicode(bytes) {
    if (!window.DecompressionStream || !window.CompressionStream) return Promise.resolve(bytes);
    return PDFLib.PDFDocument.load(bytes).then(function (d) {
      var jobs = [];
      d.context.enumerateIndirectObjects().forEach(function (pair) {
        var obj = pair[1];
        if (!obj || !obj.dict || !obj.contents) return;
        var filter = obj.dict.get(PDFLib.PDFName.of("Filter"));
        if (!filter || String(filter).replace(/^\//, "") !== "FlateDecode") return;
        jobs.push(inflate(obj.contents).then(function (txt) {
          if (txt.indexOf("beginbfchar") < 0) return;
          var out = txt.replace(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g, function (m, a, b) {
            var u = hexToStr(b);
            if (!u) return m;
            u = u.normalize("NFKC");
            if (u.length > 1 && /[\u0600-\u06FF]/.test(u)) u = u.split("").reverse().join("");
            return "<" + a + "> <" + strToHex(u) + ">";
          });
          if (out === txt) return;
          return deflateStr(out).then(function (raw) {
            obj.contents = raw;
            obj.dict.set(PDFLib.PDFName.of("Length"), PDFLib.PDFNumber.of(raw.length));
          });
        }).catch(function () {}));
      });
      return Promise.all(jobs).then(function () { return d.save(); });
    }).catch(function () { return bytes; });
  }
  function fname(ext) { var n = (S.p.name || "CV").trim().replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 60) || "CV"; return (S.cl === "ar" ? "CV-" : "CV-") + n + "." + ext; }
  function busy(btn, p) {
    var t = btn.textContent; btn.disabled = true; btn.textContent = T_.building;
    return p.catch(function () { setNote(T_.err); }).then(function () { btn.disabled = false; btn.textContent = t; });
  }

  function init() {
    root.innerHTML =
      '<div class="cvb-top">' +
      '<div class="cvb-row"><span class="cvb-l">' + T_.tpl + '</span><div class="cvb-seg">' + Object.keys(TPL).map(function (k) { return '<button type="button" data-tpl="' + k + '">' + T_.tpls[k] + "</button>"; }).join("") + "</div></div>" +
      '<div class="cvb-row"><span class="cvb-l">' + T_.cvl + '</span><div class="cvb-seg">' + ["ar", "en"].map(function (k) { return '<button type="button" data-cl="' + k + '">' + T_.cvls[k] + "</button>"; }).join("") + "</div></div>" +
      '<div class="cvb-row"><span class="cvb-l">' + T_.color + '</span><div class="cvb-sw">' + SW.map(function (c) { return '<button type="button" data-ac="' + c + '" style="--c:' + c + '" aria-label="' + c + '"></button>'; }).join("") + "</div></div>" +
      '<div class="cvb-row cvb-act"><button type="button" class="cvb-btn o" id="cvbSample">' + T_.sample + '</button><button type="button" class="cvb-btn o" id="cvbClear">' + T_.clear + "</button></div>" +
      '<label class="cvb-save"><input type="checkbox" id="cvbSave"' + (saveOn ? " checked" : "") + "> <span>" + T_.save + '</span></label><p class="cvb-hint">' + T_.saveNote + '</p><p class="cvb-note" id="cvbNote" role="status" aria-live="polite"></p></div>' +
      '<div class="cvb-tabs" role="tablist"><button type="button" role="tab" data-tab="edit" aria-selected="true">' + T_.edit + '</button><button type="button" role="tab" data-tab="prev" aria-selected="false">' + T_.prev + "</button></div>" +
      '<div class="cvb-main" data-tab="edit"><div class="cvb-form" id="cvbForm"></div>' +
      '<div class="cvb-prev"><div class="cvb-bar"><span id="cvbFit" class="cvb-fit"></span><button type="button" class="cvb-zoom" id="cvbZoom" aria-pressed="false">' + T_.zoom + '</button></div><div class="cvb-scroll"><div class="cvb-pages" id="cvbPages"></div></div>' +
      '<div class="cvb-dl"><button type="button" class="cvb-btn" id="cvbPdf">' + T_.pdf + '</button><button type="button" class="cvb-btn o" id="cvbDocx">' + T_.docx + "</button></div></div></div>";
    formEl = root.querySelector("#cvbForm"); prevBox = root.querySelector("#cvbPages"); fitEl = root.querySelector("#cvbFit"); noteEl = root.querySelector("#cvbNote");
    renderForm(); syncTop(); if (!dirty) setNote(T_.sampleNote);
    formEl.addEventListener("input", function (e) {
      var p = e.target.getAttribute("data-p"); if (!p) return;
      var a = p.split("."), o = S; for (var i = 0; i < a.length - 1; i++) o = o[a[i]]; o[a[a.length - 1]] = e.target.value;
      dirty = true; setNote(""); sched();
    });
    formEl.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]"); if (!b) return;
      var k = b.getAttribute("data-k"), i = +b.getAttribute("data-i"), a = b.getAttribute("data-a"), arr = S[k];
      if (a === "add") arr.push(clone(EMPTY[k]));
      else if (a === "rm") { arr.splice(i, 1); if (!arr.length) arr.push(clone(EMPTY[k])); }
      else if (a === "up" && i > 0) { var t = arr[i]; arr[i] = arr[i - 1]; arr[i - 1] = t; }
      else if (a === "dn" && i < arr.length - 1) { var t2 = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = t2; }
      dirty = true; setNote(""); renderForm(); sched();
    });
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tpl]");
      if (t) { S.tpl = t.getAttribute("data-tpl"); if (!S.accentCustom) S.accent = TPL[S.tpl].ac; syncTop(); sched(); return; }
      t = e.target.closest("[data-cl]");
      if (t) {
        var nl = t.getAttribute("data-cl"); if (nl === S.cl) return;
        if (!dirty) { var tp = S.tpl, ac = S.accent, cu = S.accentCustom; S = fresh(nl); S.tpl = tp; S.accent = ac; S.accentCustom = cu; renderForm(); } else S.cl = nl;
        syncTop(); sched(); return;
      }
      t = e.target.closest("[data-ac]");
      if (t) { S.accent = t.getAttribute("data-ac"); S.accentCustom = true; syncTop(); sched(); return; }
      t = e.target.closest("[data-tab]");
      if (t && t.getAttribute("role") === "tab") {
        var m = root.querySelector(".cvb-main"); m.setAttribute("data-tab", t.getAttribute("data-tab"));
        root.querySelectorAll("[role=tab]").forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        if (t.getAttribute("data-tab") === "prev") { sched(); window.scrollTo({ top: root.querySelector(".cvb-tabs").getBoundingClientRect().top + window.scrollY - 70, behavior: "auto" }); }
      }
    });
    root.querySelector("#cvbSample").onclick = function () { var tp = S.tpl, ac = S.accent, cu = S.accentCustom; S = fresh(S.cl); S.tpl = tp; S.accent = ac; S.accentCustom = cu; dirty = false; setNote(T_.sampleNote); renderForm(); syncTop(); sched(); };
    root.querySelector("#cvbClear").onclick = function () { S = empty(S.cl, S.tpl, S.accent, S.accentCustom); dirty = true; try { localStorage.removeItem(KEY); } catch (e) {} setNote(T_.cleared); renderForm(); syncTop(); sched(); };
    root.querySelector("#cvbSave").onchange = function (e) { saveOn = e.target.checked; try { if (saveOn) { localStorage.setItem(KSAVE, "1"); localStorage.setItem(KEY, JSON.stringify(S)); } else { localStorage.removeItem(KSAVE); localStorage.removeItem(KEY); } } catch (x) {} };
    root.querySelector("#cvbZoom").onclick = function (e) { var z = root.classList.toggle("zoomed"); e.currentTarget.setAttribute("aria-pressed", z ? "true" : "false"); sched(); };
    root.querySelector("#cvbPdf").onclick = function (e) { busy(e.currentTarget, buildPdf(S).then(fixToUnicode).then(function (b) { dl(b, fname("pdf"), "application/pdf"); })); };
    root.querySelector("#cvbDocx").onclick = function (e) { busy(e.currentTarget, Promise.resolve().then(function () { dl(buildDocx(S), fname("docx"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"); })); };
    window.addEventListener("resize", sched);
    loadFonts().then(function () { fontsReady = true; render(); }).catch(function () { fontsReady = true; render(); });
  }
  window.CVB = { get S() { return S; }, set S(v) { S = v; renderForm(); syncTop(); sched(); }, layout: layout, buildPdf: buildPdf, buildDocx: buildDocx, ready: function () { return fontsReady; } };
  init();
})();
