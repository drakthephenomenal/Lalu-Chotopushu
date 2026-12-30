/* শ্রীমদ্ভাগবত ebook. Text is in sb-book/*.json, made from the two Word volumes.
   The reading room, pencil and highlighter, bookmarks and search come from sanjeevani.js. */
(function () {
  'use strict';
  var VER = function (name) { return name === 'index' || name === 'front' || name === 'back' ? '?v=3' : name === 's02' ? '?v=6' : '?v=5'; }, K = window.Sanjeevani.kit, el = K.el, btn = K.btn, add = K.add, bn = K.bn;
  var TITLE = 'শ্রীমদ্ভাগবত মহাপুরাণ', index = null;

  var part = function (f) { return index.parts.find(function (p) { return p.f === f; }); };
  var shortName = function (p) { return p.f.charAt(0) === 'm' ? 'মাহাত্ম্য (' + (p.f === 'm1' ? 'পদ্ম' : 'স্কন্দ') + ')' : p.name; };
  var BOOK = {
    pre: 'sb-', sync: 3101, favWord: 'অধ্যায়',
    url: function (name) { return './sb-book/' + name + '.json' + VER(name); },
    ready: function (i) { index = i; },
    home: function () { return home; }, favourites: function () { return favourites; },
    order: function () { return ['front'].concat(index.parts.map(function (p) { return p.f; }), ['back']); },
    placeName: function (f, i, seg) { return f === 'front' || f === 'back' ? seg.name : shortName(part(f)) + ' · অধ্যায় ' + bn(i + 1); },
    caption: function () { return ''; },
    favKey: function (f) { return f === 'front' || f === 'back' ? null : f + '/' + (arguments[1] + 1); }
  };

  function ensureVolAnimStyle() {
    if (document.getElementById('sb-vol-anim-css')) return;
    var st = el('style'); st.id = 'sb-vol-anim-css';
    st.textContent = '@keyframes sbVolPulse{0%,100%{transform:scale(1.18)}50%{transform:scale(0.9)}}' +
      '.sb-vol-anim{width:auto!important;object-fit:contain;animation:sbVolPulse 2.8s ease-in-out infinite;transform-origin:center center;will-change:transform;flex:none;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.24));position:relative;z-index:2}' +
      '@media (max-width:500px){.sj-arch .sb-vol-anim{height:96px!important}}';
    document.head.appendChild(st);
  }
  function cover(size, vol) {
    ensureVolAnimStyle();
    var i = el('img', 'sj-mark sb-vol-anim');
    i.src = vol === 2 ? './sb-book-v2.png' : './sb-book-v1.png';
    i.alt = vol === 2 ? 'Volume 2' : 'Volume 1';
    i.style.height = size + 'px';
    i.style.width = 'auto';
    return i;
  }
  function capsule(f, i, name) { return btn('sj-capsule', name, function () { K.openPlace({ f: f, i: i }); }); }

  /* "১০.২৯" opens a chapter, "১০.২৯.৫" goes to the verse; anything else searches the words. */
  function find(q, note) {
    var m = K.en(q).match(/^(\d{1,2})\s*[.:\-\/ ]\s*(\d{1,3})(?:\s*[.:\-\/ ]\s*(\d{1,3}))?$/);
    if (!m) { if (q.length > 1) K.go(K.search(q)); else note.textContent = 'অন্তত দুটি অক্ষর লিখুন'; return; }
    var f = 's' + String(+m[1]).padStart(2, '0'), p = part(f), c = p && p.ch[m[2] - 1];
    if (!c || (m[3] && +m[3] > c[1])) note.textContent = m[3] ? 'এই শ্লোকটি নেই' : 'এই অধ্যায়টি নেই';
    else K.openPlace({ f: f, i: m[2] - 1, verse: m[3] ? +m[3] : 0 });
  }

  var home = { title: TITLE, draw: function (page) {
    var arch = el('div', 'sj-arch sj-entrance'), words = el('div');
    add(words, el('div', 'sj-small', 'ওঁ নমো ভগবতে বাসুদেবায়'), el('h1', '', 'শ্রীমদ্ভাগবত'), el('h2', '', 'মহাপুরাণ'), el('div', 'sj-small', 'বাংলা · দুই খণ্ড'));
    add(arch, cover(136, 1), words, cover(136, 2)); add(page, arch);
    var last = K.get('last', null);
    add(page, btn('sj-seat', last ? 'যেখানে থেমেছিলেন  ·  ' + last.name + '  →' : 'প্রথম পাতা থেকে পাঠ শুরু করুন  →', function () { K.openPlace(last || { f: 'front', i: 0 }); }));

    var form = el('form', 'sj-find'), input = el('input'), note = el('div', 'sj-small');
    input.placeholder = 'স্কন্ধ.অধ্যায়.শ্লোক (যেমন ১০.২৯.৫) বা শব্দ'; input.setAttribute('aria-label', 'শ্লোক বা শব্দ খুঁজুন');
    var send = el('button', '', 'খুঁজুন'); send.type = 'submit';
    form.onsubmit = function (e) { e.preventDefault(); note.textContent = ''; find(input.value.trim(), note); };
    add(form, input, send); add(page, form, note);

    var heart = btn('sj-round', 'প্রিয় অধ্যায় 💙💛', function () { K.go(favourites); });
    var ribbon = btn('sj-round', '', function () { K.go(K.ribbons()); }); ribbon.innerHTML = '<span>বুকমার্ক</span>' + window.RjUI.bookmarkIcon();
    var sides = el('div', 'sj-sides sb-sides'); add(sides, heart, ribbon); add(page, sides);

    var front = el('div', 'sj-capsules sb-front');
    index.front.forEach(function (name, i) { add(front, capsule('front', i, name)); });
    add(page, el('h3', 'sj-rule', 'গ্রন্থের আগে'), front);

    var doors = function (list) {
      var grid = el('div', 'sb-doors');
      list.forEach(function (p) {
        var d = btn('sj-door' + (p.f.charAt(0) === 'm' ? ' sb-wide' : ''), '', function () { K.go(hall(p)); });
        var no = p.f.charAt(0) === 's';
        add(d, el('b', '', no ? bn(+p.f.slice(1)) : '॥'), el('span', '', shortName(p)), el('small', '', bn(p.ch.length) + ' অধ্যায়'));
        add(grid, d);
      });
      return grid;
    };
    [[1, 'প্রথম খণ্ড'], [2, 'দ্বিতীয় খণ্ড']].forEach(function (v) {
      add(page, el('h3', 'sj-rule', v[1]), doors(index.parts.filter(function (p) { return p.vol === v[0]; })));
    });
    var ends = el('div', 'sj-capsules sb-back');
    index.back.forEach(function (name, i) { add(ends, capsule('back', i, name)); });
    add(page, el('h3', 'sj-rule', 'পরিশিষ্ট'), ends);
  } };

  function hall(p) {
    return { title: shortName(p), draw: function (page) {
      var top = el('div', 'sj-arch sj-gold');
      add(top, cover(70), el('h2', '', p.name), el('div', 'sj-num', bn(p.ch.length) + ' অধ্যায়')); add(page, top);
      var seen = K.get('seen', {}), fav = K.get('fav', []);
      p.ch.forEach(function (c, i) {
        var row = btn('sj-row' + (seen[p.f + '/' + i] ? ' sb-seen' : ''), '', function () { K.openPlace({ f: p.f, i: i }); });
        add(row, el('b', '', 'অধ্যায় ' + bn(i + 1) + (fav.indexOf(p.f + '/' + (i + 1)) >= 0 ? '  💙💛' : '')), document.createTextNode(c[0]));
        add(page, row);
      });
    } };
  }

  var favourites = { title: 'প্রিয় অধ্যায়', draw: function (page) {
    var list = K.get('fav', []), order = BOOK.order();
    if (!list.length) add(page, el('p', 'sj-small', 'অধ্যায় পড়ার সময় উপরের ＋ প্রিয় চাপলে অধ্যায়টি এখানে থাকবে।'));
    list.map(function (k) { var a = k.split('/'); return { k: k, f: a[0], i: a[1] - 1 }; })
      .sort(function (a, b) { return order.indexOf(a.f) - order.indexOf(b.f) || a.i - b.i; })
      .forEach(function (at) {
        var line = el('div', 'sj-line');
        var row = btn('sj-row', '', function () { K.openPlace({ f: at.f, i: at.i }); });
        add(row, el('b', '', BOOK.placeName(at.f, at.i)), document.createTextNode(part(at.f).ch[at.i][0]));
        var x = btn('sj-icon', '✕', function () { K.put('fav', K.get('fav', []).filter(function (k) { return k !== at.k; })); K.render(); });
        x.setAttribute('aria-label', 'মুছুন'); add(line, row, x); add(page, line);
      });
  } };

  var style = el('style');
  style.textContent = '.sb-doors{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}' +
    /* মাহাত্ম্য spans the whole row, so স্কন্ধ ১–৮ and ৯–১২ fill complete rows of four. */
    '#sj .sb-doors .sj-door.sb-wide{grid-column:1/-1;flex-direction:row;justify-content:center;gap:12px;min-height:56px;border-radius:999px}' +
    /* Front pages: always 3 × 3, every button the same size. */
    '#sj .sj-capsules.sb-front{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:1fr}' +
    '#sj .sj-capsules.sb-front .sj-capsule{border-radius:22px;padding:10px 8px}' +
    '#sj .sj-capsules.sb-back{grid-template-columns:1fr}' +
    '#sj .sj-page p{overflow-wrap:anywhere}#sj .sj-page p.sj-join{margin-bottom:0}' +
    '#sj .sj-sides.sb-sides{gap:8px}#sj .sj-sides.sb-sides .sj-round{flex:1}' +
    '@media (max-width:500px){#sj .sj-capsules.sb-front .sj-capsule{font-size:13px;padding:8px 5px}}' +
    '#sj .sb-doors .sj-door{min-height:104px;justify-content:center}#sj .sj-row.sb-seen{background:color-mix(in srgb,var(--brass) 22%,var(--paper))}#sj .sb-alt{color:var(--plum)}#sj .sb-vnum-dot{display:none}#sj .sb-mangala,#sj .sb-mangala .c-h{color:var(--green)!important}#sj[data-sb-scope="ch"][data-hide-shloka="1"] .sj-verse,#sj[data-sb-scope="ch"][data-hide-shloka="1"] .sb-mangala{display:none!important}#sj[data-sb-scope="ch"][data-hide-num="1"] .sb-vnum{display:none!important}#sj[data-sb-scope="ch"][data-hide-num="1"] .sb-vnum-dot{display:inline!important}#sj .sb-toggle.on{background:var(--plum)!important;color:#fff!important;border-color:var(--plum)!important}#sj .sj-where.sb-where-bar{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;min-width:0}#sj .sb-where-text{white-space:nowrap}#sj .sb-side-btn{font-size:11.5px;padding:4px 9px;border-radius:999px;line-height:1.2;white-space:nowrap;flex:0 0 auto}@media (max-width:560px){#sj .sj-where.sb-where-bar{gap:4px}#sj .sb-where-text{width:100%;order:-1;font-size:13px}#sj .sb-side-btn{font-size:10.5px;padding:3px 7px}}';
  document.head.appendChild(style);

  window.SbEbook = { open: function (button) { window.Sanjeevani.open(button, BOOK); } };
})();
