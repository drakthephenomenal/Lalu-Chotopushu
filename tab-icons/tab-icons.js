/* ── Picture icons for the bottom tabs + brief enlarge on select ── */
(function () {
  var ICONS = {
  "vlb": "./tab-icons/vlb.webp?v=1",
  "vj": "./tab-icons/vj.webp?v=1",
  "v28": "./tab-icons/v28.webp?v=1",
  "vst": "./tab-icons/vst.webp?v=1",
  "vb": "./tab-icons/vb.webp?v=1",
  "vms": "./tab-icons/vms.webp?v=1",
  "vs": "./tab-icons/vs.webp?v=1",
  "vset": "./tab-icons/vset.webp?v=1"
};
  function init() {
    Object.keys(ICONS).forEach(function (id) {
      var btn = document.querySelector('.bnav .nb[onclick*="\'' + id + '\'"]');
      if (!btn || btn.querySelector(".tab-img")) return;
      var img = document.createElement("img");
      img.src = ICONS[id];
      img.alt = "";
      img.className = "tab-img";
      img.draggable = false;
      var old = btn.querySelector("svg");
      var wrap = document.createElement("i");
      wrap.className = "tab-wrap";
      wrap.appendChild(img);
      if (old) old.replaceWith(wrap); else btn.insertBefore(wrap, btn.firstChild);
      btn.addEventListener("click", function () {
        img.classList.remove("tab-pop");
        void img.offsetWidth; // restart the animation on every tap
        img.classList.add("tab-pop");
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* ── B&C and N&M tabs: pictures take turns every 10 seconds; the new one shows large, then shrinks ── */
(function () {
  function alternate(id, extra, startDelay) {
    var btn = document.querySelector(".bnav .nb[onclick*=\"'" + id + "'\"]");
    var first = btn && btn.querySelector(".tab-img");
    if (!first || btn.querySelector(".tab-alt")) return;
    var pics = [first], cur = 0;
    extra.forEach(function (src) {
      var img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.className = "tab-img tab-alt tab-off";
      img.draggable = false;
      first.parentNode.appendChild(img);
      pics.push(img);
    });
    function play(img, name) {
      pics.forEach(function (p) { p.classList.remove("tab-pop", "tab-swap"); });
      void img.offsetWidth;
      img.classList.add(name);
    }
    btn.addEventListener("click", function () { play(pics[cur], "tab-pop"); });
    setTimeout(function () {
      setInterval(function () {
        if (document.hidden) return;
        pics[cur].classList.add("tab-off");
        cur = (cur + 1) % pics.length;
        pics[cur].classList.remove("tab-off");
        play(pics[cur], "tab-swap");
      }, 10000);
    }, startDelay);
  }
  function init() {
    alternate("vb", ["./tab-icons/vb-2.webp?v=1"], 0);
    alternate("vms", ["./tab-icons/vms-2.webp?v=1", "./tab-icons/vms-3.webp?v=1"], 5000); // 5s after B&C, so the two never pop together
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
