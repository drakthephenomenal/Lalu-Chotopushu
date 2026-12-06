#!/bin/bash
# Run from the repo root in Codespace (Lalu-Chotopushu).
# Usage:  upload backup-update.zip to the repo root, then:  bash apply-backup-update.sh
set -e
ZIP=backup-update.zip
if [ -f "$ZIP" ]; then
  unzip -o "$ZIP" -x apply-backup-update.sh
  rm -f "$ZIP"
fi
node --check app.js && node --check functions/index.js && echo "✅ Syntax OK"

git add app.js sw.js functions/index.js .github/workflows/deploy-drive-functions.yml
git commit -m "Backup List: all json files, Customised folder, optional backup name, 2-row folder chips, Upload Backup icons" || echo "(nothing new to commit)"
git push origin main
echo "✅ Pushed (app files go live via your normal hosting)"

# Cloud Functions: the push touches functions/index.js so the 'Deploy Drive backup functions' workflow starts by itself.
# Also trigger it explicitly in case it did not:
if gh workflow run "deploy-drive-functions.yml" --ref main 2>/dev/null; then
  echo "✅ Function deploy started. Watch:  gh run watch"
else
  echo "⚠️ Could not trigger from Codespace. If GitHub → Actions shows no new run, deploy directly:"
  echo "     npm i -g firebase-tools && firebase login --no-localhost"
  echo "     (cd functions && npm install)"
  echo "     firebase deploy --only functions:driveBackupList,functions:driveBackupGet --project guru-kripahi-kevalam-108"
fi
echo "Then rebuild the APK so the new app.js is inside it."
