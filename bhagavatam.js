/* Srimad Bhagavatam (Bangla PDFs): skandha/chapter list, online reading, offline download.
   PDFs come from GitHub and are kept in their own cache, which app updates must not delete. */
(function () {
  'use strict';
  var INDEX = 'https://raw.githubusercontent.com/radhanamejapcounter-svg/mass-downloader/main/chapter-links.txt';
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var CACHE = 'bhagavatam-v1';
  var chapters = null, saved = new Set(), stack = [], root = null, job = null, pdfReady = null, cleanup = null;

  var T = {
    bn: { title: 'শ্রীমদ্ভাগবতম্', sub: 'স্কন্ধ ও অধ্যায় · অনলাইন ও অফলাইন পাঠ', open: 'খুলুন', sk: 'স্কন্ধ', all: '⬇ সম্পূর্ণ ভাগবত ডাউনলোড (প্রায় ১.৩ GB)', one: '⬇ এই স্কন্ধ ডাউনলোড', del: '🗑 ডাউনলোড মুছুন', stop: 'থামান', off: 'অফলাইনে আছে', load: 'লোড হচ্ছে…', err: 'লোড করা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', fail: 'টি ডাউনলোড হয়নি — আবার চাপুন', ask: 'প্রায় ১.৩ GB ডাউনলোড হবে। Wi-Fi ব্যবহার করা ভালো। শুরু করব?', askDel: 'ডাউনলোড করা ফাইল মুছবেন?', retry: 'আবার চেষ্টা' },
    hi: { title: 'श्रीमद्भागवतम् (বাংলা)', sub: 'स्कन्ध एवं अध्याय · ऑनलाइन और ऑफ़लाइन पाठ', open: 'खोलें', sk: 'स्कन्ध', all: '⬇ सम्पूर्ण भागवत डाउनलोड (लगभग 1.3 GB)', one: '⬇ यह स्कन्ध डाउनलोड', del: '🗑 डाउनलोड हटाएँ', stop: 'रोकें', off: 'ऑफ़लाइन उपलब्ध', load: 'लोड हो रहा है…', err: 'लोड नहीं हुआ। इंटरनेट जाँचकर फिर कोशिश करें।', fail: ' डाउनलोड नहीं हुए — फिर दबाएँ', ask: 'लगभग 1.3 GB डाउनलोड होगा। Wi-Fi बेहतर है। शुरू करें?', askDel: 'डाउनलोड की गई फ़ाइलें हटाएँ?', retry: 'फिर कोशिश' }
  };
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
      out.push({ name: name, url: lines[i + 1], sk: m ? Number(m[1]) : 0 });
    }
    return out;
  }
  async function loadIndex() {
    if (!chapters) {
      var list = parse(await (await cached(INDEX)).text());
      if (!list.length) throw new Error('empty list');
      chapters = list;
    }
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
    if (n < list.length) body.appendChild(btn('bh-act', label, function () { if (!confirmFirst || window.confirm(t().ask)) download(list); }));
    if (n) body.appendChild(btn('bh-act', t().del, function () { remove(list); }));
  }

  function skandhas(body) {
    actions(body, chapters, t().all, true);
    var groups = [...new Set(chapters.map(function (c) { return c.sk; }))].sort(function (a, b) { return a - b; });
    groups.forEach(function (sk) {
      var list = chapters.filter(function (c) { return c.sk === sk; });
      var name = sk ? t().sk + ' ' + sk : '—';
      var mark = list.every(has) ? ' ✓' : '';
      body.appendChild(btn('bh-row', name + mark + '  (' + list.length + ')', function () { go({ title: name, draw: function (b) { chapterList(b, list); } }); }));
    });
  }
  function chapterList(body, list) {
    actions(body, list, t().one);
    list.forEach(function (ch) {
      var row = el('div', 'bh-line');
      row.appendChild(btn('bh-row', ch.name, function () { go({ title: ch.name, chapter: ch, draw: function (b) { reader(b, ch); } }); }));
      var d = btn('bh-dl', has(ch) ? '✓' : '⬇', function () { if (!has(ch)) download([ch]); });
      d.setAttribute('aria-label', has(ch) ? t().off : t().one);
      row.appendChild(d); body.appendChild(row);
    });
  }

  function reader(body, ch) {
    var alive = true, doc = null, task = null, io = null, key = 'bh-page:' + ch.url;
    cleanup = function () { alive = false; if (io) io.disconnect(); if (task) task.destroy(); };
    var status = el('div', 'bh-info', t().load); body.appendChild(status);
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
        var vp = page.getViewport({ scale: box.clientWidth * ratio / base.width });
        var cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        box.style.aspectRatio = base.width + ' / ' + base.height;
        box.appendChild(cv);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
      body.redraw = function () { pages.forEach(function (p) { io.unobserve(p); p.textContent = ''; io.observe(p); }); };
      for (var n = 1; n <= doc.numPages; n++) {
        var box = el('div', 'bh-page'); box.dataset.n = n; box.style.aspectRatio = v1.width + ' / ' + v1.height;
        body.appendChild(box); pages.push(box); io.observe(box);
      }
      var last = 0; try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      if (pages[last]) body.scrollTop = pages[last].offsetTop - body.offsetTop;
      body.onscroll = function () {
        var y = body.scrollTop + body.offsetTop + 40, i = 0;
        while (i + 1 < pages.length && pages[i + 1].offsetTop <= y) i++;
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
    if (!root) { root = el('div'); root.id = 'bh'; document.body.appendChild(root); }
    var y = keepScroll === true && root.lastChild ? root.lastChild.scrollTop : 0;
    root.textContent = '';
    var head = el('div', 'bh-head'), body = el('div', 'bh-body');
    head.appendChild(btn('bh-back', '←', function () { history.back(); }));
    head.appendChild(el('span', '', view.title));
    if (view.chapter) {
      var zoom = 1;
      head.appendChild(btn('bh-back', '＋', function () {
        zoom = zoom >= 2 ? 1 : zoom + 0.5;
        body.style.setProperty('--bh-zoom', zoom * 100 + '%');
        if (body.redraw) body.redraw();
      }));
    }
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
    '.bh-line{display:flex;gap:8px;align-items:center}.bh-page{width:var(--bh-zoom,100%);margin:0 auto 8px;background:#fff}.bh-page canvas{width:100%;display:block}';
  document.head.appendChild(css);

  window.Bhagavatam = {
    // The card shown at the top of the Brahma Madhva Gaudiya folder.
    card: function (list) {
      var c = el('div', 'st-card');
      c.appendChild(el('div', 'st-name', t().title));
      c.appendChild(el('div', 'st-sub', t().sub));
      var row = el('div', 'st-row'); c.appendChild(row);
      row.appendChild(btn('st-open-btn', t().open, async function () {
        var b = this; b.disabled = true;
        try { await loadIndex(); go({ title: t().title, draw: skandhas }); }
        catch (e) { say(t().err); }
        b.disabled = false;
      }));
      list.appendChild(c);
    },
    _parse: parse
  };
})();
