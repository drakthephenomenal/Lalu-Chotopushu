#!/usr/bin/env python3
"""
Auto Drive Backup, round 3: skip the DAILY backup when nothing changed since the last daily backup.
Run from the repo root in the Codespace (after the earlier patches):
    python3 skip-unchanged-daily.py
Covers web/PWA (app.js) and the Android daily job (android-src/*.java) + sw.js cache bump.
Every replacement must match exactly once; if any does not, NOTHING is written.
"""
import re, sys, subprocess

def rep(s, old, new, count=1, name=""):
    n = s.count(old)
    if n != count:
        sys.exit("❌ [%s] expected %d match(es), found %d for:\n%s\n(nothing was changed)" % (name, count, n, old[:170]))
    return s.replace(old, new)

def read(p): return open(p, encoding="utf-8").read()

app = read("app.js")
plug = read("android-src/DriveQueuePlugin.java")
work = read("android-src/DriveDailyWorker.java")
sw = read("sw.js")

# ── app.js: web / PWA daily ──
app = rep(app,
'''    if (_adDailyDue()) {
      // the daily file is already a full backup (and marks everything as saved), so no second "session" copy
      if (await _adUpload("daily")) _adSet("sessAt", Date.now());
      return;
    }''',
'''    if (_adDailyDue()) {
      if (_adGet("jdaily") && _adGet("jdaily") === _adJapSigOf(_buildBackupPayload())) {
        // nothing new since the last DAILY backup -> no daily file today (today still counts as done)
        _adSet("daily", _adToday());
      } else {
        // the daily file is already a full backup (and marks everything as saved), so no second "session" copy
        if (await _adUpload("daily")) _adSet("sessAt", Date.now());
        return;
      }
    }''', name="web daily")
app = rep(app,
'if (kind === "daily") { _adSet("daily", _adToday()); _adSet("dailyAt", _at); }',
'if (kind === "daily") { _adSet("daily", _adToday()); _adSet("dailyAt", _at); _adSet("jdaily", sig); }', name="jdaily save")

# ── app.js: Android - stage the jap signature together with the snapshot ──
app = rep(app,
'if (_adGet("stagedSig") !== fullSig) { await dq.stageSnapshot({ json }); _adSet("stagedSig", fullSig); }',
'if (_adGet("stagedSig") !== fullSig) { await dq.stageSnapshot({ json, japSig: sig }); _adSet("stagedSig", fullSig); }', name="stage tick")
app = rep(app,
'await dq.stageSnapshot({ json: JSON.stringify(payload) });',
'await dq.stageSnapshot({ json: JSON.stringify(payload), japSig: _adJapSigOf(payload) });', name="stage save-time")

# ── Java: plugin keeps the staged signature ──
plug = rep(plug,
'            DriveQueueCore.writeAtomic(DriveQueueCore.snapshotFile(getContext()), json);',
'            DriveQueueCore.writeAtomic(DriveQueueCore.snapshotFile(getContext()), json);\n'
'            prefs().edit().putString("stagedJapSig", call.getString("japSig", "")).apply();   // jap signature of this snapshot', name="plugin")

# ── Java: daily job skips when the staged snapshot equals the last daily backup ──
work = rep(work,
'''                    p.edit().putString("lastDailyQueuedDate", today).apply();
                    DriveQueueCore.startUpload(c);''',
'''                    p.edit().putString("lastDailyQueuedDate", today).putString("lastDailyJapSig", p.getString("stagedJapSig", "")).apply();
                    DriveQueueCore.startUpload(c);''', name="worker save")
work = rep(work,
'''                String json = DriveQueueCore.readAll(snap);
                if (json.length() > 2) {''',
'''                String json = DriveQueueCore.readAll(snap);
                String japSig = p.getString("stagedJapSig", "");
                if (!japSig.isEmpty() && japSig.equals(p.getString("lastDailyJapSig", ""))) {
                    // nothing new since the last daily backup: no daily file today (today still counts as done)
                    p.edit().putString("lastDailyQueuedDate", today).apply();
                    json = "";
                }
                if (json.length() > 2) {''', name="worker skip")

# ── sw.js cache bump ──
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", sw)
if not m: sys.exit("❌ CACHE line not found in sw.js (nothing was changed)")
new = int(m.group(1)) + 1
sw = sw.replace(m.group(0), "// v%d: Auto Drive Backup — daily backup skipped when nothing changed since the last daily backup.\nconst CACHE = 'radha-jap-v%d';" % (new, new))

# ── write, then syntax-check app.js (restore everything on failure) ──
orig = {"app.js": read("app.js"), "android-src/DriveQueuePlugin.java": read("android-src/DriveQueuePlugin.java"),
        "android-src/DriveDailyWorker.java": read("android-src/DriveDailyWorker.java"), "sw.js": read("sw.js")}
new_files = {"app.js": app, "android-src/DriveQueuePlugin.java": plug, "android-src/DriveDailyWorker.java": work, "sw.js": sw}
for k, v in new_files.items(): open(k, "w", encoding="utf-8").write(v)
try:
    subprocess.run(["node", "--check", "app.js"], check=True)
    print("✅ app.js syntax OK, sw.js cache -> v%d, Java files updated" % new)
except subprocess.CalledProcessError:
    for k, v in orig.items(): open(k, "w", encoding="utf-8").write(v)
    sys.exit("❌ syntax error, all files restored")
except FileNotFoundError:
    print("⚠️ node not found, syntax not checked")
