#!/usr/bin/env bash
# Applies the Auto Drive Backup update to the repo.
# Usage (from anywhere inside the repo, in the Codespace terminal):
#   bash apply-update.sh                       # looks for auto-backup-update.zip next to this script / in repo root
#   bash apply-update.sh path/to/the.zip
set -euo pipefail

ZIP="${1:-}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 1) go to the repo root (the folder that has app.js + android-src)
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"
if [ ! -f app.js ] || [ ! -d android-src ]; then
  echo "❌ Run this inside the Lalu-Chotopushu repo (app.js and android-src/ not found in $ROOT)"; exit 1
fi

# 2) find the zip
if [ -z "$ZIP" ]; then
  for c in "$HERE/auto-backup-update.zip" "$ROOT/auto-backup-update.zip" "$PWD/auto-backup-update.zip"; do
    [ -f "$c" ] && ZIP="$c" && break
  done
fi
[ -n "$ZIP" ] && [ -f "$ZIP" ] || { echo "❌ auto-backup-update.zip not found. Pass its path: bash apply-update.sh /path/to/auto-backup-update.zip"; exit 1; }
echo "📦 Using $ZIP"

# 3) back up the files that will be replaced
BK=".backup-before-autobackup-update"
mkdir -p "$BK/android-src"
for f in app.js index.html sw.js android-src/DriveQueuePlugin.java android-src/DriveQueueCore.java android-src/DriveDailyWorker.java; do
  [ -f "$f" ] && cp -p "$f" "$BK/$f"
done
echo "🗂  Old copies saved in $BK/ (delete it when you are happy)"

# 4) unzip over the repo (apply-update.sh itself is not copied)
unzip -o -q "$ZIP" -x apply-update.sh
echo "✅ Files replaced:"
git status --short app.js index.html sw.js android-src 2>/dev/null || true

# 5) quick syntax check of app.js
if command -v node >/dev/null 2>&1; then
  node --check app.js && echo "✅ app.js syntax OK" || { echo "❌ app.js has a syntax error - restore from $BK"; exit 1; }
fi

cat <<'EOF'

Next:
  git add app.js index.html sw.js android-src
  git commit -m "Auto Drive Backup: collapsible card, synced ON/OFF + time, 12:00 AM default, skip passed time, sign-in popup"
  git push
Then rebuild the APK (the Java changes need a new build) and deploy the web files as usual.
EOF
