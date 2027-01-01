#!/usr/bin/env python3
"""Lite build post-process. Run from repo root AFTER www/ exists. Touches www/ only."""
import os, re, sys, glob, shutil

W = 'www'
SITE = 'https://radharadharadha.vercel.app'
KEEP = ['hitju_maharaj', 'gurudev', 'radha_vallabh']          # main jap display (bundled)
KEEP_SAMPRADAY = ['tilaks', 'harivangshi']
# LITE = everything is packed (full offline) EXCEPT: audio/, videos/, rashikan/, deities/ and screenshots.
# deities/ is already kept out by setup-www.sh; audio/ + videos/ are dropped below.
# To also push the sampraday *_deity photo folders online (about -11 MB), add '_deity' to ONLINE_SUFFIX.
ONLINE_EXACT = ['rashikan']
ONLINE_SUFFIX = ()
# Only Harivangshi and Brahma-Madhva-Gaudiya jap display photos are packed; these load online.
ONLINE_PREFIX = ('ramanuj_', 'ramanandi_', 'vallabh_', 'nimbark_', 'haridashi_', 'gopeshwar_')
DROP_FILES = ['lite-postprocess.py', 'build-apk-lite.sh', 'All source text.zip', 'og-image.png']
for g in glob.glob(os.path.join(W, 'screenshot-*')):          # store-listing screenshots never ship
    os.remove(g)
REMOTE_ROOT = []
DROP_DIRS = ['resources', 'audio', 'videos', 'books']

def size(p):
    t = 0
    for r, _, fs in os.walk(p):
        for f in fs: t += os.path.getsize(os.path.join(r, f))
    return t

before = size(W)

# 1. remove folders that will load online instead
removed = []
for name in sorted(os.listdir(W)):
    p = os.path.join(W, name)
    if os.path.isdir(p) and (name in ONLINE_EXACT or name.startswith(ONLINE_PREFIX) or (ONLINE_SUFFIX and name.endswith(ONLINE_SUFFIX))):
        removed.append(name); shutil.rmtree(p)
sp = os.path.join(W, 'sampraday')
if os.path.isdir(sp) and False:                              # (all sampraday folders kept)
    for name in sorted(os.listdir(sp)):
        if name not in KEEP_SAMPRADAY:
            removed.append('sampraday/' + name); shutil.rmtree(os.path.join(sp, name), ignore_errors=True)
for f in DROP_FILES:
    if os.path.exists(os.path.join(W, f)): os.remove(os.path.join(W, f)); removed.append(f)
for d in DROP_DIRS:
    if os.path.isdir(os.path.join(W, d)): shutil.rmtree(os.path.join(W, d)); removed.append(d)
print('removed from bundle:', ', '.join(removed))

# 2. (no image shrinking - 50 MB budget, originals kept at full quality)

KEEP = [d for d in os.listdir(W) if os.path.isdir(os.path.join(W, d))]   # every bundled folder loads locally

# 3. app.js: non-bundled image folders load from the website
p = os.path.join(W, 'app.js'); s = open(p, encoding='utf-8').read()
helper = ("const _RJ_LOCAL_IMG = new Set(%r);\n"
          "function _rjImgBase(folder) { return _RJ_LOCAL_IMG.has(folder) ? './' + folder + '/' : '%s/' + folder + '/'; }\n"
          "function _rjImgUrl(path) { const i = path.indexOf('/'); return i < 0 ? (%r.indexOf(path) >= 0 ? '%s/' + path : './' + path) : _rjImgBase(path.slice(0, i)) + path.slice(i + 1); }\n") % (KEEP, SITE, REMOTE_ROOT, SITE)
anchor = 'const RJAP_PWA_URL = "https://radharadharadha.vercel.app/";'
if anchor not in s: sys.exit('PATTERN NOT FOUND: RJAP_PWA_URL anchor (app.js changed?)')
s = s.replace(anchor, anchor + '\n' + helper, 1)
n = s.count('./${conf.folder}/')
if n < 3: sys.exit('PATTERN NOT FOUND: ./${conf.folder}/ (found %d, expected 3)' % n)
s = s.replace('./${conf.folder}/', '${_rjImgBase(conf.folder)}')
fb = "./${conf.fallback || (conf.folder + '/1.png')}"
if fb not in s: sys.exit('PATTERN NOT FOUND: conf.fallback path')
s = s.replace(fb, "${_rjImgUrl(conf.fallback || (conf.folder + '/1.png'))}")
print('app.js: %d folder paths now point online' % n)
open(p, 'w', encoding='utf-8').write(s)

# 4. sw.js: keep every photo that was loaded online, for offline use next time
p = os.path.join(W, 'sw.js'); s = open(p, encoding='utf-8').read()
old = "url.pathname.indexOf('/deities/') >= 0 && !url.search"
if old not in s: sys.exit('PATTERN NOT FOUND: sw.js remote photo rule (sw.js changed?)')
s = s.replace(old, "/^\\/(deities|rashikan|(ramanuj|ramanandi|vallabh|nimbark|haridashi|gopeshwar)_[a-z_]+)\\//.test(url.pathname) && !url.search", 1)
open(p, 'w', encoding='utf-8').write(s)

after = size(W)
print('www/: %.1f MB -> %.1f MB' % (before / 1048576, after / 1048576))

s = open('www/app.js', encoding='utf-8').read()
s2, n = re.subn(r"var _packed = /[^\n]*;", "var _packed = /(?!)/;   /* LITE: nothing packed */", s, count=1)
if n != 1: sys.exit('PATTERN NOT FOUND: var _packed (app.js changed?)')
open('www/app.js', 'w', encoding='utf-8').write(s2)
print('app.js: all audio streams from the website')

# 4b. native-online-media.js: redirect ONLY the folders that are not packed in Lite
src = 'native-online-media.js'
if os.path.exists(src):
    t = open(src, encoding='utf-8').read()
    new_re = "var RE = /^(?:[.][/])?((?:rashikan|(?:%s)[a-z_]+)[/].+)$/i;" % "|".join(ONLINE_PREFIX)
    t, n = re.subn(r"var RE = .*", lambda m: new_re, t, count=1)
    if n != 1: sys.exit('PATTERN NOT FOUND: var RE (native-online-media.js changed?)')
    open(os.path.join(W, 'native-online-media.js'), 'w', encoding='utf-8').write(t)
    print('native-online-media.js: rashikan + other sampradays load online (deities are handled by app.js ddBase)')

# 5. safety check: everything Lite promises must really be inside www/
need = ['Panchojanno Shankya.mp3', 'bhagavadik-bank.png', 'sampraday/tilaks/gaudiya.png', 'sampraday/harivangshi/1.jpg',
        'radha_vallabh', 'hitju_maharaj', 'gurudev', 'iskcon_chaitanya', 'iskcon_acharya', 'iskcon_gurudev',
        'iskcon_gaudiya_bank', 'vendor/firebase-app-compat.js']
miss = [x for x in need if not os.path.exists(os.path.join(W, x))]
miss += [t for t in ('reminder_tone.mp3', 'push_tone.mp3', 'silent_tone.wav') if not os.path.exists(t)]
if miss:
    sys.exit('LITE check FAILED - missing: ' + ', '.join(miss))
leak = [x for x in ('audio', 'videos', 'books', 'rashikan', 'deities') if os.path.exists(os.path.join(W, x))]
leak += [x for x in os.listdir(W) if x.startswith(ONLINE_PREFIX)]
if leak:
    sys.exit('LITE check FAILED - these must NOT be packed: ' + ', '.join(leak))
print('LITE check OK: packed offline except audio, videos, rashikan, deities, other sampraday photos, screenshots')
