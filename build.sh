#!/bin/sh
# Made by Beige Studio. See BUILDING.md for fresh-machine setup.
# Optional dependencies may be absent in page-only builds. Keep committed assets in that case.
set -eu
cd "$(dirname "$0")"
if [ -f node_modules/pdf-lib/dist/pdf-lib.min.js ]; then
  node scripts/build-pdf-lib.cjs
else
  echo "WARNING: pdf-lib is not installed; keeping the committed PDF vendor. Run npm install to rebuild it." >&2
fi
if [ -x node_modules/.bin/esbuild ]; then
  E=node_modules/.bin/esbuild
elif command -v esbuild >/dev/null 2>&1; then
  E=esbuild
else
  E=
fi
if [ -n "$E" ]; then
  for f in src/js/*.js; do "$E" "$f" --minify --target=es2019 --outfile="assets/js/$(basename "$f")" --log-level=error; done
  for f in src/css/*.css; do "$E" "$f" --minify --outfile="assets/css/$(basename "$f")" --log-level=error; done
else
  echo "WARNING: esbuild is not installed; keeping committed JS/CSS assets. Source edits are NOT compiled. Run npm install for a full build." >&2
fi
node gen-pages.js
# A malformed sitemap is a real build failure, not an optional dependency.
if grep -o '<lastmod>[^<]*</lastmod>' sitemap.xml | grep -qvE '^<lastmod>[0-9]{4}-[0-9]{2}-[0-9]{2}</lastmod>$'; then echo "SITEMAP ERROR: bad lastmod value" >&2; exit 1; fi
