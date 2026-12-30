#!/usr/bin/env bash
# Builds the public page: web/index.html with the real app running inside it.
# Usage: bash web/build-site.sh [base path, default /hold-on-scam-checker]
set -euo pipefail
cd "$(dirname "$0")/.."
base="${1:-/hold-on-scam-checker}"

# The text reader for browsers, served from our own site so that no picture and no visit goes elsewhere.
mkdir -p public/ocr
cp node_modules/tesseract.js/dist/{tesseract.min.js,worker.min.js} public/ocr/
cp node_modules/tesseract.js-core/*lstm.wasm.js public/ocr/
cp node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz public/ocr/

cp app.json app.json.keep
trap 'mv -f app.json.keep app.json' EXIT
node -e 'const f="app.json",a=JSON.parse(require("fs").readFileSync(f));a.expo.experiments={baseUrl:process.argv[1]+"/app"};require("fs").writeFileSync(f,JSON.stringify(a,null,2))' "$base"

rm -rf dist
CI=1 npx expo export --platform web --output-dir dist/app
# GitHub Pages has no server rules, so every screen gets its own copy of the start page.
for screen in message picture call answer help practice my-person past-checks settings more; do cp dist/app/index.html "dist/app/$screen.html"; done
cp -r web/index.html web/fonts web/icon.png web/pearl.png dist/
touch dist/.nojekyll
echo "Built dist for $base"
