#!/bin/bash
# ════════════════════════════════════════════════════════════════
# build-extension.sh — Builds Tabstack as a Chrome Extension
# ════════════════════════════════════════════════════════════════
#
# Usage:
#   chmod +x scripts/build-extension.sh
#   ./scripts/build-extension.sh
#
# Or via npm/pnpm:
#   pnpm run build:extension
#
# Output: dist-extension/
#   manifest.json
#   sidepanel.html
#   background.js
#   content.js
#   assets/
#   icons/
#
# Then load in Chrome:
#   1. Open chrome://extensions
#   2. Enable "Developer mode" (top-right toggle)
#   3. Click "Load unpacked"
#   4. Select the dist-extension/ folder
#   5. Click the Tabstack icon in your toolbar
#   6. The side panel opens with Tabby!
#
# ════════════════════════════════════════════════════════════════

set -e

echo "Building Tabstack Chrome Extension..."
echo ""

# Step 1: Build the side panel (React app — kept for reference/demo)
echo "[1/4] Building side panel (React + Tailwind)..."
npx vite build --config vite.config.extension.ts

# Step 2: Build the background service worker
echo "[2/4] Building background service worker..."
npx vite build --config vite.config.background.ts

# Step 3: Build the media content script (YouTube/Spotify/Netflix)
echo "[3/4] Building media content script..."
npx vite build --config vite.config.content.ts

# Step 4: Build the UI content script (Tabby floating on all pages)
echo "[4/4] Building Tabby content-script UI..."
npx vite build --config vite.config.content-ui.ts

# Vite names the CSS after the package name — rename to match manifest
if [ -f "dist-extension/my-make-file.css" ]; then
  mv dist-extension/my-make-file.css dist-extension/content-ui.css
elif [ ! -f "dist-extension/content-ui.css" ]; then
  # All styles are inline — create empty placeholder so manifest is satisfied
  touch dist-extension/content-ui.css
fi

echo ""
echo "Extension built successfully!"
echo "Output: dist-extension/"
echo ""
echo "To test in Chrome:"
echo "  1. Open chrome://extensions"
echo "  2. Enable Developer mode"
echo "  3. Click 'Load unpacked'"
echo "  4. Select the dist-extension/ folder"
echo "  5. Browse any webpage — Tabby floats in the bottom-right corner!"
echo "  6. First visit shows the onboarding screen"
echo ""
