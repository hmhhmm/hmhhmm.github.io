(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $("#year").textContent = new Date().getFullYear();

  // Live clock (Kuala Lumpur)
  var clock = $("#clock");
  var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  function tick() { clock.textContent = fmt.format(new Date()).replace(/:/g, " : "); }
  tick(); setInterval(tick, 1000);

  // Menu overlay
  var btn = $("#menuBtn");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open);
  }
  btn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  $$("#menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Scroll progress
  var bar = $("#progress");
  window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  // Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(function (el) { io.observe(el); });

  // Count-up numbers
  var co = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      var el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      if (reduce) { el.textContent = end.toFixed(dec); return; }
      var t0 = performance.now(), dur = 1600;
      (function step(t) {
        var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach(function (el) { co.observe(el); });

  // Chrome 3D shapes drawn as SVG
  function flower() {
    var p = "";
    for (var i = 0; i < 12; i++) {
      p += '<g transform="rotate(' + (i * 30) + ')">' +
        '<ellipse cx="0" cy="-54" rx="17" ry="46" fill="url(#chrome)" stroke="url(#irid)" stroke-width="1.2"/>' +
        '<ellipse cx="-5" cy="-62" rx="3.5" ry="26" fill="#fff" opacity=".6" filter="url(#soft)"/>' +
        '<ellipse cx="7" cy="-40" rx="2.5" ry="14" fill="#9fe8ff" opacity=".35" filter="url(#soft)"/></g>';
    }
    return '<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs>' + defs() + '</defs><g class="spin">' + p + '</g></svg>';
  }
  function rings() {
    var p = "";
    for (var i = 0; i < 3; i++) {
      var y = (i - 1) * 24;
      p += '<g transform="translate(0 ' + y + ')">' +
        '<ellipse cx="0" cy="0" rx="62" ry="40" fill="none" stroke="url(#chromeR)" stroke-width="15"/>' +
        '<ellipse cx="0" cy="0" rx="62" ry="40" fill="none" stroke="url(#irid)" stroke-width="2" opacity=".8"/>' +
        '<ellipse cx="-20" cy="-30" rx="26" ry="3.5" fill="#fff" opacity=".6" filter="url(#soft)"/></g>';
    }
    return '<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs>' + defs() + '</defs><g transform="rotate(-24)"><g class="spin">' + p + '</g></g></svg>';
  }
  var uid = 0;
  function defs() {
    return '<linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050505"/><stop offset=".25" stop-color="#9a9d9a"/><stop offset=".45" stop-color="#ffffff"/><stop offset=".65" stop-color="#4a4d4a"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient>' +
      '<linearGradient id="chromeR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset=".3" stop-color="#2a2c2a"/><stop offset=".55" stop-color="#ffffff"/><stop offset=".8" stop-color="#3a3c3a"/><stop offset="1" stop-color="#cfcfcf"/></linearGradient>' +
      '<linearGradient id="irid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6ec4"/><stop offset=".5" stop-color="#4fd8ff"/><stop offset="1" stop-color="#b6ff5a"/></linearGradient>' +
      '<filter id="soft"><feGaussianBlur stdDeviation="1.4"/></filter>';
  }
  $$(".chrome").forEach(function (el) {
    el.innerHTML = el.dataset.shape === "rings" ? rings() : flower();
  });

  if (reduce) return;

  // Parallax: shapes drift with scroll and the mouse
  var shapes = $$(".chrome").map(function (el) { return { el: el, speed: parseFloat(el.dataset.speed || 0) }; });
  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener("pointermove", function (e) {
    mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });
  (function loop() {
    tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
    var sy = window.scrollY;
    shapes.forEach(function (s) {
      var off = s.el.parentElement.getBoundingClientRect().top;
      s.el.style.transform = "translate3d(" + (tx * 40 * (s.speed > 0 ? 1 : -1)) + "px," + (ty * 30 + off * s.speed * 0.12) + "px,0)";
    });
    requestAnimationFrame(loop);
  })();

  // Magnetic pills
  $$(".pill").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
    });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });
})();
