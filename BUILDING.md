# Building the site

Made by Beige Studio.

## Fresh machine, full build

Install Node.js with npm, then from the repository root:

```sh
npm install
sh build.sh
npm test
```

`npm install` installs the pinned pdf-lib and esbuild dependencies. No global esbuild or machine-specific path is needed. For a reproducible CI install, use `npm ci` instead.

Production hosting serves the committed static output. There is deliberately no npm `build` script: run `sh build.sh` locally and commit the generated output. Adding an npm `build` script changes hosting auto-detection and can make deployment expect a missing `public` directory.

The full build recreates the patched PDF vendor, compiles source JS/CSS, then generates the static pages. The PDF build checks the pinned vendor hash and fails on an unreviewed library change. Do not suppress that error.

## Page-only build without dependencies

With Node.js installed, `sh build.sh` also runs without `node_modules`. It prints a warning for each unavailable optional step and keeps the committed PDF vendor and compiled JS/CSS assets. It still regenerates static pages, including articles, and checks sitemap dates.

This mode is for page/content work. It does not compile JS/CSS source edits. If you change source JS/CSS or the Arabic PDF patch, run `npm install` and the full build before committing. A tool that is installed but fails is a build failure, not a reason to silently skip it.
