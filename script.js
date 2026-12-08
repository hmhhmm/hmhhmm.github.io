(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $("#year").textContent = new Date().getFullYear();

  // Scroll progress, header state, active link
  var header = $("#header"), bar = $("#progress");
  var links = $$(".nav-links a[href^='#']");
  var sections = links.map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    header.classList.toggle("scrolled", h.scrollTop > 20);
    var y = h.scrollTop + 120, cur = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === cur); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Close mobile menu after tapping a link
  links.forEach(function (a) { a.addEventListener("click", function () { $("#nav-toggle").checked = false; }); });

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
      (function tick(t) {
        var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach(function (el) { co.observe(el); });

  // Typing effect
  var words = ["Multi-agent AI builder", "RAG and GraphRAG engineer", "Hackathon team leader", "Data Science student"];
  var typed = $("#typed"), wi = 0, ci = 0, del = false;
  if (reduce) {
    typed.textContent = words[0];
  } else {
    (function type() {
      var w = words[wi];
      typed.textContent = w.slice(0, ci);
      if (!del && ci === w.length) { del = true; return setTimeout(type, 1500); }
      if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; }
      ci += del ? -1 : 1;
      setTimeout(type, del ? 35 : 75);
    })();
  }

  if (reduce) return;

  // Cursor glow
  var glow = $("#cursorGlow");
  window.addEventListener("pointermove", function (e) {
    glow.style.transform = "translate(" + (e.clientX - window.innerWidth / 2) + "px," + (e.clientY - window.innerHeight / 2) + "px)";
  }, { passive: true });

  // 3D tilt on cards
  $$(".tilt").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = "transform .08s";
      el.style.transform = "perspective(800px) rotateX(" + (-y * 7) + "deg) rotateY(" + (x * 9) + "deg) translateY(-4px)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transition = "transform .5s";
      el.style.transform = "";
    });
  });

  // Magnetic buttons
  $$(".magnetic").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
    });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });

  // Particle network background
  var cv = $("#bg"), ctx = cv.getContext("2d"), pts = [], W, H, mouse = { x: -999, y: -999 };
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(90, Math.floor(innerWidth * innerHeight / 17000));
    pts = [];
    for (var i = 0; i < n; i++) pts.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 });
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  resize();
  (function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283);
      ctx.fillStyle = "rgba(34,211,238,.8)"; ctx.fill();
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
        if (d < 18000) {
          ctx.strokeStyle = "rgba(139,92,246," + (0.28 * (1 - d / 18000)) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
      if (md < 25000) {
        ctx.strokeStyle = "rgba(244,114,182," + (0.5 * (1 - md / 25000)) + ")";
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  })();
})();
