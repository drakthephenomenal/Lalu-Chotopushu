#!/bin/bash
# Run this from your repo root inside the Codespace terminal:
#   bash setup-www.sh
set -e

echo "Creating www/ with a clean copy of your web files..."
rm -rf www      # always start from a clean copy
mkdir -p www

EXCLUDES=(
  --exclude='android'
  --exclude='node_modules'
  --exclude='www'
  --exclude='.git'
  --exclude='.github'
  --exclude='package.json'
  --exclude='package-lock.json'
  --exclude='capacitor.config.json'
  --exclude='CAPACITOR_SETUP.md'
  --exclude='setup-www.sh'

  # Favourite Videos: streamed from raw.githubusercontent.com at runtime,
  # never bundled into the APK/PWA build — see app.js's FAVVID_* comments.
  --exclude='videos'

  # Divine Darshan photos/audio: NOT bundled in the APK. The app reads them live from the
  # deployed site (see ddPath in app.js), so new photos need no rebuild.
  --exclude='deities'
  # Big stotram/chant audio (~1 GB): streamed from the website in the installed app (see app.js, RJAP_PWA_URL).
  # >>> AAB-LEAN (managed by build-aab-lean.sh)
  # Offline audio kept INSIDE the app: Hit Chaurasi (original + Ankit + pad 52 Shuvam) and Radha Sudha Nidhi (original)
  --include='/audio/'
  --include='/audio/hcj_[0-9]*.mp3'
  --include='/audio/hcj_ankit_[0-9]*.mp3'
  --include='/audio/hcj_shuvam_52.mp3'
  --include='/audio/rsn_[0-9]*.mp3'
  --include='/audio/rsn_c.mp3'
  --exclude='/audio/*'
  # Photos (sampraday, gurudev, iskcon, bank, rashikan ...) ARE packed into the app.
  # Never loaded by the app
  --exclude='*.zip'
  --exclude='gg_batch_*.txt'
  --exclude='rasik_serial_70.json'
  --exclude='Radha_Sudha_Nidhi_Hindi_clean_lyrics.txt'
  --exclude='/resources'
  # <<< AAB-LEAN
  --exclude='stotram-live'

  # SECRETS: never allow these to ship in the app bundle, no matter what
  --exclude='release.keystore'
  --exclude='*.keystore'
  --exclude='*.jks'
  --exclude='keystore.properties'
  --exclude='google-services.json'
  --exclude='GoogleService-Info.plist'
  --exclude='firestore.rules'
  --exclude='firebase.json'
  --exclude='.firebaserc'
  --exclude='.env'
  --exclude='.env.*'
  --exclude='*.pem'
  --exclude='*.p12'

  # Cloud Functions / server-side source - never client-shippable
  --exclude='functions'
  --exclude='functions_index.js'
  --exclude='cloud-functions'
  --exclude='*cloud-function*.zip'

  # Dev scripts, one-off patches, and their notes
  --exclude='apply_*.py'
  --exclude='apply *.py'
  --exclude='patch_*.py'
  --exclude='patch *.py'
  --exclude='add-drive-functions.py'
  --exclude='*.patch'
  --exclude='*.patch-notes.md'
  --exclude='*_patch-notes.md'
  --exclude='__pycache__'
  --exclude='*.pyc'

  # Backup files (any .bak / .bak-* variant)
  --exclude='*.bak'
  --exclude='*.bak-*'

  # Build/dev scripts and Windows/local-only helpers
  --exclude='build-android.sh'
  --exclude='check_and_build.sh'
  --exclude='check_signing.sh'
  --exclude='setup-android.sh'
  --exclude='*.bat'
  --exclude='*.ps1'
  --exclude='android-setup'
  --exclude='android-src'

  # Internal docs, dumps, and one-off zips/context files
  --exclude='*.md'
  --exclude='README*'
  --exclude='manifest_dump.txt'
  --exclude='pair_context.txt'
  --exclude='patch_context.txt'
  --exclude='app-patch-bundle.zip'
  --exclude='vercel.json'

  # Play Store listing assets - not part of the running app
  --exclude='screenshot-narrow-*.png'

  # Dev-only test page
  --exclude='testlink.html'
  --exclude='*.apk'
)

# Photos live in photos/, audio+video in media/ (repo layout). The app expects them at the top
# level, so build a staging view (symlinks only, no copying) and rsync from that.
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
for e in ./* ./.[!.]*; do
  [ -e "$e" ] || continue
  n="$(basename "$e")"
  case "$n" in photos|media) continue;; esac
  ln -sfn "$PWD/$n" "$STAGE/$n"
done
for d in photos media; do
  if [ -d "$d" ]; then
    for e in "$d"/* "$d"/.[!.]*; do
      [ -e "$e" ] || continue
      ln -sfn "$PWD/$e" "$STAGE/$(basename "$e")"
    done
  fi
done
rsync -aL --delete "${EXCLUDES[@]}" "$STAGE"/ www/
rm -rf www/deities   # rsync --delete leaves excluded folders from older builds in place
# Photos are packed in the app, so switch off the load-from-website redirect
echo '/* photos are packed in the app */' > www/native-online-media.js

echo "Done. www/ now contains a copy of your web app."
echo "Next: npx cap sync android"
