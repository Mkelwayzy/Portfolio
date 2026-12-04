#!/bin/sh
# Sources live in src/. Run this to regenerate minified assets/ files.
node scripts/build-pdf-lib.cjs || exit 1
E=/tmp/perf/node_modules/.bin/esbuild
for f in src/js/*.js; do $E "$f" --minify --target=es2019 --outfile=assets/js/$(basename $f) --log-level=error; done
for f in src/css/*.css; do $E "$f" --minify --outfile=assets/css/$(basename $f) --log-level=error; done
node gen-pages.js
# sitemap sanity: every lastmod must be a W3C date (YYYY-MM-DD); no other value may ship
if grep -o '<lastmod>[^<]*</lastmod>' sitemap.xml | grep -qvE '^<lastmod>[0-9]{4}-[0-9]{2}-[0-9]{2}</lastmod>$'; then echo "SITEMAP ERROR: bad lastmod value" >&2; exit 1; fi
