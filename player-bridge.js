// One lock-screen / notification player for every audio source (Android app only).
(function () {
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  const P = Cap.Plugins.MediaKeepAlive;
  if (!P) return;
  const APP = "RadhaNaam SudhaRasam";
  let last = null, shown = false, sent = "", sentPos = 0, sentAt = 0, idleSince = 0;

  const num = (v) => (isFinite(v) && v > 0 ? v : 0);

  // Each source: is it playing / does it still exist, plus its controls.
  const chant = (get, title, pause) => ({
    alive: () => !!get(),
    playing: () => !!(get() && get().playing),
    info: () => ({ title: window._rjKATitle || title, subtitle: "Audio Chant" }),
    play: () => get().start(),
    pause: () => pause(get()),
  });
  const SOURCES = [
    { // stotram player
      alive: () => !!_hcjAudio,
      playing: () => !!_hcjPlaying,
      info: () => {
        const t = document.getElementById("lmTitle");
        const title = (t && t.textContent.trim()) || (last && last.title) || APP;
        return { title: title, subtitle: _hcjAudioIdx >= 0 && _verses.length > 1 ? (_hcjAudioIdx + 1) + " / " + _verses.length : APP,
          position: num(_hcjAudio.currentTime), duration: num(_hcjAudio.duration), canSkip: true, canSeek: true, file: fileOf(_hcjAudio.currentSrc) };
      },
      play: () => { if (!_hcjPlaying) _hcjTogglePlay(); },
      pause: () => { if (_hcjPlaying) _hcjPauseAudio(); },
      next: () => (_verses.length > 1 ? _hcjMSStep(1) : (_hcjAudio.currentTime += 10)),   // single track: skip 10 s
      prev: () => (_verses.length > 1 ? _hcjMSStep(-1) : (_hcjAudio.currentTime = Math.max(0, _hcjAudio.currentTime - 10))),
      seek: (s) => { _hcjAudio.currentTime = s; },
    },
    { // pad (Seva) player
      alive: () => !!(_sap && _sap.idx >= 0),
      playing: () => !!(_sap && (_sap.state === 1 || _sap.state === 3)),
      info: () => ({ title: _sap.tracks[_sap.idx].title || APP, subtitle: (_sap.idx + 1) + " / " + _sap.tracks.length,
        position: num(_sap.time), duration: num(_sap.dur), canSkip: true, canSeek: true }),
      play: () => { if (_sap.state !== 1) _sapToggle(_sap.idx); },
      pause: () => { if (_sap.state === 1 || _sap.state === 3) _sapToggle(_sap.idx); },
      next: () => { if (_sap.idx < _sap.tracks.length - 1) _sapPlay(_sap.idx + 1, true); },
      prev: () => { if (_sap.idx > 0) _sapPlay(_sap.idx - 1, true); },
      seek: (s) => { _sapCmd("seekTo", [s, true]); _sap.time = s; },
    },
    chant(() => window.AudioChant, "Radha Naam · Audio Chant", (a) => a.requestStop("")),
    chant(() => window.AudioChantM, "Naam · Audio Chant", (a) => a.requestStop("")),
    chant(() => window.AudioChant28, "28 Names · Audio Chant", (a) => a.stop()),
  ];

  const safe = (f, d) => { try { return f(); } catch (_e) { return d; } };

  function close() {
    last = null; sent = ""; idleSince = 0;
    if (shown) { shown = false; P.stop().catch(() => {}); }
  }

  function sync() {
    let src = SOURCES.find((s) => safe(s.playing, false));
    const playing = !!src;
    if (src) { last = { src: src }; idleSince = 0; }
    else if (last && safe(last.src.alive, false)) src = last.src;
    else return close();
    if (!playing) {
      idleSince = idleSince || Date.now();
      if (Date.now() - idleSince > 30 * 60 * 1000) return close();   // paused too long
    }
    const i = safe(src.info, null);
    if (!i) return close();
    last.title = i.title;
    const state = Object.assign({ position: 0, duration: 0, canSkip: false, canSeek: false }, i, { playing: playing });
    // Android moves the seek bar itself; only resend on a real change or a jump.
    const key = [state.title, state.subtitle, playing, Math.round(state.duration), state.canSkip, state.file].join("|");
    const expected = sentPos + (playing ? (Date.now() - sentAt) / 1000 : 0);
    if (key === sent && Math.abs(state.position - expected) < 2.5) return;
    sent = key; sentPos = state.position; sentAt = Date.now(); shown = true;
    P.start(state).catch(() => { sent = ""; });
  }

  // Packaged S&V audio for the home-screen widget: one entry per stotram and voice, listed in the
  // app's own order and titled by the app's own stName(), so it follows the selected language.
  let sentCat = "";
  const VOICE = { maharaj: "Maharaj Ji", ankit: "Ankit", shuvam: "Shuvam", harindu: "Harindu", alt: "Voice 2" };
  function catalog() {
    if (typeof App === "undefined" || !App.S || typeof STLIST === "undefined") return;
    const byPrefix = { "4veda/4veda": "ved4" };
    Object.keys(_AUDIO_STOTRAMS).forEach((id) => { const p = _AUDIO_STOTRAMS[id].prefix; if (p) byPrefix[p] = id; });
    const map = {};
    Object.keys(window.RJ_AUDIO || {}).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).forEach((k) => {
      const raw = window.rjAudioId(k), id = byPrefix[raw] || raw;
      const m = /_(ankit|shuvam|harindu|alt)(?=[_.])/.exec(k);
      const voice = /^audio\/(Hit caturashi ji|SMRSNJ)\//.test(k) ? "maharaj" : m ? m[1] : "";
      ((map[id] = map[id] || {})[voice] = map[id][voice] || []).push(k);
    });
    const head = secLang("sv") === "bn" ? "স্তোত্র" : "स्तोत्र";
    const S = App.S, sri = S.sriBranch === "ramanuj" ? "ru" : "rm";
    const sam = S.trahimamMode ? "shiv" : S.gaudiyaMode ? "bmg" : S.ramanandiMode ? sri : S.nimbarkMode ? "nb" : S.vallabhMode ? "vl"
      : { haridashi: "hd", nimbark: "nb", vallabh: "vl", gaudiya: "bmg", sri: sri }[S.sampraday] || "rv";
    const mine = new Set(_stFolderItems(sam).map((s) => s.id));
    const list = [];
    STLIST.forEach((st) => {   // anything that is not a stotram in the app (chant loops etc.) is left out
      Object.keys(map[st.id] || {}).sort().forEach((voice) => {
        const name = safe(() => stName(st), st.name);
        list.push({ sam: sam, mine: mine.has(st.id) || mine.has(st.parent), id: st.id, key: st.id + ":" + voice, name: name, head: head,
          title: name + (voice ? " (" + VOICE[voice] + ")" : ""), files: map[st.id][voice] });
      });
    });
    const json = JSON.stringify(list);
    if (list.length && json !== sentCat) {
      sentCat = json;
      P.catalog({ json: json }).catch(() => { sentCat = ""; });
    }
  }
  setTimeout(catalog, 4000);
  setInterval(() => safe(catalog), 5000);   // picks up a language change
  // path of the clip being played, so the widget can carry on if the app is closed
  const fileOf = (u) => decodeURIComponent(String(u || "").split("?")[0])
    .replace(/^.*\/offline\//, "").replace(/^https?:\/\/[^/]+\//, "");

  // The app's old start/stop hook now just refreshes the player.
  window._rjKeepAlive = () => setTimeout(sync, 300);
  setInterval(sync, 1000);

  P.addListener("mediaAction", (e) => {
    const s = last && last.src;
    if (!s) return;
    if (e.action === "stop") { safe(s.pause); shown = false; last = null; sent = ""; return; }
    if (e.action === "seek") safe(() => s.seek && s.seek(e.position));
    else safe(() => s[e.action] && s[e.action]());
    sent = "";
    setTimeout(sync, 300);
  });
})();
