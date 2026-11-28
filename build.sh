#!/bin/sh
# Sources live in src/. Run this to regenerate minified assets/ files.
E=/tmp/perf/node_modules/.bin/esbuild
for f in src/js/*.js; do $E "$f" --minify --target=es2019 --outfile=assets/js/$(basename $f) --log-level=error; done
for f in src/css/*.css; do $E "$f" --minify --outfile=assets/css/$(basename $f) --log-level=error; done
node gen-pages.js
