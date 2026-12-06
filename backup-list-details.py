#!/usr/bin/env python3
"""
Backup List: (1) a real "Back" that does NOT reload the list again (keeps filter + scroll position),
             (2) a detail view with much more information about the backup file.
Run from the repo root in the Codespace:   python3 backup-list-details.py
Nothing is written unless every anchor matches exactly once.
"""
import re, sys, subprocess

src = open("app.js", encoding="utf-8").read()
orig = src

START = "let _bkPending = null;\nasync function _bkPick(i) {"
END = "function _bkConfirm() {"
for a in (START, END):
    if src.count(a) != 1:
        sys.exit("❌ anchor found %d times (expected 1):\n%s\n(nothing was changed)" % (src.count(a), a))
s, e = src.index(START), src.index(END)
if e < s: sys.exit("❌ anchors in wrong order (nothing was changed)")

NEW = r'''let _bkPending = null, _bkScroll = 0;

// Back to the list WITHOUT downloading it again: uses the list already loaded (_bkAll), keeps the filter and scroll spot.
function _bkBack() {
  _bkPending = null;
  _bkRender();
  const b = document.getElementById("bkBody");
  if (b) b.scrollTop = _bkScroll || 0;
}

const _BK_TYPES = [["history", "Radha"], ["historyRV", "Radha Vallabh"], ["historyKV", "Krishnay Vasudevay"], ["historyKaam", "Kaam Vijay"],
  ["historySS", "Samba Sadashiv"], ["historyHK", "Hare Krishna"], ["historyRam", "Raam Vijay"], ["historySR", "SitaRaam"], ["historyRM", "Raam"],
  ["historyNR", "Narayan"], ["historyYg", "Yugal"], ["historyVl", "Shree Krishna Sharanam"], ["h28", "28 Names"],
  ["historyAudio", "Audio chant"], ["historyAudio28", "Audio 28 Names"]];
function _bkSum(m) { let t = 0; if (m && typeof m === "object") for (const k of Object.keys(m)) { const v = +m[k] || 0; if (v > 0) t += v; } return t; }
function _bkFmtDay(k) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(k || "");
  if (!m) return k || "";
  return (+m[3]) + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1] + " " + m[1];
}
// first / last day with jap and the jap done on the last day
function _bkDayInfo(d) {
  const per = {};
  for (const k of Object.keys(d || {})) {
    if (k !== "h28" && k.indexOf("history") !== 0) continue;
    const m = d[k];
    if (m && typeof m === "object") for (const dk of Object.keys(m)) { const v = +m[dk] || 0; if (v > 0) per[dk] = (per[dk] || 0) + v; }
  }
  const ks = Object.keys(per).filter(function (x) { return /^\d{4}-\d{1,2}-\d{1,2}$/.test(x); }).sort();
  return ks.length ? { first: ks[0], last: ks[ks.length - 1], lastTotal: per[ks[ks.length - 1]] } : null;
}
function _bkCountLen(d, prefix) { let n = 0; for (const k of Object.keys(d || {})) if (k.indexOf(prefix) === 0 && Array.isArray(d[k])) n += d[k].length; return n; }

async function _bkPick(i) {
  const it = _bkItems[i]; if (!it) return;
  const _bodyEl = document.getElementById("bkBody");
  _bkScroll = _bodyEl ? _bodyEl.scrollTop : 0;   // so "Back" returns to the same spot in the list
  _bkBody('<div style="padding:26px 6px;text-align:center;color:var(--td);font-size:13px">Opening backup…</div>');
  try {
    const text = await _bkFetchText(it);
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data) || (!data.history && !data._version)) throw new Error("This file is not a Radha Jap backup.");
    _bkPending = { it: it, data: data };
    const cur = _buildBackupPayload();
    const b = _bkTotal(data), c = _bkTotal(cur);
    const diff = b.total - c.total;
    let warn;
    if (b.total === 0) warn = '<div style="color:var(--red);font-size:12.5px;line-height:1.5;margin-top:10px">🛑 This backup has no jap at all. Restoring it would empty your account.</div>';
    else if (diff < 0) warn = '<div style="color:var(--red);font-size:12.5px;line-height:1.5;margin-top:10px">⚠️ This backup has <b>' + _bkNum(-diff) + '</b> LESS jap than your account now. Restoring removes that.</div>';
    else if (diff > 0) warn = '<div style="color:var(--green);font-size:12.5px;line-height:1.5;margin-top:10px">✅ This backup has ' + _bkNum(diff) + ' more jap than your account now.</div>';
    else warn = '<div style="color:var(--td);font-size:12.5px;margin-top:10px">Same jap total as your account now.</div>';

    const row = function (l, v) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-size:13px"><span style="color:var(--td);flex-shrink:0">' + l + '</span><span style="text-align:right;word-break:break-word">' + v + '</span></div>'; };
    const sec = function (t) { return '<div style="font-size:11px;letter-spacing:.6px;text-transform:uppercase;color:var(--gold);margin:14px 0 2px">' + t + '</div>'; };

    // ── the backup file ──
    let html = '<button type="button" onclick="_bkBack()" style="background:transparent;border:none;color:var(--gold);font-size:13px;font-family:Inter,sans-serif;padding:2px 0 8px;cursor:pointer">← Back to list</button>' +
      '<div style="font-size:14px;font-weight:600;margin-bottom:2px">Backup details</div>';
    html += sec("This backup file");
    if (it.src !== "undo") html += row("File name", _bkEsc(it.name || ""));
    html += row("Type", _bkEsc(it.src === "undo" ? "Before last restore" : it.kind));
    html += row("Source", it.src === "drive" ? "☁️ Google Drive" : it.src === "phone" ? "📱 This phone" : "↩️ This device");
    html += row("Backup made", _bkEsc(_bkFmtDate(it.ts)));
    if (it.src === "drive" && it.up && it.ts && Math.abs(it.up - it.ts) > 2 * 60 * 1000) html += row("Uploaded to Drive", _bkEsc(_bkFmtDate(it.up)));
    if (it.size) html += row("File size", _bkSizeLabel(it.size));
    const _ex = data._exported ? Date.parse(data._exported) : 0;
    if (_ex && !isNaN(_ex)) html += row("Data saved at", _bkEsc(_bkFmtDate(_ex)));
    if (data._version) html += row("Backup format", "v" + _bkEsc(data._version));

    // ── jap totals ──
    html += sec("Jap in this backup");
    html += row("Total jap", "<b>" + _bkNum(b.total) + "</b>");
    html += row("Days with jap", _bkNum(b.days));
    const di = _bkDayInfo(data);
    if (di) {
      html += row("First jap day", _bkEsc(_bkFmtDay(di.first)));
      html += row("Last jap day", _bkEsc(_bkFmtDay(di.last)) + " · " + _bkNum(di.lastTotal));
    }

    // ── per type: backup vs account now ──
    const cell = function (v, strong) { return '<span style="text-align:right;' + (strong ? "font-weight:600" : "color:var(--td)") + '">' + _bkNum(v) + '</span>'; };
    let table = '<div style="display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:4px 8px;font-size:12.5px;padding:4px 0">' +
      '<span style="color:var(--td);font-size:11px">Type</span><span style="text-align:right;color:var(--td);font-size:11px">This backup</span><span style="text-align:right;color:var(--td);font-size:11px">Account now</span>';
    let listedB = 0, listedC = 0, shown = 0;
    _BK_TYPES.forEach(function (t) {
      const bv = _bkSum(data[t[0]]), cv = _bkSum(cur[t[0]]);
      listedB += bv; listedC += cv;
      if (bv > 0 || cv > 0) { shown++; table += '<span>' + _bkEsc(t[1]) + '</span>' + cell(bv, true) + cell(cv, false); }
    });
    const otherB = Math.max(0, b.total - listedB), otherC = Math.max(0, c.total - listedC);
    if (otherB > 0 || otherC > 0) { shown++; table += '<span>Other</span>' + cell(otherB, true) + cell(otherC, false); }
    table += '<span style="border-top:1px solid rgba(255,255,255,0.12);padding-top:4px;font-weight:600">Total</span>' +
      '<span style="border-top:1px solid rgba(255,255,255,0.12);padding-top:4px;text-align:right;font-weight:700">' + _bkNum(b.total) + '</span>' +
      '<span style="border-top:1px solid rgba(255,255,255,0.12);padding-top:4px;text-align:right;color:var(--td)">' + _bkNum(c.total) + '</span></div>';
    if (shown) html += sec("By type — backup vs your account now") + table;
    html += warn;

    // ── also inside ──
    const also = [];
    if (Array.isArray(data.sankalpas)) also.push(data.sankalpas.length + " sankalpa" + (data.sankalpas.length === 1 ? "" : "s"));
    if (Array.isArray(data.dedications)) also.push(data.dedications.length + " dedication" + (data.dedications.length === 1 ? "" : "s"));
    const malas = _bkCountLen(data, "malaLog");
    if (malas) also.push(_bkNum(malas) + " mala log entries");
    const stDays = data.screenTimeHistory && typeof data.screenTimeHistory === "object" ? Object.keys(data.screenTimeHistory).length : 0;
    if (stDays) also.push(stDays + " days of screen time");
    if (also.length || data.adOn !== undefined) {
      html += sec("Also inside");
      if (also.length) html += row("Contains", _bkEsc(also.join(" · ")));
      if (data.adOn !== undefined) {
        const hh = typeof data.adHour === "number" ? data.adHour : 0, mm = typeof data.adMinute === "number" ? data.adMinute : 0;
        html += row("Auto Drive Backup", data.adOn ? "ON · daily " + (hh % 12 || 12) + ":" + String(mm).padStart(2, "0") + " " + (hh < 12 ? "AM" : "PM") : "OFF");
      }
    }

    html += '<div style="font-size:11.5px;color:var(--td);line-height:1.5;margin-top:12px">Your current data is saved first, so you can undo from this list. After restoring it syncs to the cloud.</div>';
    // buttons stay visible at the bottom while the details scroll
    html += '<div style="position:sticky;bottom:0;display:flex;gap:8px;margin-top:14px;padding:10px 0 2px;background:var(--bm)">' +
      '<button type="button" onclick="_bkBack()" style="flex:1;padding:12px;border-radius:11px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:var(--tl);font-size:13.5px;cursor:pointer">← Back</button>' +
      '<button type="button" onclick="_bkConfirm()" style="flex:1.4;padding:12px;border-radius:11px;border:1px solid rgba(245,209,122,0.6);background:linear-gradient(135deg,rgba(245,209,122,0.3),rgba(245,209,122,0.12));color:var(--gold);font-size:13.5px;font-weight:600;cursor:pointer">Yes, Restore</button></div>';
    _bkBody(html);
    const _b2 = document.getElementById("bkBody"); if (_b2) _b2.scrollTop = 0;
  } catch (e) {
    _bkBody('<div style="color:var(--red);font-size:13px;line-height:1.5;padding:8px 2px">❌ ' + _bkEsc((e && e.message) || e) + '</div><button type="button" onclick="_bkBack()" style="' + _BK_BTN + ';text-align:center">← Back to list</button>');
  }
}

'''
src = src[:s] + NEW + src[e:]
open("app.js", "w", encoding="utf-8").write(src)

# bump the service-worker cache
sw = open("sw.js", encoding="utf-8").read()
m = re.search(r"const CACHE = 'radha-jap-v(\d+)';", sw)
if not m:
    open("app.js", "w", encoding="utf-8").write(orig)
    sys.exit("❌ CACHE line not found in sw.js (app.js restored, nothing changed)")
new = int(m.group(1)) + 1
sw = sw.replace(m.group(0), "// v%d: Backup List — Back button without reloading, detailed backup info.\nconst CACHE = 'radha-jap-v%d';" % (new, new))
open("sw.js", "w", encoding="utf-8").write(sw)

try:
    subprocess.run(["node", "--check", "app.js"], check=True)
    print("✅ app.js syntax OK, sw.js cache -> v%d" % new)
except subprocess.CalledProcessError:
    open("app.js", "w", encoding="utf-8").write(orig)
    open("sw.js", "w", encoding="utf-8").write(sw.replace("// v%d: Backup List — Back button without reloading, detailed backup info.\nconst CACHE = 'radha-jap-v%d';" % (new, new), m.group(0)))
    sys.exit("❌ syntax error, files restored")
except FileNotFoundError:
    print("⚠️ node not found, syntax not checked")
