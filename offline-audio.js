// Offline audio downloads (Android app only). Needs audio-manifest.js.
(function () {
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  const FS = Cap.Plugins.Filesystem, FILES = window.RJ_AUDIO || {};
  if (!FS || !Object.keys(FILES).length) return;
  const BASE = RJAP_PWA_URL.replace(/\/$/, "") + "/";
  let have = JSON.parse(localStorage.getItem("rj_off") || "{}"), root = localStorage.getItem("rj_off_root") || "", busy = null;
  const save = () => localStorage.setItem("rj_off", JSON.stringify(have));
  FS.getUri({ directory: "DATA", path: "offline" }).then((r) => { root = r.uri; localStorage.setItem("rj_off_root", root); });

  // play the saved copy whenever one exists
  const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    configurable: true, enumerable: d.enumerable, get: d.get,
    set: function (v) {
      try {
        let k = String(v).replace(BASE, "").replace(/^https?:\/\/localhost\//, "").replace(/^\.?\//, "").split("?")[0];
        k = decodeURIComponent(k);
        if (have[k] && root) v = Cap.convertFileSrc(root + "/" + encodeURI(k));
      } catch (_e) {}
      d.set.call(this, v);
    }
  });

  const NZ = { "08": 1, "05": 2, "02": 3, "10": 4, "09": 5, "04": 6, "03": 7, "01": 8, "11": 9, "12": 10, "06": 11 };
  const idOf = (k) => {
    const n = k.replace(/^audio\//, "");
    if (n.indexOf("Hit caturashi ji/") === 0) return "hcj";
    if (n.indexOf("SMRSNJ/") === 0) return "rsn";
    const m = n.match(/^(\d\d)\. /);
    if (m) return "nz" + NZ[m[1]];
    if (n === "Madhurastakam.mp3") return "mdh";
    if (n.indexOf("Mere_Man") === 0) return "mmb";
    if (n.indexOf("Hey_Virat") === 0) return "hvp";
    return n.split(/[_.]/)[0];
  };
  window.rjAudioId = idOf;
  const ALL = Object.keys(FILES);
  const filesFor = (ids) => ALL.filter((k) => ids.indexOf(idOf(k)) >= 0);
  const mb = (list) => Math.ceil(list.reduce((s, k) => s + FILES[k], 0) / 1048576);

  const bytes = (list) => list.reduce((t, k) => t + FILES[k], 0);
  let now = { url: "", bytes: 0 };   // file being downloaded right now
  if (FS.addListener) FS.addListener("progress", (p) => {
    if (busy && p.url === now.url) { now.bytes = p.bytes || 0; refresh(); }
  });
  const pct = (job) => Math.min(99, Math.floor(((job.got + Math.min(now.bytes, job.size)) / job.all) * 100));

  async function download(list) {
    if (busy) { toast("Another download is running. Stop it first."); return; }
    const todo = list.filter((k) => !have[k]);
    if (!todo.length || !confirm("Download " + mb(todo) + " MB for offline use? Keep the app open.")) return;
    const job = (busy = { list: list, done: 0, total: todo.length, got: 0, all: bytes(todo), size: 0, stop: false });
    refresh();   // show the progress bar straight away
    let failed = 0;
    for (const k of todo) {
      if (job.stop) break;
      try {
        const path = "offline/" + k;
        await FS.mkdir({ directory: "DATA", path: path.slice(0, path.lastIndexOf("/")), recursive: true }).catch(() => {});
        now = { url: BASE + encodeURI(k), bytes: 0 };
        job.size = FILES[k];
        await FS.downloadFile({ url: now.url, directory: "DATA", path: path, recursive: true, progress: true });
        const st = await FS.stat({ directory: "DATA", path: path });
        if (st.size !== FILES[k]) { await FS.deleteFile({ directory: "DATA", path: path }); throw new Error("size"); }
        have[k] = 1; save();
      } catch (e) { failed++; console.warn("offline download failed", k, e); }
      job.done++; job.got += FILES[k]; now.bytes = 0;
      refresh();
    }
    busy = null;
    toast(failed ? failed + " file(s) failed. Tap download to retry." : job.stop ? "Download stopped" : "Saved for offline use 🙏");
    refresh();
  }

  function warnDelete(size, onYes) {
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:24px";
    ov.innerHTML =
      '<div role="alertdialog" style="max-width:320px;width:100%;background:#0d1328;border:1px solid rgba(255,110,110,0.6);border-radius:16px;padding:18px;color:#fff;font-size:14px;line-height:1.5;text-align:center">' +
      '<div style="font-size:30px">⚠️</div><div style="font-weight:700;font-size:16px;margin:4px 0">Delete downloaded audio?</div>' +
      '<div style="opacity:0.8">' + size + ' MB will be removed. It will not play offline until you download it again.</div>' +
      '<div style="display:flex;gap:10px;margin-top:14px">' +
      '<button type="button" data-n style="flex:1;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,0.3);background:transparent;color:#fff;font-weight:700">Keep</button>' +
      '<button type="button" data-y style="flex:1;height:40px;border-radius:10px;border:0;background:#d94141;color:#fff;font-weight:700">Delete</button></div></div>';
    ov.onclick = (e) => {
      e.stopPropagation();
      if (e.target.closest("[data-y]")) { ov.remove(); onYes(); }
      else if (e.target === ov || e.target.closest("[data-n]")) ov.remove();
    };
    document.body.appendChild(ov);
  }

  function remove(list) {
    if (busy) { toast("Wait for the download to finish"); return; }
    const got = list.filter((k) => have[k]);
    if (!got.length) return;
    warnDelete(mb(got), async () => {
      for (const k of got) {
        await FS.deleteFile({ directory: "DATA", path: "offline/" + k }).catch(() => {});
        delete have[k];
      }
      save(); refresh(); toast("Deleted");
    });
  }

  // Draw one control: download / progress / downloaded + delete
  function paint(box) {
    const list = box._list, label = box._label, wide = box._wide;
    box.textContent = "";
    const mk = (text, fn) => {
      const b = document.createElement(fn ? "button" : "span");
      if (fn) b.type = "button";
      b.textContent = text;
      b.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:32px;padding:0 9px;border-radius:9px;border:1px solid rgba(126,200,255,0.4);background:rgba(126,200,255,0.12);color:#7ec8ff;font-size:12px;font-weight:700;white-space:nowrap";
      b.onclick = (e) => { e.stopPropagation(); e.preventDefault(); if (fn) fn(); };
      box.appendChild(b);
      return b;
    };
    const full = list.every((k) => have[k]);
    const active = busy && !full && list.some((k) => busy.list.indexOf(k) >= 0);
    if (active) {
      const p = pct(busy);
      const bar = mk((wide ? "Downloading " : "") + p + "%" + (wide ? " · " + busy.done + "/" + busy.total : ""));
      bar.style.minWidth = wide ? "170px" : "52px";
      bar.style.background = "linear-gradient(90deg,rgba(126,200,255,0.45) " + p + "%,rgba(126,200,255,0.08) " + p + "%)";
      bar.style.color = "#fff";
      mk("✕", () => { if (busy) { busy.stop = true; toast("Stopping after this file"); } });
      return;
    }
    const some = list.some((k) => have[k]);
    if (full) mk("✅" + (wide ? " Downloaded · " + mb(list) + " MB" : ""));
    else mk("⬇" + (label ? " " + label : wide ? " Download · " + mb(list.filter((k) => !have[k])) + " MB" : ""), () => download(list));
    if (some) mk("🗑" + (wide ? " Delete" : ""), () => remove(list));
  }
  const refresh = () => document.querySelectorAll(".rj-off").forEach(paint);

  function buttons(list, label, wide) {
    const box = document.createElement("span");
    box.className = "rj-off";
    box.style.cssText = "display:inline-flex;gap:6px;flex-shrink:0;text-transform:none;letter-spacing:0";
    box.onclick = (e) => e.stopPropagation();
    box._list = list; box._label = label; box._wide = wide;
    paint(box);
    return box;
  }

  function decorate() {
    const root_ = document.getElementById("stList");
    if (!root_) return;
    root_.querySelectorAll(".rj-off").forEach((x) => x.remove());
    root_.querySelectorAll(".st-section-head").forEach((h) => {
      if (!/স্তোত্র|स्तोत्र/.test(h.textContent) || h.textContent.indexOf("🪔") < 0) return;
      h.style.display = "flex"; h.style.justifyContent = "space-between"; h.style.alignItems = "center";
      h.appendChild(buttons(ALL, "Offline available download"));
    });
    root_.querySelectorAll("[data-sgroup]").forEach((t) => {
      const list = filesFor(_stFolderItems(t.dataset.sgroup).map((x) => x.id));
      if (list.length) t.insertBefore(buttons(list), t.querySelector(".st-folder-tile-arrow"));
    });
    root_.querySelectorAll("[data-stids]").forEach((c) => {
      const list = filesFor(c.dataset.stids.split(","));
      if (!list.length) return;
      const row = buttons(list, "", true);
      row.style.display = "flex"; row.style.justifyContent = "flex-start"; row.style.marginTop = "8px";
      c.appendChild(row);
    });
  }

  const render = window.renderSt;
  window.renderSt = function () { const r = render.apply(this, arguments); decorate(); return r; };
  setTimeout(decorate, 1500);
})();
