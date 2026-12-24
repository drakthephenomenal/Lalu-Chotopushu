/* Srimad Bhagavatam (Bangla PDFs): skandha/chapter list, online reading, offline download.
   PDFs come from GitHub and are kept in their own cache, which app updates must not delete. */
(function () {
  'use strict';
  var INDEX = 'https://raw.githubusercontent.com/radhanamejapcounter-svg/mass-downloader/main/chapter-links.txt';
  // The other books sit in the Geeta folder of the same repo; the file number says which book.
  var GEETA = 'https://api.github.com/repos/radhanamejapcounter-svg/mass-downloader/contents/Geeta';
  var BOOKS = [
    { bn: 'শ্রীমদ্ভাগবতম্', hi: 'श्रीमद्भागवतम् (বাংলা)' },
    { bn: 'শ্রীমদ্ভগবদ্গীতা যথাযথ', hi: 'श्रीमद्भगवद्गीता यथारूप (বাংলা)', nums: [1, 21] },
    { bn: 'নামহট্ট পরিচয়', hi: 'नामहट्ट परिचय (বাংলা)', nums: [41, 42] },
    { bn: 'নিত্য প্রয়োজনীয় মন্ত্র', hi: 'नित्य आवश्यक मन्त्र (বাংলা)', nums: [43, 43] }
  ];
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var CACHE = 'bhagavatam-v1';
  var chapters = null, saved = new Set(), stack = [], root = null, job = null, pdfReady = null, cleanup = null;

  var T = {
    bn: { file: 'ডাউনলোড', whole: '⬇ সম্পূর্ণ বই ডাউনলোড', askBook: 'সম্পূর্ণ বইটি ডাউনলোড হবে। Wi-Fi ব্যবহার করা ভালো। শুরু করব?', marks: 'বুকমার্ক', page: 'পৃষ্ঠা', none: 'কোনো বুকমার্ক নেই', title: 'শ্রীমদ্ভাগবতম্', sub: 'স্কন্ধ ও অধ্যায় · অনলাইন ও অফলাইন পাঠ', open: 'খুলুন', sk: 'স্কন্ধ', all: '⬇ সম্পূর্ণ ভাগবত ডাউনলোড (প্রায় ১.৩ GB)', one: '⬇ এই স্কন্ধ ডাউনলোড', del: '🗑 ডাউনলোড মুছুন', stop: 'থামান', off: 'অফলাইনে আছে', load: 'লোড হচ্ছে…', err: 'লোড করা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', fail: 'টি ডাউনলোড হয়নি — আবার চাপুন', ask: 'প্রায় ১.৩ GB ডাউনলোড হবে। Wi-Fi ব্যবহার করা ভালো। শুরু করব?', askDel: 'ডাউনলোড করা ফাইল মুছবেন?', retry: 'আবার চেষ্টা' },
    hi: { file: 'डाउनलोड', whole: '⬇ पूरी पुस्तक डाउनलोड', askBook: 'पूरी पुस्तक डाउनलोड होगी। Wi-Fi बेहतर है। शुरू करें?', marks: 'बुकमार्क', page: 'पृष्ठ', none: 'कोई बुकमार्क नहीं', title: 'श्रीमद्भागवतम् (বাংলা)', sub: 'स्कन्ध एवं अध्याय · ऑनलाइन और ऑफ़लाइन पाठ', open: 'खोलें', sk: 'स्कन्ध', all: '⬇ सम्पूर्ण भागवत डाउनलोड (लगभग 1.3 GB)', one: '⬇ यह स्कन्ध डाउनलोड', del: '🗑 डाउनलोड हटाएँ', stop: 'रोकें', off: 'ऑफ़लाइन उपलब्ध', load: 'लोड हो रहा है…', err: 'लोड नहीं हुआ। इंटरनेट जाँचकर फिर कोशिश करें।', fail: ' डाउनलोड नहीं हुए — फिर दबाएँ', ask: 'लगभग 1.3 GB डाउनलोड होगा। Wi-Fi बेहतर है। शुरू करें?', askDel: 'डाउनलोड की गई फ़ाइलें हटाएँ?', retry: 'फिर कोशिश' }
  };
  // ── Notes: a local copy on the device, synced to users/{uid}/bhagavatamNotes ──
  var INK = 'https://bh.local/ink/', tool = '', color = '#d32f2f', penSeen = false;
  function uid() { try { return (fbUser && fbUser.uid) || ''; } catch (e) { return ''; } }
  function col(u) { try { return u && uid() === u && fbDb ? fbDb.collection('users').doc(u).collection('bhagavatamNotes') : null; } catch (e) { return null; } }
  async function localPut(who, id, rec) { await (await caches.open(CACHE)).put(INK + who + '/' + id, new Response(JSON.stringify(rec))); }
  async function localGet(who, id) { var r = await (await caches.open(CACHE)).match(INK + who + '/' + id); return r ? r.json() : null; }
  function notes(ch, changed) {
    var who = uid() || 'guest', pages = {}, queue = Promise.resolve();
    function push(n) {
      var rec = pages[n], c = col(who), id = ch.id + '_' + n;
      if (!c || !rec) return;
      var u = rec.u;
      c.doc(id).set({ ch: ch.id, s: rec.s, u: u }).then(function () {
        if (pages[n].u === u) { pages[n].d = false; return localPut(who, id, pages[n]); }
      }).catch(function () { say('Notes not synced — they are saved on this device'); });
    }
    return {
      get: function (n) { return pages[n] ? pages[n].s : []; },
      set: function (n, strokes) {
        var rec = pages[n] = { s: strokes, u: Date.now(), d: true };
        if (JSON.stringify(rec).length > 900000) say('This page is full of notes. Erase some.');
        queue = queue.then(function () { return localPut(who, ch.id + '_' + n, rec); }).then(function () { push(n); }).catch(function () { say('Could not save notes'); });
      },
      load: async function (count) {
        for (var n = 1; n <= count; n++) {
          var rec = await localGet(who, ch.id + '_' + n);
          if (!rec && who !== 'guest') {          // notes made before signing in move to this account
            rec = await localGet('guest', ch.id + '_' + n);
            if (rec) { rec.d = true; await localPut(who, ch.id + '_' + n, rec); await (await caches.open(CACHE)).delete(INK + 'guest/' + ch.id + '_' + n); }
          }
          if (rec && !pages[n]) pages[n] = rec;
        }
        changed();
        var c = col(who);
        if (!c) return;
        c.where('ch', '==', ch.id).get().then(function (snap) {
          snap.forEach(function (d) {
            var n = Number(d.id.split('_')[1]), v = d.data();
            if (!pages[n] || v.u > pages[n].u) { pages[n] = { s: v.s || [], u: v.u, d: false }; localPut(who, d.id, pages[n]); }
          });
          Object.keys(pages).forEach(function (n) { if (pages[n].d) push(Number(n)); });
          changed();
        }).catch(function () {});
      }
    };
  }

  // Bookmarks: one record per page. Removing keeps a "del" record so it syncs too.
  var marks = {}, marksOf = null;
  function marksCol(who) { try { return who && uid() === who && fbDb ? fbDb.collection('users').doc(who).collection('bhagavatamBookmarks') : null; } catch (e) { return null; } }
  function keepMarks() { return localPut(marksOf, 'bookmarks', marks).catch(function () { say('Could not save bookmark'); }); }
  function pushMark(k) { var c = marksCol(marksOf); if (c) c.doc(k).set(marks[k]).catch(function () {}); }
  async function loadMarks(changed) {
    var who = uid() || 'guest';
    if (who !== marksOf) {
      var mine = (await localGet(who, 'bookmarks')) || {};
      if (who !== 'guest') {
        var guest = await localGet('guest', 'bookmarks');
        if (guest) { mine = Object.assign(guest, mine); await (await caches.open(CACHE)).delete(INK + 'guest/bookmarks'); }
      }
      marks = mine; marksOf = who; await keepMarks();
    }
    var c = marksCol(who);
    if (c) c.get().then(function (snap) {
      var cloud = {};
      snap.forEach(function (d) { cloud[d.id] = d.data(); if (!marks[d.id] || cloud[d.id].u > marks[d.id].u) marks[d.id] = cloud[d.id]; });
      Object.keys(marks).forEach(function (k) { if (!cloud[k] || marks[k].u > cloud[k].u) pushMark(k); });
      keepMarks(); changed();
    }).catch(function () {});
  }
  function marked(ch, page) { var m = marks[ch.id + '_' + page]; return !!m && !m.del; }
  function setMark(ch, page, on) {
    var k = ch.id + '_' + page;
    marks[k] = { ch: ch.id, page: page, u: Date.now(), del: !on };
    keepMarks().then(function () { pushMark(k); });
  }
  function markList() {
    return Object.values(marks).filter(function (m) { return !m.del && chapters.some(function (c) { return c.id === m.ch; }); }).sort(function (a, b) { return a.ch - b.ch || a.page - b.page; });
  }
  function openChapter(ch) { go({ title: ch.name, chapter: ch, draw: function (b) { reader(b, ch); } }); }
  function bookmarks(body) {
    var list = markList();
    if (!list.length) body.appendChild(el('div', 'bh-info', t().none));
    list.forEach(function (m) {
      var ch = chapters.find(function (c) { return c.id === m.ch; });
      if (!ch) return;
      var row = el('div', 'bh-line');
      row.appendChild(btn('bh-row', ch.name + '  ·  ' + t().page + ' ' + m.page, function () {
        try { localStorage.setItem('bh-page:' + ch.url, m.page - 1); } catch (e) {}
        openChapter(ch);
      }));
      var x = btn('bh-dl', '✕', function () { setMark(ch, m.page, false); refresh(); });
      x.setAttribute('aria-label', 'Remove bookmark');
      row.appendChild(x); body.appendChild(row);
    });
  }

  // Points are stored as fractions of the page width, so notes stay put at any zoom.
  function paint(cv, strokes) {
    var g = cv.getContext('2d'), w = cv.width;
    g.clearRect(0, 0, cv.width, cv.height);
    strokes.forEach(function (s) {
      g.globalAlpha = s.t === 'h' ? 0.35 : 1;
      g.strokeStyle = s.c; g.lineCap = s.t === 'h' ? 'butt' : 'round'; g.lineJoin = 'round';
      g.lineWidth = w * (s.t === 'h' ? 0.028 : 0.004);
      g.beginPath(); g.moveTo(s.p[0] * w, s.p[1] * w);
      for (var i = 2; i < s.p.length; i += 2) g.lineTo(s.p[i] * w, s.p[i + 1] * w);
      if (s.p.length === 2) g.lineTo(s.p[0] * w + 0.1, s.p[1] * w);
      g.stroke();
    });
    g.globalAlpha = 1;
  }
  function near(s, x, y) {
    var p = s.p, r = s.t === 'h' ? 0.022 : 0.015;
    for (var i = 0; i < p.length; i += 2) {
      var ax = p[i], ay = p[i + 1], bx = i + 2 < p.length ? p[i + 2] : ax, by = i + 3 < p.length ? p[i + 3] : ay;
      var dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(x - ax - k * dx, y - ay - k * dy) < r) return true;
    }
    return false;
  }

  // Drawing and two-finger zoom on the reader.
  function gestures(body, store, history_) {
    var cur = null, tap = null, pinch = null, zoom = 1, lastPen = false;
    function at(e, box) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.width;
      if (body.classList.contains('bh-turned')) { x = 1 - x; y = r.height / r.width - y; }
      return [+x.toFixed(4), +y.toFixed(4)];
    }
    function repaint(box, extra) { var cv = box.querySelector('.bh-ink'); if (cv) paint(cv, store.get(+box.dataset.n).concat(extra ? [extra] : [])); }
    function change(n, next) { history_.redo.length = 0; history_.push([n, store.get(n)]); store.set(n, next); }
    function erase(e) {
      var n = +cur.box.dataset.n, p = at(e, cur.box), old = store.get(n);
      var next = old.filter(function (s) { return !near(s, p[0], p[1]); });
      if (next.length !== old.length) { change(n, next); repaint(cur.box); }
    }
    body.addEventListener('pointerdown', function (e) {
      lastPen = e.pointerType === 'pen';
      if (lastPen) penSeen = true;
      var box = e.target.closest('.bh-page');
      if (!tool || !box || cur || pinch || (e.pointerType === 'touch' && penSeen) || (e.pointerType === 'mouse' && e.button)) return;
      cur = { box: box, id: e.pointerId, s: tool === 'e' ? null : { t: tool, c: color, p: at(e, box) },
        x: e.clientX, y: e.clientY, time: e.timeStamp, far: 0, before: store.get(+box.dataset.n), depth: history_.length };
      if (tool === 'e') erase(e); else repaint(box, cur.s);
    });
    body.addEventListener('pointermove', function (e) {
      if (!cur || e.pointerId !== cur.id) return;
      cur.far = Math.max(cur.far, Math.hypot(e.clientX - cur.x, e.clientY - cur.y));
      if (!cur.s) return erase(e);
      if (cur.s.t === 'p') {
        var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
        (list.length ? list : [e]).forEach(function (ev) { cur.s.p.push.apply(cur.s.p, at(ev, cur.box)); });
      } else {                                       // underline and highlight stay straight
        cur.s.p = [cur.s.p[0], cur.s.p[1], at(e, cur.box)[0], cur.s.p[1]];
      }
      repaint(cur.box, cur.s);
    });
    function end(e) {
      if (!cur || e.pointerId !== cur.id) return;
      var done = cur; cur = null;
      // Two quick pencil taps in one spot switch between eraser and the last drawing tool.
      if (e.type === 'pointerup' && e.pointerType === 'pen' && done.far < 14 && e.timeStamp - done.time < 320) {
        if (tap && tap.box === done.box && done.time - tap.time < 550 && Math.hypot(done.x - tap.x, done.y - tap.y) < 36) {
          store.set(+tap.box.dataset.n, tap.before); history_.length = tap.depth;   // take back the first tap
          body.pick(tool === 'e' ? drawTool : 'e');
          tap = null; repaint(done.box);
          return;
        }
        tap = done;
      } else tap = null;
      if (done.s && e.type === 'pointerup') change(+done.box.dataset.n, store.get(+done.box.dataset.n).concat([done.s]));
      repaint(done.box);
    }
    body.addEventListener('pointerup', end);
    body.addEventListener('pointercancel', end);

    function span(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function setZoom(z, mx, my) {
      z = Math.max(1, Math.min(4, z));
      var r = body.getBoundingClientRect(), x = mx - r.left, y = my - r.top, k = z / zoom;
      var left = (body.scrollLeft + x) * k - x, top = (body.scrollTop + y) * k - y;
      zoom = z; body.style.setProperty('--bh-zoom', z * 100 + '%');
      body.scrollLeft = left; body.scrollTop = top;
    }
    body.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        if (cur) { var b = cur.box; cur = null; repaint(b); }
        pinch = { d: span(e.touches), z: zoom };
        return;
      }
      stopScroll(e);
    }, { passive: false });
    function stopScroll(e) {
      var stylus = e.changedTouches[0].touchType === 'stylus' || lastPen;
      if (tool && e.target.closest('.bh-page') && (stylus || !penSeen)) e.preventDefault();
    }
    body.addEventListener('touchmove', function (e) {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        setZoom(pinch.z * span(e.touches) / pinch.d, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      } else if (!pinch) stopScroll(e);
    }, { passive: false });
    function lift(e) {
      if (!pinch || e.touches.length) return;
      var changed = pinch.z !== zoom; pinch = null;
      if (changed && body.redraw) body.redraw();       // sharpen at the new size
    }
    body.addEventListener('touchend', lift);
    body.addEventListener('touchcancel', lift);
    body.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    return { repaintAll: function () { body.querySelectorAll('.bh-page').forEach(function (b) { if (!cur || cur.box !== b) repaint(b); }); }, repaint: repaint };
  }

  var drawTool = 'p';
  // Tool pictures: a barrel with its own tip; the chosen one stands up.
  function art(tip) {
    return '<svg viewBox="0 0 30 70" width="30" height="70" aria-hidden="true">' + tip + '</svg>';
  }
  var BARREL = '<path d="M7 34H23V70H7Z" fill="#2b2b2e" stroke="#6a6a70"/>';
  var ICONS = {
    '': art(BARREL + '<path d="M10 34V17a2.5 2.5 0 015 0V8a2.5 2.5 0 015 0v11l4-2c3 0 3 3 1 6l-5 11Z" fill="#f1d3b5" stroke="#8a6a50"/>'),
    p: art(BARREL + '<path d="M7 34L13 10H17L23 34Z" fill="#3a3a3e" stroke="#6a6a70"/><path d="M13 10L15 3L17 10Z" fill="currentColor"/><rect x="7" y="42" width="16" height="4" fill="currentColor"/>'),
    u: art(BARREL + '<path d="M9 34V22H21V34Z" fill="#3a3a3e" stroke="#6a6a70"/><rect x="12" y="14" width="6" height="8" fill="#55555a"/><rect x="14" y="4" width="2" height="10" fill="currentColor"/><rect x="7" y="46" width="16" height="9" fill="currentColor"/>'),
    h: art(BARREL + '<path d="M7 34L10 20H20L23 34Z" fill="#3a3a3e" stroke="#6a6a70"/><path d="M10 20V12L20 5V20Z" fill="currentColor"/><rect x="7" y="44" width="16" height="11" fill="currentColor"/>'),
    e: art(BARREL + '<path d="M7 34V14Q7 6 15 6T23 14V34Z" fill="#e8a19d" stroke="#b66"/><rect x="7" y="30" width="16" height="6" fill="#55555a"/>')
  };
  var drawTool = 'p';
  function arrow(d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function toolbar(store, undoList, g, body) {
    var bar = el('div', 'bh-tools');
    function pick(list, b) { list.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
    function step(from, to) {                          // undo and redo
      var last = from.pop(); if (!last) return;
      to.push([last[0], store.get(last[0])]); store.set(last[0], last[1]); g.repaintAll();
    }
    [['M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', 'Undo', function () { step(undoList, undoList.redo); }], ['M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3', 'Redo', function () { step(undoList.redo, undoList); }]].forEach(function (d) {
      var b = btn('bh-round', '', d[2]); b.innerHTML = arrow(d[0]); b.setAttribute('aria-label', d[1]); bar.appendChild(b);
    });
    var rack = el('div', 'bh-rack'); bar.appendChild(rack);
    var tools = [['', 'Scroll'], ['p', 'Write'], ['u', 'Underline'], ['h', 'Highlight'], ['e', 'Erase']].map(function (d) {
      var b = btn('bh-tool', '', function () { body.pick(d[0]); });
      b.innerHTML = ICONS[d[0]]; b.setAttribute('aria-label', d[1]); b.dataset.tool = d[0]; rack.appendChild(b); return b;
    });
    body.pick = function (name) {
      tool = name; if (name && name !== 'e') drawTool = name;
      pick(tools, tools.find(function (b) { return b.dataset.tool === name; }));
    };
    var grid = el('div', 'bh-colors'); bar.appendChild(grid);
    var colors = ['#111111', '#1565c0', '#2e7d32', '#f9a825', '#d32f2f', '#8e24aa'].map(function (c) {
      var b = btn('bh-color', '', function () { color = c; pick(colors, b); rack.style.color = c; });
      b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', 'Colour ' + c); grid.appendChild(b); return b;
    });
    pick(colors, colors.find(function (b) { return b.dataset.c === color; }));
    rack.style.color = color;
    body.pick(tool);
    if (!uid()) bar.appendChild(el('small', '', 'Sign in to sync notes'));
    root.insertBefore(bar, body);                       // below the title
  }

  function t() { try { return T[secLang('sv') === 'hi' ? 'hi' : 'bn']; } catch (e) { return T.bn; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }

  // Cache first; otherwise network, keeping a copy.
  async function cached(url) {
    var c = await caches.open(CACHE), hit = await c.match(url);
    if (hit) return hit;
    var res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await c.put(url, res.clone());
    return res;
  }

  function parse(text) {
    var lines = text.split(/\r?\n/).filter(Boolean), out = [];
    for (var i = 0; i + 1 < lines.length; i += 2) {
      var name = lines[i].replace(/^\d+ - /, '').replace(/\.pdf$/i, ''), m = name.match(/স্কন্ধ\s*(\d+)/);
      out.push({ id: parseInt(lines[i], 10) || i / 2 + 1, name: name, url: lines[i + 1], sk: m ? Number(m[1]) : 0 });
    }
    return out;
  }
  // GitHub file listing → chapters of one book. Ids start at 1000 so notes never clash with the Bhagavatam.
  function parseFolder(files, nums) {
    return files.map(function (f) {
      var m = f.name.match(/^(\d+)_(.*)\.pdf$/i);
      if (!m || +m[1] < nums[0] || +m[1] > nums[1]) return null;
      var name = m[2].replace(/^\d\s?(?=[\u0980-\u09FF])/, '').replace(/ _ /g, ' · ').replace(/_/g, ' ');
      return { id: 1000 + +m[1], name: name, url: f.download_url, sk: 0 };
    }).filter(Boolean).sort(function (a, b) { return a.id - b.id; });
  }
  // Newest listing when online, the saved one when offline.
  async function folder() {
    var c = await caches.open(CACHE);
    try {
      var res = await fetch(GEETA);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      await c.put(GEETA, res.clone());
      return res.json();
    } catch (e) {
      var hit = await c.match(GEETA);
      if (!hit) throw e;
      return hit.json();
    }
  }
  async function loadIndex(book) {
    if (!book.list) {
      var list = book.nums ? parseFolder(await folder(), book.nums) : parse(await (await cached(INDEX)).text());
      if (!list.length) throw new Error('empty list');
      book.list = list;
    }
    chapters = book.list;
    var keys = await (await caches.open(CACHE)).keys();
    saved = new Set(keys.map(function (r) { return r.url; }));
  }
  function has(ch) { return saved.has(new URL(ch.url).href); }

  function loadPdfJs() {
    if (pdfReady) return pdfReady;
    pdfReady = (async function () {
      async function blobUrl(file) {
        var text = await (await cached(PDFJS + file)).text();
        return URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
      }
      var lib = await blobUrl('pdf.min.js'), worker = await blobUrl('pdf.worker.min.js');
      if (!window.pdfjsLib) await new Promise(function (ok, no) {
        var s = document.createElement('script'); s.src = lib; s.onload = ok; s.onerror = no; document.head.appendChild(s);
      });
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker;
    })().catch(function (e) { pdfReady = null; throw e; });
    return pdfReady;
  }

  async function download(list) {
    if (job) return;
    var me = job = { done: 0, total: 0, failed: 0, stop: new AbortController() };
    var todo = list.filter(function (c) { return !has(c); });
    me.total = todo.length; refresh();
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      await loadPdfJs();                       // the reader must work offline too
      var cache = await caches.open(CACHE);
      for (var i = 0; i < todo.length && !me.stop.signal.aborted; i++) {
        try {
          var res = await fetch(todo[i].url, { signal: me.stop.signal });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          await cache.put(todo[i].url, res);
          saved.add(new URL(todo[i].url).href);
        } catch (e) {
          if (me.stop.signal.aborted) break;
          me.failed++;
          if (e.name === 'QuotaExceededError') { say('Storage full'); break; }
        }
        me.done++; refresh();
      }
    } catch (e) { say(t().err); }
    job = null;
    if (me.failed) say(me.failed + t().fail);
    refresh();
  }
  function say(msg) { if (window.toast) window.toast(msg); }
  async function remove(list) {
    if (job || !window.confirm(t().askDel)) return;
    var c = await caches.open(CACHE);
    for (var i = 0; i < list.length; i++) { await c.delete(list[i].url); saved.delete(new URL(list[i].url).href); }
    refresh();
  }

  function actions(body, list, label, confirmFirst) {
    var n = list.filter(has).length;
    if (job) {
      body.appendChild(el('div', 'bh-info', '⬇ ' + job.done + ' / ' + job.total));
      body.appendChild(btn('bh-act', t().stop, function () { job.stop.abort(); }));
      return;
    }
    body.appendChild(el('div', 'bh-info', t().off + ': ' + n + ' / ' + list.length));
    if (n < list.length) body.appendChild(btn('bh-act', label, function () { if (!confirmFirst || window.confirm(confirmFirst === true ? t().ask : confirmFirst)) download(list); }));
    if (n) body.appendChild(btn('bh-act', t().del, function () { remove(list); }));
  }

  function markRow(body) {
    body.appendChild(btn('bh-row', '🔖 ' + t().marks + '  (' + markList().length + ')', function () { go({ title: t().marks, draw: bookmarks }); }));
  }
  function skandhas(body) {
    markRow(body);
    actions(body, chapters, t().all, true);
    var groups = [...new Set(chapters.map(function (c) { return c.sk; }))].sort(function (a, b) { return a - b; });
    groups.forEach(function (sk) {
      var list = chapters.filter(function (c) { return c.sk === sk; });
      var name = sk ? t().sk + ' ' + sk : '—';
      var mark = list.every(has) ? ' ✓' : '';
      body.appendChild(btn('bh-row', name + mark + '  (' + list.length + ')', function () { go({ title: name, draw: function (b) { chapterList(b, list); } }); }));
    });
  }
  function chapterList(body, list, label, confirmFirst) {
    actions(body, list, label || t().one, confirmFirst);
    list.forEach(function (ch) {
      var row = el('div', 'bh-line');
      row.appendChild(btn('bh-row', ch.name, function () { openChapter(ch); }));
      var d = btn('bh-dl', has(ch) ? '✓' : '⬇', function () { if (!has(ch)) download([ch]); });
      d.setAttribute('aria-label', has(ch) ? t().off : t().file);
      row.appendChild(d); body.appendChild(row);
    });
  }

  function reader(body, ch) {
    var alive = true, doc = null, task = null, io = null, key = 'bh-page:' + ch.url;
    cleanup = function () { alive = false; if (io) io.disconnect(); if (task) task.destroy(); };
    var status = el('div', 'bh-info', t().load); body.appendChild(status);
    var undoList = [], g = null;
    var store = notes(ch, function () { if (alive && g) g.repaintAll(); });
    g = gestures(body, store, undoList);
    var here = 1;
    var mark = btn('bh-back', '🔖', function () { setMark(ch, here, !marked(ch, here)); showMark(); });
    mark.setAttribute('aria-label', 'Bookmark this page');
    function showMark() { var on = marked(ch, here); mark.classList.toggle('on', on); mark.setAttribute('aria-pressed', on); }
    undoList.redo = [];
    var turnKey = 'bh-turn:' + ch.url;                 // some scans are upside down
    var flipped = ch.id >= 1004 && ch.id <= 1006;       // Gita chapters 1-3 (files 04-06) are scanned upside down
    try { var chosen = localStorage.getItem(turnKey); if (chosen !== null) flipped = chosen === '1'; } catch (e) {}
    body.classList.toggle('bh-turned', flipped);
    var turn = btn('bh-back', '', function () {
      var on = body.classList.toggle('bh-turned');
      try { localStorage.setItem(turnKey, on ? '1' : '0'); } catch (e) {}
    });
    turn.innerHTML = arrow('M19 12a7 7 0 11-2.5-5.4M17 2v5h-5');
    turn.setAttribute('aria-label', 'Turn page upside down');
    root.firstChild.appendChild(turn);
    root.firstChild.appendChild(mark);
    toolbar(store, undoList, g, body);
    (async function () {
      await loadPdfJs();
      var c = await caches.open(CACHE), hit = await c.match(ch.url);
      var src = hit ? { data: await hit.arrayBuffer() } : { url: ch.url };
      src.isEvalSupported = false;
      if (!alive) return;
      task = window.pdfjsLib.getDocument(src);
      task.onProgress = function (p) { if (p.total) status.textContent = t().load + ' ' + Math.min(100, Math.round(p.loaded / p.total * 100)) + '%'; };
      doc = await task.promise;
      if (!alive) return;
      var v1 = (await doc.getPage(1)).getViewport({ scale: 1 }), pages = [];
      status.remove();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var box = en.target;
          box.dataset.on = en.isIntersecting ? '1' : '';
          if (!en.isIntersecting) { box.textContent = ''; return; }      // free memory
          draw(box).catch(function () {});
        });
      }, { root: body, rootMargin: '800px 0px' });
      async function draw(box) {
        var page = await doc.getPage(Number(box.dataset.n));
        if (!alive || !box.dataset.on || box.firstChild) return;
        var base = page.getViewport({ scale: 1 }), ratio = Math.min(window.devicePixelRatio || 1, 2);
        var vp = page.getViewport({ scale: Math.min(box.clientWidth * ratio, 2000) / base.width });
        var cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        box.style.aspectRatio = base.width + ' / ' + base.height;
        box.appendChild(cv);
        var ink = el('canvas', 'bh-ink'); ink.width = cv.width; ink.height = cv.height;
        box.appendChild(ink); g.repaint(box);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
      body.redraw = function () { pages.forEach(function (p) { io.unobserve(p); p.textContent = ''; io.observe(p); }); };
      for (var n = 1; n <= doc.numPages; n++) {
        var box = el('div', 'bh-page'); box.dataset.n = n; box.style.aspectRatio = v1.width + ' / ' + v1.height;
        body.appendChild(box); pages.push(box); io.observe(box);
      }
      store.load(doc.numPages).catch(function () { say('Could not open saved notes'); });
      var last = 0; try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      if (pages[last]) body.scrollTop = pages[last].offsetTop - body.offsetTop;
      here = pages[last] ? last + 1 : 1; showMark();
      body.onscroll = function () {
        var y = body.scrollTop + body.offsetTop + 40, i = 0;
        while (i + 1 < pages.length && pages[i + 1].offsetTop <= y) i++;
        here = i + 1; showMark();
        try { localStorage.setItem(key, i); } catch (e) {}
      };
    })().catch(function () {
      if (!alive) return;
      status.textContent = t().err;
      body.appendChild(btn('bh-act', t().retry, render));
    });
  }

  // Views form a stack mirrored in browser history, so the Android back button steps back.
  function go(view) { stack.push(view); history.pushState({ bh: stack.length }, ''); render(); }
  function refresh() { var v = stack[stack.length - 1]; if (v && !v.chapter) render(true); }
  function render(keepScroll) {
    if (cleanup) { cleanup(); cleanup = null; }
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'bh'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
    }
    var y = keepScroll === true && root.lastChild ? root.lastChild.scrollTop : 0;
    root.textContent = '';
    var head = el('div', 'bh-head'), body = el('div', 'bh-body');
    head.appendChild(btn('bh-back', '←', function () { history.back(); }));
    head.appendChild(el('span', '', view.title));
    root.appendChild(head); root.appendChild(body);
    view.draw(body);
    body.scrollTop = y;
  }
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.bh) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });

  var css = document.createElement('style');
  css.textContent = '#bh{position:fixed;inset:0;z-index:100000;background:#120d08;color:#ffe9b0;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);font-family:"Hind Siliguri",sans-serif}' +
    '.bh-head{display:flex;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #5a4314}.bh-head span{flex:1;font-weight:700}' +
    '.bh-back,.bh-dl{min-width:44px;height:44px;border-radius:10px;border:1px solid #8a6a1f;background:#2a1d0c;color:#ffd700;font-size:20px}' +
    '.bh-body{flex:1;overflow:auto;padding:10px}.bh-info{text-align:center;margin:8px}' +
    '.bh-act,.bh-row{width:100%;margin:5px 0;padding:13px;border-radius:12px;font:inherit;font-size:16px}' +
    '.bh-act{border:0;background:#e6a800;color:#1b1204;font-weight:700}.bh-row{border:1px solid #6b5119;background:#20170b;color:#ffe9b0;text-align:left}' +
    '.bh-line{display:flex;gap:8px;align-items:center}.bh-page{position:relative;width:var(--bh-zoom,100%);margin:0 auto 8px;background:#fff}.bh-page canvas{width:100%;display:block}.bh-page .bh-ink{position:absolute;left:0;top:0;height:100%}' +
    '.bh-body{touch-action:pan-x pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '.bh-tools{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;align-items:center;margin:4px 6px 6px;padding:0 8px;background:#1c1c1e;border:1px solid #3a3a3c;border-radius:28px;color:#eee}' +
    '.bh-rack{display:flex;gap:2px;height:66px;overflow:hidden}.bh-tool{width:34px;height:66px;padding:0;border:0;background:none;color:inherit;display:flex;justify-content:center;align-items:flex-start}' +
    '.bh-tool svg{transform:translateY(18px);transition:transform .18s}.bh-tool.on svg{transform:translateY(2px)}' +
    '.bh-round{width:34px;height:34px;padding:0;border:0;border-radius:50%;background:#3a3a3c;color:#fff;font-size:18px}' +
    '.bh-colors{display:grid;grid-template-columns:repeat(3,26px);gap:6px}.bh-color{width:26px;height:26px;padding:0;border-radius:50%;border:2px solid #555}.bh-color.on{border-color:#fff;box-shadow:0 0 0 2px #fff}' +
    '.bh-head .on{background:#e6a800}.bh-turned .bh-page{transform:rotate(180deg)}.bh-round,.bh-head button{display:flex;align-items:center;justify-content:center}';
  document.head.appendChild(css);

  window.Bhagavatam = {
    // The book cards shown at the top of the Brahma Madhva Gaudiya folder.
    card: function (list) {
      BOOKS.forEach(function (book) {
        var title = t() === T.hi ? book.hi : book.bn;
        var c = el('div', 'st-card');
        c.appendChild(el('div', 'st-name', title));
        c.appendChild(el('div', 'st-sub', book.nums ? t().sub.replace(/^.*?·\s*/, '') : t().sub));
        var row = el('div', 'st-row'); c.appendChild(row);
        row.appendChild(btn('st-open-btn', t().open, async function () {
          var b = this; b.disabled = true;
          try {
            await loadIndex(book); await loadMarks(refresh);
            go({ title: title, draw: !book.nums ? skandhas : function (body) { markRow(body); chapterList(body, book.list, t().whole, t().askBook); } });
          } catch (e) { say(t().err); }
          b.disabled = false;
        }));
        list.appendChild(c);
      });
    },
    _parse: parse
  };
})();
