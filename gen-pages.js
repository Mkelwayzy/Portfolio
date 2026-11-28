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
for (const d of ["p", "ar", "en", "blog", "articles", "services", "cv-templates"]) fs.rmSync(d, { recursive: true, force: true });
const urls = []; // {loc, lastmod, images[], alt[]}
const add = (loc, lastmod, images) => urls.push({ loc, lastmod, images: images || [] });
const today = new Date().toISOString().slice(0, 10);
const PERSON = { "@type": "Person", "@id": ORIGIN + "/#person", name: "Mostafa Khaled", alternateName: ["مصطفى خالد", "MKELWAYZY"], url: ORIGIN + "/", jobTitle: "Senior 2D & 3D Graphic Designer", image: ORIGIN + "/assets/og-cover.jpg", sameAs: [BEH, IG], knowsAbout: ["Brand identity", "3D product visualization", "CGI", "Packaging design", "Social media design", "Menu design"], address: { "@type": "PostalAddress", addressCountry: "EG" } };
const ORG = { "@type": "ProfessionalService", "@id": ORIGIN + "/#studio", name: "Mostafa Khaled Studio", alternateName: "MK Studio", url: ORIGIN + "/", logo: ORIGIN + "/assets/icon-512.png", image: ORIGIN + "/assets/og-cover.jpg", founder: { "@id": ORIGIN + "/#person" }, sameAs: [BEH, IG], areaServed: ["Egypt", "Saudi Arabia", "Oman", "Gulf"], availableLanguage: ["ar", "en"], telephone: "+201002779252", priceRange: "$$" };
delete ORG.priceRange;
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: c[1] })) });
const bcHtml = (items) => `<div class="bc">${items.map((c, i) => (i < items.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a> / ` : esc(c[0]))).join("")}</div>`;
const L = { ar: { home: "الرئيسية", svc: "الخدمات", art: "المقالات", blog: "المدونة", port: "معرض الأعمال", other: "English", open: "افتح معرض الأعمال التفاعلي", wa: "تواصل واتساب", read: "اقرأ المقال", all: "كل المقالات", rights: "مصطفى خالد، مصمم جرافيك" }, en: { home: "Home", svc: "Services", art: "Articles", blog: "Blog", port: "Portfolio", other: "العربية", open: "Open the interactive portfolio", wa: "WhatsApp me", read: "Read", all: "All articles", rights: "Mostafa Khaled, graphic designer" } };
function shell(o) {
  const lang = o.lang || "ar", t = L[lang], dir = lang === "ar" ? "rtl" : "ltr";
  const alts = (o.alts || []).map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${a[1]}">`).join("");
  const og = o.og || ORIGIN + "/assets/og-cover.jpg";
  const sh = (s) => services.map((x) => `<a href="/${lang}/services/${x.slug}/">${esc(lang === "ar" ? x.nameAr : x.nameEn)}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{var t=localStorage.getItem("mk-theme-v1");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<meta name="google-site-verification" content="9BSYtdAqqqV0vR0udLDIsrIwBrKbiDhrF4oJxQ9mgLw"><link rel="canonical" href="${o.url}">${alts}${o.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">'}
<meta property="og:type" content="${o.type || "website"}"><meta property="og:site_name" content="${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}"><meta property="og:locale" content="${lang === "ar" ? "ar_EG" : "en_US"}"><meta property="og:url" content="${o.url}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:image" content="${og}"><meta property="og:image:alt" content="${esc(o.ogAlt || o.title)}">${o.ogw ? `<meta property="og:image:width" content="${o.ogw}"><meta property="og:image:height" content="${o.ogh}">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="twitter:image" content="${og}">
${o.type === "article" ? `<meta property="article:published_time" content="${o.date}"><meta property="article:modified_time" content="${o.mod || o.date}"><meta property="article:author" content="${ORIGIN}/"><meta property="article:section" content="Graphic Design">` : ""}
<meta name="theme-color" content="#111214"><link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/assets/css/pages.css?v=${V}">
${(o.ld || []).map(J).join("")}</head><body>
<header class="top"><div class="w wide"><a class="logo" href="/${lang}/">MK · ${lang === "ar" ? "مصطفى خالد" : "Mostafa Khaled"}</a><nav class="m" aria-label="main"><a href="/${lang}/">${t.home}</a><a href="/${lang}/services/${services[0].slug}/">${t.svc}</a><a href="/articles/">${t.art}</a><a href="/blog/">${t.blog}</a><a href="/cv-templates/">${lang === "ar" ? "قوالب CV" : "CV templates"}</a><a href="/?lang=${lang}#portfolio">${t.port}</a>${o.other ? `<a href="${o.other}" hreflang="${lang === "ar" ? "en" : "ar"}">${t.other}</a>` : ""}</nav></div></header>
<main class="w${o.wide ? " wide" : ""}">${o.body}</main>
<footer class="f"><div class="w wide"><p>${sh()}</p><p><a href="/articles/">${t.art}</a><a href="/blog/">${t.blog}</a><a href="/cv-templates/">${lang === "ar" ? "قوالب السيرة الذاتية" : "CV templates"}</a><a href="${BEH}" rel="me noopener">Behance</a><a href="${IG}" rel="me noopener">Instagram</a><a href="${WA}" rel="noopener">WhatsApp</a></p><p>© ${new Date().getFullYear()} ${t.rights}</p></div></footer></body></html>`;
}
const pinBtn = (url, media, desc, lang) => `<a class="pin" href="https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(media)}&description=${encodeURIComponent(desc)}" target="_blank" rel="noopener" data-pin-do="buttonPin" data-pin-custom="true">📌 ${lang === "ar" ? "احفظ على Pinterest" : "Save on Pinterest"}</a>`;
const projFor = (s) => cms.projects.filter((p) => new RegExp(s.match, "i").test([p.categoryEn, p.titleEn].join(" "))).slice(0, 4);
const projCards = (list, lang) => `<div class="grid">${list.map((p) => `<figure class="card" style="margin:0"><img src="${img(p.imageUrl, 480)}" srcset="${sets(p.imageUrl)}" sizes="(max-width:600px) 90vw, 240px" width="480" height="480" loading="lazy" decoding="async" alt="${esc(lang === "ar" ? p.titleAr : p.titleEn)}"><div><b>${esc(lang === "ar" ? p.titleAr : p.titleEn)}</b><span>${esc(lang === "ar" ? p.categoryAr : p.categoryEn)} · ${esc(p.year)}</span></div></figure>`).join("")}</div>`;
const artCards = (list) => `<div class="grid">${list.map((a) => `<a class="card" href="/articles/${a.slug}.html"><img src="/assets/articles/${a.slug}.jpg" width="600" height="315" loading="lazy" decoding="async" alt="${esc(a.imgAlt)}"><div><b>${esc(a.titleAr)}</b><span>${esc(a.date.slice(0, 10))}</span></div></a>`).join("")}</div>`;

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
${rel.length && A ? `<h2>مقالات ذات صلة</h2>${artCards(rel)}` : ""}
<h2>${A ? "خدمات أخرى" : "Other services"}</h2><ul>${services.filter((x) => x !== s).map((x) => `<li><a href="/${lang}/services/${x.slug}/">${esc(A ? x.nameAr : x.nameEn)}</a></li>`).join("")}</ul>`;
    w(`${lang}/services/${s.slug}/index.html`, shell({ lang, title, desc, url, other: `/${o}/services/${s.slug}/`, alts: [["ar", `${ORIGIN}/ar/services/${s.slug}/`], ["en", `${ORIGIN}/en/services/${s.slug}/`], ["x-default", `${ORIGIN}/en/services/${s.slug}/`]], body,
      ld: [{ "@context": "https://schema.org", "@graph": [PERSON, ORG, { "@type": "Service", "@id": url + "#service", name: A ? s.nameAr : s.nameEn, serviceType: s.nameEn, description: desc, url, inLanguage: lang, provider: { "@id": ORIGIN + "/#studio" }, areaServed: ["Egypt", "Saudi Arabia", "Oman"] }, crumbs(bc), { "@type": "FAQPage", mainEntity: faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] }] }));
    add(url, today, pr.map((p) => p.imageUrl));
  }
  const A = lang === "ar", url = `${ORIGIN}/${lang}/`;
  const title = A ? "مصطفى خالد | مصمم جرافيك: هوية بصرية، 3D، سوشيال ميديا" : "Mostafa Khaled | Graphic Designer: Brand Identity, 3D, Social Media";
  const desc = A ? "مصطفى خالد، مصمم جرافيك أول 2D و3D. تصميم هويات بصرية ومنتجات ثلاثية الأبعاد وعبوات ومنيو وحملات سوشيال ميديا لعملاء في مصر والسعودية وعُمان." : "Mostafa Khaled, senior 2D & 3D graphic designer. Brand identity, 3D product visualization, packaging, menus and social campaigns for clients in Egypt, Saudi Arabia and Oman.";
  const body = `<h1>${A ? "مصطفى خالد، مصمم جرافيك أول 2D و3D" : "Mostafa Khaled, senior 2D & 3D graphic designer"}</h1><p class="lead">${esc(A ? cms.config.aboutBioAr : cms.config.aboutBioEn)}</p>
<div class="row"><a class="btn" href="/?lang=${lang}#portfolio">${L[lang].open}</a><a class="btn o" href="${WA}" rel="noopener">${L[lang].wa}</a></div>
<h2 id="services">${L[lang].svc}</h2><div class="grid">${services.map((s) => `<a class="card" href="/${lang}/services/${s.slug}/"><div><b>${esc(A ? s.nameAr : s.nameEn)}</b><span>${esc((A ? s.descAr : s.descEn).slice(0, 110))}…</span></div></a>`).join("")}</div>
<h2>${A ? "أعمال مختارة" : "Selected work"}</h2>${projCards(cms.projects.slice(0, 8), lang)}
${articles.length && A ? `<h2>أحدث المقالات</h2>${artCards(articles.slice(0, 6))}<p><a href="/articles/">${L.ar.all}</a></p>` : ""}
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
  const body = `${bcHtml([[L.ar.home, "/ar/"], [L.ar.blog, "/blog/"], [p.titleAr, ""]])}<h1>${esc(p.titleAr)}</h1><p class="meta">${esc(p.date)} · ${esc(p.seriesAr || "")} · <span lang="en" dir="ltr">${esc(p.titleEn)}</span></p>
${isReel ? `<figure><video controls preload="none" playsinline poster="/${p.slides[0]}" style="width:100%;max-height:80vh;border-radius:14px;background:#000"><source src="/${p.video}" type="video/mp4"></video></figure>` : ""}
<p class="lead">${esc(cap)}</p>
${p.slides.map((s, i) => `<figure><img src="/${s}" width="1000" height="${isReel ? 1778 : 1250}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" alt="${esc(p.titleAr)} - ${i + 1}/${p.slides.length}"><figcaption>${i + 1}/${p.slides.length}</figcaption></figure>`).join("")}
<div class="row"><a class="btn" href="/#blog/${p.id}">${A_open()}</a>${p.link ? `<a class="btn o" href="${esc(p.link)}" rel="noopener">Instagram</a>` : ""}${pinBtn(url, slides[0], p.titleAr, "ar")}</div>
<p><a href="/blog/">${L.ar.blog}</a> · <a href="/ar/services/${services[0].slug}/">${services[0].nameAr}</a> · <a href="/articles/">${L.ar.art}</a></p>`;
  function A_open() { return "افتح في معرض الأعمال"; }
  w(`p/${p.id}.html`, shell({ lang: "ar", title: `${p.titleAr} | ${p.titleEn}`, desc, url, type: "article", date: p.date, og: slides[0], ogAlt: p.titleAr, body,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": url + "#post", headline: p.titleAr, alternativeHeadline: p.titleEn, description: desc, datePublished: p.date, dateModified: p.date, inLanguage: "ar", image: slides.map((u) => ({ "@type": "ImageObject", url: u, contentUrl: u })), author: { "@id": ORIGIN + "/#person" }, publisher: { "@id": ORIGIN + "/#studio" }, mainEntityOfPage: url, isPartOf: { "@type": "Blog", "@id": ORIGIN + "/blog/", name: "مدونة مصطفى خالد" }, ...(isReel ? { video: { "@type": "VideoObject", name: p.titleAr, description: desc, thumbnailUrl: slides[0], uploadDate: p.date, contentUrl: `${ORIGIN}/${p.video}` } } : {}) }, PERSON, ORG, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.blog, ORIGIN + "/blog/"], [p.titleAr, url]])] }] }));
  add(url, p.date, slides.slice(0, 5));
}
// ---------- blog archive ----------
{
  const url = ORIGIN + "/blog/", title = "مدونة التصميم | كاروسيل وريلز من بيج ستوديو", desc = "دروس تصميم قصيرة بالعربي: التباين والمساحة السلبية والألوان والتكوين وغيرها، على شكل كاروسيل وريلز من بيج ستوديو.";
  const items = posts.map((p) => `<a class="card" href="/p/${p.id}.html"><img src="/${p.slides[0]}" width="400" height="${p.type === "reel" ? 711 : 500}" loading="lazy" decoding="async" alt="${esc(p.titleAr)}"><div><b>${esc(p.titleAr)}</b><span>${esc(p.date)} · ${esc(p.seriesAr || "")}</span></div></a>`).join("");
  w("blog/index.html", shell({ lang: "ar", title, desc, url, wide: true, body: `<h1>مدونة التصميم</h1><p class="lead">${esc(desc)}</p><div class="grid">${items}</div><p><a href="/articles/">${L.ar.art}</a></p>`,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": url, url, name: title, inLanguage: "ar" }, { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/p/${p.id}.html`, name: p.titleAr })) }, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.blog, url]])] }] }));
  add(url, today);
}
// ---------- long-form articles ----------
const ARTDIR = "articles";
for (const a of articles) {
  const url = `${ORIGIN}/articles/${a.slug}.html`, cover = `${ORIGIN}/assets/articles/${a.slug}.jpg`, pin = `${ORIGIN}/assets/articles/${a.slug}-pin.jpg`;
  const rel = (a.related || []).map((s) => articles.find((x) => x.slug === s)).filter(Boolean).slice(0, 3);
  const svc = (a.service || []).map((s) => services.find((x) => x.slug === s)).filter(Boolean);
  const body = `${bcHtml([[L.ar.home, "/ar/"], [L.ar.art, "/articles/"], [a.titleAr, ""]])}<h1>${esc(a.titleAr)}</h1><p class="meta">${esc(a.date.slice(0, 10))} · ${a.readMin} دقائق قراءة · مصطفى خالد</p>
<p class="lead">${esc(a.leadAr)}</p>
<figure><img class="hero" src="/assets/articles/${a.slug}.jpg" width="1200" height="630" fetchpriority="high" decoding="async" alt="${esc(a.imgAlt)}"></figure>
${a.sections.map((s) => `<h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${x}</p>`).join("")}${s.ul ? `<ul>${s.ul.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}${s.ol ? `<ol>${s.ol.map((x) => `<li>${x}</li>`).join("")}</ol>` : ""}`).join("")}
${a.faq && a.faq.length ? `<h2>أسئلة شائعة</h2>${a.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}` : ""}
${a.sources && a.sources.length ? `<h2>المصادر</h2><ul class="src">${a.sources.map((s) => `<li><a href="${esc(s.u)}" rel="noopener nofollow">${esc(s.t)}</a></li>`).join("")}</ul>` : ""}
<div class="row">${pinBtn(url, pin, a.titleAr, "ar")}<a class="btn" href="${WA}" rel="noopener">${L.ar.wa}</a></div>
${svc.length ? `<h2>خدمات مرتبطة</h2><ul>${svc.map((s) => `<li><a href="/ar/services/${s.slug}/">${esc(s.nameAr)}</a></li>`).join("")}</ul>` : ""}
${rel.length ? `<h2>اقرأ أيضاً</h2>${artCards(rel)}` : ""}`;
  w(`${ARTDIR}/${a.slug}.html`, shell({ lang: "ar", title: a.titleAr + " | مصطفى خالد", desc: a.descAr, url, type: "article", date: a.date, mod: a.modified || a.date, og: cover, ogw: 1200, ogh: 630, ogAlt: a.imgAlt, body,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": url + "#post", headline: a.titleAr, description: a.descAr, datePublished: a.date, dateModified: a.modified || a.date, inLanguage: "ar", keywords: a.kw, image: [cover, pin], author: { "@id": ORIGIN + "/#person" }, publisher: { "@id": ORIGIN + "/#studio" }, mainEntityOfPage: url, articleSection: "Graphic Design", wordCount: a.words, ...(a.sources && a.sources.length ? { citation: a.sources.map((s) => s.u) } : {}) }, PERSON, ORG, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.art, ORIGIN + "/articles/"], [a.titleAr, url]]), ...(a.faq && a.faq.length ? [{ "@type": "FAQPage", mainEntity: a.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] : [])] }] }));
  add(url, (a.modified || a.date).slice(0, 10), [cover]);
}
{
  const url = ORIGIN + "/articles/", title = "مقالات التصميم الجرافيكي | الهوية البصرية والاتجاهات والأدوات", desc = "مقالات بالعربي الفصيح عن التصميم الجرافيكي: الهوية البصرية، الاتجاهات الحديثة، الطباعة العربية، السوشيال ميديا، وربط أخبار اليوم بالتصميم.";
  w("articles/index.html", shell({ lang: "ar", title, desc, url, wide: true, body: `<h1>مقالات التصميم الجرافيكي</h1><p class="lead">${esc(desc)}</p>${artCards(articles) || "<p>قريباً.</p>"}<h2>خدمات التصميم</h2><ul>${services.map((s) => `<li><a href="/ar/services/${s.slug}/">${esc(s.nameAr)}</a></li>`).join("")}</ul>`,
    ld: [{ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": url, url, name: title, inLanguage: "ar" }, { "@type": "ItemList", itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${ORIGIN}/articles/${a.slug}.html`, name: a.titleAr })) }, crumbs([[L.ar.home, ORIGIN + "/ar/"], [L.ar.art, url]])] }] }));
  add(url, today);
}
// ---------- CV templates page ----------
{
  const url = ORIGIN + "/cv-templates/", title = "قوالب سيرة ذاتية عربي وإنجليزي مجانية متوافقة مع ATS (Word وPDF)", desc = "ثلاثة قوالب سيرة ذاتية نظيفة بالعربية (RTL) والإنجليزية (LTR) بخط IBM Plex Sans Arabic. تحميل مجاني بصيغة DOCX وPDF، بتخطيط من عمود واحد يقرؤه نظام ATS.";
  const T = [
    { k: "classic", n: "كلاسيك", d: "عنوان في الوسط وخطوط رفيعة تفصل الأقسام. أهدأ الثلاثة وأنسبها للوظائف الإدارية والمالية والحكومية." },
    { k: "modern", n: "مودرن", d: "لون أخضر مزرق واحد للاسم وعناوين الأقسام. يعطي السيرة هوية واضحة دون أن يربك القراءة، ويناسب التسويق والتصميم والتقنية." },
    { k: "compact", n: "مدمج", d: "خط أصغر وأشرطة داكنة للعناوين. يتسع لمحتوى أكثر في صفحة واحدة، ويناسب من لديه سنوات خبرة كثيرة." },
  ];
  const card = (x) => `<article class="cvc"><h3>${x.n}</h3><p>${x.d}</p><div class="cvp"><a href="/assets/cv/cv-template-${x.k}-ar.pdf"><img src="/assets/cv/preview-${x.k}-ar.webp" width="520" height="590" decoding="async" alt="قالب سيرة ذاتية ${x.n} بالعربية"></a><a href="/assets/cv/cv-template-${x.k}-en.pdf"><img src="/assets/cv/preview-${x.k}-en.webp" width="520" height="590" decoding="async" alt="${x.k} CV template in English"></a></div><div class="row"><a class="btn" href="/assets/cv/cv-template-${x.k}-ar.docx" download>عربي Word</a><a class="btn o" href="/assets/cv/cv-template-${x.k}-ar.pdf" download>عربي PDF</a><a class="btn" href="/assets/cv/cv-template-${x.k}-en.docx" download>English Word</a><a class="btn o" href="/assets/cv/cv-template-${x.k}-en.pdf" download>English PDF</a></div></article>`;
  const faq = [
    ["هل القوالب مجانية فعلاً؟", "نعم. تحميلها مجاني بلا تسجيل ولا بريد إلكتروني، وتستطيع تعديلها كما تشاء لسيرتك الشخصية. لا يجوز إعادة بيعها كقوالب."],
    ["ما معنى أن السيرة الذاتية متوافقة مع ATS؟", "أنظمة تتبع المتقدمين (ATS) تقرأ النص من الملف ثم تقسمه حسب عناوين الأقسام. لذلك بُنيت القوالب بعمود واحد، وبلا جداول أو صناديق نصية أو صور، وبعناوين أقسام معتادة. هذا يقلل احتمال أن يقرأ النظام ملفك بترتيب مختلط، لكنه لا يضمن القبول، فكل نظام يعمل بطريقته."],
    ["أي صيغة أرسل للشركة: Word أم PDF؟", "إن لم تحدد الشركة صيغة فأرسل DOCX، لأن النص فيه يُخزَّن بترتيبه المنطقي وهو الأسلم مع النصوص العربية في أنظمة القراءة. استخدم PDF حين تُرسل الملف مباشرة إلى شخص سيقرؤه بعينه، لأن شكله ثابت على كل الأجهزة."],
    ["لماذا تظهر الحروف مختلفة عندي بعد فتح الملف؟", "لأن الخط غير مثبت على جهازك. حمّل خط IBM Plex Sans Arabic من الرابط أعلاه وثبّته ثم أعد فتح الملف. الخط مرخص بترخيص SIL Open Font License، وهو يسمح بالاستخدام والتوزيع."],
    ["هل أستطيع فتحها في Google Docs؟", "نعم. ارفع ملف DOCX إلى Google Drive وافتحه بـ Google Docs. الخط متوفر هناك ضمن قائمة الخطوط باسم IBM Plex Sans Arabic، فيبقى الشكل كما هو."],
    ["كم صفحة يجب أن تكون السيرة الذاتية؟", "صفحة واحدة لمن لديه خبرة أقل من عشر سنوات، وصفحتان كحد أقصى لمن لديه أكثر. القوالب الثلاثة مصممة لتتسع لصفحة واحدة بمحتواها التجريبي."],
  ];
  const body = `${bcHtml([[L.ar.home, "/ar/"], ["قوالب السيرة الذاتية", ""]])}<h1>قوالب سيرة ذاتية عربي وإنجليزي مجانية، جاهزة للتحميل</h1>
<p class="lead">ثلاثة قوالب بعمود واحد، كل قالب بنسختين: عربية من اليمين إلى اليسار، وإنجليزية من اليسار إلى اليمين. تحمّلها بصيغة Word لتعدّل عليها، أو PDF لترى الشكل النهائي. صممتها بخط IBM Plex Sans Arabic لأنه واضح في الأحجام الصغيرة ويجمع العربية واللاتينية في عائلة واحدة.</p>
<div class="cvg">${T.map(card).join("")}</div>
<h2>الخط: IBM Plex Sans Arabic</h2>
<p>الخط مفتوح الترخيص (SIL OFL 1.1). حمّله وثبّته قبل فتح القوالب حتى تظهر كما صُممت. إن استخدمت Google Docs فهو موجود في قائمة الخطوط ولا تحتاج إلى تثبيت.</p>
<div class="row"><a class="btn" href="/assets/cv/IBM-Plex-Sans-Arabic-OFL.zip" download>حمّل الخط (ZIP مع ملف الترخيص)</a><a class="btn o" href="https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic" rel="noopener">الخط على Google Fonts</a></div>
<h2>كيف بُنيت لتناسب ATS</h2>
<ul><li>عمود واحد دون جداول أو صناديق نصية، فيقرأ النظام الملف من الأعلى إلى الأسفل.</li><li>عناوين أقسام معتادة: الملخص المهني، الخبرة العملية، التعليم، المهارات، اللغات.</li><li>نص حقيقي بلا صور ولا أيقونات، وبلا معلومات في الرأس أو التذييل.</li><li>تواريخ واضحة تحت اسم الشركة، وليست في عمود جانبي.</li><li>أشرطة العناوين في القالب المدمج تنسيق فقرة وليست صورة، فلا تعيق قراءة النص.</li></ul>
<h2>كيف تستعمل القالب في ست خطوات</h2>
<ol><li>ثبّت الخط من الرابط أعلاه.</li><li>حمّل القالب بالصيغة واللغة التي تحتاجها.</li><li>استبدل النص التجريبي، واحذف الأقسام التي لا تنطبق عليك بدل أن تتركها فارغة.</li><li>اكتب كل نقطة خبرة كإنجاز واحد يبدأ بفعل، وأضف رقماً حيث أمكن.</li><li>خذ كلمات الوظيفة المطلوبة من الإعلان نفسه وضعها في الملخص والمهارات حيث تنطبق فعلاً.</li><li>احفظ الملف باسم واضح مثل «الاسم - المسمى الوظيفي - CV»، وافتح نسخة PDF لتتأكد أن كل شيء في صفحة واحدة.</li></ol>
<h2>ما الذي يهم في تصميم السيرة الذاتية</h2>
<p>السيرة الذاتية وثيقة تُقرأ في ثوانٍ، فالتصميم الجيد فيها هو ما يخدم هذه القراءة السريعة. القاعدة العامة في الصنعة: تسلسل بصري واضح بين الاسم والعناوين والنص، هوامش لا تقل عن 1.5 سم، وسطر لا يتجاوز نحو 90 حرفاً، ولون واحد بالكثير. في النص العربي تحديداً، يلزم ارتفاع سطر أكبر قليلاً من الإنجليزي لأن الحروف تمتد فوق الخط وتحته، وهذا مضبوط في القوالب.</p>
<h2>أسئلة شائعة</h2>
${faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}
<h2>تحتاج سيرة ذاتية مصممة لك؟</h2>
<p>إن أردت سيرة ذاتية مصممة على خبرتك ومجالك، أو هوية كاملة لحضورك المهني، راسلني على واتساب وأخبرك بما يناسبك.</p>
<div class="row"><a class="btn" href="${WA}" rel="noopener">تواصل واتساب</a><a class="btn o" href="/ar/services/${services[0].slug}/">${esc(services[0].nameAr)}</a></div>`;
  const ld = [{ "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url, url, name: title, description: desc, inLanguage: "ar", isPartOf: { "@id": ORIGIN + "/#website" }, primaryImageOfPage: ORIGIN + "/assets/cv/og-cv-templates.jpg" },
    { "@type": "ItemList", itemListElement: T.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "DigitalDocument", name: "قالب سيرة ذاتية " + x.n, description: x.d, inLanguage: ["ar", "en"], isAccessibleForFree: true, author: { "@id": ORIGIN + "/#person" }, encoding: ["docx", "pdf"].map((f) => ({ "@type": "MediaObject", contentUrl: `${ORIGIN}/assets/cv/cv-template-${x.k}-ar.${f}`, encodingFormat: f === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })) } })) },
    { "@type": "FAQPage", mainEntity: faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
    crumbs([[L.ar.home, ORIGIN + "/ar/"], ["قوالب السيرة الذاتية", url]])] }];
  w("cv-templates/index.html", shell({ lang: "ar", title: title + " | مصطفى خالد", desc, url, wide: true, og: ORIGIN + "/assets/cv/og-cv-templates.jpg", ogw: 1200, ogh: 630, ogAlt: "قالبا سيرة ذاتية عربي وإنجليزي", body, ld }));
  add(url, today, [ORIGIN + "/assets/cv/og-cv-templates.jpg"]);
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
fs.writeFileSync("urls.txt", urls.map((u) => u.loc).join("\n") + "\n");
{ let h = fs.readFileSync("Portfolio.html", "utf8"); h = h.replace(/\/\*CDNMAP\*\/[\s\S]*?\/\*END\*\//, "/*CDNMAP*/" + JSON.stringify(CDN) + "/*END*/"); fs.writeFileSync("Portfolio.html", h); fs.writeFileSync("index.html", h); }
console.log("pages", urls.length, "posts", posts.length, "articles", articles.length, "key", !!KEY);

fs.writeFileSync("assets/articles.json", JSON.stringify(articles.map((a) => ({ slug: a.slug, t: a.titleAr, d: a.date.slice(0, 10), cat: a.cat || "", alt: a.imgAlt || "", min: a.readMin }))));
