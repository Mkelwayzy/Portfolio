// Static SEO pages: /, /ar /en, services, /articles, /blog, /p/<id>, sitemap, robots, IndexNow list
const fs = require("fs"), path = require("path");
const ORIGIN = "https://mkelwayzy.vercel.app";
const CDN = fs.existsSync("assets/cdn/map.json") ? JSON.parse(fs.readFileSync("assets/cdn/map.json", "utf8")) : {};
const loc = (u) => { const m = /portfolio-assets\/([0-9a-f-]{36})\./.exec(u || ""); if (m && CDN[m[1]]) { const ws = CDN[m[1]]; return "https://mkelwayzy.vercel.app/assets/cdn/" + m[1] + "-" + (ws.find((w) => w >= 1080) || ws[ws.length - 1]) + ".webp"; } return u; };
const V = (fs.readFileSync("Portfolio.html", "utf8").match(/\?v=(\d+)/) || [])[1] || "1";
const WA = "https://wa.me/201002779252";
const BEH = "https://www.behance.net/Mkelwayzy", IG = "https://www.instagram.com/beigestudio.eg/";
const window = {}; new Function("window", fs.readFileSync("src/js/blog-data.js", "utf8"))(window);
const posts = (window.BLOG_POSTS || []).filter((p) => !p.draft && !p.comingSoon);
const services = JSON.parse(fs.readFileSync("src/seo/services.json", "utf8"));
const cms = JSON.parse(fs.readFileSync("src/seo/cms-snapshot.json", "utf8"));
const articles = fs.existsSync("src/seo/articles") ? fs.readdirSync("src/seo/articles").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync("src/seo/articles/" + f, "utf8"))).sort((a, b) => (a.date < b.date ? 1 : -1)) : [];
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const J = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const w = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const img = (u, wd) => `/_vercel/image?url=${encodeURIComponent(u)}&w=${wd}&q=70`;
const sets = (u) => `${img(u, 320)} 320w, ${img(u, 480)} 480w, ${img(u, 640)} 640w, ${img(u, 828)} 828w`;
const plain = (s) => String(s || "").replace(/#\S+/g, "").replace(/\\n|\n/g, " ").replace(/\s+/g, " ").trim();
for (const d of ["p", "ar", "en", "blog", "articles", "services", "cv-templates", "cv-builder", "pricing", "feedback-board", "portfolio-ranker", "quote-link", "installments-tracker", "margin-calculator", "hourly-rate", "payment-schedule", "quote-followup", "project-timer", "send-size", "file-namer", "brand-handover", "tools"]) fs.rmSync(d, { recursive: true, force: true });
const urls = []; // {loc, lastmod, images[], alt[]}
const add = (loc, lastmod, images) => urls.push({ loc, lastmod, images: images || [] });
const today = new Date().toISOString().slice(0, 10);
const PERSON = { "@type": "Person", "@id": ORIGIN + "/#person", name: "Mostafa Khaled", alternateName: ["مصطفى خالد", "MKELWAYZY"], url: ORIGIN + "/", jobTitle: "Senior 2D & 3D Graphic Designer", image: ORIGIN + "/assets/og-cover.jpg", sameAs: [BEH, IG], knowsAbout: ["Brand identity", "3D product visualization", "CGI", "Packaging design", "Social media design", "Menu design"], address: { "@type": "PostalAddress", addressCountry: "EG" } };
const ORG = { "@type": "ProfessionalService", "@id": ORIGIN + "/#studio", name: "Mostafa Khaled Studio", alternateName: "MK Studio", url: ORIGIN + "/", logo: ORIGIN + "/assets/icon-512.png", image: ORIGIN + "/assets/og-cover.jpg", founder: { "@id": ORIGIN + "/#person" }, sameAs: [BEH, IG], areaServed: ["Egypt", "Saudi Arabia", "Oman", "Gulf"], availableLanguage: ["ar", "en"], telephone: "+201002779252", priceRange: "$$" };
delete ORG.priceRange;
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: c[1] })) });
const bcHtml = (items) => `<div class="bc">${items.map((c, i) => (i < items.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a> / ` : esc(c[0]))).join("")}</div>`;
const L = { ar: { home: "الرئيسية", svc: "الخدمات", art: "المقالات", blog: "المدونة", port: "معرض الأعمال", other: "English", open: "افتح معرض الأعمال التفاعلي", wa: "تواصل واتساب", read: "اقرأ المقال", all: "كل المقالات", rights: "مصطفى خالد، مصمم جرافيك" }, en: { home: "Home", svc: "Services", art: "Articles", blog: "Blog", port: "Portfolio", other: "العربية", open: "Open the interactive portfolio", wa: "WhatsApp me", read: "Read", all: "All articles", rights: "Mostafa Khaled, graphic designer" } };

function fabHtml(lang) {
  const A = lang === "ar";
  const P = { work: "M3 4h18v6H3zM3 14h8v6H3zM15 14h6v6h-6z", art: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7", blog: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h3", cv: "M7 3h10v18H7zM10 8h4M10 12h4M10 16h2", about: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", wa: "M4 5h16v11H9l-5 4z" };
  const it = (c, k, l, h, ext) => `<a class="mfi" style="--ac:${c}" href="${h}" role="menuitem"${ext ? ' rel="noopener"' : ""}><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg></i><span>${l}</span></a>`;
  return `<div class="mfab" id="mfab"><div class="mfp" id="mfp" role="menu" aria-label="${A ? "القائمة" : "Menu"}">${it("#3b6cf6", "work", A ? "الأعمال" : "All Work", `/?lang=${lang}#portfolio`)}${it("#8a5cf6", "art", A ? "المقالات" : "Articles", A ? "/articles/" : "/en/articles/")}${it("#e8801c", "blog", A ? "المدونة" : "Blog", A ? "/blog/" : "/en/blog/")}${it("#0e9f78", "cv", A ? "قوالب السيرة الذاتية" : "CV templates", A ? "/cv-templates/" : "/en/cv-templates/")}${it("#d6409f", "about", A ? "من أنا" : "About me", `/${lang}/`)}${it("#16a34a", "wa", A ? "تواصل الآن" : "Contact now", WA, 1)}</div><button type="button" id="mfb" class="mfb" aria-label="${A ? "القائمة" : "Menu"}" aria-expanded="false" aria-controls="mfp"><svg class="o" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="c" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<script>(function(){var d=document,h=d.documentElement,b=d.getElementById("mkTheme"),f=d.getElementById("mfab"),t=d.getElementById("mfb");if(b)b.onclick=function(){var n=h.getAttribute("data-theme")==="dark"?"light":"dark";h.setAttribute("data-theme",n);try{localStorage.setItem("mk-theme-v1",n)}catch(e){}};var tb=d.getElementById("mkTools"),tp=d.getElementById("mkToolsPop");if(tb&&tp){tb.onclick=function(e){e.stopPropagation();tp.hidden=!tp.hidden;tb.setAttribute("aria-expanded",String(!tp.hidden))};d.addEventListener("click",function(e){if(!tp.contains(e.target)){tp.hidden=true;tb.setAttribute("aria-expanded","false")}});d.addEventListener("keydown",function(e){if(e.key==="Escape"){tp.hidden=true;tb.setAttribute("aria-expanded","false")}})}if(t)t.onclick=function(e){e.stopPropagation();var o=f.getAttribute("data-open")!=="true";f.setAttribute("data-open",o);t.setAttribute("aria-expanded",o)};d.addEventListener("click",function(e){if(f&&!f.contains(e.target)){f.setAttribute("data-open","false");t.setAttribute("aria-expanded","false")}});if("serviceWorker"in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.update()})}).catch(function(){})})()</script>`;
}
function shell(o) {
  const lang = o.lang || "ar", t = L[lang], dir = lang === "ar" ? "rtl" : "ltr";
  const alts = (o.alts || []).map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${a[1]}">`).join("");
  const og = o.og || ORIGIN + "/assets/og-cover.jpg";
  const sh = (s) => services.map((x) => `<a href="/${lang}/services/${x.slug}/">${esc(lang === "ar" ? x.nameAr : x.nameEn)}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{var t=localStorage.getItem("mk-theme-v1");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<meta name="google-site-verification" content="9BSYtdAqqqV0vR0udLDIsrIwBrKbiDhrF4oJxQ9mgLw"><link rel="canonical" href="${o.url}"><link rel="alternate" type="application/rss+xml" title="${o.lang === "en" ? "Mostafa Khaled - Articles (RSS)" : "مصطفى خالد - المقالات (RSS)"}" href="${o.lang === "en" ? "/en/feed.xml" : "/feed.xml"}"><link rel="alternate" type="application/atom+xml" title="Atom" href="${o.lang === "en" ? "/en/atom.xml" : "/atom.xml"}">${alts}${o.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">'}
<meta property="og:type" content="${o.type || "website"}"><meta property="og:site_name" content="${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}"><meta property="og:locale" content="${lang === "ar" ? "ar_EG" : "en_US"}"><meta property="og:url" content="${o.url}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:image" content="${og}"><meta property="og:image:alt" content="${esc(o.ogAlt || o.title)}">${o.ogw ? `<meta property="og:image:width" content="${o.ogw}"><meta property="og:image:height" content="${o.ogh}">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="twitter:image" content="${og}">
${o.type === "article" ? `<meta property="article:published_time" content="${o.date}"><meta property="article:modified_time" content="${o.mod || o.date}"><meta property="article:author" content="${ORIGIN}/"><meta property="article:section" content="Graphic Design">` : ""}
<meta name="theme-color" content="#111214"><link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="manifest" href="${o.manifest || "/manifest.webmanifest"}">
<link rel="stylesheet" href="/assets/css/pages.css?v=${V}">
${(o.ld || []).map(J).join("")}</head><body>
<a class="skip" href="#main">${lang === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content"}</a>
<header class="top"><div class="w wide"><div class="pill"><a class="logo" href="/?lang=${lang}" aria-label="${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}"><img src="/assets/marketing-logo.svg" alt="${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}" width="120" height="40"></a><nav class="m" aria-label="main"><a href="/${lang}/">${t.home}</a><a href="/${lang}/services/${services[0].slug}/">${t.svc}</a><a href="${lang === "ar" ? "/articles/" : "/en/articles/"}">${t.art}</a><a href="${lang === "ar" ? "/blog/" : "/en/blog/"}">${t.blog}</a><a href="${lang === "ar" ? "/cv-templates/" : "/en/cv-templates/"}">${lang === "ar" ? "قوالب السيرة" : "CV templates"}</a><a href="/?lang=${lang}#portfolio">${t.port}</a></nav><span class="tools"><button type="button" id="mkTheme" class="tbtn" aria-label="${lang === "ar" ? "تبديل الوضع الداكن" : "Toggle dark mode"}"><svg class="i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>${o.other ? `<a class="tbtn tl" href="${o.other}" hreflang="${lang === "ar" ? "en" : "ar"}">${lang === "ar" ? "EN" : "AR"}</a>` : ""}<button type="button" id="mkTools" class="tbtn" aria-haspopup="true" aria-expanded="false" aria-controls="mkToolsPop" aria-label="${lang === "ar" ? "أدوات مجانية" : "Free tools"}" title="${lang === "ar" ? "أدوات مجانية" : "Free tools"}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></button><div id="mkToolsPop" class="tpop" role="menu" hidden><div class="tph">${lang === "ar" ? "أدوات مجانية" : "Free tools"}</div>${(lang === "ar" ? [["/tools/", "أدواتي (تثبيت على الهاتف)"], ["/portfolio-ranker/", "ترتيب البورتفوليو"], ["/quote-link/", "رابط عرض سعر"], ["/pricing/", "حاسبة التسعير"], ["/installments-tracker/", "متابعة الأقساط"], ["/margin-calculator/", "حاسبة خصم وهامش ربح"], ["/hourly-rate/", "سعر ساعتك الحقيقي"], ["/file-namer/", "تسمية ملفات التسليم"], ["/send-size/", "فاحص حجم الإرسال"], ["/project-timer/", "مؤقت المشروع"], ["/quote-followup/", "رسائل متابعة عرض السعر"], ["/payment-schedule/", "جدول دفعات المشروع"], ["/brand-handover/", "دليل الهوية البصرية"], ["/feedback-board/", "لوحة الملاحظات"], ["/cv-builder/", "منشئ السيرة الذاتية"]] : [["/en/tools/", "My tools (install on phone)"], ["/en/portfolio-ranker/", "Portfolio ranker"], ["/en/quote-link/", "Quote link"], ["/en/pricing/", "Pricing calculator"], ["/en/installments-tracker/", "Installment tracker"], ["/en/margin-calculator/", "Discount & margin calculator"], ["/en/hourly-rate/", "Real hourly rate"], ["/en/file-namer/", "Delivery file namer"], ["/en/send-size/", "Send size checker"], ["/en/project-timer/", "Project timer"], ["/en/quote-followup/", "Quote follow-up messages"], ["/en/payment-schedule/", "Payment schedule"], ["/en/brand-handover/", "Brand guidelines"], ["/en/feedback-board/", "Feedback board"], ["/en/cv-builder/", "CV builder"]]).map((x) => `<a role="menuitem" href="${x[0]}">${x[1]}</a>`).join("")}</div></span></div></div></header>
<main id="main" class="w${o.wide ? " wide" : ""}${o.wide === "x" ? " xw" : ""}">${o.body}</main>
<footer class="f" aria-label="${lang === "ar" ? "تذييل الموقع" : "Site footer"}"><div class="w wide"><div class="fg">
<div class="fb"><a class="logo" href="/?lang=${lang}">MK · ${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}</a><p>${lang === "ar" ? "مصمم جرافيك أول 2D و3D. هويات بصرية ومنتجات ثلاثية الأبعاد وعبوات وحملات سوشيال ميديا لعلامات في مصر والسعودية وسلطنة عُمان." : "Senior 2D & 3D graphic designer. Brand identities, 3D product visuals, packaging and social media campaigns for brands in Egypt, Saudi Arabia and Oman."}</p><a class="fcta" href="${WA}" rel="noopener">${t.wa}</a></div>
<nav class="fc" aria-label="${lang === "ar" ? "روابط سريعة" : "Quick links"}"><h2>${lang === "ar" ? "روابط سريعة" : "Quick links"}</h2><a href="/?lang=${lang}#portfolio">${t.port}</a><a href="${lang === "ar" ? "/articles/" : "/en/articles/"}">${t.art}</a><a href="/blog/">${t.blog}</a><a href="${lang === "ar" ? "/cv-templates/" : "/en/cv-templates/"}">${lang === "ar" ? "قوالب السيرة الذاتية" : "CV templates"}</a><a href="${lang === "ar" ? "/cv-builder/" : "/en/cv-builder/"}">${lang === "ar" ? "منشئ السيرة الذاتية" : "CV builder"}</a><a href="${lang === "ar" ? "/pricing/" : "/en/pricing/"}">${lang === "ar" ? "حاسبة التسعير" : "Pricing calculator"}</a><a href="${lang === "ar" ? "/feedback-board/" : "/en/feedback-board/"}">${lang === "ar" ? "لوحة الملاحظات" : "Feedback board"}</a><a href="${lang === "ar" ? "/portfolio-ranker/" : "/en/portfolio-ranker/"}">${lang === "ar" ? "ترتيب البورتفوليو" : "Portfolio ranker"}</a></nav>
<nav class="fc" aria-label="${t.svc}"><h2>${t.svc}</h2>${sh()}</nav>
<div class="fc"><h2>${lang === "ar" ? "تواصل" : "Contact"}</h2><a href="${WA}" rel="noopener">WhatsApp</a><a href="mailto:mkelwayzy@gmail.com">mkelwayzy@gmail.com</a><a href="${IG}" rel="me noopener">Instagram</a><a href="${BEH}" rel="me noopener">Behance</a><a href="https://www.linkedin.com/company/beigestudio-eg/" rel="me noopener">LinkedIn</a></div>
</div><p class="fr">© ${new Date().getFullYear()} ${t.rights}${o.other ? ` · <a href="${o.other}" hreflang="${lang === "ar" ? "en" : "ar"}">${t.other}</a>` : ""}</p></div></footer>${fabHtml(lang)}${o.tail || ""}</body></html>`;
}
const pinBtn = (url, media, desc, lang) => `<a class="pin" href="https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(media)}&description=${encodeURIComponent(desc)}" target="_blank" rel="noopener" data-pin-do="buttonPin" data-pin-custom="true">📌 ${lang === "ar" ? "احفظ على Pinterest" : "Save on Pinterest"}</a>`;
const projFor = (s) => cms.projects.filter((p) => new RegExp(s.match, "i").test([p.categoryEn, p.titleEn].join(" "))).slice(0, 4);
const projCards = (list, lang) => `<div class="grid">${list.map((p) => `<figure class="card" style="margin:0"><img src="${img(p.imageUrl, 480)}" srcset="${sets(p.imageUrl)}" sizes="(max-width:600px) 90vw, 240px" width="480" height="480" loading="lazy" decoding="async" alt="${esc(lang === "ar" ? p.titleAr : p.titleEn)}"><div><b>${esc(lang === "ar" ? p.titleAr : p.titleEn)}</b><span>${esc(lang === "ar" ? p.categoryAr : p.categoryEn)} · ${esc(p.year)}</span></div></figure>`).join("")}</div>`;
const ENART = {};
if (fs.existsSync("src/seo/articles-en")) for (const f of fs.readdirSync("src/seo/articles-en").filter((f) => f.endsWith(".json"))) { const e = JSON.parse(fs.readFileSync("src/seo/articles-en/" + f, "utf8")); ENART[e.slug] = e; }
const artCards = (list, lang = "ar") => { const l = lang === "en" ? list.filter((a) => ENART[a.slug]) : list; return `<div class="grid">${l.map((a) => { const e = lang === "en" ? ENART[a.slug] : null; return `<a class="card" href="${lang === "en" ? "/en" : ""}/articles/${a.slug}.html"><img src="/assets/articles/${a.slug}${lang === "en" ? "-en" : ""}.jpg" width="600" height="315" loading="lazy" decoding="async" alt="${esc(e ? e.imgAlt : a.imgAlt)}"><div><b>${esc(e ? e.title : a.titleAr)}</b><span>${esc(a.date.slice(0, 10))}</span></div></a>`; }).join("")}</div>`; };

// ---------- service pages + landing ----------
for (const lang of ["ar", "en"]) {
  const o = lang === "ar" ? "en" : "ar";
  for (const s of services) {
    const A = lang === "ar", url = `${ORIGIN}/${lang}/services/${s.slug}/`;
    const title = A ? s.titleAr : s.titleEn, desc = A ? s.descAr : s.descEn, pr = projFor(s);
    const faq = A ? s.faqAr : s.faqEn, bc = [[L[lang].home, `${ORIGIN}/${lang}/`], [L[lang].svc, `${ORIGIN}/${lang}/#services`], [A ? s.nameAr : s.nameEn, url]];
    const rel = articles.filter((a) => (a.service || []).includes(s.slug)).slice(0, 3);
    const body = `${bcHtml(bc.map((c) => [c[0], c[1].replace(ORIGIN, "")]))}<h1>${esc(A ? s.h1Ar : s.h1En)}</h1><p class="lead">${esc(A ? s.introAr : s.introEn)}</p>
<div class="row"><a class="btn" href="${WA}" rel="noopener">${L[lang].wa}</a><a class="btn o" href="/?lang=${lang}#portfolio">${L[lang].open}</a></div>
<h2>${A ? "ما الذي تحصل عليه" : "What you get"}</h2><ul>${(A ? s.includesAr : s.includesEn).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>${A ? "كيف أعمل" : "How I work"}</h2><ol>${(A ? s.processAr : s.processEn).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
${pr.length ? `<h2>${A ? "أعمال من هذه الخدمة" : "Work from this service"}</h2>${projCards(pr, lang)}` : ""}
<h2>${A ? "أسئلة شائعة" : "FAQ"}</h2>${faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
${rel.length && A ? `<h2>مقالات ذات صلة</h2>${artCards(rel)}` : ""}${rel.length && !A && rel.some((r) => ENART[r.slug]) ? `<h2>Related articles</h2>${artCards(rel, "en")}` : ""}
<h2>${A ? "خدمات أخرى" : "Other services"}</h2><ul>${services.filter((x) => x !== s).map((x) => `<li><a href="/${lang}/services/${x.slug}/">${esc(A ? x.nameAr : x.nameEn)}</a></li>`).join("")}</ul>`;
    w(`${lang}/services/${s.slug}/index.html`, shell({ lang, title, desc, url, other: `/${o}/services/${s.slug}/`, alts: [["ar", `${ORIGIN}/ar/services/${s.slug}/`], ["en", `${ORIGIN}/en/services/${s.slug}/`], ["x-default", `${ORIGIN}/en/services/${s.slug}/`]], body,
      ld: [{ "@context": "https://schema.org", "@graph": [PERSON, ORG, { "@type": "Service", "@id": url + "#service", name: A ? s.nameAr : s.nameEn, serviceType: s.nameEn, description: desc, url, inLanguage: lang, provider: { "@id": ORIGIN + "/#studio" }, areaServed: ["Egypt", "Saudi Arabia", "Oman"] }, crumbs(bc), { "@type": "FAQPage", mainEntity: faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] }] }));
    add(url, today, pr.map((p) => p.imageUrl));
  }
  const A = lang === "ar", url = `${ORIGIN}/${lang}/`;
  const title = A ? "مصطفى خالد | مصمم جرافيك: هوية بصرية، 3D، سوشيال ميديا" : "Mostafa Khaled | Graphic Designer: Brand Identity, 3D, Social Media";
  const desc = A ? "مصطفى خالد، مصمم جرافيك أول 2D و3D. تصميم هويات بصرية ومنتجات ثلاثية الأبعاد وعبوات ومنيو وحملات سوشيال ميديا لعملاء في مصر والسعودية وعُمان." : "Mostafa Khaled, senior 2D & 3D graphic designer. Brand identity, 3D product visualization, packaging, menus and social campaigns for clients in Egypt, Saudi Arabia and Oman.";
  const body = `<h1>${A ? "مصطفى خالد، مصمم جرافيك أول 2D و3D" : "Mostafa Khaled, senior 2D & 3D graphic designer"}</h1><p class="lead">${esc(A ? cms.config.aboutBioAr.replace(/\s*\([A-Za-z0-9&+ .\-]+\)/g, "") : cms.config.aboutBioEn)}</p>
<div class="row"><a class="btn" href="/?lang=${lang}#portfolio">${L[lang].open}</a><a class="btn o" href="${WA}" rel="noopener">${L[lang].wa}</a></div>
<h2 id="services">${L[lang].svc}</h2><div class="grid">${services.map((s) => `<a class="card" href="/${lang}/services/${s.slug}/"><div><b>${esc(A ? s.nameAr : s.nameEn)}</b><span>${esc((A ? s.descAr : s.descEn).slice(0, 110))}…</span></div></a>`).join("")}</div>
<h2>${A ? "أعمال مختارة" : "Selected work"}</h2>${projCards(cms.projects.slice(0, 8), lang)}
${articles.length && A ? `<h2>أحدث المقالات</h2>${artCards(articles.slice(0, 6))}<p><a href="/articles/">${L.ar.all}</a></p>` : ""}${!A && Object.keys(ENART).length ? `<h2>Latest articles</h2>${artCards(articles.filter((a) => ENART[a.slug]).slice(0, 6), "en")}<p><a href="/en/articles/">${L.en.all}</a></p>` : ""}
<h2>${A ? "أين أعمل" : "Where I work"}</h2><p>${A ? "أعمل مع علامات في مصر والسعودية وسلطنة عُمان، عن بعد أو بالتنسيق المباشر." : "I work with brands in Egypt, Saudi Arabia and Oman, remotely or in direct coordination."}</p>`;
  w(`${lang}/index.html`, shell({ lang, title, desc, url, other: `/${o}/`, alts: [["ar", ORIGIN + "/ar/"], ["en", ORIGIN + "/en/"], ["x-default", ORIGIN + "/"]], body, wide: true, ld: [{ "@context": "https://schema.org", "@graph": [PERSON, ORG, { "@type": "WebPage", "@id": url + "#page", url, name: title, inLanguage: lang, about: { "@id": ORIGIN + "/#person" }, isPartOf: { "@id": ORIGIN + "/#website" } }] }] }));
  add(url, today, cms.projects.slice(0, 8).map((p) => p.imageUrl));
}
add(ORIGIN + "/", today, [ORIGIN + "/assets/og-cover.jpg"]);

// ---------- instagram-post article pages ----------
for (const p of posts) {
  const url = `${ORIGIN}/p/${p.id}.html`, desc = (plain(p.captionAr || p.captionEn) || p.titleAr).slice(0, 170);
  const slides = p.slides.map((s) => `${ORIGIN}/${s}`), cap = plain(p.captionAr || p.captionEn);
  const isReel = p.type === "reel";
  const body = `${bcHtml([[L.ar.home, "/ar/"], [L.ar.blog, "/blog/"], [p.titleAr, ""]])}<h1>${esc(p.titleAr)}</h1><p class="meta">${esc(p.date)} · ${esc(p.seriesAr || "")}</p>
${isReel && p.video ? `<figure><video controls preload="none" playsinline poster="/${p.slides[0]}" style="width:100%;max-height:80vh;border-radius:14px;background:#000"><source src="/${p.video}" type="video/mp4"></video></figure>` : ""}
<p class="lead">${esc(cap)}</p>
${p.slides.map((s, i) => `<figure><img src="/${s}" width="1000" height="${isReel ? 1778 : 1250}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" alt="${esc(p.titleAr)} - ${i + 1}/${p.slides.length}"><figcaption>${i + 1}/${p.slides.length}</figcaption></figure>`).join("")}
<div class="row"><a class="btn" href="/#blog/${p.id}">${A_open()}</a>${p.link ? `<a class="btn o" href="${esc(p.link)}" rel="noopener">Instagram</a>` : ""}${pinBtn(url, slides[0], p.titleAr, "ar")}</div>
<p><a href="/blog/">${L.ar.blog}</a> · <a href="/ar/services/${services[0].slug}/">${services[0].nameAr}</a> · <a href="/articles/">${L.ar.art}</a></p>`;
  function A_open() { return "افتح في معرض الأعمال"; }
  w(`p/${p.id}.html`, shell({ lang: "ar", other: `/en/p/${p.id}.html`, alts: [["ar", url], ["en", `${ORIGIN}/en/p/${p.id}.html`], ["x-default", url]], title: `${p.titleAr} | مصطفى خالد`, desc, url, type: "article", date: p.date, og: slides[0], ogAlt: p.titleAr, body,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": url + "#post", headline: p.titleAr, alternativeHeadline: p.titleEn, description: desc, datePublished: p.date, dateModified: p.date, inLanguage: "ar", image: slides.map((u) => ({ "@type": "ImageObject", url: u, contentUrl: u })), author: { "@id": ORIGIN + "/#person" }, publisher: { "@id": ORIGIN + "/#studio" }, mainEntityOfPage: url, isPartOf: { "@type": "Blog", "@id": ORIGIN + "/blog/", name: "مدونة مصطفى خالد" }, ...(isReel && p.video ? { video: { "@type": "VideoObject", name: p.titleAr, description: desc, thumbnailUrl: slides[0], uploadDate: p.date, contentUrl: `${ORIGIN}/${p.video}` } } : {}) }, PERSON, ORG, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.blog, ORIGIN + "/blog/"], [p.titleAr, url]])] }] }));
  add(url, p.date, slides.slice(0, 5));
}
// ---------- blog archive ----------
{
  const url = ORIGIN + "/blog/", title = "مدونة التصميم | كاروسيل وريلز من بيج ستوديو", desc = "دروس تصميم قصيرة بالعربي: التباين والمساحة السلبية والألوان والتكوين وغيرها، على شكل كاروسيل وريلز من بيج ستوديو.";
  const items = posts.map((p) => `<a class="card" href="/p/${p.id}.html"><img src="/${p.slides[0]}" width="400" height="${p.type === "reel" ? 711 : 500}" loading="lazy" decoding="async" alt="${esc(p.titleAr)}"><div><b>${esc(p.titleAr)}</b><span>${esc(p.date)} · ${esc(p.seriesAr || "")}</span></div></a>`).join("");
  w("blog/index.html", shell({ lang: "ar", title, desc, url, wide: true, other: "/en/blog/", alts: [["ar", url], ["en", ORIGIN + "/en/blog/"], ["x-default", url]], body: `<h1>مدونة التصميم</h1><p class="lead">${esc(desc)}</p><div class="grid">${items}</div><p><a href="/articles/">${L.ar.art}</a></p>`,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": url, url, name: title, inLanguage: "ar" }, { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/p/${p.id}.html`, name: p.titleAr })) }, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.blog, url]])] }] }));
  add(url, today);
}

// ---------- English blog (strict language separation) ----------
const BEN = JSON.parse(fs.readFileSync("src/seo/blog-en.json", "utf8"));
fs.writeFileSync("assets/blog-en.json", JSON.stringify(BEN));
for (const p of posts) {
  const url = `${ORIGIN}/en/p/${p.id}.html`, arUrl = `${ORIGIN}/p/${p.id}.html`, cap = plain(BEN[p.id] || p.captionEn || ""), desc = (cap || p.titleEn).slice(0, 170);
  const slides = p.slides.map((s) => `${ORIGIN}/${s}`), isReel = p.type === "reel";
  const body = `${bcHtml([[L.en.home, "/en/"], [L.en.blog, "/en/blog/"], [p.titleEn, ""]])}<h1>${esc(p.titleEn)}</h1><p class="meta">${esc(p.date)} · ${esc(p.seriesEn || "")}</p>
${isReel && p.video ? `<figure><video controls preload="none" playsinline poster="/${p.slides[0]}" style="width:100%;max-height:80vh;border-radius:14px;background:#000"><source src="/${p.video}" type="video/mp4"></video></figure>` : ""}
<p class="lead">${esc(cap)}</p>
${p.slides.map((s, i) => `<figure><img src="/${s}" width="1000" height="${isReel ? 1778 : 1250}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" alt="${esc(p.titleEn)} - ${i + 1}/${p.slides.length}"><figcaption>${i + 1}/${p.slides.length}</figcaption></figure>`).join("")}
<div class="row"><a class="btn" href="/?lang=en#blog/${p.id}">Open in the interactive portfolio</a>${p.link ? `<a class="btn o" href="${esc(p.link)}" rel="noopener">Instagram</a>` : ""}${pinBtn(url, slides[0], p.titleEn, "en")}</div>
<p><a href="/en/blog/">${L.en.blog}</a> · <a href="/en/services/${services[0].slug}/">${services[0].nameEn}</a> · <a href="/en/articles/">${L.en.art}</a></p>`;
  w(`en/p/${p.id}.html`, shell({ lang: "en", other: `/p/${p.id}.html`, alts: [["ar", arUrl], ["en", url], ["x-default", arUrl]], title: `${p.titleEn} | Mostafa Khaled`, desc, url, type: "article", date: p.date, og: slides[0], ogAlt: p.titleEn, body,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": url + "#post", headline: p.titleEn, description: desc, datePublished: p.date, dateModified: p.date, inLanguage: "en", image: slides.map((u) => ({ "@type": "ImageObject", url: u, contentUrl: u })), author: { "@id": ORIGIN + "/#person" }, publisher: { "@id": ORIGIN + "/#studio" }, mainEntityOfPage: url }, PERSON, ORG, crumbs([[L.en.home, ORIGIN + "/en/"], [L.en.blog, ORIGIN + "/en/blog/"], [p.titleEn, url]])] }] }));
  add(url, p.date, slides.slice(0, 5));
}
{
  const url = ORIGIN + "/en/blog/", title = "Design Blog | Carousels and Reels from Beige Studio", desc = "Short graphic design lessons: contrast, negative space, color, composition and more, as carousels and reels from Beige Studio.";
  const items = posts.map((p) => `<a class="card" href="/en/p/${p.id}.html"><img src="/${p.slides[0]}" width="400" height="${p.type === "reel" ? 711 : 500}" loading="lazy" decoding="async" alt="${esc(p.titleEn)}"><div><b>${esc(p.titleEn)}</b><span>${esc(p.date)} · ${esc(p.seriesEn || "")}</span></div></a>`).join("");
  w("en/blog/index.html", shell({ lang: "en", title, desc, url, wide: true, other: "/blog/", alts: [["ar", ORIGIN + "/blog/"], ["en", url], ["x-default", ORIGIN + "/blog/"]], body: `<h1>Design blog</h1><p class="lead">${esc(desc)}</p><div class="grid">${items}</div><p><a href="/en/articles/">${L.en.art}</a></p>`,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": url, url, name: title, inLanguage: "en" }, { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/en/p/${p.id}.html`, name: p.titleEn })) }, crumbs([[L.en.home, ORIGIN + "/en/"], [L.en.blog, url]])] }] }));
  add(url, today);
}
// ---------- long-form articles (ar + en) ----------
const ARTDIR = "articles";
const AT = { ar: { read: (n) => `${n} دقائق قراءة`, by: "مصطفى خالد", faq: "أسئلة شائعة", src: "المصادر", svc: "خدمات مرتبطة", also: "اقرأ أيضاً", site: "مصطفى خالد", gp: "/articles/" }, en: { read: (n) => `${n} min read`, by: "Mostafa Khaled", faq: "FAQ", src: "Sources", svc: "Related services", also: "Read next", site: "Mostafa Khaled", gp: "/en/articles/" } };
for (const a of articles) {
  const urls2 = { ar: `${ORIGIN}/articles/${a.slug}.html`, en: `${ORIGIN}/en/articles/${a.slug}.html` };
  const hasEn = !!ENART[a.slug];
  const alts = hasEn ? [["ar", urls2.ar], ["en", urls2.en], ["x-default", urls2.ar]] : [];
  for (const lang of hasEn ? ["ar", "en"] : ["ar"]) {
    const en = lang === "en", E = ENART[a.slug], t = AT[lang], url = urls2[lang];
    const sfx = en ? "-en" : "", cover = `${ORIGIN}/assets/articles/${a.slug}${sfx}.jpg`, pin = `${ORIGIN}/assets/articles/${a.slug}${sfx}-pin.jpg`;
    const v = en ? { title: E.title, desc: E.desc, lead: E.lead, sections: E.sections, faq: E.faq, sources: E.sources, imgAlt: E.imgAlt, kw: E.kw } : { title: a.titleAr, desc: a.descAr, lead: a.leadAr, sections: a.sections, faq: a.faq, sources: a.sources, imgAlt: a.imgAlt, kw: a.kw };
    const rel = (a.related || []).map((s) => articles.find((x) => x.slug === s)).filter(Boolean).slice(0, 3);
    const svc = (a.service || []).map((s) => services.find((x) => x.slug === s)).filter(Boolean);
    const body = `${bcHtml([[L[lang].home, `/${lang}/`], [L[lang].art, t.gp], [v.title, ""]])}<h1>${esc(v.title)}</h1><p class="meta">${esc(a.date.slice(0, 10))} · ${t.read(a.readMin)} · ${t.by}</p>
<p class="lead">${esc(v.lead)}</p>
<figure><img class="hero" src="/assets/articles/${a.slug}${sfx}.jpg" width="1200" height="630" fetchpriority="high" decoding="async" alt="${esc(v.imgAlt)}"></figure>
${v.sections.map((s) => `<h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${x}</p>`).join("")}${s.ul ? `<ul>${s.ul.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}${s.ol ? `<ol>${s.ol.map((x) => `<li>${x}</li>`).join("")}</ol>` : ""}`).join("")}
${v.faq && v.faq.length ? `<h2>${t.faq}</h2>${v.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}` : ""}
${v.sources && v.sources.length ? `<h2>${t.src}</h2><ul class="src">${v.sources.map((s) => `<li><a href="${esc(s.u)}" rel="noopener nofollow">${esc(s.t)}</a></li>`).join("")}</ul>` : ""}
<div class="row">${pinBtn(url, pin, v.title, lang)}<a class="btn" href="${WA}" rel="noopener">${L[lang].wa}</a></div>
${svc.length ? `<h2>${t.svc}</h2><ul>${svc.map((s) => `<li><a href="/${lang}/services/${s.slug}/">${esc(en ? s.nameEn : s.nameAr)}</a></li>`).join("")}</ul>` : ""}
${rel.length && (!en || rel.some((r) => ENART[r.slug])) ? `<h2>${t.also}</h2>${artCards(rel, lang)}` : ""}`;
    w(en ? `en/${ARTDIR}/${a.slug}.html` : `${ARTDIR}/${a.slug}.html`, shell({ lang, title: v.title + " | " + t.site, desc: v.desc, url, alts, other: hasEn ? urls2[en ? "ar" : "en"].replace(ORIGIN, "") : undefined, type: "article", date: a.date, mod: a.modified || a.date, og: cover, ogw: 1200, ogh: 630, ogAlt: v.imgAlt, body,
      ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": url + "#post", headline: v.title, description: v.desc, datePublished: a.date, dateModified: a.modified || a.date, inLanguage: lang, keywords: v.kw, image: [cover, pin], author: { "@id": ORIGIN + "/#person" }, publisher: { "@id": ORIGIN + "/#studio" }, mainEntityOfPage: url, articleSection: "Graphic Design", wordCount: en ? (E.words || a.words) : a.words, ...(v.sources && v.sources.length ? { citation: v.sources.map((s) => s.u) } : {}) }, PERSON, ORG, crumbs([[L[lang].home, ORIGIN + `/${lang}/`], [L[lang].art, ORIGIN + t.gp], [v.title, url]]), ...(v.faq && v.faq.length ? [{ "@type": "FAQPage", mainEntity: v.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] : [])] }] }));
    add(url, (a.modified || a.date).slice(0, 10), [cover]);
  }
}
{
  const url = ORIGIN + "/articles/", title = "مقالات التصميم الجرافيكي | الهوية البصرية والاتجاهات والأدوات", desc = "مقالات بالعربي الفصيح عن التصميم الجرافيكي: الهوية البصرية، الاتجاهات الحديثة، الطباعة العربية، السوشيال ميديا، وربط أخبار اليوم بالتصميم.";
  w("articles/index.html", shell({ lang: "ar", title, desc, url, wide: true, other: Object.keys(ENART).length ? "/en/articles/" : undefined, alts: Object.keys(ENART).length ? [["ar", url], ["en", ORIGIN + "/en/articles/"], ["x-default", url]] : [], body: `<h1>مقالات التصميم الجرافيكي</h1><p class="lead">${esc(desc)}</p>${artCards(articles) || "<p>قريباً.</p>"}<h2>خدمات التصميم</h2><ul>${services.map((s) => `<li><a href="/ar/services/${s.slug}/">${esc(s.nameAr)}</a></li>`).join("")}</ul>`,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": url, url, name: title, inLanguage: "ar" }, { "@type": "ItemList", itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/articles/${a.slug}.html`, name: a.titleAr })) }, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.art, url]])] }] }));
  add(url, today);
  if (Object.keys(ENART).length) {
    const eu = ORIGIN + "/en/articles/", et = "Graphic Design Articles | Brand Identity, Trends and Tools", ed = "Articles on graphic design: brand identity, current trends, Arabic typography, social media, and news read through a design lens. Each one cites its sources.";
    w("en/articles/index.html", shell({ lang: "en", title: et, desc: ed, url: eu, wide: true, other: "/articles/", alts: [["ar", url], ["en", eu], ["x-default", url]], body: `<h1>Graphic design articles</h1><p class="lead">${esc(ed)}</p>${artCards(articles, "en")}<h2>Design services</h2><ul>${services.map((s) => `<li><a href="/en/services/${s.slug}/">${esc(s.nameEn)}</a></li>`).join("")}</ul>`,
      ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": eu, url: eu, name: et, inLanguage: "en" }, { "@type": "ItemList", itemListElement: articles.filter((a) => ENART[a.slug]).map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/en/articles/${a.slug}.html`, name: ENART[a.slug].title })) }, crumbs([[L.en.home, ORIGIN + "/en/"], [L.en.art, eu]])] }] }));
    add(eu, today);
  }
}
// ---------- CV templates page (ar + en) ----------
{
  const CVU = { ar: ORIGIN + "/cv-templates/", en: ORIGIN + "/en/cv-templates/" };
  const D = {
    ar: {
      title: "قوالب سيرة ذاتية عربي وإنجليزي مجانية متوافقة مع ATS (Word وPDF)", crumb: "قوالب السيرة الذاتية",
      desc: "ثلاثة قوالب سيرة ذاتية نظيفة بالعربية (RTL) والإنجليزية (LTR) بخط IBM Plex Sans Arabic. تحميل مجاني بصيغة DOCX وPDF، بتخطيط من عمود واحد يقرؤه نظام ATS.",
      h1: "قوالب سيرة ذاتية عربي وإنجليزي مجانية، جاهزة للتحميل",
      lead: "ثلاثة قوالب بعمود واحد، كل قالب بنسختين: عربية من اليمين إلى اليسار، وإنجليزية من اليسار إلى اليمين. تحمّلها بصيغة Word لتعدّل عليها، أو PDF لترى الشكل النهائي. صممتها بخط IBM Plex Sans Arabic لأنه واضح في الأحجام الصغيرة ويجمع العربية واللاتينية في عائلة واحدة.",
      T: [["classic", "كلاسيك", "عنوان في الوسط وخطوط رفيعة تفصل الأقسام. أهدأ الثلاثة وأنسبها للوظائف الإدارية والمالية والحكومية."], ["modern", "مودرن", "لون أخضر مزرق واحد للاسم وعناوين الأقسام. يعطي السيرة هوية واضحة دون أن يربك القراءة، ويناسب التسويق والتصميم والتقنية."], ["compact", "مدمج", "خط أصغر وأشرطة داكنة للعناوين. يتسع لمحتوى أكثر في صفحة واحدة، ويناسب من لديه سنوات خبرة كثيرة."]],
      btn: ["عربي Word", "عربي PDF", "English Word", "English PDF"], altP: (n) => "قالب سيرة ذاتية " + n + " بالعربية", altE: (n) => "قالب سيرة ذاتية " + n + " بالإنجليزية", item: (n) => "قالب سيرة ذاتية " + n,
      fh: "الخط: IBM Plex Sans Arabic", fp: "الخط مفتوح الترخيص (SIL OFL 1.1). حمّله وثبّته قبل فتح القوالب حتى تظهر كما صُممت. إن استخدمت Google Docs فهو موجود في قائمة الخطوط ولا تحتاج إلى تثبيت.", fz: "حمّل الخط (ZIP مع ملف الترخيص)", fg: "الخط على Google Fonts",
      ah: "كيف بُنيت لتناسب ATS", al: ["عمود واحد دون جداول أو صناديق نصية، فيقرأ النظام الملف من الأعلى إلى الأسفل.", "عناوين أقسام معتادة: الملخص المهني، الخبرة العملية، التعليم، المهارات، اللغات.", "نص حقيقي بلا صور ولا أيقونات، وبلا معلومات في الرأس أو التذييل.", "تواريخ واضحة تحت اسم الشركة، وليست في عمود جانبي.", "أشرطة العناوين في القالب المدمج تنسيق فقرة وليست صورة، فلا تعيق قراءة النص."],
      sh: "كيف تستعمل القالب في ست خطوات", sl: ["ثبّت الخط من الرابط أعلاه.", "حمّل القالب بالصيغة واللغة التي تحتاجها.", "استبدل النص التجريبي، واحذف الأقسام التي لا تنطبق عليك بدل أن تتركها فارغة.", "اكتب كل نقطة خبرة كإنجاز واحد يبدأ بفعل، وأضف رقماً حيث أمكن.", "خذ كلمات الوظيفة المطلوبة من الإعلان نفسه وضعها في الملخص والمهارات حيث تنطبق فعلاً.", "احفظ الملف باسم واضح مثل «الاسم - المسمى الوظيفي - CV»، وافتح نسخة PDF لتتأكد أن كل شيء في صفحة واحدة."],
      dh: "ما الذي يهم في تصميم السيرة الذاتية", dp: "السيرة الذاتية وثيقة تُقرأ في ثوانٍ، فالتصميم الجيد فيها هو ما يخدم هذه القراءة السريعة. القاعدة العامة في الصنعة: تسلسل بصري واضح بين الاسم والعناوين والنص، هوامش لا تقل عن 1.5 سم، وسطر لا يتجاوز نحو 90 حرفاً، ولون واحد بالكثير. في النص العربي تحديداً، يلزم ارتفاع سطر أكبر قليلاً من الإنجليزي لأن الحروف تمتد فوق الخط وتحته، وهذا مضبوط في القوالب.",
      qh: "أسئلة شائعة",
      faq: [["هل القوالب مجانية فعلاً؟", "نعم. تحميلها مجاني بلا تسجيل ولا بريد إلكتروني، وتستطيع تعديلها كما تشاء لسيرتك الشخصية. لا يجوز إعادة بيعها كقوالب."], ["ما معنى أن السيرة الذاتية متوافقة مع ATS؟", "أنظمة تتبع المتقدمين (ATS) تقرأ النص من الملف ثم تقسمه حسب عناوين الأقسام. لذلك بُنيت القوالب بعمود واحد، وبلا جداول أو صناديق نصية أو صور، وبعناوين أقسام معتادة. هذا يقلل احتمال أن يقرأ النظام ملفك بترتيب مختلط، لكنه لا يضمن القبول، فكل نظام يعمل بطريقته."], ["أي صيغة أرسل للشركة: Word أم PDF؟", "إن لم تحدد الشركة صيغة فأرسل DOCX، لأن النص فيه يُخزَّن بترتيبه المنطقي وهو الأسلم مع النصوص العربية في أنظمة القراءة. استخدم PDF حين تُرسل الملف مباشرة إلى شخص سيقرؤه بعينه، لأن شكله ثابت على كل الأجهزة."], ["لماذا تظهر الحروف مختلفة عندي بعد فتح الملف؟", "لأن الخط غير مثبت على جهازك. حمّل خط IBM Plex Sans Arabic من الرابط أعلاه وثبّته ثم أعد فتح الملف. الخط مرخص بترخيص SIL Open Font License، وهو يسمح بالاستخدام والتوزيع."], ["هل أستطيع فتحها في Google Docs؟", "نعم. ارفع ملف DOCX إلى Google Drive وافتحه بـ Google Docs. الخط متوفر هناك ضمن قائمة الخطوط باسم IBM Plex Sans Arabic، فيبقى الشكل كما هو."], ["كم صفحة يجب أن تكون السيرة الذاتية؟", "صفحة واحدة لمن لديه خبرة أقل من عشر سنوات، وصفحتان كحد أقصى لمن لديه أكثر. القوالب الثلاثة مصممة لتتسع لصفحة واحدة بمحتواها التجريبي."]],
      ch: "تحتاج سيرة ذاتية مصممة لك؟", cp: "إن أردت سيرة ذاتية مصممة على خبرتك ومجالك، أو هوية كاملة لحضورك المهني، راسلني على واتساب وأخبرك بما يناسبك.", wa: "تواصل واتساب", ogAlt: "قالبا سيرة ذاتية عربي وإنجليزي"
    },
    en: {
      title: "Free Arabic and English CV Templates, ATS-Friendly (Word and PDF)", crumb: "CV templates",
      desc: "Three clean CV templates in Arabic (RTL) and English (LTR), set in IBM Plex Sans Arabic. Free DOCX and PDF downloads, single-column layout that ATS software can read.",
      h1: "Free Arabic and English CV templates, ready to download",
      lead: "Three single-column templates, each in two versions: Arabic right to left and English left to right. Download Word to edit, or PDF to see the final look. They are set in IBM Plex Sans Arabic because it stays clear at small sizes and carries Arabic and Latin in one family.",
      T: [["classic", "Classic", "Centered header and thin rules between sections. The calmest of the three, suited to admin, finance and government roles."], ["modern", "Modern", "One teal accent for the name and section headings. It gives the CV a clear identity without hurting readability, and fits marketing, design and tech."], ["compact", "Compact", "Smaller type and dark heading bars. It fits more content on one page, for people with many years of experience."]],
      btn: ["Arabic Word", "Arabic PDF", "English Word", "English PDF"], altP: (n) => n + " CV template in Arabic", altE: (n) => n + " CV template in English", item: (n) => n + " CV template",
      fh: "The font: IBM Plex Sans Arabic", fp: "The font is open source (SIL OFL 1.1). Download and install it before opening the templates so they look as designed. In Google Docs it is already in the font list and needs no install.", fz: "Download the font (ZIP with license)", fg: "Font on Google Fonts",
      ah: "How they are built for ATS", al: ["One column with no tables or text boxes, so the system reads the file top to bottom.", "Standard section headings: summary, work experience, education, skills, languages.", "Real text only, with no images or icons and nothing in the header or footer.", "Dates sit as text under the company name, not in a side column.", "The heading bars in the Compact template are paragraph shading, not images, so text stays readable."],
      sh: "How to use a template in six steps", sl: ["Install the font from the link above.", "Download the template in the format and language you need.", "Replace the sample text and delete sections that do not apply instead of leaving them empty.", "Write each experience bullet as one achievement that starts with a verb, and add a number where you can.", "Take the keywords from the job posting itself and place them in your summary and skills where they truly apply.", "Save the file with a clear name such as \"Name - Job Title - CV\" and check the PDF to confirm everything fits on one page."],
      dh: "What matters in CV design", dp: "A CV is read in seconds, so good design here means serving that fast read. The general craft rule: a clear visual hierarchy between name, headings and body, margins of at least 1.5 cm, lines no longer than about 90 characters, and one color at most. In Arabic text the line height needs to be slightly larger than in English because letters extend above and below the line, and the templates already account for it.",
      qh: "FAQ",
      faq: [["Are the templates really free?", "Yes. Download is free with no signup and no email, and you can edit them freely for your own CV. Reselling them as templates is not allowed."], ["What does ATS-friendly mean?", "Applicant tracking systems (ATS) extract text from the file and split it by section headings. The templates therefore use one column, no tables, text boxes or images, and standard headings. This lowers the chance of the system reading your file in a mixed order, but it does not guarantee acceptance, because each system works differently."], ["Which format should I send: Word or PDF?", "If the employer does not specify, send DOCX. Its text is stored in logical order, which is safer for Arabic in parsing systems. Use PDF when sending directly to a person who will read it, because the layout stays fixed on every device."], ["Why do the letters look different when I open the file?", "The font is not installed on your device. Download IBM Plex Sans Arabic from the link above, install it and reopen the file. The font is licensed under the SIL Open Font License, which allows use and redistribution."], ["Can I open them in Google Docs?", "Yes. Upload the DOCX to Google Drive and open it with Google Docs. The font is in its list as IBM Plex Sans Arabic, so the look stays the same."], ["How long should a CV be?", "One page for under ten years of experience, two pages at most for more. All three templates are designed to hold their sample content on one page."]],
      ch: "Need a CV designed for you?", cp: "If you want a CV designed around your experience and field, or a full identity for your professional presence, message me on WhatsApp and I will tell you what fits.", wa: "WhatsApp me", ogAlt: "Arabic and English CV templates"
    }
  };
  for (const lang of ["ar", "en"]) {
    const d = D[lang], url = CVU[lang], t = L[lang], home = `/${lang}/`;
    const card = (x) => `<article class="cvc"><h3>${x[1]}</h3><p>${x[2]}</p><div class="cvp"><a href="/assets/cv/cv-template-${x[0]}-ar.pdf"><img src="/assets/cv/preview-${x[0]}-ar.webp" width="520" height="590" decoding="async" alt="${esc(d.altP(x[1]))}"></a><a href="/assets/cv/cv-template-${x[0]}-en.pdf"><img src="/assets/cv/preview-${x[0]}-en.webp" width="520" height="590" decoding="async" alt="${esc(d.altE(x[1]))}"></a></div><div class="row"><a class="btn" href="/assets/cv/cv-template-${x[0]}-ar.docx" download>${d.btn[0]}</a><a class="btn o" href="/assets/cv/cv-template-${x[0]}-ar.pdf" download>${d.btn[1]}</a><a class="btn" href="/assets/cv/cv-template-${x[0]}-en.docx" download>${d.btn[2]}</a><a class="btn o" href="/assets/cv/cv-template-${x[0]}-en.pdf" download>${d.btn[3]}</a></div></article>`;
    const body = `${bcHtml([[t.home, home], [d.crumb, ""]])}<h1>${d.h1}</h1><p class="lead">${d.lead}</p><p><a class="btn" href="${lang === "ar" ? "/cv-builder/" : "/en/cv-builder/"}">${lang === "ar" ? "أنشئ سيرتك الآن بالمنشئ المجاني" : "Build your CV with the free builder"}</a></p><div class="cvg">${d.T.map(card).join("")}</div>
<h2>${d.fh}</h2><p>${d.fp}</p><div class="row"><a class="btn" href="/assets/cv/IBM-Plex-Sans-Arabic-OFL.zip" download>${d.fz}</a><a class="btn o" href="https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic" rel="noopener">${d.fg}</a></div>
<h2>${d.ah}</h2><ul>${d.al.map((x) => `<li>${x}</li>`).join("")}</ul><h2>${d.sh}</h2><ol>${d.sl.map((x) => `<li>${x}</li>`).join("")}</ol><h2>${d.dh}</h2><p>${d.dp}</p>
<h2>${d.qh}</h2>${d.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
<h2>${d.ch}</h2><p>${d.cp}</p><div class="row"><a class="btn" href="${WA}" rel="noopener">${d.wa}</a><a class="btn o" href="/${lang}/services/${services[0].slug}/">${esc(lang === "ar" ? services[0].nameAr : services[0].nameEn)}</a></div>`;
    const ld = [{ "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", "@id": url, url, name: d.title, description: d.desc, inLanguage: lang, isPartOf: { "@id": ORIGIN + "/#website" }, primaryImageOfPage: ORIGIN + "/assets/cv/og-cv-templates.jpg" },
      { "@type": "ItemList", itemListElement: d.T.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "DigitalDocument", name: d.item(x[1]), description: x[2], inLanguage: ["ar", "en"], isAccessibleForFree: true, author: { "@id": ORIGIN + "/#person" }, encoding: ["docx", "pdf"].map((f) => ({ "@type": "MediaObject", contentUrl: `${ORIGIN}/assets/cv/cv-template-${x[0]}-${lang}.${f}`, encodingFormat: f === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })) } })) },
      { "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
      crumbs([[t.home, ORIGIN + home], [d.crumb, url]])] }];
    w(lang === "ar" ? "cv-templates/index.html" : "en/cv-templates/index.html", shell({ lang, title: d.title + " | " + (lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"), desc: d.desc, url, wide: true, og: ORIGIN + "/assets/cv/og-cv-templates.jpg", ogw: 1200, ogh: 630, ogAlt: d.ogAlt, body, ld, other: lang === "ar" ? "/en/cv-templates/" : "/cv-templates/", alts: [["ar", CVU.ar], ["en", CVU.en], ["x-default", CVU.ar]] }));
    add(url, today, [ORIGIN + "/assets/cv/og-cv-templates.jpg"]);
  }
}
// ---------- CV builder pages ----------
{
  const BU = { ar: ORIGIN + "/cv-builder/", en: ORIGIN + "/en/cv-builder/" };
  const D = {
    ar: {
      title: "منشئ السيرة الذاتية مجاناً: اكتب بياناتك وحمّل PDF وWord", crumb: "منشئ السيرة الذاتية",
      desc: "أنشئ سيرتك الذاتية بالعربية أو الإنجليزية مجاناً: املأ النموذج، شاهد المعاينة مباشرة، اختر من ثلاثة قوالب، وحمّلها بصيغة PDF أو Word. كل شيء يعمل في متصفحك ولا تُرسل بياناتك إلى أي خادم.",
      h1: "منشئ السيرة الذاتية: املأ بياناتك وحمّلها PDF أو Word",
      lead: "اكتب بياناتك في النموذج وشاهد سيرتك تتشكل أمامك على صفحة A4 واحدة. اختر من ثلاثة قوالب، بالعربية من اليمين إلى اليسار أو بالإنجليزية من اليسار إلى اليمين، ثم حمّل ملف PDF بخط IBM Plex Sans Arabic أو ملف Word بعمود واحد يقرؤه نظام ATS.",
      priv: "<b>بياناتك تبقى على جهازك.</b> الصفحة تبني الملف داخل متصفحك، ولا يُرسل اسمك ولا هاتفك ولا أي حقل آخر إلى أي خادم. الحفظ في المتصفح اختياري، وزر مسح البيانات يزيل كل شيء.",
      ready: "تفضّل قوالب جاهزة لتعدّل عليها في Word؟", readyBtn: "قوالب السيرة الذاتية الجاهزة",
      nj: "يحتاج منشئ السيرة الذاتية إلى تفعيل JavaScript في المتصفح. يمكنك بدلاً من ذلك تحميل القوالب الجاهزة من صفحة القوالب.",
      hh: "كيف يعمل المنشئ", hl: ["املأ الأقسام: البيانات الشخصية، الملخص، الخبرة، التعليم، المهارات، اللغات والدورات. كل قسم فارغ يُحذف من السيرة تلقائياً.", "اختر القالب ولغة السيرة واللون. تتغير المعاينة فوراً، ويضبط المنشئ حجم الخط ليتسع النص في صفحة واحدة ما أمكن.", "حمّل ملف PDF للإرسال المباشر، أو ملف Word إن أردت تعديله لاحقاً أو رفعه على موقع توظيف."],
      th: "القوالب الثلاثة", tl: [["كلاسيك", "عنوان في الوسط وخطوط رفيعة بين الأقسام، بعمود واحد. أهدأ القوالب وأنسبها للوظائف الإدارية والمالية والحكومية."], ["مودرن", "عمودان: شريط جانبي ملوّن للتواصل والمهارات واللغات، وعمود رئيسي للخبرة والتعليم. يعطي السيرة هوية واضحة."], ["مضغوط", "عمود واحد بخط أصغر وعناوين بشريط لوني، لمن عنده خبرة طويلة ويريد إبقاءها في صفحة واحدة."]],
      ah: "ملاحظة عن ATS والخطوط", ap: "ملف Word يخرج دائماً بعمود واحد دون جداول أو صناديق نصية، ولذلك يناسب أنظمة تتبع المتقدمين مهما كان القالب المختار. ملف PDF يحمل تصميم القالب كما تراه في المعاينة، وقالبا كلاسيك ومضغوط بعمود واحد أيضاً. ملف PDF يضمّن خط IBM Plex Sans Arabic، أما ملف Word فيستخدم خط Arial الموجود في كل جهاز حتى يفتح بشكل سليم في أي مكان.",
      qh: "أسئلة شائعة",
      faq: [["هل المنشئ مجاني؟", "نعم، مجاني بالكامل، بلا تسجيل ولا بريد إلكتروني ولا علامة مائية على الملف."], ["هل تُرسل بياناتي إلى خادم؟", "لا. كل شيء يعمل داخل متصفحك. الاسم والهاتف والخبرات لا تغادر جهازك، والحفظ في المتصفح اختياري ويمكن مسحه بزر واحد."], ["هل أستطيع كتابة السيرة بالعربية والإنجليزية؟", "نعم. اختر لغة السيرة: العربية تُكتب من اليمين إلى اليسار بتشكيل الحروف الصحيح، والإنجليزية من اليسار إلى اليمين. أنشئ نسخة لكل لغة إن احتجت الاثنتين."], ["هل تتسع السيرة في صفحة واحدة؟", "المنشئ يصغّر الخط تدريجياً حتى تتسع في صفحة A4 واحدة. إن كان النص أطول من ذلك ينبّهك ويضيف صفحة ثانية، والأفضل حينها اختصار الخبرات الأقدم."], ["أي ملف أرسل لجهة التوظيف؟", "PDF للإرسال بالبريد أو لمن يطلب سيرة بتصميمها كاملاً، وWord حين يطلب موقع التوظيف رفع ملف قابل للقراءة الآلية أو حين تريد التعديل لاحقاً."]],
      ch: "تحتاج سيرة ذاتية مصممة لك؟", cp: "إن أردت سيرة مصممة على خبرتك ومجالك، أو هوية كاملة لحضورك المهني، راسلني على واتساب.", wa: "راسلني على واتساب", app: "منشئ السيرة الذاتية"
    },
    en: {
      title: "Free CV Builder: Fill In Your Details and Download PDF and Word", crumb: "CV builder",
      desc: "Build your CV in Arabic or English for free: fill in the form, see a live preview, pick one of three templates and download it as PDF or Word. Everything runs in your browser and your data is never sent to a server.",
      h1: "CV builder: fill in your details, download PDF or Word",
      lead: "Type your details into the form and watch your CV take shape on a single A4 page. Pick one of three templates, in Arabic right to left or English left to right, then download a PDF set in IBM Plex Sans Arabic or a single-column Word file that ATS software can read.",
      priv: "<b>Your data stays on your device.</b> The page builds the file inside your browser. Your name, phone and every other field are never sent to a server. Saving in the browser is optional, and the clear button removes everything.",
      ready: "Prefer ready-made templates to edit in Word?", readyBtn: "Ready-made CV templates",
      nj: "The CV builder needs JavaScript enabled in your browser. You can download the ready-made templates from the templates page instead.",
      hh: "How the builder works", hl: ["Fill in the sections: personal details, summary, experience, education, skills, languages and courses. Any empty section is dropped from the CV automatically.", "Choose the template, the CV language and the color. The preview updates at once, and the builder tunes the font size so the text fits one page when it can.", "Download the PDF to send directly, or the Word file if you want to edit it later or upload it to a job site."],
      th: "The three templates", tl: [["Classic", "Centered header and thin rules between sections, one column. The calmest template, suited to admin, finance and government roles."], ["Modern", "Two columns: a colored side bar for contact, skills and languages, and a main column for experience and education. It gives the CV a clear identity."], ["Compact", "One column with smaller type and headings marked by a color bar, for people with a long record who want to keep it on one page."]],
      ah: "A note on ATS and fonts", ap: "The Word file is always a single column with no tables or text boxes, so it suits applicant tracking systems whichever template you pick. The PDF carries the template design as you see it in the preview, and Classic and Compact are single column too. The PDF embeds IBM Plex Sans Arabic. The Word file uses Arial, which every computer has, so it opens correctly anywhere.",
      qh: "FAQ",
      faq: [["Is the builder free?", "Yes, completely free, with no signup, no email and no watermark on the file."], ["Is my data sent to a server?", "No. Everything runs inside your browser. Your name, phone and experience never leave your device. Saving in the browser is optional and one button clears it."], ["Can I write the CV in Arabic and English?", "Yes. Pick the CV language: Arabic is set right to left with correct letter shaping, and English left to right. Build one version for each language if you need both."], ["Will it fit one page?", "The builder shrinks the font gradually until the CV fits one A4 page. If the text is longer than that it warns you and adds a second page, and the better fix is to shorten older roles."], ["Which file should I send an employer?", "PDF for email or when the employer wants your full design, and Word when a job site asks for a machine-readable file or when you want to edit it later."]],
      ch: "Need a CV designed for you?", cp: "If you want a CV designed around your experience and field, or a full identity for your professional presence, message me on WhatsApp.", wa: "WhatsApp me", app: "CV builder"
    }
  };
  for (const lang of ["ar", "en"]) {
    const d = D[lang], url = BU[lang], t = L[lang], home = `/${lang}/`, tpl = lang === "ar" ? "/cv-templates/" : "/en/cv-templates/";
    const body = `${bcHtml([[t.home, home], [d.crumb, ""]])}<h1>${d.h1}</h1><p class="lead">${d.lead}</p>
<div class="cvb-priv"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#0e7a5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:0 0 22px;margin-top:5px"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><div>${d.priv}</div></div>
<div id="cvb" class="cvb" data-ui="${lang}"><noscript><p>${d.nj}</p></noscript></div>
<p class="cvb-cta">${d.ready} <a href="${tpl}">${d.readyBtn}</a></p>
<h2>${d.hh}</h2><ol>${d.hl.map((x) => `<li>${x}</li>`).join("")}</ol>
<h2>${d.th}</h2><ul>${d.tl.map((x) => `<li><b>${x[0]}:</b> ${x[1]}</li>`).join("")}</ul>
<h2>${d.ah}</h2><p>${d.ap}</p>
<h2>${d.qh}</h2>${d.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
<h2>${d.ch}</h2><p>${d.cp}</p><div class="row"><a class="btn" href="${WA}" rel="noopener">${d.wa}</a></div>`;
    const ld = [{ "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", "@id": url, url, name: d.title, description: d.desc, inLanguage: lang, isPartOf: { "@id": ORIGIN + "/#website" }, primaryImageOfPage: ORIGIN + "/assets/cv/og-cv-templates.jpg" },
      { "@type": "WebApplication", name: d.app, url, applicationCategory: "BusinessApplication", operatingSystem: "Any (web browser)", inLanguage: ["ar", "en"], isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: { "@id": ORIGIN + "/#person" }, description: d.desc },
      { "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
      crumbs([[t.home, ORIGIN + home], [d.crumb, url]])] }];
    w(lang === "ar" ? "cv-builder/index.html" : "en/cv-builder/index.html", shell({ lang, title: d.title + " | " + (lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"), desc: d.desc, url, wide: "x", og: ORIGIN + "/assets/cv/og-cv-templates.jpg", ogw: 1200, ogh: 630, ogAlt: d.crumb, body, ld, other: lang === "ar" ? "/en/cv-builder/" : "/cv-builder/", alts: [["ar", BU.ar], ["en", BU.en], ["x-default", BU.ar]], tail: `<script src="/assets/js/cv-builder.js?v=${V}" defer></script>` }));
    add(url, today, [ORIGIN + "/assets/cv/og-cv-templates.jpg"]);
  }
}

// ---------- pricing calculator + feedback board ----------
{
  const PRC = JSON.parse(fs.readFileSync("src/seo/pricing.json", "utf8"));
  const pubCfg = { currency: PRC.currency, turnaround: PRC.turnaround, addons: PRC.addons, types: PRC.types };
  const MAIL = "mkelwayzy@gmail.com", OGI = ORIGIN + "/assets/og-cover.jpg";
  const PG = {
    pricing: {
      path: { ar: "/pricing/", en: "/en/pricing/" }, js: "pricing.js", mount: (lang) => `<div id="pc" class="pc" data-ui="${lang}" data-wa="${WA}" data-mail="${MAIL}"><noscript><p>${lang === "ar" ? "تحتاج الحاسبة إلى JavaScript. يمكنك مراسلتي مباشرة على واتساب." : "The calculator needs JavaScript. You can message me directly on WhatsApp."}</p></noscript></div><script type="application/json" id="pc-cfg">${JSON.stringify(pubCfg)}</script>`,
      ar: {
        title: "حاسبة تسعير التصميم: اختر مشروعك واطلب عرض سعر", crumb: "حاسبة التسعير",
        desc: "اختر نوع العمل والكمية وسرعة التسليم، واحصل على ملخص جاهز لمشروعك ثم اطلب عرض سعر مباشرة على واتساب من مصطفى خالد.",
        h1: "حاسبة التسعير: ابنِ ملخص مشروعك واطلب عرض سعر", lead: "اختر نوع العمل والكمية وسرعة التسليم، وسيتكوّن ملخص جاهز لمشروعك. أرسله لي بضغطة واحدة وأرد عليك بعرض سعر يناسب حجم العمل.",
        hh: "ما الذي يحدد السعر؟", hl: ["عدد العناصر المطلوبة وتنوعها: تصميم واحد يختلف عن سلسلة كاملة.", "تعقيد العمل: هوية كاملة أو تصوير ثلاثي الأبعاد يحتاج وقتاً أطول من تصميم بسيط.", "سرعة التسليم: المواعيد العاجلة تعني إعادة ترتيب الجدول.", "الملفات المطلوبة: الملفات المفتوحة وملفات الطباعة تحتاج تجهيزاً إضافياً.", "عدد جولات التعديل المتفق عليها."],
        pre: "ماذا أجهّز قبل الطلب؟", pl: ["الشعار أو الملفات الحالية إن وجدت.", "أمثلة أعمال تعجبك لتحديد الاتجاه.", "النصوص والمقاسات وأماكن الاستخدام.", "الموعد المطلوب للتسليم."],
        qh: "أسئلة شائعة",
        faq: [["هل الرقم الظاهر هو السعر النهائي؟", "لا. أي رقم يظهر هنا تقدير استرشادي فقط. السعر النهائي يُتفق عليه بعد قراءة التفاصيل وقبل بدء العمل."], ["هل إرسال الملخص يلزمني بشيء؟", "لا. الإرسال مجرد بداية حوار، ولا التزام عليك قبل أن توافق على العرض."], ["هل بياناتي تُحفظ على الموقع؟", "لا. الحاسبة تعمل داخل متصفحك، ولا يُرسل شيء إلا حين تضغط زر واتساب أو البريد بنفسك."], ["هل أستطيع طلب عمل غير مذكور في القائمة؟", "نعم. اختر عمل آخر وأرسل الملخص، ثم اشرح الفكرة في الرسالة."]],
        ch: "تفضّل تتواصل مباشرة؟", cp: "راسلني على واتساب بفكرتك وموعدك وأرد عليك.", wa: "راسلني على واتساب", app: "حاسبة التسعير"
      },
      en: {
        title: "Design Pricing Calculator: Pick Your Project and Request a Quote", crumb: "Pricing calculator",
        desc: "Choose the type of work, quantity and turnaround, get a ready project brief, then request a quote on WhatsApp from Mostafa Khaled.",
        h1: "Pricing calculator: build your project brief and request a quote", lead: "Choose the type of work, quantity and turnaround, and a ready brief forms for your project. Send it to me in one tap and I will reply with a quote that fits the size of the work.",
        hh: "What sets the price?", hl: ["How many items you need and how varied they are: one design is not a full series.", "Complexity: a full identity or 3D visualization takes longer than a simple layout.", "Turnaround: urgent dates mean reshuffling the schedule.", "Files you need: source and print-ready files take extra preparation.", "The number of revision rounds agreed."],
        pre: "What should I prepare before asking?", pl: ["Your logo or current files, if you have them.", "Examples of work you like, to set the direction.", "Texts, sizes and where the design will be used.", "The delivery date you need."],
        qh: "FAQ",
        faq: [["Is the number shown the final price?", "No. Any number shown here is an indicative estimate only. The final price is agreed after I read the details and before work starts."], ["Does sending the brief commit me to anything?", "No. Sending it only starts the conversation, and you owe nothing until you accept a quote."], ["Is my data stored on the site?", "No. The calculator runs inside your browser, and nothing is sent unless you tap the WhatsApp or email button yourself."], ["Can I ask for work that is not in the list?", "Yes. Choose something else, send the brief, and describe the idea in your message."]],
        ch: "Prefer to talk directly?", cp: "Message me on WhatsApp with your idea and your date and I will reply.", wa: "WhatsApp me", app: "Pricing calculator"
      }
    },
    "feedback-board": {
      path: { ar: "/feedback-board/", en: "/en/feedback-board/" }, js: "feedback-board.js", mount: (lang) => `<div id="fb" class="fb" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج لوحة الملاحظات إلى JavaScript." : "The feedback board needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "لوحة ملاحظات على الصور: ضع دبابيس مرقّمة وصدّرها مجاناً", crumb: "لوحة الملاحظات",
        desc: "أداة مجانية لمراجعة التصميم: ارفع صورة، اضغط لوضع دبابيس مرقّمة واكتب ملاحظة لكل نقطة، ثم احفظ النتيجة كصورة أو انسخها كنص وأرسلها للمصمم.",
        h1: "لوحة ملاحظات التصميم: ضع دبابيس على الصورة وأرسل مراجعتك", lead: "ارفع تصميماً أو لقطة شاشة، واضغط على أي نقطة لتضع دبوساً مرقّماً وتكتب ما تريد تغييره. ثم احفظ المراجعة كصورة واحدة أو انسخ الملاحظات كنص وأرسلها لمن يصمم لك.",
        hh: "كيف تستخدمها", hl: ["ارفع الصورة أو الصقها أو اسحبها إلى المربع.", "اضغط على المكان المقصود لتضع دبوساً مرقّماً.", "اكتب الملاحظة في القائمة بجانب الصورة. اسحب الدبوس إن أخطأت موضعه.", "اضغط حفظ كصورة، أو شارك الصورة، أو انسخ الملاحظات كنص."],
        pv: "الخصوصية", pt: "كل شيء يعمل داخل متصفحك. صورتك وملاحظاتك لا تُرفع إلى أي خادم، وتختفي عند إغلاق الصفحة أو الضغط على ابدأ من جديد.",
        qh: "أسئلة شائعة",
        faq: [["هل الأداة مجانية؟", "نعم، مجانية بالكامل بلا تسجيل ولا علامة مائية."], ["هل يُرفع تصميمي إلى الموقع؟", "لا. الصورة تُقرأ داخل المتصفح فقط ولا تغادر جهازك."], ["بأي صيغة أحفظ المراجعة؟", "صورة PNG واحدة تحوي التصميم والدبابيس وقائمة الملاحظات تحته، إضافة إلى خيار نسخ الملاحظات كنص."], ["هل تعمل على الهاتف؟", "نعم. اضغط على الصورة لوضع دبوس واسحبه بإصبعك لتحريكه."]],
        ch: "تحتاج تصميماً أو تعديلاً؟", cp: "أرسل لي المراجعة على واتساب وأبدأ التعديل.", wa: "راسلني على واتساب", app: "لوحة ملاحظات التصميم"
      },
      en: {
        title: "Image Feedback Board: Drop Numbered Pins and Export for Free", crumb: "Feedback board",
        desc: "A free design review tool: upload an image, click to drop numbered pins with a note for each spot, then save the result as an image or copy it as text and send it to your designer.",
        h1: "Design feedback board: pin notes on an image and send your review", lead: "Upload a design or a screenshot, click anywhere to drop a numbered pin and write what should change. Then save the review as one image or copy the notes as text and send it to whoever designs for you.",
        hh: "How to use it", hl: ["Upload the image, paste it, or drag it into the box.", "Click the spot you mean to drop a numbered pin.", "Write the note in the list beside the image. Drag the pin if you missed the spot.", "Save as image, share the image, or copy the notes as text."],
        pv: "Privacy", pt: "Everything runs inside your browser. Your image and notes are not uploaded to any server, and they disappear when you close the page or press start over.",
        qh: "FAQ",
        faq: [["Is the tool free?", "Yes, completely free, with no signup and no watermark."], ["Is my design uploaded to the site?", "No. The image is read inside your browser only and never leaves your device."], ["What format is the review saved in?", "One PNG with the design, the pins and the list of notes under it, plus an option to copy the notes as text."], ["Does it work on a phone?", "Yes. Tap the image to drop a pin and drag it with your finger to move it."]],
        ch: "Need a design or a revision?", cp: "Send me the review on WhatsApp and I will start the changes.", wa: "WhatsApp me", app: "Design feedback board"
      }
    },
    "portfolio-ranker": {
      path: { ar: "/portfolio-ranker/", en: "/en/portfolio-ranker/" }, js: "portfolio-ranker.js", mount: (lang) => `<div id="pr" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The ranker needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "ترتيب البورتفوليو: اعرف أقوى 6 مشاريع وترتيبها", crumb: "ترتيب البورتفوليو",
        desc: "أداة مجانية للمصممين: اكتب مشاريعك وقيّم كل مشروع في الفكرة والتنفيذ والقصة ونوع العميل، وستقترح الأداة أقوى 6 مشاريع وترتيبها وملاحظة لكل مشروع.",
        h1: "ترتيب البورتفوليو: اختر أقوى 6 مشاريع وضعها في الترتيب الصحيح", lead: "كثير من المصممين الجدد يضعون كل شيء في البورتفوليو فيضيع أفضل مشروع وسط الباقي. اكتب أسماء مشاريعك وقيّمها من 1 إلى 5، وستعرف أيها يفتح معرضك وأيها يختمه وماذا ينقص كل واحد.",
        hh: "كيف تستخدمها", hl: ["اكتب اسم كل مشروع.", "قيّم الفكرة والتنفيذ والقصة ونوع العميل من 1 إلى 5.", "شاهد أقوى 6 مشاريع بترتيب مقترح: الأقوى في البداية والثاني في النهاية.", "اقرأ ملاحظة كل مشروع، ثم انسخ الترتيب كنص."],
        pv: "الخصوصية", pt: "كل شيء يعمل داخل متصفحك. لا يُحفظ شيء ولا يُرسل إلى أي خادم.",
        qh: "أسئلة شائعة",
        faq: [["هل الأداة مجانية؟", "نعم، مجانية بالكامل بلا تسجيل."], ["لماذا يأتي الأقوى أولاً والثاني أقوى في النهاية؟", "الناس يتذكرون البداية والنهاية أكثر من المنتصف، فنضع فيهما أقوى مشروعين."], ["كم مشروعاً أعرض؟", "ستة مشاريع قوية أفضل من عشرين متفاوتة. الأداة تقترح أقوى ستة."], ["هل التقييم حكم نهائي؟", "لا. هو مساعدة سريعة على التفكير، والقرار الأخير لك."]],
        ch: "تحتاج مراجعة لأعمالك أو تصميماً جديداً؟", cp: "راسلني على واتساب وأخبرك برأيي.", wa: "راسلني على واتساب", app: "ترتيب البورتفوليو"
      },
      en: {
        title: "Portfolio Ranker: Find Your Best 6 Projects and Their Order", crumb: "Portfolio ranker",
        desc: "A free tool for designers: list your projects, rate each on idea, execution, story and client type, and get your best 6 in a suggested order with a note for each.",
        h1: "Portfolio ranker: pick your best 6 projects and put them in order", lead: "New designers often put everything in the portfolio, and the best project gets lost among the rest. List your projects and rate each from 1 to 5. You will see which one should open your portfolio, which should close it, and what each one lacks.",
        hh: "How to use it", hl: ["Type the name of each project.", "Rate idea, execution, story and client type from 1 to 5.", "See your best 6 in a suggested order: strongest first, second strongest last.", "Read the note for each project, then copy the ranking as text."],
        pv: "Privacy", pt: "Everything runs inside your browser. Nothing is saved or sent to any server.",
        qh: "FAQ",
        faq: [["Is the tool free?", "Yes, completely free, with no signup."], ["Why strongest first and second strongest last?", "People remember the start and the end more than the middle, so those spots get your two best projects."], ["How many projects should I show?", "Six strong projects beat twenty uneven ones. The tool picks your best six."], ["Is the rating a final verdict?", "No. It is a quick way to think it through. The final call is yours."]],
        ch: "Want a review of your work or a new design?", cp: "Message me on WhatsApp and I will tell you what I think.", wa: "WhatsApp me", app: "Portfolio ranker"
      }
    },
    "quote-link": {
      path: { ar: "/quote-link/", en: "/en/quote-link/" }, js: "quote-link.js", mount: (lang) => `<div id="ql" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The quote link tool needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "رابط عرض سعر: أنشئ عرضاً ثابتاً بتاريخه وزر موافقة", crumb: "رابط عرض سعر",
        desc: "أداة مجانية للمستقلين: اكتب البنود والأسعار واحصل على رابط واحد يعرض عرض السعر بتاريخه وإجماليه مع زر موافقة يجهّز رد العميل بالبريد.",
        h1: "رابط عرض سعر: عرض ثابت وموثّق في رابط واحد", lead: "اكتب بنود العمل وأسعارها واحصل على رابط تُرسله لعميلك. يفتح الرابط عرض السعر بتاريخه وإجماليه، ويضغط العميل موافقة ليجهّز رداً بالبريد يرسله بنفسه.",
        hh: "كيف تستخدمها", hl: ["اكتب اسمك وبنود العمل والأسعار.", "اضغط إنشاء رابط عرض السعر وانسخ الرابط.", "أرسل الرابط لعميلك بأي وسيلة تفضلها.", "يفتح العميل الرابط ويرى العرض ويضغط موافقة ليُرسل لك رداً بالبريد."],
        pv: "الخصوصية وحدود الأداة", pt: "العرض مخزَّن داخل الرابط نفسه، ولا يُحفظ أي شيء على الموقع. لذلك لا يوجد سجل مركزي للردود: تصلك الموافقة بالبريد الذي يرسله العميل. ومن يملك الرابط يستطيع تعديل نسخته، فاحتفظ بنسخة من الرابط الذي أرسلته.",
        qh: "أسئلة شائعة",
        faq: [["هل الأداة مجانية؟", "نعم، مجانية بالكامل بلا تسجيل."], ["هل تُسجَّل موافقة العميل على الموقع؟", "لا. الزر يفتح رسالة بريد جاهزة يرسلها العميل بنفسه أو ينسخ نص الموافقة. لا يُرسل الموقع أي شيء."], ["هل يمكن تغيير العرض بعد إرساله؟", "الرابط ثابت: تغيير أي بند ينتج رابطاً جديداً. الرابط القديم يبقى كما أُرسل."], ["هل تدعم عملات متعددة؟", "اكتب رمز العملة الذي تريده وسيظهر بجانب الإجمالي."]],
        ch: "تحتاج تصميماً؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "رابط عرض سعر"
      },
      en: {
        title: "Quote Link: Create a Fixed Quote With a Date and an Approve Button", crumb: "Quote link",
        desc: "A free tool for freelancers: enter line items and prices and get one link that shows the quote with its date and total, plus an approve button that prepares the client's email reply.",
        h1: "Quote link: a fixed, dated quote in one link", lead: "Enter your line items and prices and get a link to send to your client. The link opens the quote with its date and total, and the client taps approve to prepare a reply email they send themselves.",
        hh: "How to use it", hl: ["Enter your name, the line items and prices.", "Tap create quote link and copy the link.", "Send the link to your client any way you like.", "The client opens it, reviews the quote and taps approve to email you a reply."],
        pv: "Privacy and limits", pt: "The quote is stored inside the link itself and nothing is saved on the site. That means there is no central record of replies: the approval reaches you by the email the client sends. Anyone holding a link can edit their own copy, so keep a copy of the link you sent.",
        qh: "FAQ",
        faq: [["Is the tool free?", "Yes, completely free, with no signup."], ["Is the client's approval recorded on the site?", "No. The button opens a ready email that the client sends, or copies the approval text. The site sends nothing."], ["Can I change a quote after sending it?", "The link is fixed: changing any item makes a new link. The old link stays as you sent it."], ["Does it support other currencies?", "Type any currency code and it appears next to the total."]],
        ch: "Need a design?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Quote link"
      }
    },
    "installments-tracker": {
      path: { ar: "/installments-tracker/", en: "/en/installments-tracker/" }, js: "installments-tracker.js", mount: (lang) => `<div id="it" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tracker needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "حاسبة الأقساط: متابعة تاريخ انتهاء الأقساط والاشتراكات مجاناً", crumb: "متابعة الأقساط",
        desc: "أداة مجانية لمتابعة الأقساط والاشتراكات: اكتب اسم القسط وتاريخ أول دفعة وعدد الأشهر لتعرف الدفعات المتبقية وتاريخ آخر قسط والعد التنازلي. بدون حساب وتُحفظ على جهازك.",
        h1: "متابعة الأقساط والاشتراكات: اعرف متى ينتهي كل قسط", lead: "اكتب اسم القسط أو الاشتراك وتاريخ أول دفعة وعدد الأشهر، وستعرف كم دفعة بقيت وتاريخ آخر دفعة وكم يوماً تفصلك عنها، مع إجمالي المبلغ المتبقي إن أدخلت القسط الشهري.",
        hh: "كيف تستخدم المتابعة", hl: ["اكتب اسم البند، مثل قسط الموبايل أو اشتراك النادي.", "اختر تاريخ أول دفعة وعدد الأشهر.", "أضف المبلغ الشهري إن أردت حساب المتبقي للدفع.", "راجع الدفعات المتبقية وتاريخ آخر قسط والعد التنازلي لكل بند."],
        pv: "الخصوصية", pt: "كل البيانات تُحفظ على جهازك فقط. لا حساب ولا خادم، والأداة لا تتعامل مع أي أموال ولا تخصم شيئاً. تُحسب الدفعات في نفس يوم الشهر من تاريخ أول دفعة، وإن كان الشهر أقصر تُحسب في آخر يوم منه.",
        qh: "أسئلة شائعة",
        faq: [["كيف أعرف تاريخ انتهاء القسط؟", "أدخل تاريخ أول دفعة وعدد الأشهر، وتظهر لك الأداة تاريخ آخر دفعة والأيام المتبقية إليها."], ["هل الأداة مجانية؟", "نعم، مجانية بالكامل بلا تسجيل ولا إعلانات."], ["هل تخصم الأداة من حسابي أو تذكّرني بالدفع؟", "لا. هي أداة متابعة فقط تحسب التواريخ، ولا تتصل بأي حساب بنكي ولا ترسل تنبيهات."], ["أين تُحفظ بياناتي؟", "في متصفح هاتفك أو جهازك فقط. حذف بيانات المتصفح يمسحها."], ["هل تصلح للاشتراكات الشهرية؟", "نعم. اكتب مدة الاشتراك بالأشهر لتعرف متى ينتهي."]],
        ch: "تحتاج تصميماً؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "متابعة الأقساط والاشتراكات"
      },
      en: {
        title: "Installment and Subscription End Date Tracker: Free Payment Countdown", crumb: "Installment tracker",
        desc: "A free installment and subscription tracker: enter the item name, first payment date and number of months to see payments left, the final payment date and a countdown. No account, saved on your device.",
        h1: "Installment and subscription tracker: know when each payment plan ends", lead: "Enter the name of the installment or subscription, the first payment date and the number of months. You get the payments left, the final payment date and the days remaining, plus the total left to pay if you add the monthly amount.",
        hh: "How to use the tracker", hl: ["Type the item name, such as a phone installment or a gym membership.", "Pick the first payment date and the number of months.", "Add the monthly amount if you want the remaining total.", "Check payments left, the final payment date and the countdown for each item."],
        pv: "Privacy", pt: "All data stays on your device. There is no account or server, and the tool never handles money or charges anything. Payments are counted on the same day of the month as the first payment, or the last day of a shorter month.",
        qh: "FAQ",
        faq: [["How do I find out when an installment plan ends?", "Enter the first payment date and the number of months. The tool shows the final payment date and the days left until it."], ["Is the tool free?", "Yes, completely free, with no signup and no ads."], ["Does it charge me or remind me to pay?", "No. It only tracks dates. It does not connect to any bank account and sends no alerts."], ["Where is my data stored?", "In your phone or computer browser only. Clearing browser data removes it."], ["Does it work for monthly subscriptions?", "Yes. Enter the subscription length in months to see when it ends."]],
        ch: "Need a design?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Installment and subscription tracker"
      }
    },
    "margin-calculator": {
      path: { ar: "/margin-calculator/", en: "/en/margin-calculator/" }, js: "margin-calc.js", mount: (lang) => `<div id="mg" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "حاسبة خصم وهامش ربح للمتاجر الصغيرة مجاناً", crumb: "حاسبة خصم وهامش ربح",
        desc: "حاسبة مجانية لأصحاب المتاجر: أدخل سعر التكلفة وسعر البيع ونسبة الخصم لتعرف الربح المتبقي وهامش الربح وأقل سعر آمن ونقطة التعادل، ثم حمّل بوستر عرض جاهز بصيغة PNG.",
        h1: "حاسبة خصم وهامش ربح: اعرف أقل سعر آمن قبل أي عرض", lead: "أدخل سعر التكلفة وسعر البيع ونسبة الخصم، وستعرض الأداة الربح المتبقي للوحدة وهامش الربح وأقل سعر آمن وسعر التعادل وأقصى خصم تقدر تعطيه دون خسارة. ثم حمّل بوستر عرض بالعربي أو الإنجليزي جاهزاً للنشر.",
        hh: "كيف تستخدمها", hl: ["اكتب سعر التكلفة وسعر البيع ونسبة الخصم.", "حدّد أقل هامش ربح تقبله لتعرف أقل سعر آمن وأقصى خصم.", "أضف الرسوم والتكاليف الثابتة وعدد الوحدات إن أردت إجمالي الربح ووحدات التعادل.", "اكتب اسم المتجر والمنتج، اختر الشكل، وحمّل بوستر العرض بصيغة PNG."],
        pv: "الخصوصية", pt: "كل الحسابات داخل متصفحك ولا يُرسل شيء لأي خادم. البوستر يعرض السعر القديم والجديد ونسبة الخصم فقط، ولا يظهر عليه سعر التكلفة ولا الربح.",
        qh: "أسئلة شائعة",
        faq: [["كيف أحسب هامش الربح بعد الخصم؟", "اطرح التكلفة من السعر بعد الخصم لتحصل على الربح، ثم اقسمه على السعر بعد الخصم واضرب في 100."], ["ما الفرق بين هامش الربح ونسبة الربح على التكلفة؟", "الهامش يُحسب من سعر البيع، أما نسبة الربح على التكلفة (Markup) فتُحسب من سعر التكلفة. الأداة تعرض الاثنين."], ["ما هو أقل سعر آمن؟", "هو أقل سعر بيع يحقق أقل هامش ربح تقبله بعد احتساب الرسوم. أي خصم يهبط عنه يجعل الهامش أقل من هدفك."], ["ما هي نقطة التعادل؟", "هي السعر الذي لا ربح عنده ولا خسارة، أي يساوي التكلفة مع الرسوم. وإذا أدخلت تكاليف ثابتة تعرض الأداة عدد الوحدات اللازم بيعها لتغطيتها."], ["هل البوستر يكشف تكلفتي؟", "لا. يعرض السعر القديم والجديد ونسبة الخصم فقط."]],
        ch: "تحتاج تصميم بوستر أو هوية لمتجرك؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "حاسبة خصم وهامش ربح"
      },
      en: {
        title: "Discount and Profit Margin Calculator for Small Shops (Free)", crumb: "Discount and margin calculator",
        desc: "A free calculator for shop owners: enter cost price, selling price and discount to see remaining profit, margin, lowest safe price and break-even, then download a ready offer poster as PNG.",
        h1: "Discount and profit margin calculator: know your lowest safe price before any offer", lead: "Enter the cost price, selling price and discount. The tool shows the profit left per unit, margin, lowest safe price, break-even price and the biggest discount you can give without losing money. Then download an offer poster in Arabic or English, ready to post.",
        hh: "How to use it", hl: ["Enter the cost price, selling price and discount percent.", "Set the lowest margin you accept to see the lowest safe price and maximum discount.", "Add fees, fixed costs and expected units if you want total profit and break-even units.", "Type the shop and product name, pick a style and download the offer poster as PNG."],
        pv: "Privacy", pt: "All calculations run in your browser and nothing is sent to a server. The poster shows only the old price, new price and discount. Your cost and profit never appear on it.",
        qh: "FAQ",
        faq: [["How do I calculate profit margin after a discount?", "Subtract the cost from the discounted price to get the profit, divide it by the discounted price, and multiply by 100."], ["What is the difference between margin and markup?", "Margin is profit divided by the selling price. Markup is profit divided by the cost price. The tool shows both."], ["What is the lowest safe price?", "The lowest selling price that still gives the minimum margin you accept, after fees. A discount that goes below it drops your margin under your target."], ["What is the break-even point?", "The price where you make no profit and no loss, equal to cost plus fees. With fixed costs the tool also shows how many units you must sell to cover them."], ["Does the poster reveal my cost?", "No. It shows only the old price, new price and discount percent."]],
        ch: "Need a poster or brand identity for your shop?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Discount and profit margin calculator"
      }
    },
    "hourly-rate": {
      path: { ar: "/hourly-rate/", en: "/en/hourly-rate/" }, js: "hourly-rate.js", mount: (lang) => `<div id="hr" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "حاسبة سعر الساعة الحقيقي للمستقلين: كم يدفع لك المشروع فعلاً؟", crumb: "سعر ساعتك الحقيقي",
        desc: "أداة مجانية للمستقلين والمصممين: أدخل سعر المشروع وساعات العمل والتعديلات والمحادثات لتعرف سعر ساعتك الحقيقي، وقارنه بهدفك لتتجنب المشاريع الرخيصة.",
        h1: "سعر ساعتك الحقيقي: كم يدفع لك هذا المشروع فعلاً في الساعة؟", lead: "كثير من المستقلين يقبلون مشاريع رخيصة لأنهم لا يحسبون كل الساعات. أدخل سعر المشروع وكل ساعاتك بما فيها التعديلات والمحادثات، وسترى سعر ساعتك الحقيقي ومقارنته بهدفك والسعر الذي كان يجب أن تطلبه.",
        hh: "كيف تستخدمها", hl: ["اكتب سعر المشروع والعملة.", "وزّع ساعاتك: العمل الفعلي، التعديلات، المحادثات، وأي ساعات أخرى.", "أضف التكاليف والرسوم إن وجدت، وسعر ساعتك المستهدف.", "اقرأ سعر ساعتك الحقيقي، والسعر المطلوب لتحقيق هدفك، وماذا يحدث لو كبر المشروع."],
        pv: "الخصوصية", pt: "الحساب داخل متصفحك. لا يُحفظ شيء ولا يُرسل شيء، ولا حساب ولا تسجيل. هذه الأداة تقيس سعر ساعتك، أما هامش الربح بعد الخصم فله حاسبة مستقلة.",
        qh: "أسئلة شائعة",
        faq: [["كيف أحسب سعر ساعتي الحقيقي؟", "اقسم ما يبقى لك من المشروع بعد الرسوم والتكاليف على إجمالي الساعات التي قضيتها فيه، بما فيها التعديلات والمحادثات."], ["لماذا أحسب ساعات التعديلات والمحادثات؟", "لأنها وقت لا يُدفع له بشكل منفصل لكنه يخفض سعر ساعتك. حسابها يكشف المشاريع التي تبدو مربحة وهي ليست كذلك."], ["كيف أحدد سعر الساعة المستهدف؟", "ابدأ بالدخل الشهري الذي تريده، وأضف ضرائبك وتكاليفك، ثم اقسمه على الساعات التي تقدر فعلاً أن تبيعها في الشهر."], ["ما الفرق بين هذه الأداة وحاسبة هامش الربح؟", "هذه تقيس أجر وقتك في مشروع. حاسبة الخصم والهامش تقيس ربح منتج أو خدمة بعد الخصم."], ["هل تُحفظ أرقامي؟", "لا. كل شيء يُحسب في المتصفح ولا يُحفظ ولا يُرسل."]],
        ch: "تحتاج تصميماً بسعر عادل؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "حاسبة سعر الساعة الحقيقي"
      },
      en: {
        title: "Real Hourly Rate Calculator for Freelancers: What a Project Really Pays", crumb: "Real hourly rate",
        desc: "A free tool for freelancers and designers: enter the project price and the hours spent on work, revisions and chats to see your real hourly rate, and compare it to your target so you stop accepting cheap projects.",
        h1: "Your real hourly rate: what does this project actually pay per hour?", lead: "Many freelancers accept cheap projects because they do not count every hour. Enter the project price and all your hours, including revisions and chats, and see your real hourly rate, how it compares to your target and the price you should have asked for.",
        hh: "How to use it", hl: ["Enter the project price and currency.", "Split your hours: actual work, revisions, chats and calls, and any other time.", "Add project costs and fees if any, and your target hourly rate.", "Read your real hourly rate, the price needed to hit your target, and what happens if the project grows."],
        pv: "Privacy", pt: "Everything is calculated in your browser. Nothing is stored or sent, and there is no account. This tool measures what your time earns. For profit margin after a discount there is a separate calculator.",
        qh: "FAQ",
        faq: [["How do I calculate my real hourly rate?", "Divide what you keep from the project, after fees and costs, by the total hours you spent on it, including revisions and chats."], ["Why count revisions and chats?", "They are time you are not paid for separately, but they lower your hourly rate. Counting them shows which projects look good and are not."], ["How do I set a target hourly rate?", "Start from the monthly income you want, add your taxes and costs, and divide by the hours you can realistically sell in a month."], ["How is this different from the margin calculator?", "This one measures what your time earns on a project. The discount and margin calculator measures the profit of a product or service after a discount."], ["Are my numbers saved?", "No. Everything is calculated in your browser and nothing is stored or sent."]],
        ch: "Need design at a fair price?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Real hourly rate calculator"
      }
    },
    "file-namer": {
      path: { ar: "/file-namer/", en: "/en/file-namer/" }, js: "file-namer.js", mount: (lang) => `<div id="fn" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "أداة تسمية ملفات التسليم للمصممين: أسماء موحدة للعميل مجاناً", crumb: "تسمية ملفات التسليم",
        desc: "أداة مجانية للمصممين: اختر ملفات التسليم وأدخل العميل والمشروع لتحصل على أسماء موحدة وآمنة مثل client-project-logo-dark-v01-20260101، مع سكربت إعادة تسمية وملف ZIP مرتب في مجلدات.",
        h1: "تسمية ملفات التسليم: أسماء موحدة تبدو احترافية عند العميل", lead: "بدل final_final2.png، أدخل اسم العميل والمشروع واختر ملفاتك، وستبني الأداة لكل ملف اسماً موحداً من العميل والمشروع والملف والنسخة والإصدار والتاريخ. حمّل قائمة الأسماء أو CSV أو سكربت إعادة تسمية لويندوز وماك، أو ZIP بنسخ مرتبة في مجلدات حسب نوع الملف.",
        hh: "كيف تستخدمها", hl: ["اكتب اسم العميل والمشروع واختر النمط والفاصل.", "أضف ملفات التسليم. تبقى على جهازك وتُستخرج منها أسماء الملفات والنسخ تلقائياً.", "عدّل اسم الملف والنسخة (مثل dark أو icon) إن أردت، وراجع التنبيهات.", "حمّل سكربت إعادة التسمية أو ZIP أو قائمة الأسماء وسلّمها للعميل."],
        pv: "الخصوصية", pt: "ملفاتك لا تُرفع إلى أي خادم. تُبنى الأسماء والـ ZIP داخل متصفحك. لا حساب ولا تسجيل.",
        qh: "أسئلة شائعة",
        faq: [["لماذا أوحّد أسماء ملفات التسليم؟", "الأسماء الموحدة تسهّل على العميل الوصول للملف الصحيح، وتمنع التكرار والالتباس بين النسخ، وتعطي انطباعاً احترافياً."], ["هل تُغيّر الأداة أسماء ملفاتي على جهازي؟", "لا يمكن للمتصفح تغيير الملفات الأصلية. تحصل على سكربت إعادة تسمية تشغّله بنفسك، أو ZIP بنسخ مُعاد تسميتها."], ["لماذا أحوّل الحروف العربية إلى لاتينية؟", "بعض الأنظمة والبريد وخدمات الرفع تتعثر مع أسماء الملفات العربية. التحويل يجعل الاسم آمناً في كل مكان، ويمكنك إيقافه."], ["كيف أرتب ملفات التسليم داخل المجلدات؟", "خيار ZIP يرتبها في مجلدات: Vector وRaster وSource وPDF وFonts حسب نوع الملف."], ["هل ملفاتي تُرفع إلى موقعك؟", "لا. كل شيء يعمل في متصفحك على جهازك."]],
        ch: "تحتاج تصميماً وتسليماً منظماً؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "أداة تسمية ملفات التسليم"
      },
      en: {
        title: "Delivery File Namer for Designers: Consistent Client File Names (Free)", crumb: "Delivery file namer",
        desc: "A free tool for designers: pick your delivery files and enter the client and project to get consistent, safe names like client-project-logo-dark-v01-20260101, plus a rename script and a ZIP sorted into folders.",
        h1: "Delivery file namer: consistent names that look professional to your client", lead: "Instead of final_final2.png, enter the client and project and choose your files. The tool builds one consistent name per file from client, project, asset, variant, version and date. Download the name list, a CSV, a rename script for Windows and Mac, or a ZIP of copies sorted into folders by file type.",
        hh: "How to use it", hl: ["Enter the client and project, and pick the pattern and separator.", "Add the delivery files. They stay on your device, and asset and variant names are detected from the file names.", "Edit the asset and variant (like dark or icon) if needed, and check the warnings.", "Download the rename script, the ZIP or the name list and deliver them."],
        pv: "Privacy", pt: "Your files are never uploaded to a server. Names and the ZIP are built in your browser. No account or signup.",
        qh: "FAQ",
        faq: [["Why use consistent delivery file names?", "Consistent names help the client find the right file, avoid duplicates and confusion between versions, and look professional."], ["Does the tool rename the files on my computer?", "A browser cannot change your original files. You get a rename script to run yourself, or a ZIP of renamed copies."], ["Why convert Arabic letters to Latin?", "Some systems, email and upload services struggle with Arabic file names. Converting keeps the name safe everywhere, and you can turn it off."], ["How are files sorted into folders?", "The ZIP option sorts them into Vector, Raster, Source, PDF and Fonts folders by file type."], ["Are my files uploaded to your site?", "No. Everything runs in your browser on your device."]],
        ch: "Need design with organized delivery?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Delivery file namer"
      }
    },
    "payment-schedule": {
      path: { ar: "/payment-schedule/", en: "/en/payment-schedule/" }, js: "payment-schedule.js", mount: (lang) => `<div id="ps" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {"title": "أداة جدول دفعات المشروع: قسّم السعر لعربون ودفعات ومواعيد مجاناً", "crumb": "جدول دفعات المشروع", "desc": "أداة مجانية للمصممين والمستقلين: أدخل سعر المشروع وقسّمه إلى عربون ودفعات ودفعة نهائية بمواعيد استحقاق واضحة، ثم انسخ ملخصاً جاهزاً لإرساله للعميل. بدون حساب أو خادم.", "h1": "جدول دفعات المشروع: عربون ودفعات ومواعيد واضحة لعميلك", "lead": "الاتفاق على الدفع قبل البدء يحميك ويريح العميل. أدخل السعر وحدد نسبة العربون وعدد الدفعات والفاصل بينها، وستحصل على جدول بالمبالغ والتواريخ وملخص نصي جاهز تنسخه وترسله للعميل.", "hh": "كيف تستخدمها", "hl": ["اكتب اسم العميل والمشروع وسعر المشروع والعملة.", "حدد نسبة العربون ونسبة الدفعة النهائية وعدد الدفعات بينهما.", "اختر تاريخ البدء والفاصل بين الدفعات بالأيام.", "انسخ الملخص أو حمّله كملف نصي وأرسله للعميل."], "pv": "الخصوصية", "pt": "الحساب يتم داخل متصفحك. لا يُحفظ شيء ولا يُرسل شيء، ولا حساب مطلوب.", "qh": "أسئلة شائعة", "faq": [["كم نسبة العربون المناسبة؟", "غالباً بين 30% و50% من السعر قبل بدء العمل. المشاريع الأصغر تحتاج عربوناً أعلى، والأكبر يمكن تقسيمها على دفعات أكثر."], ["لماذا أقسّم الدفعات على مراحل؟", "التقسيم يقلل المخاطر على الطرفين، ويربط كل دفعة بتقدم واضح في المشروع."], ["هل الأداة تحصّل المدفوعات؟", "لا. الأداة تحسب الجدول وتكتب الملخص فقط، والدفع يتم بينك وبين العميل بالطريقة التي تتفقان عليها."], ["هل بياناتي تُرسل إلى موقعك؟", "لا. كل شيء يعمل في متصفحك ولا يُخزّن."], ["هل يمكن تغيير النسب؟", "نعم. غيّر العربون وعدد الدفعات والفاصل وسيتحدث الجدول فوراً، والدفعة النهائية هي الباقي."]], "ch": "تحتاج تصميماً باتفاق واضح؟", "cp": "راسلني على واتساب بفكرتك وأرد عليك.", "wa": "راسلني على واتساب", "app": "أداة جدول دفعات المشروع"},
      en: {"title": "Project Payment Schedule Tool: Split a Price into Deposit and Milestones (Free)", "crumb": "Payment schedule", "desc": "A free tool for designers and freelancers: enter the project price and split it into a deposit, milestone payments and a final payment with clear due dates, then copy a ready summary to send to your client. No account or server.", "h1": "Project payment schedule: deposit, milestones and clear due dates for your client", "lead": "Agreeing on payment before work starts protects you and reassures the client. Enter the price, set the deposit, the number of milestones and the gap between them, and you get a table of amounts and dates plus a text summary to copy and send.", "hh": "How to use it", "hl": ["Enter the client, project, price and currency.", "Set the deposit, the final payment and the number of milestones in between.", "Pick the start date and the days between payments.", "Copy the summary or download it as a text file and send it to the client."], "pv": "Privacy", "pt": "Everything is calculated in your browser. Nothing is stored or sent, and no account is needed.", "qh": "FAQ", "faq": [["What deposit is reasonable?", "Often 30% to 50% of the price before work starts. Smaller projects need a higher deposit, larger ones can be split into more payments."], ["Why split payments into milestones?", "It lowers risk for both sides and ties each payment to visible progress."], ["Does the tool collect payments?", "No. It only calculates the schedule and writes the summary. Payment happens between you and the client by whatever method you agree."], ["Is my data sent to your site?", "No. Everything runs in your browser and is not stored."], ["Can I change the percentages?", "Yes. Change the deposit, milestones and gap and the table updates at once. The final payment is the remainder."]], "ch": "Need design with a clear agreement?", "cp": "Message me on WhatsApp with your idea and I will reply.", "wa": "WhatsApp me", "app": "Project payment schedule"}
    },
    "quote-followup": {
      path: { ar: "/quote-followup/", en: "/en/quote-followup/" }, js: "quote-followup.js", mount: (lang) => `<div id="fu" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {"title": "رسائل متابعة عرض السعر للعميل: قوالب جاهزة بعد يومين و5 أيام و10 أيام مجاناً", "crumb": "رسائل متابعة عرض السعر", "desc": "أداة مجانية للمصممين والمستقلين: قوالب رسائل متابعة مهذبة بعد إرسال عرض السعر (بعد يومين و5 أيام و10 أيام) ورسالة إغلاق لبقة، تتعبأ تلقائياً باسم العميل والمشروع والسعر. نسخ فقط، لا ترسل شيئاً.", "h1": "رسائل متابعة عرض السعر: لا تترك العميل ينساك ولا تزعجه", "lead": "كثير من العروض تضيع لأن أحداً لم يتابع. أدخل اسم العميل والمشروع والسعر وستحصل على أربع رسائل مهذبة: متابعة بعد يومين وبعد 5 أيام وبعد 10 أيام ورسالة إغلاق. انسخ الرسالة التي تناسبك وأرسلها بنفسك. الأداة لا تفتح واتساب ولا ترسل شيئاً.", "hh": "كيف تستخدمها", "hl": ["اكتب اسم العميل واسمك والمشروع والسعر.", "اختر اللغة والنبرة (رسمية أو ودية).", "انسخ رسالة اليوم المناسب.", "أرسلها بنفسك من أي تطبيق تفضّله."], "pv": "الخصوصية", "pt": "الرسائل تُبنى داخل متصفحك. لا يُحفظ شيء ولا يُرسل شيء، ولا تفتح الأداة أي تطبيق مراسلة.", "qh": "أسئلة شائعة", "faq": [["متى أتابع العميل بعد إرسال عرض السعر؟", "غالباً بعد يومين، ثم بعد 5 أيام، ثم بعد 10 أيام. بعدها أرسل رسالة إغلاق لبقة تترك الباب مفتوحاً."], ["كيف أتابع دون إزعاج؟", "اكتب رسالة قصيرة ومهذبة، وأعد ذكر المشروع بإيجاز، واسأل سؤالاً واحداً واضحاً."], ["هل تُرسل الأداة الرسائل؟", "لا. تنسخ الرسالة وترسلها أنت بنفسك. الأداة لا تفتح واتساب ولا أي تطبيق."], ["هل يمكن تعديل النص؟", "نعم. الرسائل نصوص عادية تلصقها وتعدّلها كما تشاء قبل الإرسال."], ["هل بياناتي تُحفظ؟", "لا. كل شيء يعمل في متصفحك ولا يُخزّن."]], "ch": "تحتاج تصميماً بعرض واضح؟", "cp": "راسلني على واتساب بفكرتك وأرد عليك.", "wa": "راسلني على واتساب", "app": "أداة رسائل متابعة عرض السعر"},
      en: {"title": "Quote Follow-Up Messages: Ready Templates for Day 2, 5 and 10 (Free)", "crumb": "Quote follow-up messages", "desc": "A free tool for designers and freelancers: polite follow-up message templates after sending a quote (day 2, day 5, day 10) and a graceful closing message, filled in with the client, project and price. Copy only, nothing is sent.", "h1": "Quote follow-up messages: stay on the client's mind without nagging", "lead": "Many quotes die because nobody followed up. Enter the client, project and price and get four polite messages: a follow-up after 2 days, 5 days and 10 days, plus a closing message. Copy the one you need and send it yourself. The tool never opens WhatsApp or sends anything.", "hh": "How to use it", "hl": ["Enter the client name, your name, the project and the price.", "Choose the tone (formal or friendly).", "Copy the message for the right day.", "Send it yourself from the app you prefer."], "pv": "Privacy", "pt": "Messages are built in your browser. Nothing is stored or sent, and the tool never opens a messaging app.", "qh": "FAQ", "faq": [["When should I follow up after sending a quote?", "Usually after 2 days, then 5 days, then 10 days. After that, send a graceful closing message that leaves the door open."], ["How do I follow up without being annoying?", "Keep it short and polite, remind them of the project briefly, and ask one clear question."], ["Does the tool send the messages?", "No. You copy a message and send it yourself. The tool never opens WhatsApp or any app."], ["Can I edit the text?", "Yes. The messages are plain text you can paste and change before sending."], ["Is my data saved?", "No. Everything runs in your browser and nothing is stored."]], "ch": "Need design with a clear quote?", "cp": "Message me on WhatsApp with your idea and I will reply.", "wa": "WhatsApp me", "app": "Quote follow-up messages"}
    },
    "project-timer": {
      path: { ar: "/project-timer/", en: "/en/project-timer/" }, js: "project-timer.js", mount: (lang) => `<div id="pt" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {"title": "مؤقت المشروع للمستقلين: تتبّع ساعات كل مشروع وما كسبته مجاناً", "crumb": "مؤقت المشروع", "desc": "أداة مجانية للمصممين والمستقلين: مؤقت لكل مشروع يحسب ساعات العمل وما كسبته بحسب سعر ساعتك. يُحفظ على جهازك فقط، بلا حساب ولا خادم، مع رابط لحاسبة سعر ساعتك الحقيقي.", "h1": "مؤقت المشروع: كم ساعة أخذ كل مشروع وكم كسبت منه؟", "lead": "أضف مشروعاً وسعر ساعتك، واضغط ابدأ عندما تعمل وأوقف عندما تنتهي. تعرض الأداة الوقت المسجل والمبلغ المكتسب لكل مشروع وإجمالياً. تُحفظ بياناتك في متصفحك فقط. وبعد المشروع افحص سعر ساعتك الحقيقي بالأرقام الفعلية.", "hh": "كيف تستخدمها", "hl": ["أضف مشروعاً باسمه وسعر ساعتك والعملة.", "اضغط ابدأ عند العمل وإيقاف عند الانتهاء، أو أضف دقائق يدوياً.", "راقب الوقت والمبلغ المكتسب لكل مشروع.", "بعد التسليم قارن المبلغ بسعر المشروع في حاسبة سعر الساعة الحقيقي."], "pv": "الخصوصية", "pt": "المشاريع والأوقات تُحفظ في متصفحك على جهازك فقط. لا تُرسل إلى أي خادم ولا حساب مطلوب. مسح بيانات المتصفح يحذفها.", "qh": "أسئلة شائعة", "faq": [["هل يستمر المؤقت إذا أغلقت الصفحة؟", "نعم. يُحفظ وقت البدء في متصفحك، فإذا عدت يكمل الحساب من وقت البدء الفعلي."], ["أين تُحفظ بياناتي؟", "في التخزين المحلي لمتصفحك على جهازك فقط. مسح بيانات الموقع يحذفها، ولا تُزامَن بين الأجهزة."], ["لماذا أتتبّع وقت كل مشروع؟", "لتعرف كم يدفع لك المشروع فعلاً في الساعة، وتسعّر المشاريع القادمة بشكل أدق."], ["كيف أصحح وقتاً نسيت إيقافه؟", "اخصم دقائق بالزر المخصص أو احذف المشروع وأعد إنشاءه. يمكنك إضافة أو خصم دقائق يدوياً."], ["هل هذا يغني عن حاسبة سعر الساعة؟", "لا، يكمّلها. المؤقت يعطيك الساعات الفعلية، والحاسبة تخصم الرسوم والتكاليف لتعرف ما تكسبه فعلاً."]], "ch": "تحتاج تصميماً بسعر عادل؟", "cp": "راسلني على واتساب بفكرتك وأرد عليك.", "wa": "راسلني على واتساب", "app": "مؤقت المشروع"},
      en: {"title": "Project Timer for Freelancers: Track Hours per Project and What You Earned (Free)", "crumb": "Project timer", "desc": "A free tool for designers and freelancers: a timer per project that tracks working hours and what you earned at your hourly rate. Saved only on your device, no account or server, with a link to the real hourly rate calculator.", "h1": "Project timer: how many hours did each project take, and what did you earn?", "lead": "Add a project and your hourly rate, press start when you work and stop when you finish. The tool shows tracked time and earned amount per project and in total. Your data stays in your browser only. After the project, check your real hourly rate with the actual numbers.", "hh": "How to use it", "hl": ["Add a project with a name, your hourly rate and currency.", "Press start when you work and stop when you finish, or add minutes manually.", "Watch the time and the earned amount per project.", "After delivery, compare it with the project price in the real hourly rate calculator."], "pv": "Privacy", "pt": "Projects and times are saved in your browser on your device only. Nothing is sent to a server and no account is needed. Clearing browser data deletes them.", "qh": "FAQ", "faq": [["Does the timer keep running if I close the page?", "Yes. The start time is saved in your browser, so when you come back it counts from the real start time."], ["Where is my data stored?", "In your browser's local storage on your device only. Clearing site data deletes it, and it does not sync between devices."], ["Why track time per project?", "To know what a project really pays per hour and to price future projects more accurately."], ["How do I fix time I forgot to stop?", "Subtract minutes with the manual buttons or delete the project and recreate it. You can add or subtract minutes by hand."], ["Does this replace the hourly rate calculator?", "No, it complements it. The timer gives you actual hours, and the calculator subtracts fees and costs to show what you really earn."]], "ch": "Need design at a fair price?", "cp": "Message me on WhatsApp with your idea and I will reply.", "wa": "WhatsApp me", "app": "Project timer"}
    },
    "send-size": {
      path: { ar: "/send-size/", en: "/en/send-size/" }, js: "send-size.js", mount: (lang) => `<div id="ss" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {"title": "فاحص حجم الملف للإرسال: واتساب وإيميل وتيليجرام مع طرق التصغير مجاناً", "crumb": "فاحص حجم الإرسال", "desc": "أداة مجانية للمصممين: اختر ملف التصميم لتعرف هل يتجاوز حد واتساب أو جيميل أو تيليجرام، واحصل على طرق لتصغيره دون خسارة ملحوظة في الجودة، مع ضغط الصور داخل متصفحك. بدون رفع.", "h1": "فاحص حجم الإرسال: هل ملف تصميمك يمر عبر واتساب أو الإيميل؟", "lead": "قبل أن يفشل الإرسال، اختر الملف وشاهد حجمه مقابل حدود واتساب وجيميل وأوتلوك وتيليجرام وديسكورد. تعطيك الأداة نصائح مناسبة لنوع الملف، وللصور تضغطها داخل متصفحك مع إظهار الحجم الجديد. ملفاتك لا تُرفع إلى أي خادم.", "hh": "كيف تستخدمها", "hl": ["اختر ملف أو أكثر. تبقى على جهازك.", "شاهد الحجم مقابل حد كل تطبيق.", "اتبع نصائح التصغير المناسبة لنوع الملف.", "للصور، اضبط الجودة والأبعاد وحمّل النسخة الأصغر."], "pv": "الخصوصية", "pt": "الملفات لا تُرفع إلى أي خادم. القراءة والضغط يتمان داخل متصفحك.", "qh": "أسئلة شائعة", "faq": [["ما الحد الأقصى لمرفقات جيميل؟", "25 ميجابايت للإيميل الواحد. ويزيد الترميز الحجم قرابة الثلث، لذا يُفضّل أن يكون ملفك أقل من نحو 18 ميجابايت."], ["هل يضغط واتساب جودة التصميم؟", "عند إرسال الصورة كصورة يضغطها واتساب. أرسلها كمستند ليبقى الملف الأصلي، مع التقيد بحد المستندات."], ["كيف أصغّر ملفاً دون خسارة الجودة؟", "استخدم الصيغة المناسبة: WebP أو JPG بجودة نحو 85% للصور، وقلّل الأبعاد إلى ما يلزم فقط، وصدّر PDF بدقة مناسبة للشاشة."], ["هل تُرفع ملفاتي إلى موقعك؟", "لا. كل شيء يعمل في متصفحك على جهازك."], ["هل الحدود ثابتة؟", "تتغير الحدود أحياناً بحسب التطبيق والخطة، فتأكد منها في التطبيق نفسه عند الحاجة."]], "ch": "تحتاج تصميماً بتسليم منظم؟", "cp": "راسلني على واتساب بفكرتك وأرد عليك.", "wa": "راسلني على واتساب", "app": "فاحص حجم الإرسال"},
      en: {"title": "File Size Checker for Sending: WhatsApp, Email and Telegram Limits with Shrink Tips (Free)", "crumb": "Send size checker", "desc": "A free tool for designers: pick a design file to see whether it passes WhatsApp, Gmail or Telegram limits, and get ways to shrink it without visible quality loss, with in-browser image compression. No upload.", "h1": "Send size checker: will your design file go through WhatsApp or email?", "lead": "Before sending fails, pick the file and see its size against the limits of WhatsApp, Gmail, Outlook, Telegram and Discord. The tool gives tips for the file type, and for images it compresses them in your browser and shows the new size. Your files are never uploaded.", "hh": "How to use it", "hl": ["Pick one or more files. They stay on your device.", "See the size against each app's limit.", "Follow the shrink tips for the file type.", "For images, set quality and dimensions and download the smaller copy."], "pv": "Privacy", "pt": "Files are never uploaded to a server. Reading and compression happen in your browser.", "qh": "FAQ", "faq": [["What is the Gmail attachment limit?", "25 MB per email. Encoding adds about a third, so keep your file under roughly 18 MB."], ["Does WhatsApp compress design quality?", "If you send an image as a photo, WhatsApp compresses it. Send it as a document to keep the original, within the document limit."], ["How do I shrink a file without losing quality?", "Use the right format: WebP or JPG at about 85% quality for images, reduce dimensions to only what is needed, and export PDFs at screen resolution."], ["Are my files uploaded to your site?", "No. Everything runs in your browser on your device."], ["Are the limits fixed?", "Limits change sometimes with the app and plan, so confirm in the app itself when it matters."]], "ch": "Need design with organized delivery?", "cp": "Message me on WhatsApp with your idea and I will reply.", "wa": "WhatsApp me", "app": "Send size checker"}
    },
    "brand-handover": {
      path: { ar: "/brand-handover/", en: "/en/brand-handover/" }, js: "brand-handover.js", mount: (lang) => `<div id="bh" class="pc" data-ui="${lang}"><noscript><p>${lang === "ar" ? "تحتاج الأداة إلى JavaScript." : "The tool needs JavaScript."}</p></noscript></div>`,
      ar: {
        title: "مولّد دليل الهوية البصرية مجاناً: صفحة تسليم هوية بصرية", crumb: "دليل الهوية البصرية",
        desc: "مولّد دليل هوية بصرية مجاني يعمل داخل المتصفح: الشعار والمساحة الآمنة، لوحة الألوان بأكواد HEX وRGB وCMYK وHSL وتباين WCAG، الخطوط العربية والإنجليزية، نبرة الصوت، نماذج بطاقة العمل والمنشور والورق الرسمي، وحزمة السوشيال ميديا، مع تصدير HTML وPDF وZIP.",
        h1: "مولّد دليل الهوية البصرية: صفحة تسليم هوية بصرية كاملة للعميل", lead: "اكتب بيانات العلامة وارفع الشعار واتبع الخطوات السبع، وستنشئ الأداة دليل هوية بصرية كاملاً بغلاف وفهرس: الشعار ونسخه والمساحة الآمنة وأصغر حجم وأخطاء الاستخدام، نظام الألوان بأكواد HEX وRGB وCMYK وHSL ونسب التباين، الخطوط وسلّم الأحجام، شخصية العلامة ونبرة الصوت، الصور والأيقونات والنقوش، نماذج التطبيقات، ومقاسات السوشيال ميديا.",
        hh: "كيف تستخدمها", hl: ["العلامة: اسم العلامة والرسالة والرؤية والقيم وبيانات التواصل.", "الشعار: ارفع الشعار الأساسي وشعاراً ثانوياً وأيقونة، وحدّد أصغر حجم.", "الألوان: اختر الأساسي والثانوي والمميز أو استخرجها من الشعار، وراجع التباين.", "الخطوط: اختر خط العناوين وخط النص من خطوط Google المجانية بما فيها العربية.", "الصوت والأسلوب: حدّد الشخصية والعبارات المناسبة، وأسلوب الصور والأيقونات والنقوش.", "راجع المعاينة المباشرة، ثم صدّر الدليل بصيغة HTML أو PDF أو ZIP، أو احفظ المشروع بصيغة JSON لتكمله لاحقاً."],
        pv: "الخصوصية", pt: "كل شيء يُنجز داخل متصفحك. الشعار لا يُرفع إلى أي خادم ولا حساب ولا تسجيل. يُحفظ عملك تلقائياً في متصفحك فقط، ويمكنك حفظه كملف JSON وفتحه لاحقاً.",
        qh: "أسئلة شائعة",
        faq: [["ما هو دليل الهوية البصرية؟", "وثيقة يسلّمها المصمم للعميل تشرح كيف تُستخدم العلامة: الشعار والألوان والخطوط ونبرة الصوت والتطبيقات، حتى تبقى العلامة متسقة."], ["ما الفرق بين دليل الهوية وصفحة تسليم الهوية؟", "صفحة التسليم ملخص سريع للشعار والألوان، أما الدليل فيضيف الخطوط وشخصية العلامة والنماذج ومقاسات السوشيال ميديا. هذه الأداة تنتج الدليل الكامل."], ["هل الأداة مجانية وهل تحفظ شعاري؟", "مجانية بالكامل. تعمل داخل المتصفح ولا تُرسل الشعار ولا تحفظه على أي خادم."], ["ماذا أحصل عند التصدير؟", "صفحة HTML كاملة، ونسخة للطباعة تحفظها PDF، وملف ZIP يضم الشعار بنسخه PNG ونماذج التطبيقات وملفات السوشيال ميديا وملف ألوان CSS، وملف JSON للمشروع."], ["هل تدعم الخطوط العربية؟", "نعم، تضم قائمة الخطوط IBM Plex Sans Arabic وCairo وTajawal وAlmarai وغيرها من خطوط Google المجانية."], ["كيف أكمل عملي لاحقاً؟", "يُحفظ عملك تلقائياً في المتصفح، ويمكنك أيضاً حفظه كملف JSON وفتحه في أي وقت."]],
        ch: "تحتاج تصميم شعار أو هوية؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", app: "مولّد دليل الهوية البصرية"
      },
      en: {
        title: "Brand Guidelines Generator: Free Brand Identity Guide Maker", crumb: "Brand guidelines generator",
        desc: "A free brand guidelines generator that runs in your browser: logo versions, clear space and minimum size, color palette with HEX, RGB, CMYK, HSL and WCAG contrast, Arabic and English fonts, tone of voice, business card, post and letterhead mockups, and a social media kit. Export HTML, PDF or ZIP.",
        h1: "Brand guidelines generator: a complete brand identity guide for your client", lead: "Enter the brand details, upload the logo and follow the seven steps. The tool builds a full brand guidelines document with a cover and contents: logo versions, clear space, minimum size and misuse, a color system with HEX, RGB, CMYK, HSL and contrast ratios, fonts and type scale, brand personality and tone of voice, imagery, icons and patterns, application mockups and social media sizes.",
        hh: "How to use it", hl: ["Brand: name, mission, vision, values and contact details.", "Logo: upload the primary logo, an optional secondary logo and icon, and set the minimum size.", "Colors: pick primary, secondary and accent colors or extract them from the logo, then check contrast.", "Typography: choose heading and body fonts from free Google Fonts, including Arabic ones.", "Voice and style: set the personality and sample phrases, plus the imagery, icon and pattern style.", "Check the live preview, then export the guide as HTML, PDF or ZIP, or save the project as JSON to continue later."],
        pv: "Privacy", pt: "Everything happens inside your browser. The logo is never uploaded to a server, and there is no account or signup. Your work is saved automatically in this browser only, and you can save it as a JSON file to reopen later.",
        qh: "FAQ",
        faq: [["What are brand guidelines?", "A document a designer gives the client that explains how to use the brand: logo, colors, fonts, tone of voice and applications, so the brand stays consistent."], ["How is this different from a brand handover page?", "A handover page is a quick summary of the logo and colors. The guidelines add fonts, brand personality, mockups and social media sizes. This tool produces the full guide."], ["Is the tool free, and does it store my logo?", "Completely free. It runs in your browser and never sends or stores the logo on a server."], ["What do I get when I export?", "A full HTML page, a print view you can save as PDF, and a ZIP with logo PNG versions, application mockups, social media files, a CSS color file and the project JSON."], ["Does it support Arabic fonts?", "Yes. The font list includes IBM Plex Sans Arabic, Cairo, Tajawal, Almarai and other free Google Fonts."], ["How do I continue my work later?", "Your work is saved automatically in the browser. You can also save it as a JSON file and open it any time."]],
        ch: "Need a logo or a brand identity?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", app: "Brand guidelines generator"
      }
    }
  };
  for (const key of Object.keys(PG)) {
    const P = PG[key], U = { ar: ORIGIN + P.path.ar, en: ORIGIN + P.path.en };
    for (const lang of ["ar", "en"]) {
      const d = P[lang], url = U[lang], t = L[lang], home = `/${lang}/`;
      const sect = key === "pricing"
        ? `<h2>${d.hh}</h2><ul>${d.hl.map((x) => `<li>${x}</li>`).join("")}</ul><h2>${d.pre}</h2><ul>${d.pl.map((x) => `<li>${x}</li>`).join("")}</ul>`
        : `<h2>${d.hh}</h2><ol>${d.hl.map((x) => `<li>${x}</li>`).join("")}</ol><h2>${d.pv}</h2><p>${d.pt}</p>`;
      const body = `${bcHtml([[t.home, home], [d.crumb, ""]])}<h1>${d.h1}</h1><p class="lead">${d.lead}</p>${P.mount(lang)}${sect}
<h2>${d.qh}</h2>${d.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
<h2>${d.ch}</h2><p>${d.cp}</p><div class="row"><a class="btn" href="${WA}" rel="noopener">${d.wa}</a></div>`;
      const ld = [{ "@context": "https://schema.org", "@graph": [
        { "@type": "WebPage", "@id": url, url, name: d.title, description: d.desc, inLanguage: lang, isPartOf: { "@id": ORIGIN + "/#website" } },
        { "@type": "WebApplication", name: d.app, url, applicationCategory: "DesignApplication", operatingSystem: "Any (web browser)", inLanguage: lang, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: { "@id": ORIGIN + "/#person" } },
        { "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
        crumbs([[t.home, ORIGIN + home], [d.crumb, url]])] }];
      w((lang === "ar" ? "" : "en/") + key + "/index.html", shell({ lang, title: d.title + " | " + (lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"), desc: d.desc, url, wide: "x", og: OGI, other: U[lang === "ar" ? "en" : "ar"], alts: [["ar", U.ar], ["en", U.en], ["x-default", U.ar]], ld, body, tail: `<script src="/assets/js/${P.js}?v=${V}" defer></script>` }));
      add(url, today, [OGI]);
    }
  }
}

// ---------- installable tools hub (PWA) ----------
{
  const PRC = JSON.parse(fs.readFileSync("src/seo/pricing.json", "utf8"));
  const pubCfg = { currency: PRC.currency, turnaround: PRC.turnaround, addons: PRC.addons, types: PRC.types };
  const MAIL = "mkelwayzy@gmail.com", OGI = ORIGIN + "/assets/og-cover.jpg";
  const TL = [["ranker", "ar", "ترتيب البورتفوليو", "en", "Portfolio ranker", "portfolio-ranker.js"], ["quote", "ar", "رابط عرض سعر", "en", "Quote link", "quote-link.js"], ["focus", "ar", "جلسة تركيز", "en", "Focus session", "focus-timer.js"], ["pricing", "ar", "حاسبة التسعير", "en", "Pricing calculator", "pricing.js"], ["installments", "ar", "متابعة الأقساط", "en", "Installment tracker", "installments-tracker.js"], ["margin", "ar", "حاسبة الخصم والهامش", "en", "Discount & margin", "margin-calc.js"], ["hourly", "ar", "سعر ساعتك الحقيقي", "en", "Real hourly rate", "hourly-rate.js"], ["namer", "ar", "تسمية الملفات", "en", "File namer", "file-namer.js"], ["sendsize", "ar", "حجم الإرسال", "en", "Send size", "send-size.js"], ["ptimer", "ar", "مؤقت المشروع", "en", "Project timer", "project-timer.js"], ["followup", "ar", "رسائل المتابعة", "en", "Follow-up messages", "quote-followup.js"], ["payschedule", "ar", "جدول الدفعات", "en", "Payment schedule", "payment-schedule.js"], ["handover", "ar", "دليل الهوية البصرية", "en", "Brand guidelines", "brand-handover.js"], ["feedback", "ar", "لوحة الملاحظات", "en", "Feedback board", "feedback-board.js"], ["cv", "ar", "منشئ السيرة", "en", "CV builder", "cv-builder.js"]];
  const H = {
    ar: {
      title: "أدواتي: أدوات تصميم مجانية تعمل على الهاتف وبدون إنترنت", crumb: "أدواتي", app: "أدواتي",
      desc: "مجموعة أدوات مجانية في صفحة واحدة تُثبَّت على شاشة الهاتف وتعمل بدون إنترنت: ترتيب البورتفوليو، رابط عرض سعر، جلسة تركيز، حاسبة التسعير، لوحة الملاحظات ومنشئ السيرة الذاتية.",
      h1: "أدواتي: كل الأدوات المجانية في تطبيق واحد على هاتفك", lead: "ثبّتها على شاشة هاتفك مثل أي تطبيق، وتعمل بعد ذلك بدون إنترنت. لا تسجيل ولا حساب، وبياناتك تبقى على جهازك.",
      inst: "تثبيت على الهاتف", ih: "طريقة التثبيت على أندرويد (كروم)", il: ["افتح هذه الصفحة في متصفح كروم.", "اضغط زر تثبيت على الهاتف فوق، أو اضغط النقاط الثلاث في أعلى المتصفح.", "اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية، ثم تثبيت.", "ستجد أيقونة أدواتي بين تطبيقاتك. افتحها مرة واحدة وأنت متصل ثم تعمل بدون إنترنت."], ih2: "على آيفون: افتح الصفحة في سفاري، اضغط مشاركة ثم إضافة إلى الشاشة الرئيسية.",
      qh: "أسئلة شائعة", faq: [["هل هي مجانية؟", "نعم، مجانية بالكامل بلا إعلانات ولا تسجيل."], ["هل تعمل بدون إنترنت؟", "نعم بعد فتحها مرة واحدة متصلاً. أما إرسال البريد أو واتساب فيحتاج إنترنت."], ["أين تُحفظ بياناتي؟", "على هاتفك فقط. لا نرسل شيئاً إلى أي خادم."], ["كيف أحذفها؟", "اضغط مطولاً على الأيقونة واختر إلغاء التثبيت."]],
      ch: "تحتاج تصميماً؟", cp: "راسلني على واتساب بفكرتك وأرد عليك.", wa: "راسلني على واتساب", man: "أدواتي | مصطفى خالد", short: "أدواتي", ld: "جارٍ التحميل..."
    },
    en: {
      title: "My tools: Free Design Tools That Work on Your Phone, Even Offline", crumb: "My tools", app: "My tools",
      desc: "A set of free tools on one page that installs on your phone's home screen and works offline: portfolio ranker, quote link, focus session, pricing calculator, feedback board and CV builder.",
      h1: "My tools: all the free tools as one app on your phone", lead: "Add it to your home screen like any app and it keeps working offline. No signup, no account, and your data stays on your device.",
      inst: "Install on phone", ih: "How to install on Android (Chrome)", il: ["Open this page in Chrome.", "Tap the Install on phone button above, or tap the three dots at the top of the browser.", "Choose Install app or Add to Home screen, then Install.", "Find the My tools icon among your apps. Open it once while online and it then works offline."], ih2: "On iPhone: open the page in Safari, tap Share, then Add to Home Screen.",
      qh: "FAQ", faq: [["Is it free?", "Yes, completely free, with no ads and no signup."], ["Does it work offline?", "Yes, after you open it once while online. Sending email or WhatsApp needs internet."], ["Where is my data stored?", "On your phone only. Nothing is sent to a server."], ["How do I remove it?", "Long-press the icon and choose Uninstall."]],
      ch: "Need a design?", cp: "Message me on WhatsApp with your idea and I will reply.", wa: "WhatsApp me", man: "My tools | Mostafa Khaled", short: "My tools", ld: "Loading..."
    }
  };
  const P = { ar: "/tools/", en: "/en/tools/" };
  const files = ["assets/css/pages.css?v=" + V, "assets/favicon.svg", "assets/marketing-logo.svg", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-maskable-512.png", "assets/vendor/pdf-lib.min.js", "assets/vendor/fontkit.umd.min.js", "assets/cv/fonts/IBMPlexSansArabic-Regular.ttf", "assets/cv/fonts/IBMPlexSansArabic-Bold.ttf", ...["tools-hub", ...TL.map((x) => x[5].replace(".js", ""))].map((n) => `assets/js/${n}.js?v=${V}`)].map((f) => "/" + f).filter((f) => fs.existsSync(f.replace(/^\//, "").split("?")[0]));
  for (const lang of ["ar", "en"]) {
    const d = H[lang], url = ORIGIN + P[lang], t = L[lang], home = `/${lang}/`, base = P[lang], A = lang === "ar";
    const mounts = {
      ranker: `<div id="pr" class="pc" data-ui="${lang}"></div>`,
      quote: `<div id="ql" class="pc" data-ui="${lang}" data-base="${A ? "/quote-link/" : "/en/quote-link/"}"></div>`,
      focus: `<div id="fs" class="fs" data-ui="${lang}"></div>`,
      pricing: `<div id="pc" class="pc" data-ui="${lang}" data-wa="${WA}" data-mail="${MAIL}"></div><script type="application/json" id="pc-cfg">${JSON.stringify(pubCfg)}</script>`,
      installments: `<div id="it" class="pc" data-ui="${lang}"></div>`,
      margin: `<div id="mg" class="pc" data-ui="${lang}"></div>`,
      namer: `<div id="fn" class="pc" data-ui="${lang}"></div>`,
      sendsize: `<div id="ss" class="pc" data-ui="${lang}"></div>`,
      ptimer: `<div id="pt" class="pc" data-ui="${lang}"></div>`,
      followup: `<div id="fu" class="pc" data-ui="${lang}"></div>`,
      payschedule: `<div id="ps" class="pc" data-ui="${lang}"></div>`,
      hourly: `<div id="hr" class="pc" data-ui="${lang}"></div>`,
      handover: `<div id="bh" class="pc" data-ui="${lang}"></div>`,
      feedback: `<div id="fb" class="fb" data-ui="${lang}"></div>`,
      cv: `<div id="cvb" class="cvb" data-ui="${lang}"></div>`
    };
    const tabsH = `<div class="hub-tabs" role="tablist" aria-label="${d.crumb}">${TL.map((x) => `<button type="button" role="tab" data-t="${x[0]}" aria-selected="false" aria-controls="hp-${x[0]}">${A ? x[2] : x[4]}</button>`).join("")}</div>`;
    const panels = TL.map((x) => `<section class="hub-panel" id="hp-${x[0]}" role="tabpanel" data-js="/assets/js/${x[5]}" hidden>${mounts[x[0]]}</section>`).join("");
    const body = `${bcHtml([[t.home, home], [d.crumb, ""]])}<h1>${d.h1}</h1><p class="lead">${d.lead}</p>
<div class="hub-inst"><button type="button" id="hubInstall" class="pc-t" hidden>${d.inst}</button></div>
<div id="hub" data-base="${base}" data-v="${V}" data-ui="${lang}">${tabsH}${panels}</div>
<h2>${d.ih}</h2><ol>${d.il.map((x) => `<li>${x}</li>`).join("")}</ol><p>${d.ih2}</p>
<h2>${d.qh}</h2>${d.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
<h2>${d.ch}</h2><p>${d.cp}</p><div class="row"><a class="btn" href="${WA}" rel="noopener">${d.wa}</a></div>`;
    const ld = [{ "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", "@id": url, url, name: d.title, description: d.desc, inLanguage: lang, isPartOf: { "@id": ORIGIN + "/#website" } },
      { "@type": "WebApplication", name: d.app, url, applicationCategory: "DesignApplication", operatingSystem: "Android, iOS, Any (web browser)", inLanguage: lang, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: { "@id": ORIGIN + "/#person" } },
      { "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
      crumbs([[t.home, ORIGIN + home], [d.crumb, url]])] }];
    w((A ? "" : "en/") + "tools/index.html", shell({ lang, title: d.title + " | " + (A ? "مصطفى خالد" : "Mostafa Khaled"), desc: d.desc, url, wide: "x", og: OGI, other: ORIGIN + P[A ? "en" : "ar"], alts: [["ar", ORIGIN + P.ar], ["en", ORIGIN + P.en], ["x-default", ORIGIN + P.ar]], ld, body, manifest: base + "manifest.webmanifest", tail: `<script src="/assets/js/tools-hub.js?v=${V}" defer></script>` }));
    add(url, today, [OGI]);
    const icons = [{ src: "/assets/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }, { src: "/assets/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }, { src: "/assets/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }];
    w((A ? "" : "en/") + "tools/manifest.webmanifest", JSON.stringify({ id: base, name: d.man, short_name: d.short, description: d.desc, lang, dir: A ? "rtl" : "ltr", start_url: base + "?source=pwa", scope: base, display: "standalone", orientation: "portrait", background_color: "#ececee", theme_color: "#111214", categories: ["productivity", "design"], icons }, null, 1));
    const sw = `/* Tools hub service worker. Scope ${base} only. Cache ${V}. */
const CACHE = "mk-tools-${lang}-${V}";
const PRE = ${JSON.stringify([base, base + "manifest.webmanifest", ...files])};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mk-tools-${lang}-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === "navigate") { e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((ch) => ch.put("${base}", c)); } return res; }).catch(() => caches.match("${base}").then((m) => m || Response.error()))); return; }
  if (u.pathname.startsWith("/assets/") || u.pathname.startsWith("${base}")) e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((ch) => ch.put(r, c)); } return res; })));
});
`;
    w((A ? "" : "en/") + "tools/sw.js", sw);
  }
}
// ---------- sitemap / robots / indexnow ----------
const KEY = fs.existsSync("indexnow.key") ? fs.readFileSync("indexnow.key", "utf8").trim() : "";
const hre = (u) => { const m = u.match(/^\/(ar|en)\/(services\/[^/]+\/)?$/); return m; };
const xml = urls.map((u) => {
  let alt = "";
  const m = u.loc.match(/\/(ar|en)\/(services\/[^/]+\/)?$/);
  if (m) alt = ["ar", "en"].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${ORIGIN}/${l}/${m[2] || ""}"/>`).join("");
  return `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod>${alt}${u.images.filter(Boolean).slice(0, 5).map((i) => `<image:image><image:loc>${esc(loc(i))}</image:loc></image:image>`).join("")}</url>`;
}).join("\n");
w("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xml}\n</urlset>\n`);
w("robots.txt", `User-agent: *\nAllow: /\nDisallow: /backups/\nDisallow: /supabase/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

// ---------- feeds (RSS + Atom per language) and llms.txt ----------
{
  const X = (t) => String(t == null ? "" : t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const feedItems = (lang) => {
    const en = lang === "en", it = [];
    for (const a of articles) {
      if (en && !ENART[a.slug]) continue;
      const E = ENART[a.slug];
      it.push({ url: en ? `${ORIGIN}/en/articles/${a.slug}.html` : `${ORIGIN}/articles/${a.slug}.html`, title: en ? E.title : a.titleAr, desc: en ? E.desc : a.descAr, date: String(a.date).slice(0, 10), cat: en ? E.cat : a.cat, img: `${ORIGIN}/assets/articles/${a.slug}${en ? "-en" : ""}.jpg` });
    }
    for (const p of posts) {
      const cap = en ? plain(BEN[p.id] || p.captionEn || "") : plain(p.captionAr || p.captionEn || "");
      it.push({ url: en ? `${ORIGIN}/en/p/${p.id}.html` : `${ORIGIN}/p/${p.id}.html`, title: en ? p.titleEn : p.titleAr, desc: (cap || (en ? p.titleEn : p.titleAr)).slice(0, 300), date: String(p.date || "").slice(0, 10), cat: en ? "Instagram" : "إنستجرام", img: `${ORIGIN}/${p.slides[0]}` });
    }
    return it.filter((x) => x.title && /^\d{4}-\d{2}-\d{2}$/.test(x.date)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60);
  };
  for (const lang of ["ar", "en"]) {
    const en = lang === "en", it = feedItems(lang), base = en ? "/en" : "", self = `${ORIGIN}${base}/feed.xml`, atomSelf = `${ORIGIN}${base}/atom.xml`;
    const title = en ? "Mostafa Khaled - Graphic design articles and work" : "مصطفى خالد - مقالات وأعمال جرافيك ديزاين";
    const sub = en ? "Practical graphic design articles, Arabic typography and branding notes by Mostafa Khaled, Cairo." : "مقالات جرافيك ديزاين عملية وملاحظات عن الخط العربي والهوية البصرية بقلم مصطفى خالد، القاهرة.";
    const home = `${ORIGIN}/${lang}/`, rfc = (d) => new Date(d + "T09:00:00Z").toUTCString(), iso = (d) => d + "T09:00:00Z";
    const last = it.length ? it[0].date : today;
    w(`${base ? "en/" : ""}feed.xml`.replace(/^\//, ""), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${X(title)}</title><link>${home}</link><description>${X(sub)}</description><language>${lang}</language><lastBuildDate>${rfc(last)}</lastBuildDate><atom:link href="${self}" rel="self" type="application/rss+xml"/>\n${it.map((x) => `<item><title>${X(x.title)}</title><link>${x.url}</link><guid isPermaLink="true">${x.url}</guid><pubDate>${rfc(x.date)}</pubDate><category>${X(x.cat || "")}</category><description>${X(x.desc)}</description><media:content url="${X(x.img)}" medium="image"/></item>`).join("\n")}\n</channel></rss>\n`);
    w(`${base ? "en/" : ""}atom.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}"><title>${X(title)}</title><subtitle>${X(sub)}</subtitle><link href="${atomSelf}" rel="self"/><link href="${home}"/><id>${home}</id><updated>${iso(last)}</updated><author><name>${en ? "Mostafa Khaled" : "مصطفى خالد"}</name><uri>${ORIGIN}/</uri></author>\n${it.map((x) => `<entry><title>${X(x.title)}</title><link href="${x.url}"/><id>${x.url}</id><updated>${iso(x.date)}</updated><summary>${X(x.desc)}</summary></entry>`).join("\n")}\n</feed>\n`);
  }
  const lst = (lang) => feedItems(lang).slice(0, 40).map((x) => `- [${x.title}](${x.url}): ${String(x.desc).replace(/\s+/g, " ").slice(0, 140)}`).join("\n");
  w("llms.txt", `# Mostafa Khaled (مصطفى خالد)\n\n> Senior 2D and 3D graphic designer in Cairo, Egypt. Brand identity, Arabic typography, social media design, packaging, 3D product visualization and CV design. The site is fully bilingual: Arabic under /ar/ and English under /en/. Portfolio projects are shown as published.\n\n## Main pages\n- [Home (English)](${ORIGIN}/en/)\n- [الرئيسية (عربي)](${ORIGIN}/ar/)\n- [Portfolio app](${ORIGIN}/)\n- [Free CV builder](${ORIGIN}/en/cv-builder/)\n- [CV templates](${ORIGIN}/en/cv-templates/)\n- [Articles (English)](${ORIGIN}/en/articles/)\n- [المقالات (عربي)](${ORIGIN}/articles/)\n- [Blog (English)](${ORIGIN}/en/blog/)\n- [المدونة (عربي)](${ORIGIN}/blog/)\n\n## Feeds and sitemap\n- [Sitemap](${ORIGIN}/sitemap.xml)\n- [RSS English](${ORIGIN}/en/feed.xml)\n- [RSS Arabic](${ORIGIN}/feed.xml)\n- [Atom English](${ORIGIN}/en/atom.xml)\n- [Atom Arabic](${ORIGIN}/atom.xml)\n\n## Contact\n- WhatsApp and Instagram: @beigestudio.eg (${IG})\n- Behance: ${BEH}\n- Email: mkelwayzy@gmail.com\n\n## English articles\n${lst("en")}\n\n## Arabic articles and posts\n${lst("ar")}\n`);
}
fs.writeFileSync("urls.txt", urls.map((u) => u.loc).join("\n") + "\n");
{ let h = fs.readFileSync("Portfolio.html", "utf8"); h = h.replace(/\/\*CDNMAP\*\/[\s\S]*?\/\*END\*\//, "/*CDNMAP*/" + JSON.stringify(CDN) + "/*END*/"); fs.writeFileSync("Portfolio.html", h); fs.writeFileSync("index.html", h); }
console.log("pages", urls.length, "posts", posts.length, "articles", articles.length, "key", !!KEY);

fs.writeFileSync("assets/articles.json", JSON.stringify(articles.map((a) => ({ slug: a.slug, te: ENART[a.slug] ? ENART[a.slug].title : undefined, ce: ENART[a.slug] ? ENART[a.slug].cat : undefined, ae: ENART[a.slug] ? ENART[a.slug].imgAlt : undefined, t: a.titleAr, d: a.date.slice(0, 10), cat: a.cat || "", alt: a.imgAlt || "", min: a.readMin }))));
