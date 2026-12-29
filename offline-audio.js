// Offline audio downloads (Capacitor native + Web/PWA Cache API fallback). Needs audio-manifest.js.
(function () {
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const FS = isNative && Cap.Plugins ? Cap.Plugins.Filesystem : null;
  const FILES = window.RJ_AUDIO || {};
  if (!Object.keys(FILES).length) return;
  const hasCacheAPI = typeof window.caches !== "undefined" && typeof window.fetch === "function";
  const useNativeFS = !!(isNative && FS && typeof FS.downloadFile === "function");
  if (!useNativeFS && !hasCacheAPI) return;

  const CACHE_NAME = "rj-audio-offline-v1";
  const BASE = (typeof RJAP_PWA_URL === "string" ? RJAP_PWA_URL : "https://radharadharadha.vercel.app/").replace(/\/$/, "") + "/";
  let have = {};
  try { have = JSON.parse(localStorage.getItem("rj_off") || "{}"); } catch (_e) { have = {}; }
  let root = localStorage.getItem("rj_off_root") || "", busy = null;
  const save = () => { try { localStorage.setItem("rj_off", JSON.stringify(have)); } catch (_e) {} };
  if (useNativeFS && FS.getUri) {
    FS.getUri({ directory: "DATA", path: "offline" })
      .then((r) => { root = r.uri; localStorage.setItem("rj_off_root", root); })
      .catch(() => {});
  }

  // Play the saved copy whenever one exists (native Capacitor path)
  if (useNativeFS && Cap.convertFileSrc) {
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
    if (d && d.set) {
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
    }
  }

  // Inject cohesive styles once
  function ensureStyles() {
    if (document.getElementById("rj-off-css")) return;
    const st = document.createElement("style");
    st.id = "rj-off-css";
    st.textContent =
      ".rj-off{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;text-transform:none;letter-spacing:0;z-index:2}" +
      ".rj-off-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:34px;height:32px;padding:0 10px;border-radius:10px;" +
      "border:1px solid rgba(245,209,122,0.42);background:linear-gradient(135deg,rgba(25,35,68,0.92),rgba(13,19,40,0.95));" +
      "color:#ffe7a0;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer;line-height:1;" +
      "box-shadow:0 2px 8px rgba(0,0,0,0.28);transition:transform .14s ease,border-color .14s ease,background .14s ease}" +
      ".rj-off-btn:active{transform:scale(0.95)}" +
      ".rj-off-btn.is-head{height:34px;padding:0 12px;border-radius:999px;font-size:14px;letter-spacing:1px;" +
      "border-color:rgba(245,209,122,0.55);background:linear-gradient(135deg,rgba(36,48,88,0.95),rgba(16,23,46,0.98));" +
      "box-shadow:0 3px 12px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,235,160,0.2)}" +
      ".rj-off-btn.is-del{border-color:rgba(255,120,120,0.42);background:rgba(120,28,36,0.32);color:#ffb3b3;padding:0 9px}" +
      ".rj-off-btn.is-done{border-color:rgba(110,224,158,0.5);background:rgba(24,84,52,0.45);color:#a7f3c8;cursor:default}" +
      ".rj-off-btn.is-stop{border-color:rgba(255,140,140,0.45);background:rgba(90,26,32,0.45);color:#ffd2d2;min-width:30px;padding:0 8px}" +
      ".rj-off-modal-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(5,8,20,0.74);" +
      "backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:22px;animation:rjOffFade .18s ease}" +
      "@keyframes rjOffFade{from{opacity:0}to{opacity:1}}" +
      "@keyframes rjOffPop{from{opacity:0;transform:translateY(10px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}" +
      ".rj-off-card{max-width:348px;width:100%;box-sizing:border-box;position:relative;overflow:hidden;" +
      "background:linear-gradient(165deg,#172042 0%,#0d1328 55%,#090d1c 100%);" +
      "border:1px solid rgba(245,209,122,0.42);border-radius:22px;padding:22px 20px 18px;color:#f7f2e7;" +
      "box-shadow:0 22px 60px rgba(0,0,0,0.65),inset 0 1px 0 rgba(255,236,170,0.22);text-align:center;" +
      "font-family:\"Hind Siliguri\",system-ui,-apple-system,sans-serif;animation:rjOffPop .22s cubic-bezier(.2,.9,.3,1)}" +
      ".rj-off-card.is-danger{border-color:rgba(255,115,115,0.48);box-shadow:0 22px 60px rgba(0,0,0,0.65),inset 0 1px 0 rgba(255,160,160,0.18)}" +
      ".rj-off-badge{width:58px;height:58px;margin:0 auto 12px;border-radius:18px;display:flex;align-items:center;justify-content:center;" +
      "font-size:26px;letter-spacing:1px;background:radial-gradient(circle at 30% 25%,rgba(255,226,122,0.28),rgba(230,149,0,0.12));" +
      "border:1px solid rgba(245,209,122,0.48);box-shadow:0 6px 20px rgba(245,190,70,0.22)}" +
      ".rj-off-badge.is-danger{background:radial-gradient(circle at 30% 25%,rgba(255,120,120,0.28),rgba(180,40,40,0.14));" +
      "border-color:rgba(255,115,115,0.48);box-shadow:0 6px 20px rgba(217,65,65,0.22)}" +
      ".rj-off-title{font-size:18px;font-weight:700;line-height:1.3;color:#ffe69b;margin:0 0 6px;letter-spacing:0.2px}" +
      ".rj-off-card.is-danger .rj-off-title{color:#ffb4b4}" +
      ".rj-off-sub{font-size:13px;line-height:1.5;color:rgba(240,235,225,0.78);margin:0 0 16px}" +
      ".rj-off-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}" +
      ".rj-off-stat{padding:10px 8px;border-radius:14px;background:rgba(255,255,255,0.045);" +
      "border:1px solid rgba(245,209,122,0.2);display:flex;flex-direction:column;gap:2px}" +
      ".rj-off-stat-k{font-size:10.5px;text-transform:uppercase;letter-spacing:0.9px;color:rgba(255,226,130,0.68);font-weight:600}" +
      ".rj-off-stat-v{font-size:17px;font-weight:700;color:#fff}" +
      ".rj-off-note{font-size:11.5px;line-height:1.45;color:rgba(255,228,150,0.78);background:rgba(245,209,122,0.08);" +
      "border:1px solid rgba(245,209,122,0.18);border-radius:11px;padding:7px 10px;margin:0 0 16px}" +
      ".rj-off-saved{font-size:11.5px;color:#9ff0c1;background:rgba(46,158,95,0.16);border:1px solid rgba(110,224,158,0.28);" +
      "border-radius:999px;display:inline-block;padding:3px 10px;margin:-4px 0 12px;font-weight:600}" +
      ".rj-off-actions{display:flex;gap:10px}" +
      ".rj-off-actions button{flex:1;height:42px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;border:0;transition:transform .12s ease,opacity .12s ease}" +
      ".rj-off-actions button:active{transform:scale(0.97)}" +
      ".rj-off-cancel{background:rgba(255,255,255,0.07)!important;border:1px solid rgba(255,255,255,0.22)!important;color:rgba(255,255,255,0.88)!important}" +
      ".rj-off-go{background:linear-gradient(135deg,#ffe27a 0%,#ffc107 55%,#e69500 100%)!important;color:#2a1a00!important;box-shadow:0 4px 16px rgba(255,193,7,0.3)}" +
      ".rj-off-danger-go{background:linear-gradient(135deg,#ff6b6b 0%,#d94141 100%)!important;color:#fff!important;box-shadow:0 4px 16px rgba(217,65,65,0.32)}" +
      ".st-caps-grid>.st-folder-tile .rj-off{position:relative;margin-left:auto}" +
      ".st-caps-grid>.st-folder-tile .rj-off-btn{height:28px;min-width:28px;padding:0 7px;font-size:11px;border-radius:999px}" +
      ".rj-off.is-corner{position:absolute;top:8px;left:8px;margin:0;gap:5px;z-index:5}" +
      ".rj-off.is-corner .rj-off-btn{height:28px;min-width:28px;padding:0 7px;font-size:12px;border-radius:999px;letter-spacing:0}" +
      ".rj-off.is-corner .rj-off-btn.is-done{cursor:pointer}" +
      ".rj-off.is-bottom-mid{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);margin:0;gap:5px;z-index:5}" +
      ".rj-off.is-bottom-mid .rj-off-btn{height:28px;min-width:28px;padding:0 9px;font-size:12px;border-radius:999px;letter-spacing:0}" +
      ".rj-off-btn.is-done{cursor:pointer}" +
      ".rj-off-card.is-hub{max-width:410px;padding:18px 16px 14px;text-align:left}" +
      ".rj-off-hub-head{text-align:center;margin-bottom:12px}" +
      ".rj-off-hub-head .rj-off-badge{width:48px;height:48px;font-size:21px;margin-bottom:8px;border-radius:15px}" +
      ".rj-off-hub-head .rj-off-title{font-size:17px;margin-bottom:3px}" +
      ".rj-off-hub-head .rj-off-sub{font-size:12px;margin-bottom:0}" +
      ".rj-off-allbox{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;margin-bottom:12px;" +
      "border-radius:15px;background:linear-gradient(135deg,rgba(255,215,90,0.14),rgba(230,149,0,0.06));" +
      "border:1px solid rgba(245,209,122,0.4)}" +
      ".rj-off-allbox-info{min-width:0;flex:1}" +
      ".rj-off-allbox-t{font-size:14px;font-weight:700;color:#ffe69b;line-height:1.25}" +
      ".rj-off-allbox-m{font-size:11.5px;color:rgba(240,235,225,0.75);margin-top:2px}" +
      ".rj-off-allbtn{flex-shrink:0;height:36px;padding:0 13px;border-radius:11px;border:0;font-size:12.5px;font-weight:700;cursor:pointer;" +
      "background:linear-gradient(135deg,#ffe27a 0%,#ffc107 55%,#e69500 100%);color:#2a1a00;box-shadow:0 3px 12px rgba(255,193,7,0.28)}" +
      ".rj-off-allbtn.is-done{background:rgba(24,84,52,0.55);border:1px solid rgba(110,224,158,0.45);color:#a7f3c8;box-shadow:none}" +
      ".rj-off-sec-lbl{font-size:10.5px;font-weight:700;letter-spacing:0.9px;text-transform:uppercase;color:rgba(255,226,130,0.65);margin:0 2px 7px}" +
      ".rj-off-list{max-height:46vh;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding-right:2px;margin-bottom:12px}" +
      ".rj-off-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border-radius:13px;" +
      "background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09)}" +
      ".rj-off-row-info{min-width:0;flex:1}" +
      ".rj-off-row-t{font-size:13px;font-weight:600;color:#f7f2e7;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".rj-off-row-m{font-size:11px;color:rgba(240,235,225,0.65);margin-top:2px}" +
      ".rj-off-row-m .ok{color:#9ff0c1;font-weight:600}" +
      ".rj-off-row-acts{display:inline-flex;align-items:center;gap:5px;flex-shrink:0}" +
      ".rj-off-row-acts .rj-off-btn{height:30px;min-width:30px;padding:0 8px;font-size:12px;border-radius:9px}";
    document.head.appendChild(st);
  }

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
  const bytes = (list) => list.reduce((t, k) => t + (FILES[k] || 0), 0);
  const mb = (list) => Math.max(1, Math.ceil(bytes(list) / 1048576));
  const fmtSize = (list) => {
    const m = bytes(list) / 1048576;
    if (m < 1) return Math.max(1, Math.round(bytes(list) / 1024)) + " KB";
    if (m < 10) return m.toFixed(1) + " MB";
    return Math.round(m) + " MB";
  };

  let now = { url: "", bytes: 0 };   // file being downloaded right now
  if (useNativeFS && FS.addListener) {
    FS.addListener("progress", (p) => {
      if (busy && p.url === now.url) { now.bytes = p.bytes || 0; refresh(); }
    });
  }
  const pct = (job) => Math.min(99, Math.floor(((job.got + Math.min(now.bytes, job.size)) / Math.max(1, job.all)) * 100));

  function openModal(opts) {
    ensureStyles();
    const ov = document.createElement("div");
    ov.className = "rj-off-modal-ov";
    const card = document.createElement("div");
    card.className = "rj-off-card" + (opts.danger ? " is-danger" : "");
    card.setAttribute("role", opts.danger ? "alertdialog" : "dialog");
    card.setAttribute("aria-modal", "true");
    card.innerHTML =
      '<div class="rj-off-badge' + (opts.danger ? " is-danger" : "") + '">' + opts.icon + "</div>" +
      '<div class="rj-off-title">' + opts.title + "</div>" +
      (opts.savedText ? '<div class="rj-off-saved">' + opts.savedText + "</div>" : "") +
      '<div class="rj-off-sub">' + opts.sub + "</div>" +
      (opts.statsHtml || "") +
      (opts.note ? '<div class="rj-off-note">' + opts.note + "</div>" : "") +
      '<div class="rj-off-actions">' +
      (opts.cancelText ? '<button type="button" class="rj-off-cancel" data-n>' + opts.cancelText + "</button>" : "") +
      (opts.confirmText ? '<button type="button" class="' + (opts.danger ? "rj-off-danger-go" : "rj-off-go") + '" data-y>' + opts.confirmText + "</button>" : "") +
      "</div>";
    ov.appendChild(card);

    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    const close = () => {
      document.removeEventListener("keydown", onKey);
      ov.remove();
    };
    document.addEventListener("keydown", onKey);
    ov.onclick = (e) => {
      e.stopPropagation();
      if (e.target.closest("[data-y]")) { close(); opts.onConfirm(); }
      else if (e.target === ov || e.target.closest("[data-n]")) close();
    };
    document.body.appendChild(ov);
  }

  function confirmDownload(todo, totalCount, onYes) {
    const savedCount = totalCount - todo.length;
    openModal({
      icon: "🎵⬇️",
      title: "Offline available download",
      savedText: savedCount > 0 ? "✓ " + savedCount + " already saved offline" : "",
      sub: "Download audio files to listen smoothly without internet.",
      statsHtml:
        '<div class="rj-off-stats">' +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Size</span><span class="rj-off-stat-v">' + fmtSize(todo) + "</span></div>" +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Audio Files</span><span class="rj-off-stat-v">' + todo.length + "</span></div>" +
        "</div>",
      note: "Keep the app open while downloading.",
      cancelText: "Cancel",
      confirmText: "Download",
      onConfirm: onYes
    });
  }

  function warnDelete(got, onYes) {
    openModal({
      danger: true,
      icon: "🗑️",
      title: "Delete downloaded audio?",
      sub: "These files will be removed from offline storage until you download them again.",
      statsHtml:
        '<div class="rj-off-stats">' +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Free Up</span><span class="rj-off-stat-v">' + fmtSize(got) + "</span></div>" +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Audio Files</span><span class="rj-off-stat-v">' + got.length + "</span></div>" +
        "</div>",
      cancelText: "Keep",
      confirmText: "Delete",
      onConfirm: onYes
    });
  }

  function showDownloaded(list) {
    openModal({
      icon: "⬇️✅",
      title: "Saved for offline use",
      sub: "These audio files are downloaded and ready to play without internet.",
      statsHtml:
        '<div class="rj-off-stats">' +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Size</span><span class="rj-off-stat-v">' + fmtSize(list) + "</span></div>" +
        '<div class="rj-off-stat"><span class="rj-off-stat-k">Audio Files</span><span class="rj-off-stat-v">' + list.length + "</span></div>" +
        "</div>",
      cancelText: "Close",
      confirmText: "Delete",
      onConfirm: () => remove(list)
    });
  }

  function notify(msg) {
    try { if (typeof toast === "function") { toast(msg); return; } } catch (_e) {}
    console.log("[offline-audio]", msg);
  }

  async function startDownload(list) {
    if (busy) { notify("Another download is running. Stop it first."); return; }
    const todo = list.filter((k) => !have[k]);
    if (!todo.length) { notify("All audio files are already saved offline 🙏"); return; }
    const job = (busy = { list: list, done: 0, total: todo.length, got: 0, all: bytes(todo), size: 0, stop: false });
    refresh();
    let failed = 0;
    const cache = !useNativeFS && hasCacheAPI ? await caches.open(CACHE_NAME).catch(() => null) : null;
    for (const k of todo) {
      if (job.stop) break;
      try {
        const url = BASE + encodeURI(k);
        now = { url: url, bytes: 0 };
        job.size = FILES[k] || 0;
        if (useNativeFS) {
          const path = "offline/" + k;
          await FS.mkdir({ directory: "DATA", path: path.slice(0, path.lastIndexOf("/")), recursive: true }).catch(() => {});
          await FS.downloadFile({ url: now.url, directory: "DATA", path: path, recursive: true, progress: true });
          const st = await FS.stat({ directory: "DATA", path: path });
          if (FILES[k] && st.size !== FILES[k]) {
            await FS.deleteFile({ directory: "DATA", path: path });
            throw new Error("size");
          }
        } else if (cache) {
          const resp = await fetch(url, { mode: "cors" });
          if (!resp.ok) throw new Error("http " + resp.status);
          await cache.put(url, resp);
        } else {
          throw new Error("unavailable");
        }
        have[k] = 1; save();
      } catch (e) { failed++; console.warn("offline download failed", k, e); }
      job.done++; job.got += FILES[k] || 0; now.bytes = 0;
      refresh();
    }
    busy = null;
    notify(failed ? failed + " file(s) failed. Tap download to retry." : job.stop ? "Download stopped" : "Saved for offline use 🙏");
    refresh();
  }

  function collectSampradays() {
    const out = [];
    const root_ = document.getElementById("stList");
    if (!root_ || typeof _stFolderItems !== "function") return out;
    root_.querySelectorAll("[data-sgroup]").forEach((t) => {
      const key = t.dataset.sgroup;
      const list = filesFor(_stFolderItems(key).map((x) => x.id));
      if (!list.length) return;
      const titleEl = t.querySelector(".st-folder-tile-title");
      const title = titleEl ? titleEl.textContent.trim() : key;
      out.push({ key: key, title: title, list: list });
    });
    return out;
  }

  function openHubModal() {
    ensureStyles();
    const groups = collectSampradays();
    const ov = document.createElement("div");
    ov.className = "rj-off-modal-ov";
    const card = document.createElement("div");
    card.className = "rj-off-card is-hub";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");

    const close = () => {
      document.removeEventListener("keydown", onKey);
      ov.remove();
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);

    const head = document.createElement("div");
    head.className = "rj-off-hub-head";
    head.innerHTML =
      '<div class="rj-off-badge">🎵⬇️</div>' +
      '<div class="rj-off-title">Offline available download</div>' +
      '<div class="rj-off-sub">Download all stotrams or pick a specific sampraday.</div>';
    card.appendChild(head);

    // Download All box
    const todoAll = ALL.filter((k) => !have[k]);
    const savedAll = ALL.length - todoAll.length;
    const allBox = document.createElement("div");
    allBox.className = "rj-off-allbox";
    const allInfo = document.createElement("div");
    allInfo.className = "rj-off-allbox-info";
    allInfo.innerHTML =
      '<div class="rj-off-allbox-t">All Stotram Audio</div>' +
      '<div class="rj-off-allbox-m">' +
      (todoAll.length
        ? fmtSize(todoAll) + " · " + todoAll.length + " files" + (savedAll ? " · " + savedAll + " saved" : "")
        : "✓ All " + ALL.length + " files saved · " + fmtSize(ALL)) +
      "</div>";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "rj-off-allbtn" + (todoAll.length ? "" : " is-done");
    allBtn.textContent = todoAll.length ? "Download All" : "⬇️✅";
    allBtn.onclick = () => {
      close();
      if (todoAll.length) startDownload(ALL);
      else showDownloaded(ALL);
    };
    allBox.appendChild(allInfo);
    allBox.appendChild(allBtn);
    card.appendChild(allBox);

    if (groups.length) {
      const lbl = document.createElement("div");
      lbl.className = "rj-off-sec-lbl";
      lbl.textContent = "By Sampraday";
      card.appendChild(lbl);

      const listEl = document.createElement("div");
      listEl.className = "rj-off-list";
      groups.forEach((g) => {
        const todo = g.list.filter((k) => !have[k]);
        const saved = g.list.length - todo.length;
        const row = document.createElement("div");
        row.className = "rj-off-row";
        const info = document.createElement("div");
        info.className = "rj-off-row-info";
        const meta = todo.length
          ? fmtSize(todo) + " · " + todo.length + " files" + (saved ? ' · <span class="ok">' + saved + " saved</span>" : "")
          : '<span class="ok">✓ Saved · ' + fmtSize(g.list) + "</span>";
        info.innerHTML =
          '<div class="rj-off-row-t"></div>' +
          '<div class="rj-off-row-m">' + meta + "</div>";
        info.querySelector(".rj-off-row-t").textContent = g.title;

        const acts = document.createElement("div");
        acts.className = "rj-off-row-acts";
        if (!todo.length) {
          const okBtn = document.createElement("button");
          okBtn.type = "button";
          okBtn.className = "rj-off-btn is-done";
          okBtn.textContent = "⬇️✅";
          okBtn.title = "Downloaded offline";
          okBtn.onclick = () => { close(); showDownloaded(g.list); };
          acts.appendChild(okBtn);
        } else {
          const dlBtn = document.createElement("button");
          dlBtn.type = "button";
          dlBtn.className = "rj-off-btn";
          dlBtn.textContent = "🎵⬇️";
          dlBtn.title = "Download " + g.title;
          dlBtn.onclick = () => { close(); startDownload(g.list); };
          acts.appendChild(dlBtn);
        }
        if (saved > 0) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "rj-off-btn is-del";
          delBtn.textContent = "🗑";
          delBtn.title = "Delete " + g.title;
          delBtn.onclick = () => { close(); remove(g.list); };
          acts.appendChild(delBtn);
        }
        row.appendChild(info);
        row.appendChild(acts);
        listEl.appendChild(row);
      });
      card.appendChild(listEl);
    }

    const actions = document.createElement("div");
    actions.className = "rj-off-actions";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "rj-off-cancel";
    closeBtn.textContent = "Close";
    closeBtn.onclick = close;
    actions.appendChild(closeBtn);
    card.appendChild(actions);

    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) close(); };
    document.body.appendChild(ov);
  }

  function download(list) {
    if (busy) { notify("Another download is running. Stop it first."); return; }
    const todo = list.filter((k) => !have[k]);
    if (!todo.length) { notify("All audio files are already saved offline 🙏"); return; }
    confirmDownload(todo, list.length, () => startDownload(list));
  }

  function remove(list) {
    if (busy) { notify("Wait for the download to finish"); return; }
    const got = list.filter((k) => have[k]);
    if (!got.length) return;
    warnDelete(got, async () => {
      const cache = !useNativeFS && hasCacheAPI ? await caches.open(CACHE_NAME).catch(() => null) : null;
      for (const k of got) {
        if (useNativeFS) {
          await FS.deleteFile({ directory: "DATA", path: "offline/" + k }).catch(() => {});
        } else if (cache) {
          await cache.delete(BASE + encodeURI(k)).catch(() => {});
        }
        delete have[k];
      }
      save(); refresh(); notify("Deleted");
    });
  }

  // Draw one control: download / progress / downloaded + delete
  function paint(box) {
    const list = box._list, isHead = box._isHead, wide = box._wide;
    box.textContent = "";
    const mk = (text, extraCls, fn, aria) => {
      const b = document.createElement(fn ? "button" : "span");
      if (fn) b.type = "button";
      b.className = "rj-off-btn" + (extraCls ? " " + extraCls : "");
      b.textContent = text;
      if (aria) { b.setAttribute("aria-label", aria); b.title = aria; }
      b.onclick = (e) => { e.stopPropagation(); e.preventDefault(); if (fn) fn(); };
      box.appendChild(b);
      return b;
    };
    const full = list.every((k) => have[k]);
    const active = busy && !full && list.some((k) => busy.list.indexOf(k) >= 0);
    if (active) {
      const p = pct(busy);
      const bar = mk(p + "%", isHead ? "is-head" : "");
      bar.style.minWidth = "44px";
      bar.style.background = "linear-gradient(90deg,rgba(245,209,122,0.45) " + p + "%,rgba(25,35,68,0.88) " + p + "%)";
      bar.style.color = "#fff";
      mk("✕", "is-stop", () => { if (busy) { busy.stop = true; notify("Stopping after this file"); } }, "Stop download");
      return;
    }
    const some = list.some((k) => have[k]);
    if (isHead) {
      mk(full ? "⬇️✅" : "🎵⬇️", (full ? "is-done " : "") + "is-head", () => openHubModal(), "Offline available download");
    } else if (full) {
      mk("⬇️✅", "is-done", () => showDownloaded(list), "Downloaded offline");
    } else {
      mk("🎵⬇️", "", () => download(list), "Offline available download");
    }
    if (some) mk("🗑", "is-del", () => remove(list), "Delete downloaded audio");
  }
  const refresh = () => document.querySelectorAll(".rj-off").forEach(paint);

  function buttons(list, isHead, wide) {
    ensureStyles();
    const box = document.createElement("span");
    box.className = "rj-off";
    box.onclick = (e) => e.stopPropagation();
    box._list = list; box._isHead = !!isHead; box._wide = !!wide;
    paint(box);
    return box;
  }

  function decorate() {
    ensureStyles();
    const root_ = document.getElementById("stList");
    if (!root_) return;
    root_.querySelectorAll(".rj-off").forEach((x) => x.remove());
    root_.querySelectorAll(".st-section-head").forEach((h) => {
      if (!/স্তোত্র|स्तोत्र/.test(h.textContent) || h.textContent.indexOf("🪔") < 0) return;
      h.style.display = "flex";
      h.style.justifyContent = "space-between";
      h.style.alignItems = "center";
      h.style.gap = "8px";
      h.appendChild(buttons(ALL, true, false));
    });
    root_.querySelectorAll("[data-stids]").forEach((c) => {
      const list = filesFor(c.dataset.stids.split(","));
      if (!list.length) return;
      if (getComputedStyle(c).position === "static") c.style.position = "relative";
      const row = buttons(list, false, false);
      const isGridCard = !!c.closest(".rv-pair");
      row.classList.add(isGridCard ? "is-corner" : "is-bottom-mid");
      c.appendChild(row);
    });
  }

  window.rjOfflineDecorate = decorate;
  if (typeof window.renderSt === "function") {
    const render = window.renderSt;
    window.renderSt = function () { const r = render.apply(this, arguments); decorate(); return r; };
  }
  setTimeout(decorate, 400);
  setTimeout(decorate, 1500);
})();
