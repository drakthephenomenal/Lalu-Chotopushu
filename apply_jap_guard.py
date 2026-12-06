#!/usr/bin/env python3
# Jap Shrink Guard: run in the repo root (where app.js and sw.js are).
import re, sys, os

def patch(path, edits):
    s = open(path, encoding="utf-8").read()
    for name, old, new in edits:
        n = s.count(old)
        if n != 1:
            sys.exit("FAILED [%s]: anchor found %d times in %s (need exactly 1). Nothing written." % (name, n, path))
        s = s.replace(old, new, 1)
    open(path, "w", encoding="utf-8").write(s)

GUARD = r'''
// ══ JAP SHRINK GUARD ══════════════════════════════════════════════════════════
// Remembers the highest jap seen per history key. A backup with LESS jap than that is refused
// unless a Reset / Deduct Jap lowered it on purpose (that is the "tag"). Gifting and
// "Deduct Name Jap from Lifetime" never touch history, so they never need a tag.
function _jhKey() { return "rjap_jhwm_" + ((typeof App !== "undefined" && App._uid) || "guest"); }
function _jhSums(o) {
  const r = {};
  if (!o || typeof o !== "object") return r;
  for (const k of Object.keys(o)) {
    if (k !== "h28" && k.indexOf("history") !== 0) continue;
    const m = o[k]; let t = 0;
    if (m && typeof m === "object") for (const d of Object.keys(m)) t += (+m[d] || 0);
    r[k] = t;
  }
  return r;
}
function _jhLoad() { try { return JSON.parse(localStorage.getItem(_jhKey()) || "{}") || {}; } catch (_e) { return {}; } }
function _jhSave(h) { try { localStorage.setItem(_jhKey(), JSON.stringify(h)); } catch (_e) {} }
function _jhOff() { return (typeof isGhostMode === "function" && isGhostMode()) || !(App && App._uid); }
// raise only; called when data is loaded, now and then, and after a good backup
function _jhBump() {
  try {
    if (_jhOff() || !_rjapDataReady()) return;
    const cur = _jhSums(_buildBackupPayload()), h = _jhLoad();
    let ch = false;
    for (const k of Object.keys(cur)) if (cur[k] > (h[k] || 0)) { h[k] = cur[k]; ch = true; }
    if (ch) _jhSave(h);
  } catch (_e) {}
}
// the TAG: lower the remembered high point by exactly what a Reset / Deduct removed
function _jhTagDrop(before, why) {
  try {
    if (_jhOff()) return;
    const after = _jhSums(_buildBackupPayload()), h = _jhLoad();
    for (const k of Object.keys(before)) {
      const d = (before[k] || 0) - (after[k] || 0);
      if (d > 0) h[k] = Math.max(0, (h[k] || 0) - d);
    }
    h._tag = { at: Date.now(), why: why };
    _jhSave(h);
  } catch (_e) {}
}
// returns list of [key, remembered, now] where this payload has LESS jap than remembered
function _jhLower(payload) {
  const h = _jhLoad(), cur = _jhSums(payload), out = [];
  for (const k of Object.keys(h)) {
    if (k.charAt(0) === "_") continue;
    if ((cur[k] || 0) < (h[k] || 0)) out.push([k, h[k], cur[k] || 0]);
  }
  return out;
}
function _jhShrunk(payload) { try { return !_jhOff() && _jhLower(payload).length > 0; } catch (_e) { return false; } }
function _jhNum(n) { try { return (+n || 0).toLocaleString("en-IN"); } catch (_e) { return String(n); } }
// manual backups: warn, let the person force it. OK = back up anyway (accepted as a tag), Cancel = skip
function _jhManualGate(payload, where) {
  if (!_jhShrunk(payload)) return true;
  const rows = _jhLower(payload).slice(0, 6).map((r) => "\u2022 " + r[0] + ": was " + _jhNum(r[1]) + ", now " + _jhNum(r[2])).join("\n");
  const ok = window.confirm("\u26A0\uFE0F This backup has LESS jap than before, and no Reset / Deduct explains it.\n\n" + rows + "\n\nSomething may have gone wrong with your data.\n\nOK = back up anyway (" + where + ")\nCancel = skip");
  if (ok) { _jhSave(Object.assign(_jhSums(payload), { _tag: { at: Date.now(), why: "forced" } })); }
  return ok;
}
// restore: compare the backup with what the app holds NOW
function _jhRestoreGate(data) {
  try {
    const b = _jhSums(data), c = _jhSums(_buildBackupPayload()), low = [];
    for (const k of Object.keys(c)) if ((b[k] || 0) < c[k]) low.push([k, c[k], b[k] || 0]);
    if (!low.length) return true;
    const rows = low.slice(0, 6).map((r) => "\u2022 " + r[0] + ": app now " + _jhNum(r[1]) + ", backup " + _jhNum(r[2]) + " (less by " + _jhNum(r[1] - r[2]) + ")").join("\n");
    const ok = window.confirm("\u26A0\uFE0F This backup has LESS jap than the app has now.\n\n" + rows + "\n\nOK = restore anyway\nCancel = skip");
    if (ok && !_jhOff()) _jhSave(Object.assign(_jhSums(data), { _tag: { at: Date.now(), why: "restore" } })); // accepted drop
    return ok;
  } catch (_e) { return true; }
}
// wrap the actions that really remove jap so they leave the tag
(function () {
  function wrap(obj, name, why) {
    const f = obj && obj[name];
    if (typeof f !== "function" || f._jhWrapped) return;
    const w = function () {
      let before = null;
      try { before = _jhSums(_buildBackupPayload()); } catch (_e) {}
      const r = f.apply(this, arguments);
      const done = function () { if (before) _jhTagDrop(before, why); };
      if (r && typeof r.then === "function") r.then(done, done); else done();
      return r;
    };
    w._jhWrapped = true;
    obj[name] = w;
  }
  window._jhInstall = function () {
    wrap(window, "doReset", "reset");
    wrap(window, "deductTodayJap", "deduct");
    wrap(window, "deductOtherJap", "deduct");
    wrap(window, "deductOtherJap28", "deduct");
    if (window.AudioAdj) wrap(window.AudioAdj, "apply", "deduct");
  };
  window._jhInstall();
  window.addEventListener("load", function () {
    let n = 0;
    const t = setInterval(function () { window._jhInstall(); if (++n > 20) clearInterval(t); }, 500);
    setTimeout(_jhBump, 4000);
    setInterval(_jhBump, 60000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) _jhBump(); });
  });
})();
// ══ END JAP SHRINK GUARD ══════════════════════════════════════════════════════
'''

if "JAP SHRINK GUARD" in open("app.js", encoding="utf-8").read():
    sys.exit("Already applied. Nothing changed.")

app = [
 ("guard block",
  "// ── INIT ──\nwindow.addEventListener(\"load\", async () => {",
  GUARD + "\n// ── INIT ──\nwindow.addEventListener(\"load\", async () => {"),
 ("download",
  "  const backup = _buildBackupPayload();\n  if (!_rjapPayloadHasJap(backup) &&\n      !window.confirm(\"\\u26A0\\uFE0F There is NO jap data in the app right now, so this backup file would be EMPTY.\\n\\nIf the app only just opened, wait a moment and try again.\\n\\nSave an empty file anyway?\")) return;\n",
  "  const backup = _buildBackupPayload();\n  if (!_rjapPayloadHasJap(backup) &&\n      !window.confirm(\"\\u26A0\\uFE0F There is NO jap data in the app right now, so this backup file would be EMPTY.\\n\\nIf the app only just opened, wait a moment and try again.\\n\\nSave an empty file anyway?\")) return;\n  if (!_jhManualGate(backup, \"download\")) return;\n"),
 ("share",
  "  const backup = _buildBackupPayload();\n  if (!_rjapPayloadHasJap(backup) &&\n      !window.confirm(\"\\u26A0\\uFE0F There is NO jap data in the app right now, so this backup file would be EMPTY.\\n\\nIf the app only just opened, wait a moment and try again.\\n\\nShare an empty file anyway?\")) return;\n",
  "  const backup = _buildBackupPayload();\n  if (!_rjapPayloadHasJap(backup) &&\n      !window.confirm(\"\\u26A0\\uFE0F There is NO jap data in the app right now, so this backup file would be EMPTY.\\n\\nIf the app only just opened, wait a moment and try again.\\n\\nShare an empty file anyway?\")) return;\n  if (!_jhManualGate(backup, \"share\")) return;\n"),
 ("drive manual",
  "    toast(\"Sign in with Google first to back up to Drive.\");\n    return;\n  }\n  const _label = await _bkAskName(\"M\");",
  "    toast(\"Sign in with Google first to back up to Drive.\");\n    return;\n  }\n  if (!_jhManualGate(_buildBackupPayload(), \"Google Drive\")) return;\n  const _label = await _bkAskName(\"M\");"),
 ("auto native",
  "    const payload = _buildBackupPayload();\n    const fullSig = _adSigOf(payload);",
  "    const payload = _buildBackupPayload();\n    if (_jhShrunk(payload)) { _adSetStatus(\"fail\", \"skipped: less jap than before (no Reset/Deduct)\"); return; }\n    const fullSig = _adSigOf(payload);"),
 ("auto web",
  "    const payload = _buildBackupPayload();\n    const sig = _adJapSigOf(payload);\n    // the backup is labelled with WHEN IT WAS MADE",
  "    const payload = _buildBackupPayload();\n    if (_jhShrunk(payload)) { _adSetStatus(\"fail\", \"skipped: less jap than before (no Reset/Deduct)\"); return false; }\n    const sig = _adJapSigOf(payload);\n    // the backup is labelled with WHEN IT WAS MADE"),
 ("stage snapshot",
  "try { const payload = _buildBackupPayload(); await dq.stageSnapshot(",
  "try { const payload = _buildBackupPayload(); if (_jhShrunk(payload)) throw new Error(\"shrunk\"); await dq.stageSnapshot("),
 ("restore gate",
  "      try { _bkSaveSnapshot(); } catch (_e) {} // keep the pre-restore data",
  "      if (!_jhRestoreGate(data)) { resetInput(); if (st) st.textContent = \"Skipped \\u2014 the backup has less jap than the app.\"; return; }\n      try { _bkSaveSnapshot(); } catch (_e) {} // keep the pre-restore data"),
 ("remote reset",
  "    App.S._seenResetEpoch = Math.max(_cloudEpoch, App.S._seenResetEpoch || 0);\n    App.S.resetEpoch = Math.max(_cloudEpoch, App.S.resetEpoch || 0);\n    App.S.activityLog = [];",
  "    App.S._seenResetEpoch = Math.max(_cloudEpoch, App.S._seenResetEpoch || 0);\n    App.S.resetEpoch = Math.max(_cloudEpoch, App.S.resetEpoch || 0);\n    try { localStorage.removeItem(_jhKey()); } catch (_e) {}   // a reset/restore on another device: forget the old high point\n    App.S.activityLog = [];"),
]
patch("app.js", app)

# bump the service-worker cache so the new app.js loads
s = open("sw.js", encoding="utf-8").read()
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", s)
if m:
    s = s.replace(m.group(0), "const CACHE = 'radha-jap-v%d';" % (int(m.group(1)) + 1), 1)
    s = "// v%d: Jap Shrink Guard \u2014 backups with less jap than before are refused unless a Reset/Deduct tagged it; restore warns when the backup has less jap.\n" % (int(m.group(1)) + 1) + s
    open("sw.js", "w", encoding="utf-8").write(s)
    print("sw.js cache -> v%d" % (int(m.group(1)) + 1))
print("Done. app.js patched (9 edits).")
