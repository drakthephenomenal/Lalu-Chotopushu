/* সাধক-সঞ্জীবনী reading house. Text comes from sj-book.json, made from the bookmarked
   Word file. Rooms: তোরণ (entrance) → অধ্যায় (chapter hall) → পাঠকক্ষ (reading room). */
(function () {
  'use strict';
  var CACHE = 'bhagavatam-v1', VER = '?v=4';   // that cache survives app updates
  var stack = [], root = null, data = {}, index = null;

  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var en = function (s) { return String(s).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }); };
  var label = function (v) { return v.length > 1 ? bn(v[0]) + '–' + bn(v[v.length - 1]) : bn(v[0]); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function get(k, fallback) { try { var v = localStorage.getItem('sj-' + k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function put(k, v) { try { localStorage.setItem('sj-' + k, JSON.stringify(v)); } catch (e) {} }

  var book = null;
  async function load(name) {
    if (data[name]) return data[name];
    if (!book) book = (async function () {                  // the whole book is one file; fetch it once
      var url = './sj-book.json' + VER, cache = null, res = null;
      try { cache = await caches.open(CACHE); res = await cache.match(url); } catch (e) {}
      if (!res) {
        res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        if (cache) cache.put(url, res.clone()).catch(function () {});   // opens without internet afterwards
      }
      return res.json();
    })();
    try { data = await book; } catch (e) { book = null; throw e; }
    return data[name];
  }
  var chName = function (n) { return 'ch' + String(n).padStart(2, '0'); };

  /* ── rooms and the Android back button ── */
  function go(view) { stack.push(view); history.pushState({ sj: stack.length }, ''); render(); }
  function swap(view) { stack[stack.length - 1] = view; render(); }        // next/previous shloka: no new history step
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.sj) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });
  function theme() { if (root) { root.dataset.lamp = get('lamp', 'day'); root.style.setProperty('--sj-size', get('size', 19) + 'px'); } }
  function render() {
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'sj'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
    }
    theme();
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
    add(head, back, el('span', 'sj-where', view.title), view.tool && view.tool(), lamp);
    add(body, page); add(root, head, panel, body);
    view.draw(page, body);
    back.focus({ preventScroll: true });
  }

  /* ── তোরণ: entrance ── */
  var home = { title: 'সাধক-সঞ্জীবনী', draw: function (page) {
    var arch = el('div', 'sj-arch');
    add(arch, el('div', 'sj-om', 'ওঁ'), el('div', 'sj-small', '॥ শ্রীপরমাত্মনে নমঃ ॥'), el('h1', '', 'শ্রীমদ্ভগবদ্গীতা'),
      el('h2', '', 'সাধক-সঞ্জীবনী'), el('div', 'sj-small', 'স্বামী রামসুখদাস'));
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

    add(page, el('h3', 'sj-rule', 'অধ্যায়ের আগে'),
      btn('sj-row', 'শিরোনাম, ভূমিকা, প্রাক্কথন ও ধ্যান (' + bn(index.front.length) + 'টি অংশ)', function () { go(shelf('front', 'অধ্যায়ের আগে')); }));
    add(page, el('h3', 'sj-rule', 'অষ্টাদশ অধ্যায়'));
    var doors = el('div', 'sj-doors');
    index.chapters.forEach(function (c) {
      var d = btn('sj-door', '', function () { go(hall(c)); });
      add(d, el('b', '', bn(c.n)), el('span', '', c.name), el('small', '', bn(c.groups.reduce(function (s, g) { return s + g.length; }, 0)) + ' শ্লোক'));
      add(doors, d);
    });
    add(page, doors, el('h3', 'sj-rule', 'গ্রন্থের অন্যান্য কক্ষ'));
    add(page, btn('sj-row', 'আরতি ও গীতা-মাহাত্ম্য', function () { go(shelf('back', 'আরতি ও মাহাত্ম্য')); }),
      btn('sj-row', '🔖 আমার চিহ্ন ও দাগানো পাতা', function () { go(ribbons); }));
  } };

  function hall(c) {
    return { title: 'অধ্যায় ' + bn(c.n), draw: function (page) {
      add(page, el('div', 'sj-small', 'অধ্যায় ' + bn(c.n)), el('h2', 'sj-title', c.name));
      add(page, btn('sj-seat', 'অধ্যায়ের প্রবেশিকা পড়ুন  →', function () { openPlace({ f: chName(c.n), i: 0 }); }));
      var grid = el('div', 'sj-tiles'), seen = get('seen', {});
      c.groups.forEach(function (g, i) {
        add(grid, btn('sj-tile' + (seen[chName(c.n) + '/' + (i + 1)] ? ' seen' : ''), label(g), function () { openPlace({ f: chName(c.n), i: i + 1 }); }));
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
    [['b:', 'চিহ্নিত পাতা', 'পাঠের সময় উপরের 🔖 চাপলে পাতাটি এখানে থাকবে।'], ['n:', 'দাগানো পাতা', 'নিচের সরঞ্জাম দিয়ে দাগ দিলে পাতাটি এখানে থাকবে।']].forEach(function (g) {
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
  var SYNC = 3100, owner = null, notes = {}, tool = '', color = get('color', '#f9a825'), penSeen = false;
  var COLORS = ['#f9a825', '#2e7d32', '#1565c0', '#d32f2f', '#8e24aa', '#111111'];
  function uid() { try { return (fbUser && fbUser.uid) || ''; } catch (e) { return ''; } }
  function cloud() { try { return owner && uid() === owner && fbDb ? fbDb.collection('users').doc(owner).collection('bhagavatamNotes') : null; } catch (e) { return null; } }
  function say(msg) { if (window.toast) window.toast(msg); }
  function keep() { try { localStorage.setItem('sj-notes-' + owner, JSON.stringify(notes)); } catch (e) { say('দাগ সংরক্ষণ করা গেল না — জায়গা ভরে গেছে'); } }
  function push(key) { var c = cloud(); if (c) c.doc('sj_' + key.replace(/[\/:]/g, '_')).set({ ch: SYNC, k: key, v: notes[key].v, u: notes[key].u }).catch(function () {}); }
  function save(key, value) { notes[key] = { v: value, u: Date.now() }; keep(); push(key); }
  // Keys: "n:ch02/5" holds a page's strokes, "b:ch02/5" its bookmark.
  function loadNotes() {
    var who = uid() || 'guest';
    if (who !== owner) {
      var mine = get('notes-' + who, {});
      if (who !== 'guest') {                                    // notes made before signing in move to the account
        var guest = get('notes-guest', {});
        Object.keys(guest).forEach(function (k) { if (!mine[k] || guest[k].u > mine[k].u) mine[k] = guest[k]; });
        try { localStorage.removeItem('sj-notes-guest'); } catch (e) {}
      }
      owner = who; notes = mine; keep();
    }
    var c = cloud();
    if (c) c.where('ch', '==', SYNC).get().then(function (snap) {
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
    var undo = [], redo = [], live = null, fingers = {}, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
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
      var list = strokes(key).concat(live ? [live] : []);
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
    function erase(x, y) {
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

    content.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') penSeen = true;
      if (!tool || e.target.closest('button,summary') || (e.pointerType === 'mouse' && e.button)) return;
      fingers[e.pointerId] = { y: e.clientY, type: e.pointerType };
      try { content.setPointerCapture(e.pointerId); } catch (x) {}
      // Two fingers scroll. Once a stylus has been used, one finger scrolls too (palm rest is safe).
      if (Object.keys(fingers).length > 1 || (penSeen && e.pointerType === 'touch')) { if (live) { live = null; paint(); } return; }
      var use = e.pointerType === 'pen' && ((e.buttons & 34) || e.button === 2 || e.button === 5) ? 'e' : tool;
      if (use === 'e') { live = null; fingers[e.pointerId].erase = true; erase(e.clientX, e.clientY); return; }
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
      if (f.erase) return erase(e.clientX, e.clientY);
      if (!live) { body.scrollTop -= dy / Math.max(1, Object.keys(fingers).length); return; }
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
      delete fingers[e.pointerId];
      if (!live || live.id !== e.pointerId) return;
      var s = live; live = null;
      if (e.type !== 'pointerup' || (s.t !== 'p' && s.b <= s.a)) return paint();
      var item = s.t === 'p' ? { t: 'p', c: s.c, a: s.a, p: s.p } : { t: s.t, c: s.c, a: s.a, b: s.b };
      change(strokes(key).concat([item]));
    }
    content.addEventListener('pointerup', end);
    content.addEventListener('pointercancel', end);

    var bar = el('div', 'sj-tools'), row = el('div', 'sj-toolrow'), dots = el('div', 'sj-toolrow');
    var buttons = [['', '✋', 'সরান'], ['h', '🖍️', 'হাইলাইট'], ['u', 'U̲', 'দাগ'], ['p', '✏️', 'পেন্সিল'], ['e', '🧽', 'মুছুন']].map(function (d) {
      var b = btn('sj-tool', '', function () { pick(d[0]); });
      add(b, el('i', '', d[1]), el('span', '', d[2])); b.dataset.tool = d[0]; add(row, b); return b;
    });
    [['↶', 'আগে', undo, redo], ['↷', 'পরে', redo, undo]].forEach(function (d) {
      var b = btn('sj-tool', '', function () { step(d[2], d[3]); });
      add(b, el('i', '', d[0]), el('span', '', d[1])); add(row, b);
    });
    function pick(name) {
      tool = name;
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
  var placeName = function (f, i, seg) {
    if (f === 'front' || f === 'back') return seg.name;
    var n = +f.slice(2);
    return seg.k === 'v' ? 'শ্লোক ' + bn(n) + '.' + label(seg.v) : 'অধ্যায় ' + bn(n) + (seg.k === 'end' ? ' · সমাপ্তি' : ' · প্রবেশিকা');
  };
  function openPlace(p) {
    var view = room(p.f, p.i, p.find);
    if (stack.length && stack[stack.length - 1].reading) swap(view); else go(view);
  }
  function room(f, i, find) {
    var key = f + '/' + i, mark = null;
    return {
      reading: true, title: 'পাঠকক্ষ',
      tool: function () {
        mark = btn('sj-icon' + (bookmark(key) ? ' on' : ''), '🔖', function () {
          if (!data[f]) return;
          save('b:' + key, bookmark(key) ? null : placeName(f, i, data[f][i]));
          mark.classList.toggle('on', !!bookmark(key)); mark.setAttribute('aria-pressed', !!bookmark(key));
        });
        mark.setAttribute('aria-label', 'পাতা চিহ্নিত করুন'); mark.setAttribute('aria-pressed', !!bookmark(key));
        return mark;
      },
      draw: function (page, body) {
        var wait = el('p', 'sj-small', 'পাতা খুলছে…'); add(page, wait);
        load(f).then(function (segs) {
          if (!page.isConnected) return;
          var seg = segs[i], name = placeName(f, i, seg);
          wait.remove();
          root.querySelector('.sj-where').textContent = name;
          if (seg.k === 'v') add(page, el('div', 'sj-small', index.chapters[+f.slice(2) - 1].name + (seg.p ? ' · পৃষ্ঠা ' + bn(seg.p) : '')));
          var content = el('div', 'sj-content'); blocks(content, seg.b, seg.f); add(page, content);
          var nav = el('div', 'sj-nav');
          var step = function (d) {
            var j = i + d;
            if (segs[j]) return { f: f, i: j };
            var order = ['front'];
            for (var n = 1; n <= 18; n++) order.push(chName(n));
            order.push('back');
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
          root.appendChild(marker(content, body, key, name));
          put('last', { f: f, i: i, name: name });
          var seen = get('seen', {}); seen[f + '/' + i] = 1; put('seen', seen);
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
    if (/^[❖❉\s]+$/.test(text) && !has(b, 'f')) return el('div', 'sj-orn', '❖ ❖ ❖');
    if (first === 's') cls = 'sj-link';
    else if (first === 'h' && text.length < 70 && !/—./.test(text)) cls = 'sj-sub';
    else if (b.r.every(function (x) { return x[0] === 'q' || x[0] === 'f' || !x[1].trim(); })) cls = 'sj-verse';
    else if (b.c) cls = 'sj-mid';
    var p = el('p', cls);
    b.r.forEach(function (x) {
      if (x[0] === 'i') { var img = el('img'); img.src = x[1]; img.alt = ''; add(p, img); }
      else if (x[0] === 'f') {
        var sup = btn('sj-foot', '✱', function () {
          if (sup.nextSibling && sup.nextSibling.className === 'sj-note') sup.nextSibling.remove();
          else sup.after(el('span', 'sj-note', (notes || {})[x[1]] || ''));
        });
        sup.setAttribute('aria-label', 'পাদটীকা'); add(p, sup);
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
      if (b.r) return add(parent, para(b, notes));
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
      return b.r ? plain(b) : b.box ? flat(b.box) : b.t.map(function (row) { return row.map(flat).join(' '); }).join(' ');
    }).join('\n');
  }
  function search(raw) {
    var q = raw.normalize('NFC'), found = null;
    return { title: 'খোঁজ: ' + raw, draw: function (page) {
      var status = el('p', 'sj-small', 'খোঁজা হচ্ছে…'); add(page, status);
      (async function () {
        if (!found) {
          var out = [], files = ['front'];
          for (var n = 1; n <= 18; n++) files.push(chName(n));
          files.push('back');
          for (var k = 0; k < files.length; k++) {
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
    '.sj-doors{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}.sj-door{display:flex;flex-direction:column;align-items:center;gap:4px;padding:24px 8px 12px;border:1px solid var(--brass);border-radius:90px 90px 12px 12px;background:var(--paper);line-height:1.5}',
    '.sj-door b{font-size:30px;color:var(--brass)}.sj-door span{font-size:15px;font-weight:700;color:var(--red)}.sj-door small{color:var(--soft)}',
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
    '.sj-body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.sj-body.marking .sj-content{touch-action:none;cursor:crosshair}',
    '.sj-mk-h{border-radius:3px}.sj-mk-u{text-decoration-line:underline;text-decoration-thickness:2px;text-underline-offset:5px}',
    '.sj-tools{border-top:1px solid var(--brass);background:var(--paper);padding:4px 6px}.sj-toolrow{display:flex;justify-content:center;gap:2px}.sj-toolrow[hidden]{display:none}',
    '.sj-tool{flex:1;max-width:76px;display:flex;flex-direction:column;align-items:center;padding:4px 0;border:0;border-radius:10px;background:none;font-size:11px;line-height:1.5}.sj-tool i{font-style:normal;font-size:20px;line-height:26px}.sj-tool.on{background:color-mix(in srgb,var(--brass) 40%,transparent);font-weight:700}',
    '.sj-dot{width:28px;height:28px;margin:4px 7px;border-radius:50%;border:2px solid var(--paper);box-shadow:0 0 0 1px var(--brass)}.sj-dot.on{box-shadow:0 0 0 3px var(--ink)}',
    '.sj-line{display:flex;align-items:center;gap:6px}',
    '.sj-fab{display:none;position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:52px;height:52px;border-radius:50%;border:1px solid var(--brass);background:var(--paper);font-size:22px}',
    '.sj-tools.min{border:0;padding:0;background:none}.sj-tools.min .sj-toolrow{display:none}.sj-tools.min .sj-fab{display:block}',
    '.sj-nav{display:flex;gap:12px;margin-top:30px}.sj-turn{flex:1;padding:14px;border-radius:14px;border:1px solid var(--brass);background:var(--paper);font-size:16px}'
  ].join('');
  document.head.appendChild(style);

  async function open(button) {
    if (button) button.disabled = true;
    try { index = await load('index'); loadNotes(); go(home); }
    catch (e) { alert('বইটি খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); }
    if (button) button.disabled = false;
  }

  window.Sanjeevani = {
    open: open,
    card: function (list) {
      var c = el('div', 'st-card'), top = el('div'), text = el('div'), img = el('img');
      top.style.cssText = 'display:flex;align-items:center;gap:12px';
      img.src = './cover-sanjivani-bn-hd.webp'; img.alt = ''; img.style.cssText = 'flex:none;height:64px;border-radius:32px 32px 4px 4px';
      add(text, el('div', 'st-name', 'শ্রীমদ্ভগবদ্গীতা · সাধক-সঞ্জীবনী'), el('div', 'st-sub', 'বাংলা · পাঠকক্ষ · স্বামী রামসুখদাস'));
      add(top, img, text);
      var row = el('div', 'st-row');
      var b = btn('st-open-btn', 'প্রবেশ করুন', function () { open(b); });
      add(row, b); add(c, top, row); add(list, c);
    }
  };
})();
