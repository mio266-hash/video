#!/usr/bin/env bash
# One-shot environment setup for the website-clone skill.
# Safe to re-run.
set -e

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20+ is required. Install it first." >&2
  exit 1
fi

if [ ! -f package.json ]; then
  npm init -y >/dev/null
fi

npm i -D playwright @playwright/test
if ! npx playwright install chromium --with-deps 2>/dev/null; then
  echo "Falling back to playwright install without system deps..."
  npx playwright install chromium
fi

echo "Done. Capture a site with:"
echo "  node skills/website-clone/scripts/capture.mjs <URL> .capture/"
