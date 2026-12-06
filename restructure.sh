#!/usr/bin/env bash
# Run from the repo root: bash restructure.sh
set -u
cd "$(dirname "$0")"
[ -f app.js ] && [ -f setup-www.sh ] || { echo "Run this in the repo root."; exit 1; }
[ -f restructure_media_photos.py ] || { echo "restructure_media_photos.py is missing in this folder."; exit 1; }
grep -q "photos/deities" build-full.sh && { echo "Already applied - nothing to do."; exit 0; }
if [ -d .git ] && ! { git diff --quiet && git diff --cached --quiet; }; then
  echo "You have uncommitted changes. Commit them first, so this can be undone with one command:"
  echo "  git add -A && git commit -m 'before repo restructure'"
  exit 1
fi
BK=".bak-restructure"; rm -rf "$BK"; mkdir -p "$BK/.github/workflows"
grep -qx "$BK/" .gitignore 2>/dev/null || echo "$BK/" >> .gitignore
for f in setup-www.sh build-full.sh add-deity-first-photos.py app.js sw.js vercel.json .github/workflows/video-manifest.yml; do
  [ -f "$f" ] && cp "$f" "$BK/$f"
done
if python3 restructure_media_photos.py && node --check app.js && bash -n setup-www.sh && bash -n build-full.sh; then
  echo ""
  echo "OK. Now commit and push (Vercel redeploys by itself):"
  echo "  git add -A && git commit -m 'Repo layout: photos/ and media/' && git push"
  echo "To undo before committing:  git reset --hard HEAD"
else
  echo "Failed. Undo with:  git reset --hard HEAD   (edited files are also saved in $BK/)"
  exit 1
fi
