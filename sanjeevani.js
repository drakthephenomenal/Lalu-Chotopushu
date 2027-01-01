/* সাধক-সঞ্জীবনী reading house. Text comes from sj-book.json, made from the bookmarked
   Word file. Rooms: তোরণ (entrance) → অধ্যায় (chapter hall) → পাঠকক্ষ (reading room). */
(function () {
  'use strict';
  var CACHE = 'bhagavatam-v1', VER = '?v=4';   // that cache survives app updates
  var stack = [], root = null, data = {}, index = null;
  var ICON = 'data:image/png;base64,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';
  function icon(size) { var i = el('img', 'sj-mark'); i.src = ICON; i.alt = ''; i.style.width = i.style.height = size + 'px'; return i; }

  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var en = function (s) { return String(s).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }); };
  var label = function (v) { return v.length > 1 ? bn(v[0]) + '–' + bn(v[v.length - 1]) : bn(v[0]); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function get(k, fallback) { try { var v = localStorage.getItem(slot(k)); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function put(k, v) { try { localStorage.setItem(slot(k), JSON.stringify(v)); } catch (e) {} }

  /* ── which book is open. The reading room, marks and search are shared; each book brings its own shelves. ── */
  var GITA = {
    pre: 'sj-', sync: 3100, home: function () { return home; }, favourites: function () { return favourites; },
    url: function () { return './sj-book.json' + VER; },
    order: function () { var o = ['front']; for (var n = 1; n <= 18; n++) o.push(chName(n)); o.push('back'); return o; },
    placeName: function (f, i, seg) {
      if (f === 'front' || f === 'back') return seg.name;
      var n = +f.slice(2);
      return seg.k === 'v' ? 'শ্লোক ' + bn(n) + '.' + label(seg.v) : 'অধ্যায় ' + bn(n) + (seg.k === 'end' ? ' · সমাপ্তি' : ' · প্রবেশিকা');
    },
    caption: function (f, seg) { return seg.k === 'v' ? index.chapters[+f.slice(2) - 1].name + (seg.p ? ' · পৃষ্ঠা ' + bn(seg.p) : '') : ''; },
    favKey: function (f, i) { return f.indexOf('ch') !== 0 || i < 1 ? null : +f.slice(2) + '/' + i; },
    favWord: 'শ্লোক'
  };
  var B = GITA, files = {};
  // Reading places, favourites and notes are kept per book; lamp, letter size and pen colour are shared.
  var slot = function (k) { return (/^(last|fav|seen)$|^notes-/.test(k) ? B.pre : 'sj-') + k; };
  async function load(name) {                               // each file is fetched once, then kept
    var url = B.url(name);
    if (!files[url]) files[url] = (async function () {
      var cache = null, res = null;
      try { cache = await caches.open(CACHE); res = await cache.match(url); } catch (e) {}
      if (!res) {
        res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        if (cache) cache.put(url, res.clone()).catch(function () {});   // opens without internet afterwards
      }
      return res.json();
    })();
    var got;
    try { got = await files[url]; } catch (e) { delete files[url]; throw e; }
    return (data[B.pre + name] = B === GITA ? got[name] : got);   // the Gita is one file; other books have one per part
  }
  var chName = function (n) { return 'ch' + String(n).padStart(2, '0'); };

  /* ── rooms and the Android back button ── */
  function go(view) { stack.push(view); history.pushState({ sj: stack.length }, ''); render(); }
  function swap(view) { stack[stack.length - 1] = view; render(); }        // next/previous shloka: no new history step
  function closeAll() {
    var depth = stack.length;
    stack.length = 0;
    render();
    if (depth > 0) { try { history.go(-depth); } catch (e) {} }
  }
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.sj) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });
  function theme() {
    if (!root) return;
    root.dataset.lamp = get('lamp', 'day');
    root.style.setProperty('--sj-size', get('size', 19) + 'px');
    root.dataset.hideShloka = get('hideShloka', false) ? '1' : '0';
    root.dataset.hideNum = get('hideNum', false) ? '1' : '0';
  }
  function render() {
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'sj'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
    }
    theme();
    root.dataset.sbScope = 'off';
    root.textContent = '';
    var head = el('div', 'sj-head'), body = el('div', 'sj-body'), page = el('div', 'sj-page');
    var back = btn('sj-icon', '←', function () { history.back(); }); back.setAttribute('aria-label', 'ফিরে যান');
    var lamp = btn('sj-icon', 'অ', function () { panel.hidden = !panel.hidden; }); lamp.setAttribute('aria-label', 'আলো ও অক্ষর');
    var panel = el('div', 'sj-panel'); panel.hidden = true;
    [['day', 'দিনের আলো'], ['sandal', 'চন্দন'], ['night', 'রাতের প্রদীপ']].forEach(function (l) {
      add(panel, btn('sj-lamp sj-lamp-' + l[0], l[1], function () { put('lamp', l[0]); theme(); }));
    });
    [['অ−', -1], ['অ+', 1]].forEach(function (s) {
      add(panel, btn('sj-lamp', s[0], function () { put('size', Math.max(15, Math.min(30, get('size', 19) + s[1]))); theme(); }));
    });

    var closeBtn = view.reading ? btn('sj-icon sj-close', '✕', closeAll) : null;
    if (closeBtn) closeBtn.setAttribute('aria-label', 'বন্ধ করুন');
    add(head, back, view.lead && view.lead(), el('span', 'sj-where', view.title), view.tool && view.tool(), lamp, closeBtn);
    add(body, page); add(root, head, panel, body);
    view.draw(page, body);
    back.focus({ preventScroll: true });
  }

  /* ── তোরণ: entrance ── */
  var home = { title: 'সাধক-সঞ্জীবনী', draw: function (page) {
    var arch = el('div', 'sj-arch sj-entrance');   // kept small so the chapters show on opening
    var words = el('div');
    add(words, el('div', 'sj-small', 'ওঁ ॥ শ্রীপরমাত্মনে নমঃ ॥'), el('h1', '', 'শ্রীমদ্ভগবদ্গীতা'), el('h2', '', 'সাধক-সঞ্জীবনী'), credit('sj-small sj-credit'));
    add(arch, icon(40), words, icon(40));
    add(page, arch);
    var last = get('last', null);
    if (last) add(page, btn('sj-seat', 'যেখানে থেমেছিলেন  ·  ' + last.name + '  →', function () { openPlace(last); }));
    else add(page, btn('sj-seat', 'প্রথম পাতা থেকে পাঠ শুরু করুন  →', function () { openPlace({ f: 'front', i: 0 }); }));

    var find = el('form', 'sj-find'), input = el('input'), note = el('div', 'sj-small');
    input.placeholder = 'শ্লোক (যেমন ২.৪৭) বা শব্দ'; input.setAttribute('aria-label', 'শ্লোক বা শব্দ খুঁজুন');
    var send = el('button', '', 'খুঁজুন'); send.type = 'submit';
    find.onsubmit = function (e) {
      e.preventDefault(); note.textContent = '';
      var q = input.value.trim(), m = en(q).match(/^(\d{1,2})\s*[.:\-\/ ]\s*(\d{1,2})$/);
      if (!m) { if (q.length > 1) go(search(q)); else note.textContent = 'অন্তত দুটি অক্ষর লিখুন'; return; }
      var c = index.chapters[m[1] - 1], at = c ? c.groups.findIndex(function (g) { return g.indexOf(+m[2]) >= 0; }) : -1;
      if (at < 0) note.textContent = 'এই শ্লোকটি নেই'; else openPlace({ f: chName(c.n), i: at + 1 });
    };
    add(find, input, send); add(page, find, note);
    var heart = btn('sj-round', 'প্রিয় শ্লোক 💙💛', function () { go(favourites); }); heart.setAttribute('aria-label', 'প্রিয় শ্লোক');
    var ribbon = btn('sj-round', '', function () { go(ribbons); }); ribbon.innerHTML = '<span>বুকমার্ক</span>' + window.RjUI.bookmarkIcon(); ribbon.setAttribute('aria-label', 'আমার চিহ্ন ও দাগানো পাতা');
    var sides = el('div', 'sj-sides'); add(sides, heart, ribbon); add(page, sides);

    var front = el('div', 'sj-capsules');                   // every front page, straight on the entrance
    var capsules = index.front.map(function (name, i) { return btn('sj-capsule', name, function () { openPlace({ f: 'front', i: i }); }); });
    capsules.slice(0, -2).forEach(function (b) { add(front, b); });
    add(page, el('h3', 'sj-rule', 'অধ্যায়ের আগে'), front);
    // The last two sit above chapters 1 and 3, leaving room for chapter 2's dome between them.
    var doors = el('div', 'sj-doors');
    capsules.slice(-2).forEach(function (b, i) { b.classList.add(i ? 'sj-flank-r' : 'sj-flank-l'); add(doors, b); });
    index.chapters.forEach(function (c) {
      var d = btn('sj-door', '', function () { go(hall(c)); });
      add(d, icon(20), el('b', '', bn(c.n)), el('span', '', c.name), el('small', '', bn(c.groups.reduce(function (s, g) { return s + g.length; }, 0)) + ' শ্লোক'));
      add(doors, d);
    });
    add(page, doors, el('h3', 'sj-rule', 'গ্রন্থের অন্যান্য কক্ষ'));
    // Auto-fit long Bengali chapter titles (e.g. রাজবিদ্যারাজগুহ্যযোগ, ক্ষেত্রক্ষেত্রজ্ঞবিভাগযোগ) onto one clean line
    requestAnimationFrame(function () {
      try {
        doors.querySelectorAll('.sj-door').forEach(function (card) {
          var sp = card.querySelector('span');
          if (!sp) return;
          var avail = card.clientWidth - 10;
          if (avail <= 0) return;
          var fs = parseFloat(getComputedStyle(sp).fontSize) || 12;
          while (sp.scrollWidth > avail && fs > 7.5) {
            fs -= 0.5;
            sp.style.fontSize = fs + 'px';
            sp.style.letterSpacing = '-0.35px';
          }
        });
      } catch (_e) {}
    });
    var ends = el('div', 'sj-three');                       // Arati left, Mahabharata middle, Gita-Mahatmya right
    index.back.forEach(function (name, i) { add(ends, btn('sj-capsule', name, function () { openPlace({ f: 'back', i: i }); })); });
    add(page, ends);
  } };

  // The commentator and Gurudev's recommendation; Gurudev's name is in gold.
  function credit(cls) {
    var line = el('div', cls, 'Commentary by স্বামী শ্রী রামসুখদাস জী মহারাজ (Recommended by ');
    add(line, el('span', 'sj-guru', 'পরম পূজ্য শ্রী হিত প্রেমানন্দ গোবিন্দ শরণ জী মহারাজ'), document.createTextNode(')'));
    return line;
  }

  // Favourite shlokas are kept on this device as "chapter/place".
  var favourites = { title: 'প্রিয় শ্লোক', draw: function (page) {
    var list = get('fav', []).map(function (k) { return k.split('/').map(Number); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    if (!list.length) add(page, el('p', 'sj-small', 'শ্লোক পড়ার সময় উপরের ＋ প্রিয় চাপলে শ্লোকটি এখানে থাকবে।'));
    list.forEach(function (at) {
      var c = index.chapters[at[0] - 1], line = el('div', 'sj-line');
      var row = btn('sj-row', 'শ্লোক ' + bn(c.n) + '.' + label(c.groups[at[1] - 1]), function () { openPlace({ f: chName(c.n), i: at[1] }); });
      var x = btn('sj-icon', '✕', function () { put('fav', get('fav', []).filter(function (k) { return k !== at.join('/'); })); render(); });
      x.setAttribute('aria-label', 'মুছুন'); add(line, row, x); add(page, line);
    });
  } };

  function hall(c) {
    return { title: 'অধ্যায় ' + bn(c.n), draw: function (page) {
      var top = el('div', 'sj-arch sj-gold');
      add(top, icon(70), el('div', 'sj-num', 'অধ্যায় ' + bn(c.n)), el('h2', '', c.name)); add(page, top);
      add(page, btn('sj-seat', 'অধ্যায়ের প্রবেশিকা পড়ুন  →', function () { openPlace({ f: chName(c.n), i: 0 }); }));
      var grid = el('div', 'sj-tiles'), seen = get('seen', {});
      c.groups.forEach(function (g, i) {
        var key = c.n + '/' + (i + 1);
        var tile = btn('sj-tile' + (seen[chName(c.n) + '/' + (i + 1)] ? ' seen' : '') + (get('fav', []).indexOf(key) >= 0 ? ' fav' : ''), label(g), function () { openPlace({ f: chName(c.n), i: i + 1 }); });
        add(grid, tile);
      });
      add(page, el('h3', 'sj-rule', 'শ্লোক'), grid);
    } };
  }

  function shelf(file, title) {
    return { title: title, draw: function (page) {
      index[file].forEach(function (name, i) { add(page, btn('sj-row', name, function () { openPlace({ f: file, i: i }); })); });
    } };
  }

  var placeOf = function (key) { var p = key.split('/'); return { f: p[0], i: +p[1] }; };
  var ribbons = { title: 'চিহ্ন ও দাগ', draw: function (page) {
    [['b:', 'চিহ্নিত পাতা', 'পাঠের সময় উপরের বুকমার্ক বোতাম চাপলে পাতাটি এখানে থাকবে।'], ['n:', 'দাগানো পাতা', 'নিচের সরঞ্জাম দিয়ে দাগ দিলে পাতাটি এখানে থাকবে।']].forEach(function (g) {
      var list = listed(g[0]);
      add(page, el('h3', 'sj-rule', g[1]));
      if (!list.length) add(page, el('p', 'sj-small', g[2]));
      list.forEach(function (key) {
        var at = placeOf(key), line = el('div', 'sj-line'), row = btn('sj-row', '…', function () { openPlace(at); });
        load(at.f).then(function (segs) { row.textContent = placeName(at.f, at.i, segs[at.i]); });
        var x = btn('sj-icon', '✕', function () {
          if (!window.confirm(g[0] === 'b:' ? 'এই চিহ্নটি মুছবেন?' : 'এই পাতার সব দাগ মুছবেন?')) return;
          save(g[0] + key, g[0] === 'b:' ? null : []); render();
        });
        x.setAttribute('aria-label', 'মুছুন'); add(line, row, x); add(page, line);
      });
    });
  } };

  /* ── marking: highlight, underline, pencil, eraser, bookmarks ──
     Marks are tied to the words (character positions), so they stay put when the letter size changes.
     Kept on the device; signed-in readers also sync to users/{uid}/bhagavatamNotes (ch 3100). */
  var owner = null, notes = {}, tool = '', color = get('color', '#f9a825'), penSeen = false;
  // ☝️ on: a finger draws. Off: a finger scrolls and only a stylus draws. Same saved choice as the old reader.
  var fingerChoice = null;
  try { var fc = localStorage.getItem('bh-finger'); if (fc !== null) fingerChoice = fc === '1'; } catch (e) {}
  function fingerDraws() { return fingerChoice !== null ? fingerChoice : !penSeen; }
  var COLORS = ['#f9a825', '#2e7d32', '#1565c0', '#d32f2f', '#8e24aa', '#111111'];
  function uid() { try { return (fbUser && fbUser.uid) || ''; } catch (e) { return ''; } }
  function cloud() { try { return owner && uid() === owner && fbDb ? fbDb.collection('users').doc(owner).collection('bhagavatamNotes') : null; } catch (e) { return null; } }
  function say(msg) { if (window.toast) window.toast(msg); }
  function keep() { try { localStorage.setItem(B.pre + 'notes-' + owner, JSON.stringify(notes)); } catch (e) { say('দাগ সংরক্ষণ করা গেল না — জায়গা ভরে গেছে'); } }
  function push(key) { var c = cloud(); if (c) c.doc(B.pre.replace('-', '_') + key.replace(/[\/:]/g, '_')).set({ ch: B.sync, k: key, v: notes[key].v, u: notes[key].u }).catch(function () {}); }
  function save(key, value) { notes[key] = { v: value, u: Date.now() }; keep(); push(key); }
  // Keys: "n:ch02/5" holds a page's strokes, "b:ch02/5" its bookmark.
  function loadNotes() {
    var who = uid() || 'guest';
    if (who !== owner) {
      var mine = get('notes-' + who, {});
      if (who !== 'guest') {                                    // notes made before signing in move to the account
        var guest = get('notes-guest', {});
        Object.keys(guest).forEach(function (k) { if (!mine[k] || guest[k].u > mine[k].u) mine[k] = guest[k]; });
        try { localStorage.removeItem(B.pre + 'notes-guest'); } catch (e) {}
      }
      owner = who; notes = mine; keep();
    }
    var c = cloud();
    if (c) c.where('ch', '==', B.sync).get().then(function (snap) {
      var far = {};
      snap.forEach(function (d) { var x = d.data(); far[x.k] = x.u; if (!notes[x.k] || x.u > notes[x.k].u) notes[x.k] = { v: x.v, u: x.u }; });
      Object.keys(notes).forEach(function (k) { if (!far[k] || notes[k].u > far[k]) push(k); });
      keep();
    }).catch(function () {});
  }
  var strokes = function (key) { return (notes['n:' + key] || {}).v || []; };
  var bookmark = function (key) { return (notes['b:' + key] || {}).v || null; };
  function listed(prefix) {
    return Object.keys(notes).filter(function (k) { var v = notes[k].v; return k.indexOf(prefix) === 0 && v && v.length !== 0; })
      .sort(function (a, b) { return notes[b].u - notes[a].u; }).map(function (k) { return k.slice(2); });
  }

  // Attaches the tools to one reading page. Returns the toolbar.
  function marker(content, body, key, title) {
    var undo = [], redo = [], live = null, work = null, fingers = {}, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'sj-ink');
    function texts() {
      var w = document.createTreeWalker(content, NodeFilter.SHOW_TEXT), out = [], n, at = 0;
      while ((n = w.nextNode())) {
        if (n.parentElement.closest('.sj-note,.sj-foot,summary,svg')) continue;
        out.push({ n: n, a: at }); at += n.length;
      }
      return out;
    }
    function offsetAt(x, y) {
      var node, off;
      if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
      else if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
      var hit = node && texts().find(function (t) { return t.n === node; });
      return hit ? hit.a + off : -1;
    }
    function anchorBox(a) {
      if (a >= 0) {
        var t = texts().find(function (t) { return a >= t.a && a < t.a + t.n.length; });
        if (t) { var r = document.createRange(); r.setStart(t.n, a - t.a); r.setEnd(t.n, a - t.a + 1); return r.getBoundingClientRect(); }
      }
      return content.getBoundingClientRect();
    }
    var em = function () { return parseFloat(getComputedStyle(content).fontSize); };
    function screenPoints(s) {                                   // pencil stroke → screen coordinates
      var box = anchorBox(s.a), u = em(), out = [];
      if (!box.width && !box.height) return out;                 // hidden inside a closed drawer
      for (var i = 0; i < s.p.length; i += 2) out.push([box.left + s.p[i] * u, box.top + s.p[i + 1] * u]);
      return out;
    }
    function paint() {
      content.querySelectorAll('.sj-mk').forEach(function (m) { while (m.firstChild) m.parentNode.insertBefore(m.firstChild, m); m.remove(); });
      content.normalize();
      var list = (work || strokes(key)).concat(live ? [live] : []);
      list.forEach(function (s, n) {
        if (s.t === 'p') return;
        texts().forEach(function (t) {
          var from = Math.max(s.a, t.a), to = Math.min(s.b, t.a + t.n.length);
          if (from >= to) return;
          var node = t.n;
          if (to - t.a < node.length) node.splitText(to - t.a);
          if (from > t.a) node = node.splitText(from - t.a);
          var m = el('span', 'sj-mk sj-mk-' + s.t);
          m.dataset.n = n;
          if (s.t === 'h') m.style.backgroundColor = s.c + '59'; else m.style.textDecorationColor = s.c;
          node.parentNode.insertBefore(m, node); m.appendChild(node);
        });
      });
      svg.textContent = '';
      var base = content.getBoundingClientRect();
      list.forEach(function (s) {
        if (s.t !== 'p') return;
        var pts = screenPoints(s);
        if (!pts.length) return;
        if (pts.length === 1) pts.push([pts[0][0] + 0.5, pts[0][1]]);
        var line = document.createElementNS(svg.namespaceURI, 'polyline');
        line.setAttribute('points', pts.map(function (p) { return (p[0] - base.left).toFixed(1) + ',' + (p[1] - base.top).toFixed(1); }).join(' '));
        line.setAttribute('stroke', s.c); svg.appendChild(line);
      });
    }
    function change(next) { undo.push(strokes(key)); redo.length = 0; save('n:' + key, next); paint(); }
    function step(from, to) { if (!from.length) return; to.push(strokes(key)); save('n:' + key, from.pop()); paint(); }
    // Pixel eraser: pencil lines lose what the circle covers; highlights and underlines lose those letters.
    function joined(text, i) {                      // is i inside a Bangla letter cluster?
      return i > 0 && i < text.length && (/[\u0981-\u0983\u09bc\u09be-\u09d7\u200c\u200d]/.test(text[i]) || /[\u09cd\u200d]/.test(text[i - 1]));
    }
    function rubbedLetters(x, y, r) {
      var index = texts(), gone = [], range = document.createRange();
      function touches(q) { return q.width && Math.hypot(x - Math.max(q.left, Math.min(x, q.right)), y - Math.max(q.top, Math.min(y, q.bottom))) < r * 0.8; }
      content.querySelectorAll('.sj-mk').forEach(function (m) {
        if (![].some.call(m.getClientRects(), touches)) return;
        var walk = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), n;
        while ((n = walk.nextNode())) {
          var t = index.find(function (t) { return t.n === n; });
          if (!t) continue;
          for (var i = 0; i < n.length; i++) {
            range.setStart(n, i); range.setEnd(n, i + 1);
            if (![].some.call(range.getClientRects(), touches)) continue;
            var a = i, b = i + 1;
            while (joined(n.data, a)) a--;
            while (joined(n.data, b)) b++;
            gone.push([t.a + a, t.a + b]);
          }
        }
      });
      return gone;
    }
    function rub(x, y, f) {
      var UI = window.RjUI, r = UI.rubRadius(), from = f.px === undefined ? [x, y] : [f.px, f.py];
      f.px = x; f.py = y; UI.ring(x, y);
      UI.trail(from[0], from[1], x, y, r / 2).forEach(function (c) {
        var list = work || strokes(key), changed = false, next = [], u = em();
        var gone = rubbedLetters(c[0], c[1], r);
        list.forEach(function (s) {
          if (s.t === 'p') {
            var pts = screenPoints(s), box = anchorBox(s.a);
            var parts = pts.length && UI.cutLine([].concat.apply([], pts), c[0], c[1], r);
            if (!parts) return next.push(s);
            changed = true;
            parts.forEach(function (q) {
              next.push({ t: 'p', c: s.c, a: s.a, p: q.map(function (v, i) { return +((v - (i % 2 ? box.top : box.left)) / u).toFixed(2); }) });
            });
            return;
          }
          var spans = [[s.a, s.b]];
          gone.forEach(function (g) {
            var left = [];
            spans.forEach(function (q) {
              if (g[1] <= q[0] || g[0] >= q[1]) return left.push(q);
              changed = true;
              if (g[0] > q[0]) left.push([q[0], g[0]]);
              if (g[1] < q[1]) left.push([g[1], q[1]]);
            });
            spans = left;
          });
          spans.forEach(function (q) { next.push({ t: s.t, c: s.c, a: q[0], b: q[1] }); });
        });
        if (changed) { work = next; paint(); }
      });
    }
    function erase(x, y, f) {
      if (window.RjUI.pixelMode()) return rub(x, y, f);
      window.RjUI.ring(x, y, 14);
      var list = strokes(key), at = offsetAt(x, y);
      var under = document.elementFromPoint(x, y), on = under && under.closest('.sj-mk');
      var next = list.filter(function (s, n) {
        if (s.t === 'p') return !screenPoints(s).some(function (p, i, all) {
          var q = all[i + 1] || p, dx = q[0] - p[0], dy = q[1] - p[1];
          var k = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
          return Math.hypot(x - p[0] - k * dx, y - p[1] - k * dy) < 14;
        });
        return !(on && at >= s.a && at <= s.b) && !(on && +on.dataset.n === n);
      });
      if (next.length !== list.length) change(next);
    }

    function touching() { return Object.keys(fingers).filter(function (k) { return fingers[k].type === 'touch'; }).length; }
    function twoFingers() {
      Object.keys(fingers).forEach(function (k) { var f = fingers[k]; if (f.type === 'touch') { f.multi = true; f.wait = f.erase = false; } });
      live = work = null; window.RjUI.ring(); paint();
    }
    // Where the browser can tell a pencil from a finger (iPad), the finger scrolls natively and the pencil is held.
    function holdPencil(e) { if (tool && e.changedTouches[0].touchType === 'stylus') e.preventDefault(); }
    content.addEventListener('touchstart', holdPencil, { passive: false });
    content.addEventListener('touchmove', holdPencil, { passive: false });
    content.addEventListener('pointerdown', function (e) {
      window.RjUI.hidePanel();
      if (e.pointerType === 'pen') { if (!penSeen) fingerChoice = false; penSeen = true; showFinger(); }
      if (!tool || e.target.closest('button,summary') || (e.pointerType === 'mouse' && e.button)) return;
      var f = fingers[e.pointerId] = { y: e.clientY, y0: e.clientY, x: e.clientX, type: e.pointerType };
      try { content.setPointerCapture(e.pointerId); } catch (x) {}
      if (e.pointerType === 'touch') {
        if (!fingerDraws()) return;                            // scrolls; a pencil line in progress is left alone
        if (touching() > 1) return twoFingers();               // two fingers scroll, and leave no mark
      }
      var use = e.pointerType === 'pen' && ((e.buttons & 34) || e.button === 2 || e.button === 5) ? 'e' : tool;
      if (e.pointerType !== 'mouse') window.RjUI.fingerRing(e.clientX, e.clientY, use === 'e', use);
      if (use === 'e') {
        live = null;
        if (e.pointerType === 'touch') f.wait = true;       // rubs once it moves or lifts: a second finger may follow
        else { f.erase = true; erase(e.clientX, e.clientY, f); }
        return;
      }
      var a = offsetAt(e.clientX, e.clientY);
      if (use === 'p') {
        var box = anchorBox(a), u = em();
        live = { t: 'p', c: color, a: a, p: [], id: e.pointerId, ox: box.left, oy: box.top };
        live.p.push(+((e.clientX - box.left) / u).toFixed(2), +((e.clientY - box.top) / u).toFixed(2));
      } else if (a >= 0) live = { t: use, c: color, a: a, b: a, from: a, id: e.pointerId };
    });
    content.addEventListener('pointermove', function (e) {
      var f = fingers[e.pointerId];
      if (!f) return;
      var dy = e.clientY - f.y; f.y = e.clientY;
      if (f.type === 'touch' && (f.multi || !fingerDraws())) {
        if (!body.classList.contains('freefinger')) body.scrollTop -= dy / Math.max(1, touching());   // else the browser scrolls
        return;
      }
      var rubbing = f.wait || f.erase;
      if (f.type !== 'mouse' && !rubbing) window.RjUI.fingerRing(e.clientX, e.clientY, false, tool);
      if (f.wait && Math.hypot(e.clientX - f.x, e.clientY - f.y0) > 8) { f.wait = false; f.erase = true; }
      if (f.erase) erase(e.clientX, e.clientY, f);
      if (f.type !== 'mouse' && rubbing) window.RjUI.fingerRing(e.clientX, e.clientY, true);
      if (f.erase || !live) return;
      if (live.id !== e.pointerId) return;
      if (live.t === 'p') {
        var box = anchorBox(live.a), u = em();                    // the page may have scrolled meanwhile
        live.p.push(+((e.clientX - box.left) / u).toFixed(2), +((e.clientY - box.top) / u).toFixed(2));
      } else {
        var at = offsetAt(e.clientX, e.clientY);
        if (at < 0) return;
        live.a = Math.min(live.from, at); live.b = Math.max(live.from, at);
      }
      paint();
    });
    function end(e) {
      var f = fingers[e.pointerId];
      delete fingers[e.pointerId];
      if (f && f.wait && e.type === 'pointerup') { erase(e.clientX, e.clientY, f); f.erase = true; }   // a tap
      if (f && f.type !== 'mouse') window.RjUI.ring();
      if (f && f.erase) {                               // one swipe of the pixel eraser is one undo step
        window.RjUI.ring();
        if (work) { var done = work; work = null; change(done); }
      }
      if (!live || live.id !== e.pointerId) return;
      var s = live; live = null;
      if (e.type !== 'pointerup' || (s.t !== 'p' && s.b <= s.a)) return paint();
      var item = s.t === 'p' ? { t: 'p', c: s.c, a: s.a, p: s.p } : { t: s.t, c: s.c, a: s.a, b: s.b };
      change(strokes(key).concat([item]));
    }
    content.addEventListener('pointerup', end);
    content.addEventListener('pointercancel', end);

    var bar = el('div', 'sj-tools'), row = el('div', 'sj-toolrow'), dots = el('div', 'sj-toolrow');
    var buttons = [['', '✋', 'সরান'], ['h', '🖍️', 'হাইলাইট'], ['u', 'U̲', 'দাগ'], ['p', '✏️', 'পেন্সিল'], ['e', '', 'মুছুন']].map(function (d) {
      var b = btn('sj-tool', '', function () { pick(d[0]); });
      if (d[0] === 'e') window.RjUI.holdPress(b,            // tap: on, tap again: back to scrolling
        function () { pick(tool === 'e' ? '' : 'e'); },
        function () { pick('e'); window.RjUI.eraserPanel(bar, b); });
      else if (d[0]) window.RjUI.holdPress(b,
        function () { pick(d[0]); },
        function () { pick(d[0]); window.RjUI.tipPanel(bar, b, d[0]); });
      var pic = el('i', '', d[1]);
      if (d[0] === 'e') pic.innerHTML = window.RjUI.eraserIcon(17, 26, '5 1 20 31');
      add(b, pic, el('span', '', d[2])); b.dataset.tool = d[0]; add(row, b); return b;
    });
    [['M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', 'আগে', undo, redo], ['M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3', 'পরে', redo, undo]].forEach(function (d) {
      var b = btn('sj-tool', '', function () { step(d[2], d[3]); });
      var turn = el('i'); turn.innerHTML = window.RjUI.arrow(d[0]);     // drawn, so every device shows it
      b.setAttribute('aria-label', d[1]); add(b, turn, el('span', '', d[1])); add(row, b);
    });
    var finger = btn('sj-tool', '', function () {
      fingerChoice = !fingerDraws();
      try { localStorage.setItem('bh-finger', fingerChoice ? '1' : '0'); } catch (e) {}
      showFinger();
    });
    add(finger, el('i', '', '☝️'), el('span', '', 'আঙুল')); add(row, finger);
    function showFinger() {
      finger.classList.toggle('on', fingerDraws()); finger.setAttribute('aria-pressed', String(fingerDraws()));
      body.classList.toggle('freefinger', !fingerDraws() && !!window.Touch && 'touchType' in window.Touch.prototype);
    }
    showFinger();
    function pick(name) {
      tool = name;
      window.RjUI.hidePanel();
      buttons.forEach(function (b) { b.classList.toggle('on', b.dataset.tool === name); b.setAttribute('aria-pressed', b.dataset.tool === name); });
      body.classList.toggle('marking', !!name); dots.hidden = !name || name === 'e';
    }
    var swatches = COLORS.map(function (c) {
      var b = btn('sj-dot' + (c === color ? ' on' : ''), '', function () {
        color = c; put('color', c);
        swatches.forEach(function (s) { s.classList.toggle('on', s === b); });
      });
      b.style.background = c; b.setAttribute('aria-label', 'রং ' + c); add(dots, b); return b;
    });
    var hide = btn('sj-tool', '', function () { setMin(true); });
    add(hide, el('i', '', '▾'), el('span', '', 'লুকান')); add(row, hide);
    var fab = btn('sj-fab', '✏️', function () { setMin(false); }); fab.setAttribute('aria-label', 'সরঞ্জাম দেখান');
    function setMin(on) { bar.classList.toggle('min', on); put('min', on); if (on) pick(''); }   // hidden tools never draw
    add(bar, dots, row, fab); pick(tool); setMin(get('min', false));
    content.appendChild(svg);
    paint();
    if (window.ResizeObserver) {
      var seen = '', ro = new ResizeObserver(function () {
        if (!content.isConnected) return ro.disconnect();
        var now = content.clientWidth + 'x' + content.clientHeight + 'x' + em();
        if (now !== seen && !live) { seen = now; paint(); }
      });
      ro.observe(content);
    }
    return bar;
  }

  /* ── পাঠকক্ষ: reading room ── */
  var placeName = function (f, i, seg) { return B.placeName(f, i, seg); };
  function openPlace(p) {
    var view = room(p.f, p.i, p.find, p.verse);
    if (stack.length && stack[stack.length - 1].reading) swap(view); else go(view);
  }
  function room(f, i, find, verse) {
    var key = f + '/' + i, mark = null;
    return {
      reading: true, title: 'পাঠকক্ষ',
      lead: function () {                       // 💙💛 opens the priyo list; ＋প্রিয় marks this shloka
        var box = el('span', 'sj-priyo');
        var list = btn('sj-icon sj-heart', '💙💛', function () { go(B.favourites()); });
        list.setAttribute('aria-label', 'প্রিয় ' + B.favWord + 'ের তালিকা'); add(box, list);
        var fav = B.favKey(f, i);
        if (!fav) return box;
        var mark = btn('sj-icon sj-heart', '', function () {
          var all = get('fav', []), at = all.indexOf(fav);
          if (at < 0) all.push(fav); else all.splice(at, 1);
          put('fav', all); show();
        });
        function show() { var on = get('fav', []).indexOf(fav) >= 0; mark.textContent = on ? '✓ প্রিয়' : '＋ প্রিয়'; mark.classList.toggle('on', on); mark.setAttribute('aria-pressed', on); }
        show(); add(box, mark);
        return box;
      },
      tool: function () {
        mark = btn('sj-icon rj-bm' + (bookmark(key) ? ' on' : ''), '', function () {
          if (!data[B.pre + f]) return;
          save('b:' + key, bookmark(key) ? null : placeName(f, i, data[B.pre + f][i]));
          mark.classList.toggle('on', !!bookmark(key)); mark.setAttribute('aria-pressed', !!bookmark(key));
        });
        mark.innerHTML = window.RjUI.bookmarkIcon();
        mark.setAttribute('aria-label', 'পাতা চিহ্নিত করুন'); mark.setAttribute('aria-pressed', !!bookmark(key));
        return mark;
      },
      draw: function (page, body) {
        page.classList.add('sj-read');
        var wait = el('p', 'sj-small', 'পাতা খুলছে…'); add(page, wait);
        load(f).then(function (segs) {
          if (!page.isConnected) return;
          var seg = segs[i], name = placeName(f, i, seg);
          wait.remove();
          var whereEl = root.querySelector('.sj-where');
          if (B && B.pre === 'sb-' && f !== 'front' && f !== 'back') {
            root.dataset.sbScope = 'ch';
            whereEl.textContent = '';
            whereEl.classList.add('sb-where-bar');
            var mkSide = function (key, hideTxt, showTxt) {
              var b = btn('sj-lamp sb-toggle sb-side-btn', '', function () {
                var next = !get(key, false);
                put(key, next);
                sync(b, next);
                theme();
              });
              function sync(el, on) {
                el.textContent = on ? showTxt : hideTxt;
                el.classList.toggle('on', on);
                el.setAttribute('aria-pressed', on);
              }
              sync(b, !!get(key, false));
              return b;
            };
            add(whereEl, mkSide('hideShloka', 'শ্লোক লুকান', 'শ্লোক দেখান'), el('span', 'sb-where-text', name), mkSide('hideNum', 'নম্বর লুকান', 'নম্বর দেখান'));
          } else if (B && B.pre === 'bvp-') {
            root.dataset.sbScope = 'off';
            whereEl.classList.remove('sb-where-bar');
            whereEl.textContent = name + ' ';
            var lip = btn('sj-lamp', '', function () { put('hideHi', !get('hideHi', true)); showHi(); });
            var showHi = function () {
              var off = get('hideHi', true);
              root.dataset.bvpHide = off ? '1' : '0';
              lip.textContent = off ? 'লিপ্যন্তর দেখান' : 'লিপ্যন্তর লুকান';
            };
            showHi(); add(whereEl, lip);
          } else {
            root.dataset.sbScope = 'off';
            whereEl.classList.remove('sb-where-bar');
            whereEl.textContent = name;
          }
          var note = B.caption(f, seg);
          if (note) add(page, el('div', 'sj-small', note));
          var content = el('div', 'sj-content'); blocks(content, seg.b, seg.f); add(page, content);
          var nav = el('div', 'sj-nav');
          var step = function (d) {
            var j = i + d;
            if (segs[j]) return { f: f, i: j };
            var order = B.order();
            var next = order[order.indexOf(f) + d];
            return next ? { f: next, i: d > 0 ? 0 : 9999 } : null;           // 9999 = that part's last page
          };
          [[-1, '← আগের'], [1, 'পরের →']].forEach(function (d) {
            var to = step(d[0]), b = btn('sj-turn', d[1], function () {
              if (!to) return;
              load(to.f).then(function (s) { openPlace({ f: to.f, i: Math.min(to.i, s.length - 1) }); });
            });
            b.disabled = !to; add(nav, b);
          });
          add(page, nav);
          var tools = marker(content, body, key, name);
          root.appendChild(tools);
          window.RjUI.floatTools(tools, 'text', 'bottom');
          put('last', { f: f, i: i, name: name });
          var seen = get('seen', {}); seen[f + '/' + i] = 1; put('seen', seen);
          if (verse) {                                      // a searched verse number: scroll to it
            var at = Array.prototype.find.call(page.querySelectorAll('[data-v]'), function (p) { return p.dataset.v.split(' ').some(function (v) { return +v >= verse; }); });
            if (at) { at.classList.add('sj-hit'); body.scrollTop = at.getBoundingClientRect().top - body.getBoundingClientRect().top - 40; }
          }
          if (find) {
            var hit = Array.prototype.find.call(page.querySelectorAll('p'), function (p) { return p.textContent.normalize('NFC').indexOf(find) >= 0; });
            if (hit) { var d = hit.closest('details'); if (d) d.open = true; hit.classList.add('sj-hit'); body.scrollTop = hit.getBoundingClientRect().top - body.getBoundingClientRect().top - 40; }
          }
        }).catch(function () {
          wait.textContent = 'পাতাটি খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।';
          add(page, btn('sj-seat', 'আবার চেষ্টা', render));
        });
      }
    };
  }

  /* ── turning the book's blocks into the page ── */
  var plain = function (b) { return b.r ? b.r.map(function (x) { return x[0] === 'f' || x[0] === 'i' ? '' : x[1]; }).join('') : ''; };
  function para(b, notes) {
    var text = plain(b).trim(), first = (b.r.find(function (x) { return x[1].trim(); }) || [''])[0], cls = '';
    if (/^[❖❉\s]+$/.test(text) && !has(b, 'f')) { var orn = el('div', 'sj-orn'); add(orn, icon(34)); return orn; }
    if (first === 's') cls = 'sj-link';
    else if (first === 'h' && text.length < 70 && !/—./.test(text)) cls = 'sj-sub';
    else if (b.r.every(function (x) { return x[0] === 'q' || x[0] === 'f' || !x[1].trim(); })) cls = 'sj-verse';
    else if (b.c) cls = 'sj-mid';
    var p = el('p', cls);
    if (b.hi) p.classList.add('bvp-hi');
    if (B && B.pre === 'sb-' && text === 'মঙ্গলাচরণ') p.classList.add('sb-mangala');
    if (b.j) p.classList.add('sj-join');   // first part of a verse that runs into the next paragraph
    if (b.v) p.dataset.v = b.v.join(' ');
    b.r.forEach(function (x) {
      if (x[0] === 'i') { var img = el('img'); img.src = x[1]; img.alt = ''; add(p, img); }
      else if (x[0] === 'f') {
        var sup = btn('sj-foot', '✱', function () {
          if (sup.nextSibling && sup.nextSibling.className === 'sj-note') sup.nextSibling.remove();
          else sup.after(el('span', 'sj-note', (notes || {})[x[1]] || ''));
        });
        sup.setAttribute('aria-label', 'পাদটীকা'); add(p, sup);
      } else if (B && B.pre === 'sb-' && x[0] === 'h' && /^[^\n]{1,35}অধ্যায়\s*(?:\n|$)/.test(x[1].trim()) && !/^অথ/.test(x[1].trim())) {
        var rest = x[1].replace(/^\s*[^\n]{1,35}অধ্যায়\s*(?:\n|$)/, '');
        if (rest.trim()) add(p, el('span', 'c-h', rest));
      } else if (B && B.pre === 'sb-' && b.c && x[0] === 'q' && x[1].trim().normalize('NFC') === 'ওঁ নমো ভগবতে বাসুদেবায়'.normalize('NFC')) {
        add(p, el('span', 'c-q', 'রাধাবল্লভ শ্রী হরিবংশ'));
      } else if (B && B.pre === 'sb-' && x[0] === 'q' && x[1].indexOf('(') >= 0) {
        var span = el('span', 'c-q');
        x[1].split(/(\([^)]*\))/).forEach(function (part) {
          if (!part) return;
          if (part.charAt(0) === '(' && part.charAt(part.length - 1) === ')') {
            add(span, el('span', 'sb-alt', part));
          } else {
            span.appendChild(document.createTextNode(part));
          }
        });
        add(p, span);
      } else if (B && B.pre === 'sb-' && !x[0] && !b.c) {
        var vm = x[1].match(/^([\s\S]*?)(\s*[।॥]+\s*[০-৯0-9]+(?:\s*[-–,]\s*[০-৯0-9]+)*\s*[।॥]*\s*|\s+[০-৯0-9]+(?:\s*[-–,]\s*[০-৯0-9]+)*\s*[।॥]+\s*)$/);
        if (vm && vm[1].trim()) {
          p.appendChild(document.createTextNode(vm[1]));
          var hasDanda = /[।॥]/.test(vm[2].replace(/[০-৯0-9\s\-–,]/g, '').charAt(0) === '' ? '' : vm[2].trim().charAt(0));
          if (hasDanda) add(p, el('span', 'sb-vnum-dot', '।'));
          add(p, el('span', 'sb-vnum', vm[2]));
        } else p.appendChild(document.createTextNode(x[1]));
      } else add(p, x[0] ? el('span', 'c-' + x[0], x[1]) : document.createTextNode(x[1]));
    });
    return p;
  }
  // Word-meaning tables are rows of [Sanskrit, "=", Bangla]; show them as small tiles.
  // Returns null if the table holds anything else, so it is then drawn as an ordinary table.
  var empty = function (b) { return b.r ? !plain(b).trim() && !has(b, 'f') && !has(b, 'i') : false; };
  var has = function (b, c) { return b.r.some(function (x) { return x[0] === c; }); };
  function words(table) {
    var out = [];
    var ok = table.t.every(function (row) {
      if (row.length === 3 && row[1].map(plain).join('').trim() === '=') { out.push([row[0], row[2]]); return true; }
      return row.every(function (cell) {
        return cell.every(function (b) {
          if (b.t) { var inner = words(b); if (inner) out.push.apply(out, inner); return !!inner; }
          return empty(b);
        });
      });
    });
    return ok ? out : null;
  }
  function blocks(parent, list, notes) {
    list.forEach(function (b) {
      if (b.img) { var pic = el('img', 'bvp-pic'); pic.src = b.img; pic.alt = ''; return add(parent, pic); }
      if (b.r) {
        if (B && B.pre === 'sb-' && b.c && b.r.every(function (x) { return x[0] === 'h' || !x[1].trim(); })) {
          var hraw = plain(b), ht = hraw.replace(/[\u200c\u200d\s]+/g, ' ').trim();
          if (/^শ্রীমদ্ভাগবতমহাপুরাণম্?$/.test(ht)) return;
          if (ht.length < 40 && /^অথ\s+.+[ঽহ]ধ্যায়ঃ?$/.test(ht)) return;
          var hp = para(b, notes);
          if (/অধ্যায়\s*\n/.test(hraw)) hp.classList.add('sb-ch-title');
          return add(parent, hp);
        }
        return add(parent, para(b, notes));
      }
      if (b.box) {
        // A verse box has whole lines of Sanskrit; an introduction box only quotes a few words inside prose.
        var shloka = b.box.some(function (x) { return x.r && plain(x).trim() && x.r.every(function (y) { return y[0] === 'q' || y[0] === 'f' || !y[1].trim(); }); });
        var box = el('section', shloka ? 'sj-altar' : 'sj-niche');
        blocks(box, b.box, notes);
        return add(parent, box);
      }
      var pairs = words(b);
      if (pairs && pairs.length) {
        var d = el('details', 'sj-words'), grid = el('dl');
        d.open = get('words', true);
        var s = el('summary', '', 'শব্দার্থ');
        s.onclick = function () { put('words', !d.open); };
        pairs.forEach(function (p) {
          var item = el('div'), dt = el('dt'), dd = el('dd');
          blocks(dt, p[0], notes); blocks(dd, p[1], notes); add(item, dt, dd); add(grid, item);
        });
        add(d, s, grid); return add(parent, d);
      }
      var wrap = el('div', 'sj-wide'), t = el('table');
      b.t.forEach(function (row) { var tr = el('tr'); row.forEach(function (cell) { var td = el('td'); blocks(td, cell, notes); add(tr, td); }); add(t, tr); });
      add(wrap, t); add(parent, wrap);
    });
  }

  /* ── search the whole book ── */
  function flat(list) {
    return list.map(function (b) {
      if (b.img || (b.hi && get('hideHi', true))) return '';
      return b.r ? plain(b) : b.box ? flat(b.box) : b.t.map(function (row) { return row.map(flat).join(' '); }).join(' ');
    }).join('\n');
  }
  function search(raw) {
    var q = raw.normalize('NFC'), found = null;
    return { title: 'খোঁজ: ' + raw, draw: function (page) {
      var status = el('p', 'sj-small', 'খোঁজা হচ্ছে…'); add(page, status);
      (async function () {
        if (!found) {
          var out = [], files = B.order();
          for (var k = 0; k < files.length; k++) {
            status.textContent = 'খোঁজা হচ্ছে… ' + bn(k + 1) + ' / ' + bn(files.length);
            var segs = await load(files[k]);
            segs.forEach(function (seg, i) {
              var text = flat(seg.b).normalize('NFC'), at = text.indexOf(q);
              if (at >= 0) out.push({ f: files[k], i: i, find: q, name: placeName(files[k], i, seg), line: '…' + text.slice(Math.max(0, at - 40), at + q.length + 60).replace(/\s+/g, ' ') + '…' });
            });
          }
          found = out;
        }
        if (!page.isConnected) return;
        status.textContent = found.length ? bn(found.length) + 'টি স্থানে পাওয়া গেছে' + (found.length > 100 ? ' (প্রথম ১০০টি)' : '') : 'কিছু পাওয়া যায়নি';
        found.slice(0, 100).forEach(function (r) {
          var b = btn('sj-row', '', function () { go(room(r.f, r.i, r.find)); });
          add(b, el('b', '', r.name), el('small', '', r.line)); add(page, b);
        });
      })().catch(function () { status.textContent = 'খোঁজা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।'; });
    } };
  }

  var style = el('style');
  style.textContent = [
    '#sj{--bg:#f4ecdc;--paper:#fffaf0;--ink:#2b221a;--soft:#75634d;--red:#8e1b12;--brass:#a9782a;--green:#1d5c38;--blue:#1d4680;--plum:#5e2a78;position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:"Noto Serif Bengali","Noto Sans Bengali",serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
    '#sj[data-lamp=sandal]{--bg:#e6d0a8;--paper:#f1e0bd;--soft:#665035}',
    '#sj[data-lamp=night]{--bg:#15100c;--paper:#201913;--ink:#e9dcc3;--soft:#b3a085;--red:#f09a78;--brass:#c99a45;--green:#9ccf9f;--blue:#a9c4ee;--plum:#d3aee6}',
    '#sj *{box-sizing:border-box}#sj button{font-family:inherit;cursor:pointer;color:inherit}#sj button:disabled{opacity:.35}#sj :focus-visible{outline:2px solid var(--brass);outline-offset:2px}',
    '.sj-head{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--brass);background:var(--paper)}.sj-where{flex:1;text-align:center;font-weight:700;color:var(--red)}',
    '.sj-icon{min-width:42px;height:42px;border:0;border-radius:50%;background:none;font-size:20px}.sj-icon.on{background:var(--brass)}',
    '.sj-panel{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;background:var(--paper);border-bottom:1px solid var(--brass)}.sj-panel[hidden]{display:none}',
    '.sj-lamp{padding:9px 14px;border-radius:22px;border:1px solid var(--brass);background:var(--bg)}.sj-lamp-day{background:#fffaf0;color:#2b221a!important}.sj-lamp-sandal{background:#e6d0a8;color:#2b221a!important}.sj-lamp-night{background:#15100c;color:#e9dcc3!important}',
    '.sj-body{flex:1;overflow:auto;overscroll-behavior:contain}.sj-page{max-width:680px;margin:0 auto;padding:18px 18px 48px;font-size:var(--sj-size);line-height:1.85}',
    '.sj-arch{text-align:center;padding:42px 16px 22px;margin:0 auto 18px;max-width:360px;border:1px solid var(--brass);border-radius:180px 180px 14px 14px;background:var(--paper);box-shadow:inset 0 0 0 6px var(--paper),inset 0 0 0 7px var(--brass)}',
    '.sj-arch h1{margin:6px 0 0;color:var(--red);font-size:30px;line-height:1.4}.sj-arch h2{margin:0 0 6px;color:var(--red);font-size:23px}.sj-om{font-size:40px;color:var(--brass)}',
    '.sj-small{text-align:center;color:var(--soft);font-size:14px;margin:4px 0}.sj-title{text-align:center;color:var(--red);margin:0 0 16px}',
    '.sj-seat,.sj-row{display:block;width:100%;margin:10px 0;padding:14px 16px;border-radius:14px;font-size:16px;line-height:1.6}.sj-seat{border:0;background:var(--red);color:var(--paper)!important;font-weight:700}',
    '.sj-row{text-align:left;border:1px solid color-mix(in srgb,var(--brass) 55%,transparent);background:var(--paper)}.sj-row b{display:block;color:var(--red)}.sj-row small{display:block;color:var(--soft)}',
    '.sj-find{display:flex;gap:8px;margin-top:12px}.sj-find input{flex:1;min-width:0;padding:12px 16px;border-radius:24px;border:1px solid var(--brass);background:var(--paper);color:var(--ink);font:inherit;font-size:16px;-webkit-user-select:text;user-select:text}.sj-find button{border-radius:24px;border:1px solid var(--brass);background:var(--paper);padding:0 16px}',
    '.sj-rule{display:flex;align-items:center;gap:10px;margin:28px 0 14px;font-size:15px;color:var(--brass)}.sj-rule:before,.sj-rule:after{content:"";flex:1;border-top:1px solid var(--brass)}',
    '.sj-doors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:560px;margin:8px auto 0}.sj-door{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:0;padding:7px 4px 6px;border:1px solid var(--brass);border-radius:36px 36px 10px 10px;background:var(--paper);line-height:1.4}',
    '.sj-door b{font-size:21px;line-height:1.25;color:var(--brass)}.sj-door span{font-size:14px;font-weight:700;color:var(--red);overflow-wrap:normal;word-break:normal;white-space:nowrap;max-width:100%;display:block;text-align:center;letter-spacing:-.2px}.sj-door small{font-size:12.5px;font-weight:700;color:var(--soft)}',
    '.sj-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:8px}.sj-tile{min-height:52px;border-radius:26px 26px 8px 8px;border:1px solid color-mix(in srgb,var(--brass) 55%,transparent);background:var(--paper);font-size:16px}.sj-tile.seen{background:color-mix(in srgb,var(--brass) 28%,var(--paper))}',
    '.sj-altar{margin:14px 0 22px;padding:30px 14px 16px;text-align:center;border:1px solid var(--brass);border-radius:120px 120px 16px 16px/54px 54px 16px 16px;background:var(--paper);box-shadow:inset 0 0 0 5px var(--paper),inset 0 0 0 6px color-mix(in srgb,var(--brass) 60%,transparent)}',
    '.sj-altar p{text-align:center}.sj-niche{margin:14px 0;padding:6px 16px;border-left:3px solid var(--brass);background:var(--paper);border-radius:0 12px 12px 0}',
    '.sj-page p{margin:0 0 .9em;white-space:pre-line}.sj-page img{max-width:100%}.sj-verse{color:var(--red);font-weight:700;text-align:center;white-space:pre-wrap}',
    '.sj-mid,.sj-orn{text-align:center}.sj-orn{color:var(--brass);margin:18px 0;font-size:13px}.sj-sub{text-align:center;color:var(--blue);font-weight:700;margin-top:1.4em!important}',
    '.sj-link{color:var(--plum);border-top:1px solid var(--brass);border-bottom:1px solid var(--brass);padding:10px 2px;font-size:.93em}.sj-link span{color:inherit}',
    '.c-q{color:var(--red);font-weight:600}.c-w{color:var(--red)}.c-m{color:var(--green)}.c-h{color:var(--blue);font-weight:700}.c-s{color:var(--plum)}.c-n,.c-g{color:var(--soft)}.c-o{color:var(--brass)}',
    '.sj-words{margin:12px 0;border-top:1px dashed var(--brass);border-bottom:1px dashed var(--brass);text-align:left}.sj-words summary{padding:8px;text-align:center;color:var(--brass);font-weight:700;cursor:pointer}',
    '.sj-words dl{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;justify-content:center;font-size:.86em;line-height:1.55}.sj-words dl>div{padding:6px 12px;border-radius:12px;background:var(--bg);text-align:center}.sj-words dt{font-weight:700}.sj-words dd{margin:0}.sj-words p{margin:0!important}',
    '.sj-foot{border:0;background:none;color:var(--brass)!important;vertical-align:super;font-size:.7em;padding:4px 6px}.sj-note{display:block;margin:6px 0;padding:8px 12px;border-radius:10px;background:var(--paper);color:var(--soft);font-size:.82em;text-align:left}',
    '.sj-wide{overflow-x:auto}.sj-wide table{border-collapse:collapse;width:100%;font-size:.85em}.sj-wide td{border:1px solid var(--brass);padding:4px 8px;vertical-align:top}.sj-wide p{margin:0!important}',
    '.sj-hit{background:color-mix(in srgb,var(--brass) 28%,transparent);border-radius:6px}',
    '.sj-content{position:relative}.sj-ink{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}.sj-ink polyline{fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '#sj[data-lamp=night] .sj-ink polyline[stroke="#111111"]{stroke:#f2f2f2}',
    '.sj-body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.sj-body.marking .sj-content{touch-action:none;cursor:crosshair}.sj-body.marking.freefinger .sj-content{touch-action:auto}',
    '.sj-mk-h{border-radius:3px}.sj-mk-u{text-decoration-line:underline;text-decoration-thickness:2px;text-underline-offset:5px}',
    '.sj-tools{border-top:1px solid var(--brass);background:var(--paper);padding:4px 6px}.sj-toolrow{display:flex;justify-content:center;gap:2px}.sj-toolrow[hidden]{display:none}',
    '.sj-tool{flex:1;max-width:76px;min-width:0;display:flex;flex-direction:column;align-items:center;padding:4px 0;border:0;border-radius:10px;background:none;font-size:11px;line-height:1.5}.sj-tool i{font-style:normal;font-size:20px;line-height:26px;height:26px;display:flex;align-items:center}.sj-tool.on{background:color-mix(in srgb,var(--brass) 40%,transparent);font-weight:700}',
    '.sj-dot{width:28px;height:28px;margin:4px 7px;border-radius:50%;border:2px solid var(--paper);box-shadow:0 0 0 1px var(--brass)}.sj-dot.on{box-shadow:0 0 0 3px var(--ink)}',
    '#sj .sj-line{display:flex;align-items:center;gap:8px;width:100%;flex:none;background:none;margin:8px 0;padding:0;box-sizing:border-box}#sj .sj-line .sj-row{flex:1 1 auto;min-width:0;width:auto;margin:0}#sj .sj-line .sj-icon{flex:none}',
    '.sj-fab{display:none;position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:52px;height:52px;border-radius:50%;border:1px solid var(--brass);background:var(--paper);font-size:22px}',
    '.sj-tools.min{border:0;padding:0;background:none}.sj-tools.min .sj-toolrow{display:none}.sj-tools.min .sj-fab{display:block}',
    '.sj-mark{display:block;margin:0 auto;object-fit:contain}.sj-orn img{opacity:.95}',
    '#sj .sj-door,#sj .sj-gold,#sj .sj-tile{background:linear-gradient(165deg,#ffe27a 0%,#ffc62e 55%,#eda310 100%);border-color:#a86b00;color:#3a2200}',
    '#sj .sj-door{box-shadow:inset 0 0 0 4px #ffd95c,inset 0 0 0 5px #a86b00}#sj .sj-door b,#sj .sj-num,#sj .sj-tile{color:#0b3d91}#sj .sj-num{font-size:22px;font-weight:700}',
    '#sj .sj-door span,#sj .sj-gold h2{color:#6e1208}#sj .sj-door small{color:#4a2f00}#sj .sj-tile{font-weight:700}#sj .sj-tile.seen{background:#d99a16}',
    // Gold letters: bright on the dark book card, deeper gold on the light arch.
    '.sj-guru{color:#ffd700;-webkit-text-fill-color:#ffd700;font-weight:700}#sj .sj-guru{color:#a87400;-webkit-text-fill-color:#a87400}#sj[data-lamp=night] .sj-guru{color:#ffd700;-webkit-text-fill-color:#ffd700}',
    '.sj-arch .sj-credit{font-size:15px;line-height:1.7;margin-top:8px}',
    '.sj-capsules{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}',
    '#sj .sj-capsule{min-height:56px;padding:10px 18px;border-radius:999px;border:1px solid #a86b00;background:linear-gradient(165deg,#ffe27a 0%,#ffc62e 55%,#eda310 100%);box-shadow:inset 0 0 0 3px #ffd95c,inset 0 0 0 4px #a86b00;color:#3a2200;font-size:17px;font-weight:700;line-height:1.45}',
    '.sj-doors .sj-flank-l{grid-area:1/1}.sj-doors .sj-flank-r{grid-area:1/3}#sj .sj-doors .sj-door:nth-child(4) img{width:64px!important;height:64px!important}#sj .sj-doors .sj-door:nth-child(4){justify-content:center}#sj .sj-doors .sj-door:nth-child(3){grid-area:2/1}#sj .sj-doors .sj-door:nth-child(4){grid-area:1/2/span 2;border-radius:50% 50% 10px 10px/46% 46% 10px 10px}#sj .sj-doors .sj-door:nth-child(5){grid-area:2/3}',
    '@media (max-width:500px){.sj-door span{font-size:12px}.sj-door small{font-size:11.5px}}',
    '#sj .sj-entrance{display:flex;align-items:center;gap:8px;max-width:600px;padding:12px 14px 10px;margin-bottom:8px;border-radius:64px 64px 14px 14px}.sj-entrance>div{flex:1;min-width:0}.sj-entrance>img{flex:none}@media (max-width:500px){.sj-entrance>img{width:28px!important;height:28px!important}}',
    '.sj-entrance .sj-small{margin:0;line-height:1.5}.sj-entrance h1{font-size:22px;margin:0;line-height:1.35}.sj-entrance h2{font-size:17px;margin:0;line-height:1.35}.sj-entrance .sj-credit{font-size:12.5px;line-height:1.45;margin-top:2px}',
    '.sj-entrance~.sj-seat{margin:8px 0;padding:10px 16px}.sj-entrance~.sj-find{margin-top:8px}.sj-entrance~.sj-find input{padding:9px 16px}.sj-entrance~.sj-rule{margin:14px 0 10px}',
    '#sj .sj-capsules{gap:8px}#sj .sj-capsules .sj-capsule,#sj .sj-doors .sj-capsule{min-height:42px;padding:5px 12px;font-size:15px;line-height:1.3}@media (max-width:500px){#sj .sj-doors .sj-capsule{padding:6px 4px;font-size:13px}}',
    '.sj-pair{display:flex;justify-content:space-between;gap:12px;margin-bottom:14px}.sj-pair>button{width:46%;max-width:240px}',
    '#sj .sj-blue{background:linear-gradient(165deg,#3f7fe0 0%,#1f5bbd 55%,#0b3d91 100%);border-color:#082c6b;box-shadow:inset 0 0 0 3px #2f6fd0,inset 0 0 0 4px #bcd3fa;color:#fff}',
    '.sj-sides{display:flex;justify-content:space-between;margin-top:6px}#sj .sj-round{height:40px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;font-weight:700;border:1px solid #a86b00;background:linear-gradient(165deg,#ffe27a,#eda310);color:#3a2200;font-size:15px}.sj-round svg{width:19px;height:19px}',
    '.sj-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:14px}#sj .sj-three .sj-capsule{padding:6px 10px;font-size:15px}@media (max-width:500px){#sj .sj-three .sj-capsule{font-size:12.5px;padding:6px}}',
    '@media (max-width:600px){#sj .sj-index{padding:4px 6px 6px}#sj .sj-entrance{padding:5px 8px 4px;gap:4px;margin-bottom:3px;border-radius:30px 30px 10px 10px}#sj .sj-entrance>img{width:22px!important;height:22px!important}#sj .sj-entrance .sj-small{font-size:8.5px;line-height:1.15;margin:0}#sj .sj-entrance h1{font-size:15px;line-height:1.12;margin:0}#sj .sj-entrance h2{font-size:11.5px;line-height:1.12;margin:0}#sj .sj-entrance .sj-credit{font-size:8.5px;line-height:1.15;margin-top:1px}#sj .sj-entrance~.sj-seat{margin:3px 0;padding:4px 10px;font-size:11px;border-radius:10px}#sj .sj-entrance~.sj-find{margin-top:3px;gap:4px}#sj .sj-entrance~.sj-find input{padding:3px 10px;font-size:11.5px;min-height:26px}#sj .sj-entrance~.sj-find button{min-height:26px;padding:2px 10px;font-size:11px}#sj .sj-sides{margin-top:3px}#sj .sj-round{height:26px;padding:0 9px;font-size:10.5px;gap:3px}#sj .sj-round svg{width:13px;height:13px}#sj .sj-entrance~.sj-rule{margin:4px 0 3px;font-size:10.5px;gap:5px}#sj .sj-capsules{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin-bottom:3px}#sj .sj-capsules .sj-capsule{min-height:24px;padding:2px 4px;font-size:9px;line-height:1.12}#sj .sj-doors{gap:3px;margin-top:3px}#sj .sj-doors .sj-capsule{min-height:22px;padding:2px 3px;font-size:8.5px;line-height:1.12}#sj .sj-doors .sj-door{padding:3px 2px 3px;gap:0;border-radius:16px 16px 7px 7px;line-height:1.1;box-shadow:inset 0 0 0 2px #ffd95c,inset 0 0 0 3px #a86b00;justify-content:center}#sj .sj-doors .sj-door img{display:none!important}#sj .sj-doors .sj-door b{font-size:12.5px;line-height:1.05}#sj .sj-doors .sj-door span{font-size:9.5px;line-height:1.12}#sj .sj-doors .sj-door small{font-size:8px;line-height:1.08}#sj .sj-three{gap:3px;margin-bottom:2px}#sj .sj-three .sj-capsule{min-height:24px;padding:2px 3px;font-size:9px;line-height:1.12}}',
    '.sj-priyo{display:flex;gap:6px;flex:none}#sj .sj-head .sj-heart{width:auto;min-width:52px;padding:0 8px;border-radius:999px;border:1px solid #a86b00;background:#fff3c4;font-size:14px;white-space:nowrap}#sj .sj-head .sj-heart.on{background:#ffd54a;border-width:3px}#sj .sj-tile.fav{background:#8a1c10;color:#ffd700}',
    '#sj .sj-wide-capsule{display:block;width:100%;margin:10px 0}',
    // Library card: iPad and other wide screens put the three editions side by side. Android keeps the stacked card.
    '.sj-kind,.sj-open{display:none}',
    '@media (min-width:700px) and (min-height:600px){' +
      '.sj-book.sj-wide{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:18px;align-content:start;padding:16px!important}' +
      '.sj-wide .sj-row3{display:contents!important}.sj-wide img{grid-area:1/1/4/2;align-self:center;height:96px!important}' +
      '.sj-wide .sj-line3{grid-column:2;text-align:left!important}' +
      '.sj-wide .sj-eds{grid-column:1/-1;max-width:none!important;flex-direction:row!important;gap:16px!important;margin-top:14px}' +
      '.sj-wide .sj-ed{flex:1;min-width:0}.sj-wide .sj-kind{display:block;text-align:center;font-size:14px;margin-bottom:8px;color:rgba(255,226,130,.7)}' +
      '.sj-wide .sj-ed button{height:48px!important;font-size:16px!important}.sj-wide .sj-short{display:none}.sj-wide .sj-open{display:inline}}',
    '.sj-close{font-weight:700;color:var(--red)!important}' + '\n    ' + '.sj-nav{display:flex;gap:12px;margin-top:30px}.sj-turn{flex:1;padding:14px;border-radius:14px;border:1px solid var(--brass);background:var(--paper);font-size:16px}'
  ].join('');
  document.head.appendChild(style);

  async function open(button, which) {
    if (button) button.disabled = true;
    var next = which && which.pre ? which : GITA;
    if (next !== B) { B = next; owner = null; notes = {}; }
    try { index = await load('index'); if (B.ready) B.ready(index); loadNotes(); go(B.home()); }
    catch (e) { alert('বইটি খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); }
    if (button) button.disabled = false;
  }

  window.Sanjeevani = {
    open: open,
    // What another book needs to build its own shelves.
    kit: { el: el, btn: btn, add: add, bn: bn, en: en, get: get, put: put, go: go, render: render, openPlace: openPlace, search: search,
      ribbons: function () { return ribbons; } },
    icon: function (size) { var i = icon(size); i.style.width = i.style.height = ''; i.width = i.height = size; return i; },
    card: function (list, cover, pdfs) {   // compact: three title lines, a large book, three slim buttons
      var c = el('div', 'st-card sj-book' + (/Android/i.test(navigator.userAgent) ? '' : ' sj-wide'));
      c.style.cssText = 'padding:10px 12px';
      var title = el('div', 'st-name', 'শ্রীমদ্ভগবদ্গীতা ( সাধক-সঞ্জীবনী )- গীতা প্রেস');
      var by = el('div', 'st-sub', 'Commentary by স্বামী শ্রী রামসুখদাস জী মহারাজ');
      var rec = el('div', 'st-sub', 'Recommended by ');
      add(rec, el('span', 'sj-guru', 'পরম পূজ্য শ্রী হিত প্রেমানন্দ গোবিন্দ শরণ জী মহারাজ'));
      var lines = [[title, 16], [by, 13], [rec, 13]];
      lines.forEach(function (l) {
        l[0].style.cssText = 'white-space:nowrap;overflow:hidden;text-align:center;margin:0;padding:0;line-height:1.6;font-weight:700;font-size:' + l[1] + 'px' + (l[0] === title ? '' : ';color:rgba(255,226,130,.95)');
        l[0].classList.add('sj-line3'); add(c, l[0]);
      });
      cover(c, 'sanjivani-bn-hd', 'webp');                  // same enlarge and zoom as the other book pictures
      var img = c.querySelector('img'), row = el('div', 'sj-row3'), col = el('div', 'sj-eds');
      row.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:18px;margin-top:6px';
      col.style.cssText = 'flex:1;min-width:0;max-width:170px;display:flex;flex-direction:column;gap:6px';
      if (img) {
        var head = img.parentNode;
        img.style.height = '112px';
        add(row, img);
        lines.forEach(function (l) { c.insertBefore(l[0], head); });
        head.remove();
      }
      [['Ebook', function (b) { open(b); }]].concat(pdfs || []).forEach(function (d) {
        var b = btn('st-open-btn', null, function () { d[1](b); }), ed = el('div', 'sj-ed');
        add(b, el('span', 'sj-short', d[0]), el('span', 'sj-open', 'Open'));
        b.style.cssText = 'width:100%;height:32px;margin:0;padding:0 10px;font-size:13.5px';
        b.setAttribute('aria-label', 'Open ' + d[0]);
        add(ed, el('div', 'sj-kind', d[0]), b); add(col, ed);
      });
      add(row, col); add(c, row); add(list, c);
      // Each line stays one line: the letters shrink only as much as a narrow phone needs.
      function fit() {
        if (!c.clientWidth) return;
        lines.forEach(function (l) {
          var e = l[0], size = l[1];
          e.style.fontSize = size + 'px';
          while (e.scrollWidth > e.clientWidth && size > 7) { size -= 0.25; e.style.fontSize = size + 'px'; }
        });
      }
      if (window.ResizeObserver) new ResizeObserver(fit).observe(c);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      fit();
    }
  };
})();
