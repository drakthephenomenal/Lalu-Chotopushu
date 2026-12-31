/* সংক্ষিপ্ত ব্রহ্মবৈবর্ত পুরাণ ebook.
   Styled after sb-ebook.js (শ্রীমদ্ভাগবত মহাপুরাণ).
   The reading room, pencil and highlighter, bookmarks and search come from sanjeevani.js.
   Includes a top-bar toggle ("হিন্দী লুকান" / "হিন্দী দেখান") to hide or show Hindi transcription blocks. */
(function () {
  'use strict';
  var K = window.Sanjeevani.kit, el = K.el, btn = K.btn, add = K.add, bn = K.bn;
  var TITLE = 'সংক্ষিপ্ত ব্রহ্মবৈবর্ত পুরাণ', index = null;

  var part = function (f) { return index.parts.find(function (p) { return p.f === f; }); };
  var BOOK = {
    pre: 'bvp-', sync: 3301, favWord: 'অধ্যায়',
    url: function (name) { return './bvp-book/' + name + '.json?v=1'; },
    ready: function (i) { index = i; },
    home: function () { return home; },
    favourites: function () { return favourites; },
    order: function () { return index.parts.map(function (p) { return p.f; }); },
    placeName: function (f, i) { return part(f).name + ' · ' + part(f).ch[i][0]; },
    caption: function () { return ''; },
    favKey: function (f, i) { return f + '/' + (i + 1); }
  };

  function cover(size) {
    var i = el('img', 'sj-mark');
    i.src = './cover-bvp-gp.jpg';
    i.alt = '';
    i.style.width = size + 'px';
    i.style.height = Math.round(size * 1.35) + 'px';
    i.style.objectFit = 'cover';
    return i;
  }

  function find(q, note) {
    if (q.length > 1) K.go(K.search(q));
    else note.textContent = 'অন্তত দুটি অক্ষর লিখুন';
  }

  var home = {
    title: TITLE,
    draw: function (page) {
      var arch = el('div', 'sj-arch sj-entrance'), words = el('div');
      add(words,
        el('div', 'sj-small', '॥ শ্রীকৃষ্ণায় পরব্রহ্মণে নমঃ ॥'),
        el('h1', '', 'ব্রহ্মবৈবর্ত'),
        el('h2', '', 'পুরাণ'),
        el('div', 'sj-small', 'বাংলা · চার খণ্ড · গীতা প্রেস')
      );
      add(arch, cover(48), words, cover(48));
      add(page, arch);

      var last = K.get('last', null);
      add(page, btn('sj-seat', last ? 'যেখানে থেমেছিলেন  ·  ' + last.name + '  →' : 'প্রথম পাতা থেকে পাঠ শুরু করুন  →', function () {
        K.openPlace(last || { f: 'k1', i: 0 });
      }));

      var form = el('form', 'sj-find'), input = el('input'), note = el('div', 'sj-small');
      input.placeholder = 'কোনো শব্দ খুঁজুন';
      input.setAttribute('aria-label', 'শব্দ খুঁজুন');
      var send = el('button', '', 'খুঁজুন');
      send.type = 'submit';
      form.onsubmit = function (e) { e.preventDefault(); note.textContent = ''; find(input.value.trim(), note); };
      add(form, input, send);
      add(page, form, note);

      var heart = btn('sj-round', 'প্রিয় অধ্যায় 💙💛', function () { K.go(favourites); });
      var ribbon = btn('sj-round', '', function () { K.go(K.ribbons()); });
      ribbon.innerHTML = '<span>বুকমার্ক</span>' + window.RjUI.bookmarkIcon();
      var sides = el('div', 'sj-sides bvp-sides');
      add(sides, heart, ribbon);
      add(page, sides);

      var grid = el('div', 'bvp-doors');
      index.parts.forEach(function (p, idx) {
        var d = btn('sj-door', '', function () { K.go(hall(p)); });
        add(d, el('b', '', bn(idx + 1)), el('span', '', p.name), el('small', '', bn(p.ch.length) + ' অধ্যায়'));
        add(grid, d);
      });
      add(page, el('h3', 'sj-rule', 'চারটি খণ্ড'), grid);
    }
  };

  function hall(p) {
    return {
      title: p.name,
      draw: function (page) {
        var top = el('div', 'sj-arch sj-gold');
        add(top, cover(56), el('h2', '', p.name), el('div', 'sj-num', bn(p.ch.length) + ' অধ্যায়'));
        add(page, top);
        var seen = K.get('seen', {}), fav = K.get('fav', []);
        p.ch.forEach(function (c, i) {
          var row = btn('sj-row' + (seen[p.f + '/' + i] ? ' bvp-seen' : ''), '', function () {
            K.openPlace({ f: p.f, i: i });
          });
          add(row, el('b', '', 'অংশ ' + bn(i + 1) + (fav.indexOf(p.f + '/' + (i + 1)) >= 0 ? '  💙💛' : '')), document.createTextNode(c[0]));
          add(page, row);
        });
      }
    };
  }

  var favourites = {
    title: 'প্রিয় অধ্যায়',
    draw: function (page) {
      var list = K.get('fav', []), order = BOOK.order();
      if (!list.length) add(page, el('p', 'sj-small', 'অধ্যায় পড়ার সময় উপরের ＋ প্রিয় চাপলে অধ্যায়টি এখানে থাকবে।'));
      list.map(function (k) { var a = k.split('/'); return { k: k, f: a[0], i: a[1] - 1 }; })
        .sort(function (a, b) { return order.indexOf(a.f) - order.indexOf(b.f) || a.i - b.i; })
        .forEach(function (at) {
          var line = el('div', 'sj-line');
          var row = btn('sj-row', '', function () { K.openPlace({ f: at.f, i: at.i }); });
          add(row, el('b', '', BOOK.placeName(at.f, at.i)));
          var x = btn('sj-icon', '✕', function () {
            K.put('fav', K.get('fav', []).filter(function (k) { return k !== at.k; }));
            K.render();
          });
          x.setAttribute('aria-label', 'মুছুন');
          add(line, row, x);
          add(page, line);
        });
    }
  };

  var style = el('style');
  style.textContent =
    '.bvp-doors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '#sj .bvp-doors .sj-door{min-height:98px;justify-content:center}' +
    '#sj .sj-sides.bvp-sides{gap:8px}#sj .sj-sides.bvp-sides .sj-round{flex:1}' +
    '#sj .sj-row.bvp-seen{background:color-mix(in srgb,var(--brass) 22%,var(--paper))}' +
    '#sj .bvp-hi{background:color-mix(in srgb,#b86b00 9%,var(--paper));border-inline-start:3px solid #b86b00;padding:8px 12px;border-radius:4px;margin:8px 0}' +
    '#sj .bvp-hi .c-hi{color:#6f4000}' +
    '#sj[data-bvp-scope="on"][data-hide-hindi="1"] .bvp-hi{display:none!important}' +
    '#sj[data-bvp-scope="on"] .c-q{color:#8e1b12}';
  document.head.appendChild(style);

  window.BvpEbook = {
    open: function (button) { window.Sanjeevani.open(button, BOOK); }
  };
})();
