# Daily article run (10 per day) for mkelwayzy.vercel.app

Owner: Mostafa Khaled (Telegram, Egyptian Arabic). Site: static Vercel, repo Mkelwayzy/Portfolio, branch main auto-deploys.

## Per article (one wake, about every 80 minutes between 08:00 and 22:00 Cairo)
1. Trend scan (free): tools web_search for today's news by topic: world, region (Egypt, Gulf), culture, tech, design and brand news, history anniversaries ("on this day"). Also design press (Dezeen, Creative Review, It's Nice That, Eye on Design). Rank candidates by how widely they are covered and by how strong the graphic design angle is.
2. Check src/seo/topics-ledger.json: skip anything already in "covered". Put good candidates you cannot write today in "queue" (they get picked first tomorrow). Never repeat a topic or the same angle.
3. Research with tools web_fetch: at least 2 independent sources. Every fact must come from a fetched page. No invented claims, quotes or numbers.
4. Write src/seo/articles/<slug>.json with seo-tools/article_helper.py (save() computes words and read time). Fields: slug (latin, kebab), date (ISO +02:00 now), titleAr, descAr (<=155 chars), kw, imgAlt, cat, accent, service (slugs from src/seo/services.json), related (slugs of earlier articles, 1-3), leadAr, sections [{h,p[],ul[],ol[]}], faq [[q,a]], sources [{t,u}].
4b. BILINGUAL RULE (Mostafa, standing): also write the faithful English version with seo-tools/en_helper.py save() to src/seo/articles-en/<slug>.json (same facts, same source URLs, analysis marked as analysis, own English title/desc/kw/imgAlt/cat/FAQ). The build creates /en/articles/<slug>.html with hreflang. Arabic category "خطوط عربية" = "Arabic fonts"; "تحليل هوية" = "Identity analysis"; "ألوان واتجاهات" = "Color and trends"; "تحليل ملصقات" = "Poster analysis".
5. Cover: add an art snippet for the slug in seo-tools/cover.py (ART dict: simple original SVG, no copied logos), then python3 seo-tools/cover.py <slug> (makes 1200x630 and 1000x1500 pin jpgs in assets/articles).
6. sh build.sh. Check the page locally renders. Publish: tools vault write-file --name "GitHub" for password and username (--return-channel none), then sh /tmp/gp.sh "message" (commits, pushes, deletes vault files). Wait about 40 s, curl the live URL for 200.
7. python3 seo-tools/indexnow.py <new article URL> <new /en/articles/ URL> https://mkelwayzy.vercel.app/en/articles/ https://mkelwayzy.vercel.app/articles/ https://mkelwayzy.vercel.app/sitemap.xml
8. Update the ledger (covered + queue) in the same commit. No need to bump ?v= for article-only pushes.

## Voice (approved by Mostafa on the Visa article)
Senior graphic designer with 6 years of practice. Confident, precise Modern Standard Arabic. Correct terms (hierarchy, kerning, grid, lockup, optical balance, contrast, bleed, Spot color...) used naturally. Analyse the actual design decisions, not a news recap. Firm opinions with reasoning. No filler, no generic advice, no machine-translated phrasing, no AI wording. Facts are marked with the source; analysis is marked as analysis. Do NOT invent first-person experience claims ("أصمم", "أستخدم", "أطرح"): phrase method as general professional practice. No prices. 700+ words (words field). Include a "what I want to see / risk" part and an Arabic-design angle when it fits. Design angle must be clear in every article.

## Topics
Any event (history, politics, countries, situations, problems) but always with a clear graphic design angle (identity of the event, posters, flags and symbols, propaganda design history, infographics, typography, color...). Politics and conflict: factual, neutral, sourced, no defamation, no claims beyond sources. FLAG anything risky (war casualties, accusations of named people, religion, elections) to the parent BEFORE publishing and hold that article.

## Daily report to parent (once a day, evening)
Number published, titles and URLs, URLs submitted to IndexNow, what is in the queue, trend sources used, and Search Console numbers if available.
