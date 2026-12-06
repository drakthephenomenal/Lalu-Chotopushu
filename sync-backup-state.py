#!/usr/bin/env python3
"""
Auto Drive Backup, round 4: ONE shared picture of "the newest daily / session backup" for all devices of the account.
  - the Settings card shows the real last daily / session backup (from any device)
  - a device skips a daily / session upload when ANY device already saved the same jap numbers
Run from the repo root in the Codespace (after the earlier patches):
    python3 sync-backup-state.py
Every replacement must match exactly the expected number of times, otherwise NOTHING is written.
"""
import re, sys, subprocess

def rep(s, old, new, count=1, name=""):
    n = s.count(old)
    if n != count:
        sys.exit("❌ [%s] expected %d match(es), found %d for:\n%s\n(nothing was changed)" % (name, count, n, old[:170]))
    return s.replace(old, new)

def read(p): return open(p, encoding="utf-8").read()

app = read("app.js"); plug = read("android-src/DriveQueuePlugin.java"); sw = read("sw.js")
orig = {"app.js": app, "android-src/DriveQueuePlugin.java": plug, "sw.js": sw}

# ── 1) state fields (kept locally AND synced through the cloud, like Auto Backup ON/OFF) ──
FIELDS_L = '      adDailySig: this.S.adDailySig || "",\n      adDailyAt: this.S.adDailyAt || 0,\n      adSessSig: this.S.adSessSig || "",\n      adSessAt: this.S.adSessAt || 0,\n'
FIELDS_C = '    adDailySig: App.S.adDailySig || "",\n    adDailyAt: App.S.adDailyAt || 0,\n    adSessSig: App.S.adSessSig || "",\n    adSessAt: App.S.adSessAt || 0,\n'
app = rep(app, '    adOptOut: false,       // person switched Auto Drive Backup OFF on purpose -> the "turn on" popup stays away (synced)',
 '    adOptOut: false,       // person switched Auto Drive Backup OFF on purpose -> the "turn on" popup stays away (synced)\n'
 '    adDailySig: "", adDailyAt: 0,   // newest DAILY backup of the account (any device): jap signature + time (synced)\n'
 '    adSessSig: "", adSessAt: 0,     // newest SESSION backup of the account (any device) (synced)', name="defaults")
app = rep(app, '      adOptOut: !!this.S.adOptOut,\n', '      adOptOut: !!this.S.adOptOut,\n' + FIELDS_L, name="local save")
app = rep(app, '    adOptOut: !!App.S.adOptOut,\n    lastDevEdit:', '    adOptOut: !!App.S.adOptOut,\n' + FIELDS_C + '    lastDevEdit:', name="push 1")
app = rep(app, '    adOptOut: !!App.S.adOptOut,\n    favPads:', '    adOptOut: !!App.S.adOptOut,\n' + FIELDS_C + '    favPads:', name="push 2")
app = rep(app, '  if (d.adOptOut !== undefined) App.S.adOptOut = !!d.adOptOut;\n',
 '  if (d.adOptOut !== undefined) App.S.adOptOut = !!d.adOptOut;\n'
 '  // newest daily / session backup made by ANY device: the newer one wins\n'
 '  ["Daily", "Sess"].forEach((k) => { const at = +d["ad" + k + "At"] || 0; if (at > (+App.S["ad" + k + "At"] || 0)) { App.S["ad" + k + "At"] = at; App.S["ad" + k + "Sig"] = d["ad" + k + "Sig"] || ""; } });\n', name="pull")

# ── 2) helpers ──
app = rep(app, "function _adReady() {",
'''// Jap signatures of the newest backups ANY device made (this device's own note + the cloud-synced one).
function _adIsNewJap(sig) {
  const saved = [_adGet("jsig"), App.S && App.S.adSessSig, App.S && App.S.adDailySig].filter(Boolean);
  return saved.indexOf(sig) < 0;     // same jap numbers as a saved backup -> nothing new
}
function _adDailyUnchanged() {
  const last = (App.S && App.S.adDailySig) || _adGet("jdaily");
  return !!last && last === _adJapSigOf(_buildBackupPayload());
}
// A backup was made (queued / uploaded): remember it for ALL devices (cloud sync) so they don't repeat it.
function _adShareSaved(kind, sig, at) {
  try {
    if (!App.S || !sig) return;
    const k = kind === "daily" ? "Daily" : "Sess";
    at = +at || Date.now();
    if (at < (+App.S["ad" + k + "At"] || 0)) return;   // older than what we already know
    App.S["ad" + k + "Sig"] = sig; App.S["ad" + k + "At"] = at;
    App.save();
    if (typeof fbDebouncedPush === "function") fbDebouncedPush();
  } catch (_e) {}
}
function _adReady() {''', name="helpers")

# ── 3) use them ──
app = rep(app, 'if (_adGet("jsig") !== _adJapSigOf(_buildBackupPayload())) _adSet("dirty", 1);',
               'if (_adIsNewJap(_adJapSigOf(_buildBackupPayload()))) _adSet("dirty", 1);', name="web dirty")
app = rep(app, 'if (_adGet("jsig") === _adJapSigOf(_buildBackupPayload())) return { ok: true };',
               'if (!_adIsNewJap(_adJapSigOf(_buildBackupPayload()))) return { ok: true };', 2, name="sign-out")
app = rep(app, 'if (_adGet("jdaily") && _adGet("jdaily") === _adJapSigOf(_buildBackupPayload())) {',
               'if (_adDailyUnchanged()) {', name="web daily skip")
app = rep(app, '      _adSet("jsig", sig);\n      _adNoteJap();\n      _adSet("fail", 0);',
               '      _adSet("jsig", sig);\n      _adNoteJap();\n      _adShareSaved(kind, sig, kind === "daily" ? _at : Date.now());\n      _adSet("fail", 0);', name="upload share")

# Android: share state between the cloud and the phone's background job, and use the shared view for sessions
app = rep(app, '    // new session file ONLY if new jap was done since the last session file',
'''    // share the newest DAILY backup between devices: cloud -> phone job, and phone job -> cloud
    try {
      if (dq.setLastDailySig && App.S.adDailySig && _adGet("ndsent") !== App.S.adDailySig) { await dq.setLastDailySig({ sig: App.S.adDailySig }); _adSet("ndsent", App.S.adDailySig); }
      const _ns = await dq.status();
      if (_ns && _ns.lastDailyJapSig && (+_ns.lastDailyAt || 0) > (+App.S.adDailyAt || 0)) _adShareSaved("daily", _ns.lastDailyJapSig, +_ns.lastDailyAt);
    } catch (_e) {}
    // new session file ONLY if new jap was done since the last session file''', name="native share")
app = rep(app, 'if ((reason === "leave" || reason === "open" || reason === "enable") && _adGet("jsig") !== sig) {',
               'if ((reason === "leave" || reason === "open" || reason === "enable") && _adIsNewJap(sig)) {', name="native new jap")
app = rep(app, 'try { await dq.enqueue({ filename: _driveBackupFilename("S"), json, overwrite: false }); }',
               'try { await dq.enqueue({ filename: _driveBackupFilename("S"), json, overwrite: false }); _adShareSaved("session", sig, Date.now()); }', name="native enqueue share")

# ── 4) Settings card: real last daily / session backup of the account ──
app = rep(app,
'''      if (n.lastDailyAt) lines.push("✅ Last daily backup: " + _adFmtTime(n.lastDailyAt));
      if (n.lastSessionAt) lines.push("✅ Last session backup: " + _adFmtTime(n.lastSessionAt));
      if (!n.lastDailyAt && !n.lastSessionAt && !n.pending) lines.push("Waiting for the first backup…");''',
'''      const _dAt = Math.max(+n.lastDailyAt || 0, +App.S.adDailyAt || 0), _sAt = Math.max(+n.lastSessionAt || 0, +App.S.adSessAt || 0);   // newest from ANY device
      if (_dAt) lines.push("✅ Last daily backup: " + _adFmtTime(_dAt));
      if (_sAt) lines.push("✅ Last session backup: " + _adFmtTime(_sAt));
      if (!_dAt && !_sAt && !n.pending) lines.push("Waiting for the first backup…");''', name="card native")
app = rep(app, 'const d = +_adGet("dailyAt") || 0, se = +_adGet("sessAt") || 0;',
               'const d = Math.max(+_adGet("dailyAt") || 0, +App.S.adDailyAt || 0), se = Math.max(+_adGet("sessAt") || 0, +App.S.adSessAt || 0);   // newest from ANY device', name="card web")

# ── 5) Java plugin ──
plug = rep(plug, '    /** Run the upload job now (it still waits for internet by itself). */',
'''    /** { sig } — jap signature of the newest daily backup made by ANY device of this account (shared through the cloud). */
    @PluginMethod
    public void setLastDailySig(PluginCall call) {
        String sig = call.getString("sig", "");
        if (!sig.isEmpty()) prefs().edit().putString("lastDailyJapSig", sig).apply();
        call.resolve();
    }

    /** Run the upload job now (it still waits for internet by itself). */''', name="plugin method")
plug = rep(plug, '        r.put("lastError", p.getString("lastError", ""));',
                 '        r.put("lastError", p.getString("lastError", ""));\n        r.put("lastDailyJapSig", p.getString("lastDailyJapSig", ""));', name="plugin status")

# ── 6) sw.js cache ──
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", sw)
if not m: sys.exit("❌ CACHE line not found in sw.js (nothing was changed)")
new = int(m.group(1)) + 1
sw = sw.replace(m.group(0), "// v%d: Auto Drive Backup — newest daily/session backup shared between devices (card + skip checks).\nconst CACHE = 'radha-jap-v%d';" % (new, new))

for k, v in {"app.js": app, "android-src/DriveQueuePlugin.java": plug, "sw.js": sw}.items():
    open(k, "w", encoding="utf-8").write(v)
try:
    subprocess.run(["node", "--check", "app.js"], check=True)
    print("✅ app.js syntax OK, sw.js cache -> v%d, DriveQueuePlugin.java updated" % new)
except subprocess.CalledProcessError:
    for k, v in orig.items(): open(k, "w", encoding="utf-8").write(v)
    sys.exit("❌ syntax error, all files restored")
except FileNotFoundError:
    print("⚠️ node not found, syntax not checked")
