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
  const ALL = Object.keys(FILES);
  const filesFor = (ids) => ALL.filter((k) => ids.indexOf(idOf(k)) >= 0);
  const mb = (list) => Math.ceil(list.reduce((s, k) => s + FILES[k], 0) / 1048576);

  async function download(list) {
    const todo = list.filter((k) => !have[k]);
    if (busy) { if (confirm("Stop the current download?")) busy.stop = true; return; }
    if (!todo.length || !confirm("Download " + mb(todo) + " MB for offline use? Keep the app open.")) return;
    const job = (busy = { done: 0, total: todo.length, stop: false });
    let failed = 0;
    for (const k of todo) {
      if (job.stop) break;
      try {
        const path = "offline/" + k;
        await FS.mkdir({ directory: "DATA", path: path.slice(0, path.lastIndexOf("/")), recursive: true }).catch(() => {});
        await FS.downloadFile({ url: BASE + encodeURI(k), directory: "DATA", path: path, recursive: true });
        const st = await FS.stat({ directory: "DATA", path: path });
        if (st.size !== FILES[k]) { await FS.deleteFile({ directory: "DATA", path: path }); throw new Error("size"); }
        have[k] = 1; save();
      } catch (e) { failed++; console.warn("offline download failed", k, e); }
      job.done++;
      document.querySelectorAll(".rj-prog").forEach((b) => (b.textContent = job.done + "/" + job.total));
    }
    busy = null;
    toast(failed ? failed + " file(s) failed. Tap download to retry." : job.stop ? "Download stopped" : "Saved for offline use 🙏");
    renderSt();
  }

  async function remove(list) {
    if (busy) { toast("Wait for the download to finish"); return; }
    const got = list.filter((k) => have[k]);
    if (!got.length || !confirm("Delete " + mb(got) + " MB of saved audio?")) return;
    for (const k of got) {
      await FS.deleteFile({ directory: "DATA", path: "offline/" + k }).catch(() => {});
      delete have[k];
    }
    save(); renderSt();
  }

  function buttons(list, label) {
    const box = document.createElement("span");
    box.className = "rj-off";
    box.style.cssText = "display:inline-flex;gap:6px;flex-shrink:0;text-transform:none;letter-spacing:0";
    const mk = (text, fn) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = text;
      b.style.cssText = "min-width:34px;height:32px;padding:0 9px;border-radius:9px;border:1px solid rgba(126,200,255,0.4);background:rgba(126,200,255,0.12);color:#7ec8ff;font-size:12px;font-weight:700;cursor:pointer";
      b.onclick = (e) => { e.stopPropagation(); e.preventDefault(); fn(); };
      box.appendChild(b);
      return b;
    };
    const full = list.every((k) => have[k]);
    const b = mk(full ? "✅" + (label ? " Available offline" : "") : "⬇" + (label ? " " + label : ""), () => download(list));
    if (busy && !full) b.className = "rj-prog";
    if (list.some((k) => have[k])) mk("🗑", () => remove(list));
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
      const row = buttons(list);
      row.style.display = "flex"; row.style.justifyContent = "flex-end"; row.style.marginTop = "8px";
      c.appendChild(row);
    });
  }

  const render = window.renderSt;
  window.renderSt = function () { const r = render.apply(this, arguments); decorate(); return r; };
  setTimeout(decorate, 1500);
})();
