#!/usr/bin/env python3
# Moves all photo folders into photos/ and audio+video folders into media/, and fixes every
# script that touches them. The app code is NOT changed (the build + website map the new
# folders back to the same URLs), except the 4 GitHub-raw video links.
# Run from the repo root.  Nothing is moved unless ALL edits below are found first.
import os, re, sys, json, shutil, subprocess

PHOTOS = ["deities", "gopeshwar_acharya", "gopeshwar_guru", "gopeshwar_mahadev", "gurudev",
          "haridashi_acharya", "haridashi_deity", "haridashi_guru", "hitju_maharaj",
          "iskcon_acharya", "iskcon_chaitanya", "iskcon_gaudiya_bank", "iskcon_gurudev",
          "nimbark_acharya", "nimbark_deity", "nimbark_guru", "radha_vallabh",
          "ramanandi_acharya", "ramanandi_deity", "ramanandi_guru",
          "ramanuj_acharya", "ramanuj_deity", "ramanuj_guru", "rashikan", "sampraday",
          "vallabh_acharya", "vallabh_deity", "vallabh_guru"]
MEDIA = ["audio", "Audio", "Audio2", "audio2", "videos", "Videos", "video", "4veda"]

for need in ("app.js", "sw.js", "setup-www.sh", "build-full.sh", "vercel.json"):
    if not os.path.isfile(need):
        sys.exit("Run this in the repo root (%s not found)." % need)
if "photos/deities" in open("build-full.sh", encoding="utf-8").read():
    sys.exit("Already applied. Nothing changed.")

def rd(p): return open(p, encoding="utf-8").read()
new = {}   # path -> new text (written only after every anchor is verified)

def edit(path, pairs):
    s = new.get(path, rd(path) if os.path.exists(path) else None)
    if s is None:
        print("  (skipped, not found: %s)" % path); return
    for old, rep in pairs:
        n = s.count(old)
        if n != 1:
            sys.exit("FAILED: in %s the text below was found %d times (need exactly 1). Nothing changed.\n---\n%s\n---" % (path, n, old))
        s = s.replace(old, rep, 1)
    new[path] = s

# 1. setup-www.sh: build www/ from a staging view where photos/* and media/* sit at the top level
STAGE = '''# Photos live in photos/, audio+video in media/ (repo layout). The app expects them at the top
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
rsync -aL --delete "${EXCLUDES[@]}" "$STAGE"/ www/'''
edit("setup-www.sh", [('rsync -a --delete "${EXCLUDES[@]}" ./ www/', STAGE)])

# 2. build-full.sh: folder checks, deity manifest, asset packs, GitHub-raw video patterns
edit("build-full.sh", [
  ("[ -d audio ] ||", "[ -d media/audio ] ||"),
  ("[ -d videos ] ||", "[ -d media/videos ] ||"),
  ("[ -d deities ] ||", "[ -d photos/deities ] ||"),
  ("for slug in sorted(os.listdir('deities')):", "for slug in sorted(os.listdir('photos/deities')):"),
  ("d = os.path.join('deities', slug)", "d = os.path.join('photos', 'deities', slug)"),
  ("for d in ('audio', 'videos', 'deities'):", "for d in ('media/audio', 'media/videos', 'photos/deities'):"),
  ("if d == 'deities' and r == 'deities': continue", "if d == 'photos/deities' and r == 'photos/deities': continue"),
  ("dst = os.path.join(base, fp);", "dst = os.path.join(base, fp.split('/', 1)[1]);"),
  ("FAVVID_GH_BRANCH + '/' + sub.path\"", "FAVVID_GH_BRANCH + '/media/' + sub.path\""),
  ('FAVVID_GH_BRANCH \\+\\s*"/videos/\'', 'FAVVID_GH_BRANCH \\+\\s*"/media/videos/\''),
])

# 3. add-deity-first-photos.py
edit("add-deity-first-photos.py", [('SRC = "deities"', 'SRC = "photos/deities"')])

# 4. app.js: the 4 raw.githubusercontent video links now point into media/videos
edit("app.js", [
  ("FAVVID_GH_BRANCH + '/videos/manifest.json';", "FAVVID_GH_BRANCH + '/media/videos/manifest.json';"),
  ("FAVVID_GH_BRANCH + '/' + sub.path + '/' + encodeURIComponent(name)", "FAVVID_GH_BRANCH + '/media/' + sub.path + '/' + encodeURIComponent(name)"),
  ('"/videos/padavali/"', '"/media/videos/padavali/"'),
  ('"/videos/guru-vandana/"', '"/media/videos/guru-vandana/"'),
])

# 5. video manifest workflow
edit(".github/workflows/video-manifest.yml", [
  ("      - 'videos/**'\n      - '!videos/manifest.json'", "      - 'media/videos/**'\n      - '!media/videos/manifest.json'"),
  ('os.path.join("videos", folder)', 'os.path.join("media", "videos", folder)'),
  ('os.makedirs("videos", exist_ok=True)', 'os.makedirs("media/videos", exist_ok=True)'),
  ('open("videos/manifest.json"', 'open("media/videos/manifest.json"'),
  ("git add videos/manifest.json", "git add media/videos/manifest.json"),
])

# 6. vercel.json: the website keeps the OLD urls (/deities/.., /audio/..) -> files now in photos/ and media/
vj = json.loads(rd("vercel.json"))
if "rewrites" in vj:
    sys.exit("FAILED: vercel.json already has rewrites. Nothing changed.")
vj["rewrites"] = [
  {"source": "/:dir(audio|Audio|Audio2|audio2|videos|Videos|video|4veda)/:path*", "destination": "/media/:dir/:path*"},
  {"source": "/:path*", "destination": "/photos/:path*"},
]
for h in vj.get("headers", []):
    if h.get("source") == "/deities/(.*)":
        vj["headers"].append({"source": "/photos/deities/(.*)", "headers": h["headers"]}); break
new["vercel.json"] = json.dumps(vj, indent=2, ensure_ascii=False) + "\n"

# 7. service worker cache bump so phones load the new app.js
s = rd("sw.js")
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", s)
if not m: sys.exit("FAILED: sw.js CACHE line not found. Nothing changed.")
v = int(m.group(1)) + 1
s = s.replace(m.group(0), "const CACHE = 'radha-jap-v%d';" % v, 1)
new["sw.js"] = "// v%d: repo layout - photos/ and media/ folders; video links point into media/videos.\n" % v + s

# ---- all anchors verified: write files, then move folders ----
for p, t in new.items():
    open(p, "w", encoding="utf-8").write(t)
    print("edited:", p)

use_git = os.path.isdir(".git")
def move(name, dest):
    if not os.path.isdir(name): return False
    os.makedirs(dest, exist_ok=True)
    tgt = os.path.join(dest, name)
    if os.path.exists(tgt):
        print("  SKIP %s (already exists in %s/)" % (name, dest)); return False
    if use_git and subprocess.call(["git", "mv", name, tgt], stderr=subprocess.DEVNULL) == 0: return True
    shutil.move(name, tgt); return True
moved = []
for n in PHOTOS:
    if move(n, "photos"): moved.append("photos/" + n)
for n in MEDIA:
    if move(n, "media"): moved.append("media/" + n)
print("moved %d folders:" % len(moved)); [print("  ", x) for x in moved]
left = [d for d in sorted(os.listdir(".")) if os.path.isdir(d) and not d.startswith(".")
        and d not in ("photos", "media", "android", "android-setup", "android-src", "functions", "vendor", "background", "resources", "stotram-live", "vedic-panchanga", "node_modules", "www", "dist")]
if left: print("still at root (not moved):", ", ".join(left))
print("Done.")
