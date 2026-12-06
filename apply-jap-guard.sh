#!/usr/bin/env bash
# Run from the repo root: bash apply-jap-guard.sh
set -u
cd "$(dirname "$0")"
[ -f app.js ] && [ -f sw.js ] || { echo "Run this in the repo root (app.js / sw.js not found)."; exit 1; }
[ -f apply_jap_guard.py ] || { echo "apply_jap_guard.py is missing in this folder."; exit 1; }
grep -q "JAP SHRINK GUARD" app.js && { echo "Already applied - nothing to do."; exit 0; }
cp app.js app.js.bak-jhguard && cp sw.js sw.js.bak-jhguard
if python3 apply_jap_guard.py && node --check app.js; then
  echo "SYNTAX_OK - Jap Shrink Guard applied. Backups: app.js.bak-jhguard, sw.js.bak-jhguard"
else
  echo "Patch failed - restoring original app.js and sw.js"
  cp app.js.bak-jhguard app.js; cp sw.js.bak-jhguard sw.js
  exit 1
fi
