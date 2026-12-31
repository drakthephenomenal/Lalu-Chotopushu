/* শ্রীরামগীতা (সটীক — গীতাপ্রেস, গোরখপুর) — সাধক-সঞ্জীবনী গীতার আদলে পাঠকক্ষ।
   ডাটা: ./ramgita-book.json?v=1 (প্রথমবার খুললেই লোড হয় ও অফলাইন ক্যাশে থাকে)। */
(function () {
  'use strict';
  var CACHE = 'ramgita-v1';
  var BOOK_URL = './ramgita-book.json?v=1';
  var PRE = 'rg-';
  var stack = [], root = null, book = null, loading = null;

  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var en = function (s) { return String(s).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function get(k, fb) { try { var v = localStorage.getItem(PRE + k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function put(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) {} }
  function lampGet(k, fb) { try { var v = localStorage.getItem('sj-' + k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function lampPut(k, v) { try { localStorage.setItem('sj-' + k, JSON.stringify(v)); } catch (e) {} }

  async function ensureBook() {
    if (book) return book;
    if (!loading) loading = (async function () {
      var cache = null, res = null;
      try { cache = await caches.open(CACHE); res = await cache.match(BOOK_URL); } catch (e) {}
      if (!res) {
        res = await fetch(BOOK_URL);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        if (cache) cache.put(BOOK_URL, res.clone()).catch(function () {});
      }
      book = await res.json();
      return book;
    })();
    try { return await loading; } catch (e) { loading = null; throw e; }
  }

  /* ── CSS (সাধক-সঞ্জীবনী গীতার exact color palette ও capsule design) ── */
  var style = el('style');
  style.textContent = [
    '#rg{--bg:#f4ecdc;--paper:#fffaf0;--ink:#2b221a;--soft:#75634d;--red:#8e1b12;--brass:#a9782a;--green:#1d5c38;--blue:#1d4680;--plum:#5e2a78;position:fixed;inset:0;z-index:100001;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:"Noto Serif Bengali","Noto Sans Bengali",serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}',
    '#rg[data-lamp=sandal]{--bg:#e6d0a8;--paper:#f1e0bd;--soft:#665035}',
    '#rg[data-lamp=night]{--bg:#15100c;--paper:#201913;--ink:#e9dcc3;--soft:#b3a085;--red:#f09a78;--brass:#c99a45;--green:#9ccf9f;--blue:#a9c4ee;--plum:#d3aee6}',
    '#rg *{box-sizing:border-box}#rg button{font-family:inherit;cursor:pointer;color:inherit}#rg button:disabled{opacity:.35}#rg :focus-visible{outline:2px solid var(--brass);outline-offset:2px}',
    '.rg-head{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--brass);background:var(--paper);flex-shrink:0}',
    '.rg-where{flex:1;min-width:0;text-align:center;font-weight:700;color:var(--red);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rg-icon{min-width:40px;height:40px;border:0;border-radius:50%;background:none;font-size:19px;display:flex;align-items:center;justify-content:center}',
    '.rg-icon.on{background:color-mix(in srgb,var(--brass) 35%,transparent)}',
    '.rg-close{font-weight:700;color:var(--red)!important}',
    '.rg-panel{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;background:var(--paper);border-bottom:1px solid var(--brass);flex-shrink:0}',
    '.rg-panel[hidden]{display:none}',
    '.rg-lamp{padding:8px 14px;border-radius:22px;border:1px solid var(--brass);background:var(--bg);font-size:14px}',
    '.rg-lamp-day{background:#fffaf0;color:#2b221a!important}.rg-lamp-sandal{background:#e6d0a8;color:#2b221a!important}.rg-lamp-night{background:#15100c;color:#e9dcc3!important}',
    '.rg-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.rg-page{max-width:740px;margin:0 auto;padding:14px 14px 48px;font-size:var(--rg-size,19px);line-height:1.78}',
    /* Home entrance arch */
    '.rg-arch{text-align:center;padding:16px 14px 14px;margin:0 auto 12px;max-width:600px;border:1px solid var(--brass);border-radius:64px 64px 14px 14px;background:var(--paper);box-shadow:inset 0 0 0 5px var(--paper),inset 0 0 0 6px var(--brass)}',
    '.rg-arch h1{margin:2px 0 0;color:var(--red);font-size:26px;line-height:1.35}',
    '.rg-arch h2{margin:2px 0 0;color:var(--red);font-size:15.5px;font-weight:600;line-height:1.4}',
    '.rg-small{text-align:center;color:var(--soft);font-size:13px;margin:3px 0}',
    '.rg-seat{display:block;width:100%;margin:10px 0;padding:11px 16px;border-radius:14px;border:0;background:var(--red);color:var(--paper)!important;font-weight:700;font-size:15.5px;line-height:1.45}',
    '.rg-find{display:flex;gap:8px;margin-top:10px}',
    '.rg-find input{flex:1;min-width:0;padding:10px 16px;border-radius:24px;border:1px solid var(--brass);background:var(--paper);color:var(--ink);font:inherit;font-size:15px;-webkit-user-select:text;user-select:text}',
    '.rg-find button{border-radius:24px;border:1px solid var(--brass);background:var(--paper);padding:0 16px;font-size:14.5px;font-weight:700}',
    '.rg-rule{display:flex;align-items:center;gap:10px;margin:18px 0 12px;font-size:14.5px;color:var(--brass);font-weight:700}',
    '.rg-rule:before,.rg-rule:after{content:"";flex:1;border-top:1px solid var(--brass)}',
    /* Golden rounded section capsules */
    '.rg-capsules{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}',
    '.rg-capsule{display:flex;align-items:center;gap:9px;width:100%;text-align:left;min-height:48px;padding:8px 14px;border-radius:999px;border:1px solid #a86b00;background:linear-gradient(165deg,#ffe27a 0%,#ffc62e 55%,#eda310 100%);box-shadow:inset 0 0 0 3px #ffd95c,inset 0 0 0 4px #a86b00;color:#3a2200!important;font-size:15px;font-weight:700;line-height:1.3}',
    '.rg-cap-num{flex:none;min-width:26px;height:26px;border-radius:50%;background:#6e1208;color:#ffe27a;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center}',
    '.rg-cap-tx{flex:1;min-width:0}',
    '.rg-cap-sub{display:block;font-size:11.5px;font-weight:600;color:#5a3200;opacity:.92}',
    '.rg-capsule.seen{background:linear-gradient(165deg,#f0cf65 0%,#e0ae24 55%,#d18f0e 100%)}',
    '.rg-top-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}',
    '.rg-pill{height:34px;padding:0 14px;border-radius:999px;border:1px solid #a86b00;background:linear-gradient(165deg,#ffe27a,#eda310);color:#3a2200!important;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px}',
    /* Reading cards */
    '.rg-altar{margin:6px 0 18px;padding:18px 14px 14px;text-align:center;border:1px solid var(--brass);border-radius:100px 100px 14px 14px/44px 44px 14px 14px;background:var(--paper);box-shadow:inset 0 0 0 4px var(--paper),inset 0 0 0 5px color-mix(in srgb,var(--brass) 60%,transparent)}',
    '.rg-altar h2{margin:0;color:var(--red);font-size:1.18em;line-height:1.4}',
    '.rg-altar .rg-small{margin:4px 0 0}',
    '.rg-invoc{margin:10px 0 16px;padding:12px 14px;border:1px solid var(--brass);border-radius:14px;background:var(--paper);text-align:center}',
    '.rg-speaker{text-align:center;color:var(--blue);font-weight:700;font-size:.95em;margin:18px 0 6px}',
    '.rg-vcard{margin:16px 0;padding:14px 14px 12px;border:1px solid color-mix(in srgb,var(--brass) 58%,transparent);border-radius:16px;background:var(--paper);position:relative}',
    '.rg-vhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
    '.rg-vnum{display:inline-flex;align-items:center;justify-content:center;padding:2px 14px;border-radius:999px;background:linear-gradient(165deg,#ffe27a,#eda310);border:1px solid #a86b00;color:#3a2200;font-size:.82em;font-weight:700}',
    '.rg-fav{border:1px solid #a86b00;background:#fff3c4;color:#6e1208!important;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:700}',
    '.rg-fav.on{background:#8a1c10;color:#ffd700!important}',
    '.rg-sanskrit{color:var(--red);font-weight:700;text-align:center;white-space:pre-line;line-height:1.85;margin:6px 0 12px;font-size:1.03em}',
    '.rg-hindi{margin:10px 0;padding:10px 12px;border-left:3px solid var(--brass);background:color-mix(in srgb,var(--bg) 55%,var(--paper));border-radius:0 10px 10px 0;font-size:.93em;line-height:1.75}',
    '.rg-lbl{display:block;font-size:.78em;font-weight:700;color:var(--brass);margin-bottom:2px;letter-spacing:.2px}',
    '.rg-bangla{margin:10px 0 2px;padding:10px 13px;border:1.5px solid var(--green);border-left:5px solid var(--green);background:color-mix(in srgb,var(--green) 8%,var(--paper));border-radius:10px;color:var(--ink);font-size:.95em;line-height:1.76}',
    '.rg-bangla .rg-lbl{color:var(--green)}',
    '.rg-note{margin:12px 0;padding:10px 13px;border-radius:12px;border:1px dashed var(--brass);background:var(--paper);color:var(--soft);font-size:.86em;line-height:1.68}',
    '.rg-colophon{text-align:center;margin:24px 0 10px;padding:12px;border-top:1px solid var(--brass);border-bottom:1px solid var(--brass);color:var(--red);font-weight:700;font-size:.96em}',
    '.rg-hit{margin:10px 0;padding:12px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--brass) 55%,transparent);background:var(--paper);text-align:left;display:block;width:100%}',
    '.rg-hit b{color:var(--red);display:block;font-size:.92em}',
    '.rg-hit span{color:var(--ink);font-size:.86em;display:block;line-height:1.55}',
    '.rg-nav{display:flex;gap:10px;margin-top:26px}',
    '.rg-turn{flex:1;padding:12px 10px;border-radius:14px;border:1px solid var(--brass);background:var(--paper);font-size:15px;font-weight:700;color:var(--red)!important}',
    '@media (max-width:520px){.rg-page{padding:10px 10px 44px}.rg-arch{padding:10px 10px 9px;border-radius:36px 36px 12px 12px}.rg-arch h1{font-size:21px}.rg-arch h2{font-size:13px}.rg-capsules{grid-template-columns:1fr}.rg-capsule{min-height:42px;padding:6px 12px;font-size:14px}.rg-vcard{padding:11px 11px 10px}}'
  ].join('');
  document.head.appendChild(style);

  /* ── Navigation & Android back button ── */
  function go(view) { stack.push(view); history.pushState({ rg: stack.length }, ''); render(); }
  function swap(view) { stack[stack.length - 1] = view; render(); }
  function closeAll() {
    var depth = stack.length;
    stack.length = 0;
    render();
    if (depth > 0) { try { history.go(-depth); } catch (e) {} }
  }
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.rg) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });

  function applyTheme() {
    if (!root) return;
    root.dataset.lamp = lampGet('lamp', 'day');
    root.style.setProperty('--rg-size', lampGet('size', 19) + 'px');
  }

  function render() {
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'rg'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) {
        root.addEventListener(n, function (e) { e.stopPropagation(); });
      });
    }
    applyTheme();
    root.textContent = '';

    var head = el('div', 'rg-head'), body = el('div', 'rg-body'), page = el('div', 'rg-page');
    var back = btn('rg-icon', '←', function () { history.back(); }); back.setAttribute('aria-label', 'ফিরে যান');
    var lamp = btn('rg-icon', 'অ', function () { panel.hidden = !panel.hidden; }); lamp.setAttribute('aria-label', 'আলো ও অক্ষর');
    var panel = el('div', 'rg-panel'); panel.hidden = true;
    [['day', 'দিনের আলো'], ['sandal', 'চন্দন'], ['night', 'রাতের প্রদীপ']].forEach(function (l) {
      add(panel, btn('rg-lamp rg-lamp-' + l[0], l[1], function () { lampPut('lamp', l[0]); applyTheme(); }));
    });
    [['অ−', -1], ['অ+', 1]].forEach(function (s) {
      add(panel, btn('rg-lamp', s[0], function () {
        lampPut('size', Math.max(15, Math.min(30, lampGet('size', 19) + s[1])));
        applyTheme();
      }));
    });
    var closeBtn = btn('rg-icon rg-close', '✕', closeAll); closeBtn.setAttribute('aria-label', 'বন্ধ করুন');

    add(head, back, el('span', 'rg-where', view.title), lamp, closeBtn);
    add(body, page); add(root, head, panel, body);
    view.draw(page, body);
    if (view.scrollToId) {
      setTimeout(function () {
        var target = document.getElementById(view.scrollToId);
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 20);
    }
    back.focus({ preventScroll: true });
  }

  /* ── Bookmarks ── */
  function favList() { return get('fav', []); }
  function isFav(key) { return favList().indexOf(key) !== -1; }
  function toggleFav(key) {
    var f = favList(), idx = f.indexOf(key);
    if (idx === -1) f.push(key); else f.splice(idx, 1);
    put('fav', f);
    return idx === -1;
  }

  /* ── Views ── */
  function sectionView(secIdx, scrollToId) {
    var sec = book.sections[secIdx];
    var seen = get('seen', {}); seen[sec.id] = 1; put('seen', seen);
    put('last', { idx: secIdx, title: sec.title });

    return {
      title: bn(sec.num) + '. ' + sec.title,
      scrollToId: scrollToId || null,
      draw: function (page) {
        var altar = el('div', 'rg-altar');
        add(altar, el('div', 'rg-small', book.om + ' · অধ্যায় ' + bn(sec.num)), el('h2', '', sec.title));
        if (sec.source) add(altar, el('div', 'rg-small', sec.source));
        add(page, altar);

        // Opening invocation on section 1
        if (secIdx === 0 && book.invocation) {
          var inv = el('div', 'rg-invoc');
          add(inv, el('div', 'rg-small', 'মঙ্গলাচরণ'), el('div', 'rg-sanskrit', book.invocation.sanskrit));
          var ib = el('div', 'rg-bangla');
          add(ib, el('span', 'rg-lbl', 'বাংলা অনুবাদ'), document.createTextNode(book.invocation.bangla));
          add(inv, ib);
          add(page, inv);
        }

        if (sec.kind === 'gita') {
          sec.verses.forEach(function (v) {
            if (v.speaker) add(page, el('div', 'rg-speaker', v.speaker));
            var card = el('div', 'rg-vcard');
            card.id = 'rg-v-' + v.nums[0];
            var fKey = sec.id + ':' + v.label;
            var vh = el('div', 'rg-vhead');
            add(vh, el('span', 'rg-vnum', 'শ্লোক ' + v.label));
            var fb = btn('rg-fav' + (isFav(fKey) ? ' on' : ''), isFav(fKey) ? '★ সংরক্ষিত' : '☆ প্রিয়', function () {
              var on = toggleFav(fKey);
              fb.textContent = on ? '★ সংরক্ষিত' : '☆ প্রিয়';
              fb.classList.toggle('on', on);
            });
            add(vh, fb);
            add(card, vh, el('div', 'rg-sanskrit', v.sanskrit));
            if (v.hindi_bn) {
              var hi = el('div', 'rg-hindi');
              add(hi, el('span', 'rg-lbl', 'হিন্দী টীকা (বাংলা হরফে)'), document.createTextNode(v.hindi_bn));
              add(card, hi);
            }
            if (v.bangla) {
              var bdx = el('div', 'rg-bangla');
              add(bdx, el('span', 'rg-lbl', 'বাংলা অনুবাদ'), document.createTextNode(v.bangla));
              add(card, bdx);
            }
            add(page, card);
          });

          if (sec.notes && sec.notes.length) {
            add(page, el('div', 'rg-rule', 'পাদটীকা'));
            sec.notes.forEach(function (nt) { add(page, el('div', 'rg-note', nt)); });
          }

          if (secIdx === 11 && book.colophon) {
            add(page, el('div', 'rg-colophon', book.colophon));
          }
        } else {
          // Stotra (S13) or Dhyan (S14)
          if (sec.speaker) add(page, el('div', 'rg-speaker', sec.speaker));
          var scard = el('div', 'rg-vcard');
          add(scard, el('div', 'rg-sanskrit', sec.sanskrit));
          if (sec.hindi_bn) {
            var shi = el('div', 'rg-hindi');
            add(shi, el('span', 'rg-lbl', 'হিন্দী টীকা (বাংলা হরফে)'), document.createTextNode(sec.hindi_bn));
            add(scard, shi);
          }
          if (sec.bangla) {
            var sbn = el('div', 'rg-bangla');
            add(sbn, el('span', 'rg-lbl', sec.kind === 'stotra' ? 'বাংলা ভাবানুবাদ' : 'বাংলা অনুবাদ'), document.createTextNode(sec.bangla));
            add(scard, sbn);
          }
          add(page, scard);
        }

        // Prev / Next navigation
        var nav = el('div', 'rg-nav');
        if (secIdx > 0) add(nav, btn('rg-turn', '← পূর্ববর্তী', function () { swap(sectionView(secIdx - 1)); }));
        else add(nav, btn('rg-turn', '↑ সূচীপত্র', function () { history.back(); }));
        if (secIdx < book.sections.length - 1) add(nav, btn('rg-turn', 'পরবর্তী →', function () { swap(sectionView(secIdx + 1)); }));
        add(page, nav);
      }
    };
  }

  function favView() {
    return {
      title: 'সংরক্ষিত শ্লোক',
      draw: function (page) {
        var list = favList();
        if (!list.length) { add(page, el('div', 'rg-small', 'এখনো কোনো শ্লোক সংরক্ষিত হয়নি। শ্লোকের পাশে “☆ প্রিয়” চাপুন।')); return; }
        list.forEach(function (key) {
          var parts = key.split(':'), sid = parts[0], lbl = parts[1];
          var sIdx = book.sections.findIndex(function (s) { return s.id === sid; });
          if (sIdx < 0) return;
          var sec = book.sections[sIdx];
          var v = sec.verses.find(function (x) { return x.label === lbl; });
          if (!v) return;
          var b = btn('rg-hit', '', function () { go(sectionView(sIdx, 'rg-v-' + v.nums[0])); });
          add(b, el('b', '', 'শ্লোক ' + v.label + ' · ' + sec.title), el('span', '', (v.bangla || v.sanskrit).slice(0, 120) + '…'));
          add(page, b);
        });
      }
    };
  }

  function searchView(q) {
    return {
      title: 'খোঁজ: ' + q,
      draw: function (page) {
        var ql = q.toLowerCase(), hits = [];
        book.sections.forEach(function (sec, sIdx) {
          if (sec.kind === 'gita') {
            sec.verses.forEach(function (v) {
              var hay = (v.sanskrit + ' ' + v.hindi_bn + ' ' + v.bangla).toLowerCase();
              if (hay.indexOf(ql) !== -1) hits.push({ sIdx: sIdx, title: 'শ্লোক ' + v.label + ' · ' + sec.title, text: v.bangla || v.hindi_bn, anchor: 'rg-v-' + v.nums[0] });
            });
          } else {
            var hay2 = (sec.title + ' ' + sec.sanskrit + ' ' + sec.hindi_bn + ' ' + sec.bangla).toLowerCase();
            if (hay2.indexOf(ql) !== -1) hits.push({ sIdx: sIdx, title: sec.title, text: sec.bangla || sec.sanskrit, anchor: null });
          }
        });
        if (!hits.length) { add(page, el('div', 'rg-small', 'কোনো মিল পাওয়া যায়নি।')); return; }
        add(page, el('div', 'rg-small', bn(hits.length) + 'টি ফলাফল'));
        hits.slice(0, 40).forEach(function (h) {
          var b = btn('rg-hit', '', function () { go(sectionView(h.sIdx, h.anchor)); });
          add(b, el('b', '', h.title), el('span', '', h.text.slice(0, 130) + (h.text.length > 130 ? '…' : '')));
          add(page, b);
        });
      }
    };
  }

  function homeView() {
    return {
      title: 'শ্রীরামগীতা',
      draw: function (page) {
        var arch = el('div', 'rg-arch');
        add(arch,
          el('div', 'rg-small', book.om),
          el('h1', '', book.title),
          el('h2', '', book.subtitle),
          el('div', 'rg-small', book.credit)
        );
        add(page, arch);

        var last = get('last', null);
        if (last && book.sections[last.idx]) {
          add(page, btn('rg-seat', 'যেখানে থেমেছিলেন · ' + last.title + ' →', function () { go(sectionView(last.idx)); }));
        } else {
          add(page, btn('rg-seat', 'প্রথম অধ্যায় থেকে পাঠ শুরু করুন →', function () { go(sectionView(0)); }));
        }

        // Search box (shloka number 1..62 or keyword)
        var form = el('form', 'rg-find'), inp = el('input'), note = el('div', 'rg-small');
        inp.placeholder = 'শ্লোক সংখ্যা (১–৬২) বা শব্দ খুঁজুন';
        inp.setAttribute('aria-label', 'শ্লোক বা শব্দ খুঁজুন');
        var submit = el('button', '', 'খুঁজুন'); submit.type = 'submit';
        form.onsubmit = function (e) {
          e.preventDefault(); note.textContent = '';
          var q = inp.value.trim();
          if (!q) return;
          var m = en(q).match(/^(\d{1,2})$/);
          if (m) {
            var n = +m[1];
            for (var i = 0; i < book.sections.length; i++) {
              var s = book.sections[i];
              for (var j = 0; j < s.verses.length; j++) {
                if (s.verses[j].nums.indexOf(n) !== -1) {
                  go(sectionView(i, 'rg-v-' + s.verses[j].nums[0]));
                  return;
                }
              }
            }
            note.textContent = '১ থেকে ৬২ এর মধ্যে শ্লোক সংখ্যা লিখুন';
            return;
          }
          if (q.length < 2) { note.textContent = 'অন্তত দুটি অক্ষর লিখুন'; return; }
          go(searchView(q));
        };
        add(form, inp, submit);
        add(page, form, note);

        var topRow = el('div', 'rg-top-row');
        var favCount = favList().length;
        add(topRow,
          el('span', 'rg-small', 'মোট ৬২টি শ্লোক · ১৪টি অংশ'),
          btn('rg-pill', '★ প্রিয় (' + bn(favCount) + ')', function () { go(favView()); })
        );
        add(page, topRow);

        add(page, el('div', 'rg-rule', 'বিষয়-সূচী'));

        var seen = get('seen', {});
        var grid = el('div', 'rg-capsules');
        book.sections.forEach(function (sec, idx) {
          var sub = '';
          if (sec.kind === 'gita' && sec.verses.length) {
            var firstN = sec.verses[0].nums[0];
            var lastV = sec.verses[sec.verses.length - 1];
            var lastN = lastV.nums[lastV.nums.length - 1];
            sub = firstN === lastN ? 'শ্লোক ' + bn(firstN) : 'শ্লোক ' + bn(firstN) + '–' + bn(lastN);
          } else if (sec.kind === 'stotra') sub = 'স্তব · বাংলা ভাবানুবাদ';
          else if (sec.kind === 'dhyan') sub = 'ধ্যান · হিন্দী ও বাংলা';

          var cap = btn('rg-capsule' + (seen[sec.id] ? ' seen' : ''), '', function () { go(sectionView(idx)); });
          var tx = el('span', 'rg-cap-tx', sec.title);
          if (sub) add(tx, el('span', 'rg-cap-sub', sub));
          add(cap, el('span', 'rg-cap-num', bn(sec.num)), tx);
          add(grid, cap);
        });
        add(page, grid);
      }
    };
  }

  async function open(button) {
    if (button) button.disabled = true;
    try { await ensureBook(); go(homeView()); }
    catch (e) { alert('শ্রীরামগীতা খোলা গেল না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।'); }
    if (button) button.disabled = false;
  }

  window.RamGita = {
    open: open,
    card: function (list) {
      var c = el('div', 'st-card');
      c.style.cssText = 'padding:12px 14px;border-color:rgba(255,215,0,0.45);background:linear-gradient(160deg,rgba(45,28,8,0.55),rgba(16,18,38,0.88))';
      var top = el('div', '');
      top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px';
      var info = el('div', '');
      info.style.cssText = 'flex:1;min-width:0';
      var badge = el('div', '', '॥ শ্রীহরিঃ ॥ · গীতা প্রেস, গোরখপুর');
      badge.style.cssText = 'font-size:11px;color:rgba(255,226,130,0.85);font-weight:700;margin-bottom:2px';
      var title = el('div', 'st-name', 'শ্রীরামগীতা (সটীক)');
      title.style.cssText = 'margin:0;font-size:18px;color:#ffd700';
      var sub = el('div', 'st-sub', 'হিন্দী লিপ্যন্তর ও প্রাঞ্জল বাংলা অনুবাদসহ · ৬২ শ্লোক · ১৪টি অংশ');
      sub.style.cssText = 'margin:3px 0 0;font-size:12px;color:rgba(255,235,190,0.82)';
      var sub2 = el('div', 'st-sub', 'শ্রীরাম-স্তবনম্ ও ভগবান্ শ্রীরামকা ধ্যানসহ · সাধক-সঞ্জীবনী শৈলী');
      sub2.style.cssText = 'margin:2px 0 0;font-size:11.5px;color:rgba(255,215,0,0.72)';
      add(info, badge, title, sub, sub2);
      var openBtn = btn('st-open-btn', 'খুলুন', function () { open(openBtn); });
      openBtn.style.cssText = 'flex:none;margin:0;padding:10px 18px;font-size:14px';
      add(top, info, openBtn);
      add(c, top);
      add(list, c);
    }
  };
})();
