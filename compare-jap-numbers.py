#!/usr/bin/env python3
"""
Auto Drive Backup, round 2: compare the actual jap NUMBERS (order-independent) with the last uploaded backup,
and upload a new session file only when they differ. Run from the repo root in the Codespace:
    python3 compare-jap-numbers.py
Every replacement must match exactly the expected number of times, otherwise NOTHING is written (safe).
"""
import re, sys, subprocess

def rep(s, old, new, count=1):
    n = s.count(old)
    if n != count:
        sys.exit("❌ expected %d match(es), found %d for:\n%s\n(nothing was changed)" % (count, n, old[:170]))
    return s.replace(old, new)

src = open("app.js", encoding="utf-8").read()
orig = src

# 1) order-independent jap signature (replaces the text-hash version)
src = rep(src,
'''function _adJapSigOf(payload) {
  const pick = {};
  Object.keys(payload).sort().forEach((k) => { if (_AD_JAP_KEY.test(k)) pick[k] = payload[k]; });
  const s = JSON.stringify(pick);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return "j" + s.length + ":" + h;
}''',
'''// Order-independent digest of one field: how many numbers it holds, their sum, how many keys.
// (Cloud sync can re-order keys without any jap being done - a text hash would call that "new jap".)
function _adJapDigest(v) {
  const o = { n: 0, s: 0, k: 0 };
  (function walk(x) {
    if (typeof x === "number") { if (isFinite(x)) { o.n++; o.s += x; } }
    else if (Array.isArray(x)) { o.k += x.length; x.forEach(walk); }
    else if (x && typeof x === "object") { const ks = Object.keys(x); o.k += ks.length; ks.forEach((k) => walk(x[k])); }
  })(v);
  return o.n + "/" + Math.round(o.s * 1000) + "/" + o.k;
}
function _adJapSigOf(payload) {
  const parts = {};
  Object.keys(payload).sort().forEach((k) => { if (_AD_JAP_KEY.test(k)) parts[k] = _adJapDigest(payload[k]); });
  const s = Object.keys(parts).map((k) => k + "=" + parts[k]).join("|");
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  try { window.__adJapParts = parts; } catch (_e) {}
  return "n" + s.length + ":" + h;
}
// Diagnostics: say (in the console) WHICH jap field changed when a session backup is made.
function _adNoteJap() {
  try {
    const cur = window.__adJapParts || {}, prev = JSON.parse(_adGet("jparts") || "{}");
    const ch = Object.keys(cur).filter((k) => cur[k] !== prev[k]);
    console.info("[AutoDrive] session backup because jap changed in:", ch.join(", ") || "(first backup)");
    _adSet("jparts", JSON.stringify(cur));
  } catch (_e) {}
}''')

# 2) log + remember the numbers at the moment a session file is queued / uploaded
src = rep(src, '      _adSet("jsig", sig);   // mark BEFORE awaiting so a second event can\'t enqueue the same session again',
               '      _adSet("jsig", sig);   // mark BEFORE awaiting so a second event can\'t enqueue the same session again\n      _adNoteJap();')
src = rep(src, '      _adSet("jsig", sig);\n      _adSet("fail", 0);',
               '      _adSet("jsig", sig);\n      _adNoteJap();\n      _adSet("fail", 0);')

# 3) sign-out backup used the old signature (never matched any more) -> compare jap numbers too
src = rep(src, 'if (_adGet("sig") === _adSigOf(_buildBackupPayload())) return { ok: true };',
               'if (_adGet("jsig") === _adJapSigOf(_buildBackupPayload())) return { ok: true };', 2)

open("app.js", "w", encoding="utf-8").write(src)

# 4) bump the service-worker cache
sw = open("sw.js", encoding="utf-8").read()
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", sw)
if not m:
    sys.exit("❌ CACHE line not found in sw.js (app.js already patched; bump the cache number by hand)")
new = int(m.group(1)) + 1
sw = sw.replace(m.group(0), "// v%d: Auto Drive Backup — compare jap numbers (order-independent) before uploading a session file.\nconst CACHE = 'radha-jap-v%d';" % (new, new))
open("sw.js", "w", encoding="utf-8").write(sw)

# 5) syntax check
try:
    subprocess.run(["node", "--check", "app.js"], check=True)
    print("✅ app.js syntax OK, sw.js cache -> v%d" % new)
except subprocess.CalledProcessError:
    open("app.js", "w", encoding="utf-8").write(orig)
    sys.exit("❌ syntax error, app.js restored to the original")
except FileNotFoundError:
    print("⚠️ node not found, syntax not checked")
