#!/usr/bin/env python3
"""
Auto Drive Backup: upload a new SESSION file only when new jap was done since the last backup.
Run from the repo root in the Codespace:   python3 only-backup-when-new-jap.py
Every replacement must match exactly once, otherwise NOTHING is written (safe).
"""
import re, sys, subprocess

def rep(s, old, new):
    n = s.count(old)
    if n != 1:
        sys.exit("❌ expected exactly 1 match, found %d for:\n%s\n(nothing was changed)" % (n, old[:170]))
    return s.replace(old, new)

src = open("app.js", encoding="utf-8").read()
orig = src

# 1) "jap signature": changes ONLY when jap progress changes (not screen time, settings, pad traces, midnight resets ...)
src = rep(src, "function _adReady() {",
'''// Signature of JAP PROGRESS only: lifetime totals (lt*), per-day history objects (history*), h28, manual jap, audio chant history.
// Screen time, settings, language, pad traces, "today" counters that reset at midnight etc. are ignored,
// so opening the app / popups / permission dialogs never look like "new jap".
const _AD_JAP_KEY = /^(lt|lt[A-Z][A-Za-z0-9]*|history[A-Za-z0-9]*|h28|manualJapCount|dt28Cycles|audioHistM)$/;
function _adJapSigOf(payload) {
  const pick = {};
  Object.keys(payload).sort().forEach((k) => { if (_AD_JAP_KEY.test(k)) pick[k] = payload[k]; });
  const s = JSON.stringify(pick);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return "j" + s.length + ":" + h;
}
function _adReady() {''')

# 2) Android path: serialise ticks (the web view + Capacitor fire the same event twice -> 3 parallel uploads)
src = rep(src, "async function _adNativeTick(reason) {\n  const dq = _adDQ();\n  try {",
'''let _adNativeBusy = false, _adNativePending = null;
async function _adNativeTick(reason) {
  if (_adNativeBusy) {                       // another tick is running: remember ONE follow-up ("leave"/"enable" win)
    if (reason === "leave" || reason === "enable" || !_adNativePending) _adNativePending = reason;
    return;
  }
  _adNativeBusy = true;
  try { await _adNativeTickRun(reason); } finally { _adNativeBusy = false; }
  const p = _adNativePending; _adNativePending = null;
  if (p) _adNativeTick(p);
}
async function _adNativeTickRun(reason) {
  const dq = _adDQ();
  try {''')

# 3) Android path: staged snapshot keeps using the FULL signature; session file uses the JAP signature
src = rep(src, "    const sig = _adSigOf(payload);\n    const json = JSON.stringify(payload);",
               "    const fullSig = _adSigOf(payload);        // any change -> keep the staged snapshot fresh for the daily job\n    const sig = _adJapSigOf(payload);         // only new jap -> new session file\n    const json = JSON.stringify(payload);")
src = rep(src, 'if (_adGet("stagedSig") !== sig) { await dq.stageSnapshot({ json }); _adSet("stagedSig", sig); }',
               'if (_adGet("stagedSig") !== fullSig) { await dq.stageSnapshot({ json }); _adSet("stagedSig", fullSig); }')
src = rep(src,
'''    if ((reason === "leave" || reason === "open" || reason === "enable") && _adGet("sig") !== sig) {
      await dq.enqueue({ filename: _driveBackupFilename("S"), json, overwrite: false });
      _adSet("sig", sig);
    }''',
'''    // new session file ONLY if new jap was done since the last session file
    if ((reason === "leave" || reason === "open" || reason === "enable") && _adGet("jsig") !== sig) {
      const _prev = _adGet("jsig");
      _adSet("jsig", sig);   // mark BEFORE awaiting so a second event can't enqueue the same session again
      try { await dq.enqueue({ filename: _driveBackupFilename("S"), json, overwrite: false }); }
      catch (e) { _adSet("jsig", _prev == null ? "" : _prev); throw e; }
    }''')

# 4) web / PWA path
src = rep(src, "    const sig = _adSigOf(payload);\n    // the backup is labelled",
               "    const sig = _adJapSigOf(payload);\n    // the backup is labelled")
src = rep(src, '      _adSet("sig", sig);\n      _adSet("fail", 0);', '      _adSet("jsig", sig);\n      _adSet("fail", 0);')
src = rep(src, 'if (_adSigOf(_buildBackupPayload()) === sig) _adSet("dirty", 0);',
               'if (_adJapSigOf(_buildBackupPayload()) === sig) _adSet("dirty", 0);')
src = rep(src, 'if (_adGet("sig") !== _adSigOf(_buildBackupPayload())) _adSet("dirty", 1);',
               'if (_adGet("jsig") !== _adJapSigOf(_buildBackupPayload())) _adSet("dirty", 1);')

open("app.js", "w", encoding="utf-8").write(src)

# 5) bump the service-worker cache
sw = open("sw.js", encoding="utf-8").read()
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", sw)
if not m:
    sys.exit("❌ CACHE line not found in sw.js (app.js already patched; bump the cache number by hand)")
new = int(m.group(1)) + 1
sw = sw.replace(m.group(0), "// v%d: Auto Drive Backup — a session file is uploaded only when new jap was done.\nconst CACHE = 'radha-jap-v%d';" % (new, new))
open("sw.js", "w", encoding="utf-8").write(sw)

# 6) syntax check
try:
    subprocess.run(["node", "--check", "app.js"], check=True)
    print("✅ app.js syntax OK, sw.js cache -> v%d" % new)
except subprocess.CalledProcessError:
    open("app.js", "w", encoding="utf-8").write(orig)
    sys.exit("❌ syntax error, app.js restored to the original")
except FileNotFoundError:
    print("⚠️ node not found, syntax not checked")
