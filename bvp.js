/* ব্রহ্মবৈবর্ত পুরাণ (গীতাপ্রেস, কোড ৬৩১) — ইবুক পাঠকক্ষ ও ডিজিটাল PDF-এর কার্ড।
   ডাটা: ./bvp-book/index.json + k1..k4.json।
   ব্লকের ধরন: t শিরোনাম · h হিন্দী (লুকানো যায়) · b বাংলা · x শ্লোক ও অন্যান্য · i ছবি। */
(function () {
  'use strict';
  var CACHE = 'bvp-v1', DIR = './bvp-book/', VER = '?v=2', PRE = 'bvp-', PART = 80;
  var stack = [], root = null, files = {};

  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function get(k, fb) { try { var v = localStorage.getItem(PRE + k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function put(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) {} }
  function say(m) { if (window.toast) window.toast(m); }

  async function fetchCached(url) {
    var cache = null, res = null;
    try { cache = await caches.open(CACHE); res = await cache.match(url); } catch (e) {}
    if (!res) {
      res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      if (cache) cache.put(url, res.clone()).catch(function () {});
    }
    return res;
  }
  function load(name) {
    if (!files[name]) files[name] = fetchCached(DIR + name + VER).then(function (r) { return r.json(); })
      .catch(function (e) { delete files[name]; throw e; });
    return files[name];
  }

  /* খণ্ডকে পড়ার অংশে ভাগ: অধ্যায়ের শুরু থেকে, খুব বড় হলে আরও ভাগ */
  function sections(khanda, blocks) {
    var marks = [[null, 0]].concat(khanda.toc), out = [];
    marks.forEach(function (m, i) {
      var from = m[1], to = i + 1 < marks.length ? marks[i + 1][1] : blocks.length;
      if (to <= from) return;
      var name = m[0] === null ? 'প্রারম্ভ' : 'অধ্যায় ' + bn(m[0]);
      var count = Math.ceil((to - from) / PART);
      for (var p = 0; p < count; p++) {
        out.push({ name: name + (count > 1 ? ' · অংশ ' + bn(p + 1) : ''), from: from + p * PART, to: Math.min(to, from + (p + 1) * PART) });
      }
    });
    return out;
  }

  /* ── ঘর ও Android back ── */
  function go(view) { stack.push(view); history.pushState({ bvp: stack.length }, ''); render(); }
  function closeAll() { var d = stack.length; stack.length = 0; render(); if (d) { try { history.go(-d); } catch (e) {} } }
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.bvp) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });
  function theme() {
    if (!root) return;
    root.dataset.lamp = get('lamp', 'day');
    root.style.setProperty('--bvp-size', get('size', 19) + 'px');
    root.classList.toggle('nohi', !!get('nohindi', false));
  }
  function render() {
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'bvp'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
    }
    theme();
    root.textContent = '';
    var head = el('div', 'bvp-head'), panel = el('div', 'bvp-panel'), body = el('div', 'bvp-body'), page = el('div', 'bvp-page');
    panel.hidden = true;
    [['day', 'দিন'], ['sandal', 'চন্দন'], ['night', 'রাত']].forEach(function (l) {
      panel.appendChild(btn('bvp-chip', l[1], function () { put('lamp', l[0]); theme(); }));
    });
    [['অ−', -1], ['অ+', 1]].forEach(function (s) {
      panel.appendChild(btn('bvp-chip', s[0], function () { put('size', Math.max(15, Math.min(30, get('size', 19) + s[1]))); theme(); }));
    });
    var hindi = btn('bvp-toggle', '', function () {
      var mark = anchor(body);
      put('nohindi', !get('nohindi', false)); theme(); label();
      if (mark) body.scrollTop += mark.node.getBoundingClientRect().top - mark.top;
    });
    function label() {
      var off = get('nohindi', false);
      hindi.textContent = off ? 'হিন্দী দেখান' : 'হিন্দী লুকান';
      hindi.setAttribute('aria-pressed', off);
    }
    label();
    var back = btn('bvp-icon', '←', function () { history.back(); }); back.setAttribute('aria-label', 'ফিরে যান');
    var lamp = btn('bvp-icon', 'অ', function () { panel.hidden = !panel.hidden; }); lamp.setAttribute('aria-label', 'আলো ও অক্ষর');
    var close = btn('bvp-icon', '✕', closeAll); close.setAttribute('aria-label', 'বন্ধ করুন');
    head.append(back, el('span', 'bvp-where', view.title), hindi, lamp, close);
    body.appendChild(page); root.append(head, panel, body);
    view.draw(page, body);
  }
  /* হিন্দী লুকালে/দেখালে চোখের সামনের অনুচ্ছেদ যেন জায়গায় থাকে */
  function anchor(body) {
    var top = body.getBoundingClientRect().top, list = body.querySelectorAll('.bvp-b,.bvp-x,.bvp-t');
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.bottom > top && r.height) return { node: list[i], top: r.top };
    }
    return null;
  }

  function block(b) {
    if (b[0] === 'i') {
      var img = el('img', 'bvp-img'); img.alt = 'চিত্র';
      var url = DIR + 'img/' + b[1];
      fetchCached(url).then(function (r) { return r.blob(); }).then(function (blob) {
        img.onload = function () { URL.revokeObjectURL(img.src); };
        img.src = URL.createObjectURL(blob);
      }).catch(function () { img.src = url; });
      return img;
    }
    return el('p', 'bvp-' + b[0], b[1]);
  }

  /* ── প্রবেশ ── */
  function home(index) {
    return { title: 'ব্রহ্মবৈবর্ত পুরাণ', draw: function (page) {
      var top = el('div', 'bvp-arch'), cover = el('img', 'bvp-cover');
      cover.src = './cover-bvp-hd.webp'; cover.alt = '';
      top.append(cover, el('h1', '', 'সংক্ষিপ্ত ব্রহ্মবৈবর্ত পুরাণ'), el('div', 'bvp-small', 'গীতাপ্রেস, গোরখপুর · কোড ৬৩১'));
      page.appendChild(top);
      var last = get('last', null);
      if (last) page.appendChild(btn('bvp-seat', 'যেখানে থেমেছিলেন · ' + index[last.k].name + ' →', function () { open(index, last.k, last.from, last.y); }));
      index.forEach(function (k, i) {
        page.appendChild(btn('bvp-row', k.name, function () { go(hall(index, i)); }));
      });
      var find = el('form', 'bvp-find'), input = el('input');
      input.placeholder = 'শব্দ বা শ্লোকের অংশ'; input.setAttribute('aria-label', 'বইয়ে খুঁজুন');
      var send = el('button', 'bvp-chip', 'খুঁজুন'); send.type = 'submit';
      find.onsubmit = function (e) {
        e.preventDefault();
        var q = input.value.trim().normalize('NFC');
        if (q.length < 2) { say('অন্তত দুটি অক্ষর লিখুন'); return; }
        go(search(index, q));
      };
      find.append(input, send); page.appendChild(find);
      var dl = btn('bvp-row', '⬇ অফলাইনে পড়ার জন্য সংরক্ষণ করুন', async function () {
        dl.disabled = true;
        try {
          var names = [];
          for (var i = 0; i < index.length; i++) (await load(index[i].file)).forEach(function (b) { if (b[0] === 'i') names.push(b[1]); });
          for (var j = 0; j < names.length; j++) {
            await fetchCached(DIR + 'img/' + names[j]);
            dl.textContent = 'সংরক্ষণ হচ্ছে ' + bn(j + 1) + '/' + bn(names.length);
          }
          dl.textContent = '✓ সংরক্ষিত';
        } catch (e) { dl.disabled = false; say('সংরক্ষণ করা গেল না — ইন্টারনেট দেখুন'); }
      });
      page.appendChild(dl);
    } };
  }

  function hall(index, i) {
    return { title: index[i].name, draw: function (page) {
      var wait = el('div', 'bvp-small', 'খুলছে…'); page.appendChild(wait);
      load(index[i].file).then(function (blocks) {
        wait.remove();
        var grid = el('div', 'bvp-grid');
        sections(index[i], blocks).forEach(function (s) { grid.appendChild(btn('bvp-tile', s.name, function () { open(index, i, s.from); })); });
        page.appendChild(grid);
      }).catch(function () { wait.textContent = 'খোলা গেল না — ইন্টারনেট দেখে আবার চেষ্টা করুন'; });
    } };
  }

  function open(index, k, from, y, hit, swap) {
    var view = { title: index[k].name, y: y || 0, draw: function (page, body) {
      var wait = el('div', 'bvp-small', 'খুলছে…'); page.appendChild(wait);
      load(index[k].file).then(function (blocks) {
        if (!page.isConnected) return;
        wait.remove();
        var list = sections(index[k], blocks), n = 0;
        while (n + 1 < list.length && list[n + 1].from <= from) n++;
        var s = list[n];
        page.appendChild(el('h2', '', s.name));
        var target = null;
        for (var j = s.from; j < s.to; j++) {
          var node = block(blocks[j]); if (j === hit) { target = node; node.classList.add('bvp-hit'); }
          page.appendChild(node);
        }
        var nav = el('div', 'bvp-nav');
        var move = function (m) {
          if (m >= 0 && m < list.length) return function () { stack.pop(); open(index, k, list[m].from, 0, undefined, true); };
          var nk = k + (m < 0 ? -1 : 1);
          if (!index[nk]) return null;
          return function () {
            load(index[nk].file).then(function (other) {
              var l = sections(index[nk], other); stack.pop(); open(index, nk, l[m < 0 ? l.length - 1 : 0].from, 0, undefined, true);
            }).catch(function () { say('খোলা গেল না'); });
          };
        };
        [['← আগের', n - 1], ['পরের →', n + 1]].forEach(function (d) {
          var fn = move(d[1]), b = btn('bvp-chip', d[0], fn); b.disabled = !fn; nav.appendChild(b);
        });
        page.appendChild(nav);
        if (target) target.scrollIntoView({ block: 'center' }); else body.scrollTop = view.y;
        put('last', { k: k, from: s.from, y: body.scrollTop });
        body.onscroll = function () { view.y = body.scrollTop; put('last', { k: k, from: s.from, y: view.y }); };
      }).catch(function () { wait.textContent = 'খোলা গেল না — ইন্টারনেট দেখে আবার চেষ্টা করুন'; });
    } };
    if (swap) { stack.push(view); render(); } else go(view);     // আগের/পরের অংশে নতুন history ধাপ হয় না
  }

  function search(index, q) {
    return { title: 'খোঁজ: ' + q, draw: function (page) {
      var note = el('div', 'bvp-small', 'খোঁজা হচ্ছে…'); page.appendChild(note);
      Promise.all(index.map(function (k) { return load(k.file); })).then(function (all) {
        var found = 0, hideHi = get('nohindi', false);
        all.forEach(function (blocks, k) {
          blocks.forEach(function (b, j) {
            if (b[0] === 'i' || found >= 100 || (hideHi && b[0] === 'h')) return;
            var at = b[1].indexOf(q);
            if (at < 0) return;
            found++;
            page.appendChild(btn('bvp-row', index[k].name + ' · …' + b[1].slice(Math.max(0, at - 40), at + 60) + '…', function () { open(index, k, j, 0, j); }));
          });
        });
        note.textContent = found ? bn(found) + (found >= 100 ? '+ ' : ' ') + 'টি ফল' : 'কিছু পাওয়া যায়নি';
      }).catch(function () { note.textContent = 'খোঁজা গেল না — ইন্টারনেট দেখুন'; });
    } };
  }

  var css = el('style');
  css.textContent = [
    '#bvp{--bg:#f4ecdc;--paper:#fffaf0;--ink:#2b221a;--soft:#75634d;--red:#8e1b12;--brass:#a9782a;--green:#1d5c38;position:fixed;inset:0;z-index:100001;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:"Noto Serif Bengali","Noto Sans Bengali",serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
    '#bvp[data-lamp=sandal]{--bg:#e6d0a8;--paper:#f1e0bd;--soft:#665035}',
    '#bvp[data-lamp=night]{--bg:#15100c;--paper:#201913;--ink:#e9dcc3;--soft:#b3a085;--red:#f09a78;--brass:#c99a45;--green:#9ccf9f}',
    '#bvp *{box-sizing:border-box}#bvp button{font-family:inherit;cursor:pointer;color:inherit}#bvp button:disabled{opacity:.4}',
    '.bvp-head{display:flex;align-items:center;gap:4px;padding:6px 8px;border-bottom:1px solid var(--brass);background:var(--paper);flex-shrink:0}',
    '.bvp-where{flex:1;min-width:0;text-align:center;font-weight:700;color:var(--red);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.bvp-icon{min-width:38px;height:38px;border:0;border-radius:50%;background:none;font-size:18px}',
    '.bvp-toggle{height:34px;padding:0 10px;border-radius:999px;border:1px solid var(--brass);background:var(--bg);font-size:12.5px;font-weight:700;white-space:nowrap}',
    '.bvp-toggle[aria-pressed=true]{background:var(--red);color:var(--paper)!important}',
    '.bvp-panel{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:8px;background:var(--paper);border-bottom:1px solid var(--brass)}.bvp-panel[hidden]{display:none}',
    '.bvp-chip{padding:8px 16px;border-radius:999px;border:1px solid var(--brass);background:var(--paper)}',
    '.bvp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.bvp-page{max-width:740px;margin:0 auto;padding:14px 14px 48px;font-size:var(--bvp-size,19px);line-height:1.78}',
    '.bvp-page h2{color:var(--red);text-align:center;font-size:1.15em}',
    '.bvp-arch{text-align:center;margin-bottom:10px}.bvp-arch h1{color:var(--red);font-size:22px;margin:8px 0 0}.bvp-cover{width:130px;border-radius:10px;border:1px solid var(--brass)}',
    '.bvp-small{text-align:center;color:var(--soft);font-size:13px}',
    '.bvp-seat{display:block;width:100%;margin:8px 0;padding:11px;border-radius:14px;border:0;background:var(--red);color:var(--paper)!important;font-weight:700}',
    '.bvp-row{display:block;width:100%;margin:8px 0;padding:12px 14px;border-radius:14px;border:1px solid var(--brass);background:var(--paper);text-align:left;font-size:16px}',
    '.bvp-find{display:flex;gap:8px;margin:14px 0}.bvp-find input{flex:1;min-width:0;padding:9px 14px;border-radius:999px;border:1px solid var(--brass);background:var(--paper);color:var(--ink);font:inherit;font-size:15px}',
    '.bvp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.bvp-tile{padding:11px 6px;border-radius:12px;border:1px solid var(--brass);background:var(--paper);font-size:14.5px}',
    '#bvp p{margin:10px 0;white-space:pre-line}',
    '#bvp p.bvp-t{text-align:center;color:var(--red);font-weight:700}',
    '#bvp p.bvp-h{padding:8px 12px;border-left:3px solid var(--brass);font-size:.94em}',
    '#bvp p.bvp-b{padding:8px 12px;border-left:4px solid var(--green);background:color-mix(in srgb,var(--green) 8%,var(--paper));border-radius:0 10px 10px 0}',
    '#bvp p.bvp-x{padding:8px 10px;background:var(--paper);border-radius:10px}',
    '#bvp.nohi p.bvp-h{display:none}',
    '#bvp .bvp-hit{outline:2px solid var(--red)}',
    '.bvp-img{display:block;max-width:100%;margin:14px auto;border-radius:10px;border:1px solid var(--brass)}',
    '.bvp-nav{display:flex;justify-content:space-between;margin-top:20px}'
  ].join('\n');
  document.head.appendChild(css);

  window.Bvp = {
    card: function (list) {
      var c = el('div', 'st-card');
      var row = el('div'); row.style.cssText = 'display:flex;gap:12px;align-items:center';
      var img = el('img'); img.src = './cover-bvp-hd.webp'; img.alt = '';
      img.style.cssText = 'width:74px;border-radius:8px;flex:none';
      var text = el('div'); text.style.cssText = 'flex:1;min-width:0';
      text.append(el('div', 'st-name', 'ব্রহ্মবৈবর্ত পুরাণ · গীতা প্রেস'), el('div', 'st-sub', 'সংস্কৃত শ্লোক · হিন্দী · বাংলা অনুবাদ'));
      row.append(img, text); c.appendChild(row);
      var bar = el('div', 'st-row'); bar.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
      bar.appendChild(btn('st-open-btn', 'ইবুক', async function () {
        var b = this; b.disabled = true;
        try { go(home(await load('index.json'))); } catch (e) { say('বই খোলা গেল না — ইন্টারনেট দেখুন'); }
        b.disabled = false;
      }));
      bar.appendChild(btn('st-open-btn', 'ডিজিটাল PDF', function () { if (window.Bhagavatam) window.Bhagavatam.bvpPdf(); }));
      c.appendChild(bar); list.appendChild(c);
    }
  };
})();
