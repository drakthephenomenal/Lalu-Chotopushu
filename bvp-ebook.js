/* সংক্ষিপ্ত ব্রহ্মবৈবর্তপুরাণ ebook. Text is in bvp-book/*.json.
   The reading room, pencil, highlighter, bookmarks and search come from sanjeevani.js. */
(function () {
  'use strict';
  var K = window.Sanjeevani.kit, el = K.el, btn = K.btn, add = K.add, bn = K.bn;
  var TITLE = 'ব্রহ্মবৈবর্ত পুরাণ', index = null;
  /* ডিজিটাল PDF: put the file's address between the quotes, e.g. 'https://…/Brahma-Vaivarta-Purana.pdf' */
  // Two files, because GitHub's website upload stops at 25 MB.
  var PDF_BASE = 'https://raw.githubusercontent.com/drakthephenomenal/Lalu-Chotopushu/main/media/books/Brahma_Vaivarta_Puran_Digital_';
  var part = function (f) { return index.parts.find(function (p) { return p.f === f; }); };

  var BOOK = {
    pre: 'bvp-', sync: 3102, favWord: 'অধ্যায়',
    url: function (name) { return './bvp-book/' + name + '.json?v=5'; },
    ready: function (i) { index = i; },
    home: function () { return home; }, favourites: function () { return favourites; },
    order: function () { return ['front'].concat(index.parts.map(function (p) { return p.f; })); },
    placeName: function (f, i) { return f === 'front' ? 'ভূমিকা' : part(f).name + ' · ' + part(f).ch[i][1]; },
    caption: function () { return ''; },
    favKey: function (f, i) { return f === 'front' ? null : f + '/' + (i + 1); }
  };

  function cover(size) {
    var i = el('img', 'sj-mark bvp-vol'); i.src = './cover-bvp-gp.webp'; i.alt = '';
    i.style.height = size + 'px'; return i;
  }
  function row(f, i, head, text) {
    var seen = K.get('seen', {});
    var b = btn('sj-row' + (seen[f + '/' + i] ? ' bvp-seen' : ''), '', function () { K.openPlace({ f: f, i: i }); });
    add(b, el('b', '', head), document.createTextNode(text)); return b;
  }

  /* The entrance follows the শ্রীমদ্ভাগবত ebook: arch, resume, search, two round buttons, front pages, doors. */
  var home = { title: TITLE, draw: function (page) {
    var arch = el('div', 'sj-arch sj-entrance'), words = el('div');
    add(words, el('div', 'sj-small', 'ওঁ নমো ভগবতে বাসুদেবায়'), el('h1', '', 'ব্রহ্মবৈবর্ত'), el('h2', '', 'পুরাণ'), el('div', 'sj-small', 'বাংলা · চার খণ্ড'));
    add(arch, cover(136), words, cover(136)); add(page, arch);
    var last = K.get('last', null);
    add(page, btn('sj-seat', last ? 'যেখানে থেমেছিলেন  ·  ' + last.name + '  →' : 'প্রথম পাতা থেকে পাঠ শুরু করুন  →', function () { K.openPlace(last || { f: 'front', i: 0 }); }));

    var form = el('form', 'sj-find'), input = el('input'), note = el('div', 'sj-small');
    input.placeholder = 'শব্দ দিয়ে খুঁজুন'; input.setAttribute('aria-label', 'শব্দ দিয়ে খুঁজুন');
    var send = el('button', '', 'খুঁজুন'); send.type = 'submit';
    form.onsubmit = function (e) {
      e.preventDefault(); note.textContent = ''; var q = input.value.trim();
      if (q.length > 1) K.go(K.search(q)); else note.textContent = 'অন্তত দুটি অক্ষর লিখুন';
    };
    add(form, input, send); add(page, form, note);

    var heart = btn('sj-round', 'প্রিয় অধ্যায় 💙💛', function () { K.go(favourites); });
    var ribbon = btn('sj-round', '', function () { K.go(K.ribbons()); }); ribbon.innerHTML = '<span>বুকমার্ক</span>' + window.RjUI.bookmarkIcon();
    var sides = el('div', 'sj-sides sb-sides'); add(sides, heart, ribbon); add(page, sides);

    var front = el('div', 'sj-capsules sb-back');
    add(front, btn('sj-capsule', 'ভূমিকা', function () { K.openPlace({ f: 'front', i: 0 }); }));
    add(page, el('h3', 'sj-rule', 'গ্রন্থের আগে'), front);

    var grid = el('div', 'sb-doors');
    index.parts.forEach(function (p, n) {
      var d = btn('sj-door', '', function () { K.go(hall(p)); });
      add(d, el('b', '', bn(n + 1)), el('span', '', p.name), el('small', '', bn(p.ch.length) + 'টি পাঠ'));
      add(grid, d);
    });
    add(page, el('h3', 'sj-rule', 'চার খণ্ড'), grid);
  } };

  function hall(p) {
    return { title: p.name, draw: function (page) {
      var top = el('div', 'sj-arch sj-gold');
      add(top, cover(70), el('h2', '', p.name), el('div', 'sj-num', bn(p.ch.length) + 'টি পাঠ')); add(page, top);
      // শ্রীকৃষ্ণজন্মখণ্ড is in two parts, as in the book's contents: the first 43 entries, then the rest.
      if (p.f === 'k4') {
        [['পূর্ব্বার্দ্ধ', 0, 43], ['উত্তরার্দ্ধ', 43, p.ch.length]].forEach(function (h) {
          var name = p.name + ' · ' + h[0];
          add(page, btn('sj-capsule', h[0] + '  (' + bn(h[1] + 1) + '–' + bn(h[2]) + ')', function () {
            K.go({ title: name, draw: function (half) { chapters(half, p, h[1], h[2]); } });
          }));
        });
        return;
      }
      chapters(page, p, 0, p.ch.length);
    } };
  }
  // Rows keep their place in the whole খণ্ড, so saved bookmarks and favourites still match.
  function chapters(page, p, from, to) {
    var fav = K.get('fav', []);
    p.ch.slice(from, to).forEach(function (c, n) {
      var i = from + n;
      add(page, row(p.f, i, c[1] + (fav.indexOf(p.f + '/' + (i + 1)) >= 0 ? '  💙💛' : ''), c[0]));
    });
  }

  var favourites = { title: 'প্রিয় অধ্যায়', draw: function (page) {
    var list = K.get('fav', []), order = BOOK.order();
    if (!list.length) add(page, el('p', 'sj-small', 'অধ্যায় পড়ার সময় উপরের ＋ প্রিয় চাপলে অধ্যায়টি এখানে থাকবে।'));
    list.map(function (k) { var a = k.split('/'); return { k: k, f: a[0], i: a[1] - 1 }; })
      .sort(function (a, b) { return order.indexOf(a.f) - order.indexOf(b.f) || a.i - b.i; })
      .forEach(function (at) {
        var line = el('div', 'sj-line');
        var x = btn('sj-icon', '✕', function () { K.put('fav', K.get('fav', []).filter(function (k) { return k !== at.k; })); K.render(); });
        x.setAttribute('aria-label', 'মুছুন');
        add(line, row(at.f, at.i, BOOK.placeName(at.f, at.i), part(at.f).ch[at.i][0]), x); add(page, line);
      });
  } };

  var style = el('style');
  style.textContent = '#sj[data-bvp-hide="1"] .bvp-hi{display:none}#sj .bvp-hi{color:var(--soft);border-left:3px solid var(--brass);padding-left:10px}' +
    '#sj .bvp-pic{display:block;max-width:100%;margin:12px auto}' +
    '#sj .bvp-vol{width:auto;flex:none;border-radius:3px 6px 6px 3px;box-shadow:-4px 0 0 #b98a12,0 6px 14px rgba(0,0,0,.28)}' +
    '@media (max-width:600px){#sj .sj-entrance .bvp-vol{height:64px!important;width:auto!important}}' +
    '#sj .sj-row.bvp-seen{background:color-mix(in srgb,var(--brass) 22%,var(--paper))}';
  style.textContent += '#sj .bvp-title{display:block;text-align:center;font-weight:700;font-size:1.18em;line-height:1.6;' +
    'color:color-mix(in srgb,#14659a 78%,var(--soft));border:0;padding:4px 8px;margin-left:auto;margin-right:auto}' +
    '#sj .bvp-title *{color:inherit}#sj .bvp-title.bvp-hi{font-size:1.04em;opacity:.85;color:color-mix(in srgb,#14659a 78%,var(--soft));border:0;padding:4px 8px}' +
    '#sj[data-bvp-hide="1"] .bvp-title.bvp-hi{display:none}' +
    '#sj .bvp-title:not(.bvp-hi){border-bottom:2px solid var(--brass);padding-bottom:10px}';
  document.head.appendChild(style);

  /* Chapter titles (Hindi and Bangla) get a heading look. The reader draws plain paragraphs, so match them by text. */
  var titles = null;
  var clean = function (n) { return n.textContent.replace(/\s+/g, ' ').trim(); };
  function markTitles() {
    var root = document.getElementById('sj');
    if (!titles || !root) return;
    root.querySelectorAll('p, div, span').forEach(function (n) {
      if (n.closest('.sj-row, .bvp-title')) return;
      var text = clean(n);
      if (!titles.has(text)) return;
      while (n.parentElement && n.parentElement !== root && clean(n.parentElement) === text) n = n.parentElement;
      n.classList.add('bvp-title');
    });
  }
  fetch('./bvp-book/titles.json?v=1').then(function (r) { return r.json(); }).then(function (list) {
    titles = new Set(list); markTitles();
    new MutationObserver(markTitles).observe(document.body, { childList: true, subtree: true });
  }).catch(function () {});

  function open(button) { window.Sanjeevani.open(button, BOOK); }
  /* Library card: same shape as the শ্রীমদ্ভাগবত card (the layout rules come from sanjeevani.js). */
  async function openPdf(button, no) {
    button.disabled = true;
    try {
      await window.Bhagavatam.openPdf({ id: 3300 + no, name: 'ব্রহ্মবৈবর্ত পুরাণ · ডিজিটাল PDF · ভাগ ' + bn(no), url: PDF_BASE + no + '.pdf' });
    } catch (e) { alert('PDF খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); }
    button.disabled = false;
  }

  function card(list) {
    var c = el('div', 'st-card sj-book' + (/Android/i.test(navigator.userAgent) ? '' : ' sj-wide'));
    c.style.cssText = 'padding:10px 12px';
    var khandas = el('div', 'st-sub');
    khandas.appendChild(el('span', 'sj-guru', 'ব্রহ্ম · প্রকৃতি · গণপতি · শ্রীকৃষ্ণজন্মখণ্ড'));
    var lines = [[el('div', 'st-name', 'সংক্ষিপ্ত ব্রহ্মবৈবর্তপুরাণ · গীতা প্রেস'), 16],
      [el('div', 'st-sub', 'Authored by শ্রী কৃষ্ণ দ্বৈপায়ন বেদব্যাস'), 13], [khandas, 13]];
    lines.forEach(function (l, i) {
      l[0].style.cssText = 'white-space:nowrap;overflow:hidden;text-align:center;margin:0;padding:0;line-height:1.6;font-weight:700;font-size:' + l[1] + 'px' + (i ? ';color:rgba(255,226,130,.95)' : '');
      l[0].classList.add('sj-line3'); add(c, l[0]);
    });
    var row = el('div', 'sj-row3'), col = el('div', 'sj-eds'), pic = el('img');
    row.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:18px;margin-top:6px';
    col.style.cssText = 'flex:1;min-width:0;max-width:170px;display:flex;flex-direction:column;gap:6px';
    pic.src = './cover-bvp-gp.webp'; pic.alt = ''; pic.style.cssText = 'flex:none;height:112px;width:auto;border-radius:4px;cursor:pointer';
    // Tap the book: the same full-screen picture as the other book cards.
    pic.setAttribute('role', 'button'); pic.setAttribute('aria-label', 'Enlarge book picture');
    pic.onclick = function (e) { e.stopPropagation(); window.Bhagavatam.enlarge('./cover-bvp-hd.webp'); };
    [['Ebook', open],
      ['Digital PDF ১', function (b) { openPdf(b, 1); }],
      ['Digital PDF ২', function (b) { openPdf(b, 2); }]].forEach(function (d) {
      var b = btn('st-open-btn', '', function () { d[1](this); }), ed = el('div', 'sj-ed');
      add(b, el('span', 'sj-short', d[0]), el('span', 'sj-open', 'খুলুন'));
      b.style.cssText = 'width:100%;height:32px;margin:0;padding:0 10px;font-size:13.5px';
      b.setAttribute('aria-label', 'Open ' + d[0]);
      add(ed, el('div', 'sj-kind', d[0]), b); add(col, ed);
    });
    add(row, pic, col); add(c, row); add(list, c);
    if (window.Bhagavatam && window.Bhagavatam.showOff) window.Bhagavatam.showOff(c, pic);
    // Each line stays on one line: the letters shrink only as much as a narrow phone needs.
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
  window.BvpEbook = { open: open, card: card };
})();
