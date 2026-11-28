// Generates /p/<id>.html (share previews + SEO), sitemap.xml, robots.txt from src/js/blog-data.js
const fs = require("fs");
const window = {};
new Function("window", fs.readFileSync("src/js/blog-data.js", "utf8"))(window);
const ORIGIN = "https://mkelwayzy.vercel.app";
const posts = (window.BLOG_POSTS || []).filter((p) => !p.draft && !p.comingSoon);
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
fs.mkdirSync("p", { recursive: true });
for (const f of fs.readdirSync("p")) fs.unlinkSync("p/" + f);
const urls = [`${ORIGIN}/`, `${ORIGIN}/Portfolio.html#blog`];
for (const p of posts) {
  const title = `${p.titleAr} | ${p.titleEn}`;
  const rawDesc = String(p.captionAr || p.captionEn || "").replace(/#\S+/g, "").replace(/\s+/g, " ").trim();
  const desc = (rawDesc || p.titleAr).slice(0, 180);
  const img = `${ORIGIN}/${p.slides[0]}`;
  const url = `${ORIGIN}/p/${p.id}.html`;
  const target = `${ORIGIN}/Portfolio.html#blog/${p.id}`;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.titleAr, alternativeHeadline: p.titleEn, datePublished: p.date, image: img, author: { "@type": "Person", name: "Mostafa Khaled" }, publisher: { "@type": "Organization", name: "Beige Studio" }, mainEntityOfPage: url, inLanguage: "ar" };
  fs.writeFileSync(`p/${p.id}.html`, `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(p.titleAr)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.titleAr)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)})</script>
</head><body><p><a href="${target}">${esc(p.titleAr)}</a></p></body></html>
`);
  urls.push(url);
}
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
for (const [lang, title, desc] of [["ar", "مصطفى خالد | مصمم جرافيك: هوية بصرية وتصميم ثلاثي الأبعاد", "مصطفى خالد، مصمم جرافيك متخصص في الهوية البصرية وتصور المنتجات ثلاثية الأبعاد لعملاء في مصر والسعودية."], ["en", "Mostafa Khaled | Graphic Designer: Brand Identity & 3D", "Mostafa Khaled is a graphic designer specializing in brand identity, 3D product visualization, and CGI for clients in Egypt and Saudi Arabia."]]) {
  fs.mkdirSync(lang, { recursive: true });
  const target = `${ORIGIN}/Portfolio.html?lang=${lang}`;
  fs.writeFileSync(`${lang}/index.html`, `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ORIGIN}/${lang}/"><link rel="alternate" hreflang="ar" href="${ORIGIN}/ar/"><link rel="alternate" hreflang="en" href="${ORIGIN}/en/"><link rel="alternate" hreflang="x-default" href="${ORIGIN}/">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${ORIGIN}/assets/icon-512.png">
<meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)})</script></head><body><a href="${target}">${esc(title)}</a></body></html>
`);
  urls.push(`${ORIGIN}/${lang}/`);
}
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log("pages", posts.length);
