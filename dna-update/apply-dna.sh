#!/usr/bin/env bash
# Adds "Dashbidh Naam Aparadh" (Narad Puran / Padma Puran tabs) to S&V.
# Usage: unzip dna-update.zip, then from the unzipped folder run:  bash apply-dna.sh /path/to/repo
# (repo = the folder that holds app.js, index.html, sw.js)
set -e
REPO="${1:-.}"
for f in app.js index.html sw.js; do
  [ -f "$REPO/$f" ] || { echo "Not a repo folder: $REPO/$f missing"; exit 1; }
done
HERE="$(cd "$(dirname "$0")" && pwd)"
BK="$REPO/.backup-before-dna"; mkdir -p "$BK"
cp "$REPO/app.js" "$REPO/index.html" "$REPO/sw.js" "$BK/"
for f in dna-text.js app.js index.html sw.js; do cp "$HERE/$f" "$REPO/$f"; done
echo "Done. Backup of old files: $BK"
echo "Next: git add -A && git commit -m 'Add Dashbidh Naam Aparadh' && git push"
