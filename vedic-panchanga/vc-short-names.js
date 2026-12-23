/* Short event names inside Vaishnava Calendar day boxes.
   Only the boxes change; the list and day details keep the full names. */
(function () {
  var SHORT = [
    ['ঝুলন যাত্রা সমাপ্ত · বলরাম পূর্ণিমা', 'ঝুলন শেষ · বলরাম'], ['ঝুলন যাত্রা শুরু', 'ঝুলন শুরু'],
    ['শ্রীকৃষ্ণ জন্মাষ্টমী', 'জন্মাষ্টমী'], ['শ্রীরাধাষ্টমী', 'রাধাষ্টমী'], ['শ্রীরামনবমী', 'রামনবমী'],
    ['শ্রীনৃসিংহ চতুর্দশী', 'নৃসিংহ চতুর্দশী'], ['পানিহাটি চিড়া-দই মহোৎসব', 'চিড়া-দই'], ['গুরু (ব্যাস) পূর্ণিমা', 'গুরু পূর্ণিমা'],
    ['শারদ (রাস) পূর্ণিমা', 'রাস পূর্ণিমা'], ['কার্তিক পূর্ণিমা (দামোদর মাস সমাপ্ত)', 'কার্তিক পূর্ণিমা'],
    ['রাধাকুণ্ড স্নান (বহুলাষ্টমী)', 'রাধাকুণ্ড স্নান'], ['শ্রীনিত্যানন্দ ত্রয়োদশী', 'নিত্যানন্দ ত্রয়োদশী'], ['শ্রীগৌর পূর্ণিমা', 'গৌর পূর্ণিমা'],
    ['শ্রীল ভক্তিবিনোদ ঠাকুরের', 'ভক্তিবিনোদ'], ['শ্রীল গৌরকিশোর দাস বাবাজীর', 'গৌরকিশোর'],
    ['শ্রীল ভক্তিসিদ্ধান্ত সরস্বতী ঠাকুরের', 'ভক্তিসিদ্ধান্ত'], ['শ্রীল প্রভুপাদের', 'প্রভুপাদ'],
    ['শ্রীঅদ্বৈত আচার্যের', 'অদ্বৈত'], ['শ্রীমধ্বাচার্যের', 'মধ্বাচার্য'],
    ['শ্রীনরহরি সরকার ঠাকুরের', 'নরহরি'], ['শ্রীগদাধর পণ্ডিতের', 'গদাধর']
  ];
  function shorten(t) {
    // appearance and disappearance days: the picture shows who, so write only the word
    var gone = t.match(/তিরোভাব|आविर्भाव|আবির্ভাব|तिरोभाव|Disappearance|Appearance/);
    if (gone) return gone[0];
    SHORT.forEach(function (p) { t = t.split(p[0]).join(p[1]); });
    return t.replace(/\s*—\s*একাদশী ব্রত/, ' একাদশী').replace(/\s*—\s*एकादशी व्रत/, ' एकादशी');
  }
  function apply(root) {
    root.querySelectorAll('.vc-cell').forEach(function (cell) {
      var w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var s = shorten(n.nodeValue);
        if (s !== n.nodeValue) n.nodeValue = s;
      }
    });
  }
  // the calendar view is created only when first opened, so watch the page for it
  function init() {
    var queued = false;
    new MutationObserver(function (list) {
      if (queued) return;
      var hit = list.some(function (m) {
        var t = m.target;
        return t.closest && (t.closest('#vaishnava-view') || document.getElementById('vaishnava-view'));
      });
      if (!hit) return;
      queued = true;
      Promise.resolve().then(function () {
        queued = false;
        var root = document.getElementById('vaishnava-view');
        if (root) apply(root);
      });
    }).observe(document.body, { childList: true, subtree: true });
    var now = document.getElementById('vaishnava-view');
    if (now) apply(now);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
