#!/bin/bash
# Run from the repo root in Codespace (Lalu-Chotopushu).
# Usage: put admin-merge.zip in the repo root, then:  bash apply-admin-merge.sh
set -e
ZIP=admin-merge.zip
if [ -f "$ZIP" ]; then
  unzip -o "$ZIP" -x apply-admin-merge.sh
  rm -f "$ZIP"
fi
node --check app.js && node --check background/runner.js && echo "✅ Syntax OK"

git add app.js sw.js background/runner.js
git commit -m "Admin restore fully overrides; admin edits merge with the user's own data; background runner no longer re-pushes a stale snapshot" || echo "(nothing new to commit)"
git pull --rebase origin main
git push origin main
echo "✅ Pushed. The website updates by itself (admin side and web users)."
echo "➡ Now rebuild the APK: the background-runner fix is inside the APK, and each user must update to it."
