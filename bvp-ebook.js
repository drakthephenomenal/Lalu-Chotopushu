/* সংক্ষিপ্ত ব্রহ্মবৈবর্তপুরাণ ebook. Text is in bvp-book/*.json.
   The reading room, pencil, highlighter, bookmarks and search come from sanjeevani.js. */
(function () {
  'use strict';
  var K = window.Sanjeevani.kit, el = K.el, btn = K.btn, add = K.add, bn = K.bn;
  var TITLE = 'ব্রহ্মবৈবর্ত পুরাণ', index = null;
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

  function row(f, i, head, text) {
    var seen = K.get('seen', {});
    var b = btn('sj-row' + (seen[f + '/' + i] ? ' bvp-seen' : ''), '', function () { K.openPlace({ f: f, i: i }); });
    add(b, el('b', '', head), document.createTextNode(text)); return b;
  }

  var home = { title: TITLE, draw: function (page) {
    var pic = el('img', 'bvp-cover'); pic.src = './cover-bvp-gp.webp'; pic.alt = '';
    add(page, pic);
    var last = K.get('last', null);
    add(page, btn('sj-seat', last ? 'যেখানে থেমেছিলেন  ·  ' + last.name + '  →' : 'প্রথম পাতা থেকে পাঠ শুরু করুন  →', function () { K.openPlace(last || { f: 'front', i: 0 }); }));
    var form = el('form', 'sj-find'), input = el('input'), note = el('div', 'sj-small');
    input.placeholder = 'শব্দ দিয়ে খুঁজুন'; input.setAttribute('aria-label', 'শব্দ দিয়ে খুঁজুন');
    var send = el('button', '', 'খুঁজুন'); send.type = 'submit';
    form.onsubmit = function (e) {
      e.preventDefault(); var q = input.value.trim();
      if (q.length > 1) K.go(K.search(q)); else note.textContent = 'অন্তত দুটি অক্ষর লিখুন';
    };
    add(form, input, send); add(page, form, note);
    add(page, btn('sj-row', 'প্রিয় অধ্যায় 💙💛', function () { K.go(favourites); }));
    add(page, btn('sj-row', 'বুকমার্ক ও দাগ', function () { K.go(K.ribbons()); }));
    add(page, btn('sj-row', 'ভূমিকা', function () { K.openPlace({ f: 'front', i: 0 }); }));
    add(page, el('h3', 'sj-rule', 'চার খণ্ড'));
    index.parts.forEach(function (p) {
      var b = btn('sj-row', '', function () { K.go(hall(p)); });
      add(b, el('b', '', p.name), document.createTextNode(bn(p.ch.length) + 'টি পাঠ')); add(page, b);
    });
  } };

  function hall(p) {
    return { title: p.name, draw: function (page) {
      p.ch.forEach(function (c, i) { add(page, row(p.f, i, c[1], c[0])); });
    } };
  }

  var favourites = { title: 'প্রিয় অধ্যায়', draw: function (page) {
    var list = K.get('fav', []);
    if (!list.length) add(page, el('p', 'sj-small', 'অধ্যায় পড়ার সময় উপরের ＋ প্রিয় চাপলে অধ্যায়টি এখানে থাকবে।'));
    list.forEach(function (k) {
      var a = k.split('/'), f = a[0], i = a[1] - 1;
      add(page, row(f, i, BOOK.placeName(f, i), part(f).ch[i][0]));
    });
  } };

  var style = el('style');
  style.textContent = '#sj[data-bvp-hide="1"] .bvp-hi{display:none}#sj .bvp-hi{color:var(--soft);border-left:3px solid var(--brass);padding-left:10px}' +
    '#sj .bvp-pic{display:block;max-width:100%;margin:12px auto}#sj .bvp-cover{display:block;height:190px;margin:4px auto 10px;border-radius:6px}' +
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
  function card(list) {
    var c = el('div', 'st-card sj-book'); c.style.cssText = 'padding:10px 12px;text-align:center';
    var pic = el('img'); pic.src = './cover-bvp-gp.webp'; pic.alt = ''; pic.style.cssText = 'height:112px;border-radius:4px';
    var name = el('div', 'st-name', 'সংক্ষিপ্ত ব্রহ্মবৈবর্তপুরাণ · গীতা প্রেস');
    var b = btn('st-open-btn', 'Ebook', function () { open(this); }); b.style.cssText = 'width:100%;max-width:200px;margin:8px auto 0';
    add(c, name, pic, b); add(list, c);
  }
  window.BvpEbook = { open: open, card: card };
})();
