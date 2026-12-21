#!/bin/bash
# Bundles the page shown inside the UI Kit Frame (app/src/frame) into app/static/picture/picture.js.
# Run it after changing anything in app/src/frame, then commit the result: forge deploy uploads it as is.
cd "$(dirname "$0")/../app" || exit 1
npx --yes esbuild@0.25.11 src/frame/main.js --bundle --minify --format=iife --platform=browser --target=es2020 \
  --define:process.env.NODE_ENV='"production"' --legal-comments=none --outfile=static/picture/picture.js
