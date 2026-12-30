/* Home hero: an accretion disk turning around the profile photo.
   Progressive enhancement: without this script the photo keeps its CSS ring and glow.
   - back canvas: full-bleed behind the hero (stars, disk glow, every streak)
   - front canvas: inside the photo circle, only the near side of the disk, so it passes in front
   Draws a single still frame under prefers-reduced-motion; stops when off screen or in a hidden tab. */
(function () {
  var hero = document.querySelector(".hero"), core = document.querySelector(".orbit-core");
  if (!hero || !core) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var TILT = -0.3, FLAT = 0.52, FRAME = 1000 / 32;

  function layer(cls, parent) {
    var c = document.createElement("canvas");
    c.className = cls; c.setAttribute("aria-hidden", "true");
    parent.appendChild(c);
    return c;
  }
  var back = layer("orbit-back", hero), front = layer("orbit-front", core);
  var bctx = back.getContext("2d"), fctx = front.getContext("2d"), backdrop = document.createElement("canvas");
  if (!bctx || !fctx) return;

  // fixed seed: the same sky on every visit and after every resize
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  var W, H, cx, cy, R, dpr, streaks = [], t = 0, last = 0, raf = 0, visible = true;

  function build() {
    var b = back.getBoundingClientRect(), k = core.getBoundingClientRect();
    if (!b.width || !k.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height; R = k.width / 2;
    cx = k.left - b.left + R; cy = k.top - b.top + R;
    [back, backdrop].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    front.width = front.height = 2 * R * dpr;

    seed = 7;
    var g = backdrop.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // no stars behind the header or the words: at this size they read as stray accents
    var x = hero.querySelector(".hero-text").getBoundingClientRect();
    for (var i = 0, n = Math.round(W * H / 5200); i < n; i++) {
      var m = rnd(), sx = rnd() * W, sy = rnd() * H;
      if (sy < 72 || (sx > x.left - b.left - 12 && sx < x.right - b.left && sy > x.top - b.top - 12 && sy < x.bottom - b.top + 12)) continue;
      g.fillStyle = rnd() > 0.8 ? "#f0c78c" : "#c9dcf0";
      g.globalAlpha = 0.1 + m * m * 0.55;
      g.beginPath(); g.arc(sx, sy, 0.35 + m * m * 0.75, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    g.translate(cx, cy); g.rotate(TILT); g.scale(1, FLAT);
    var glow = g.createRadialGradient(0, 0, R, 0, 0, R * 3.3);
    glow.addColorStop(0, "rgba(240,162,59,0.42)");
    glow.addColorStop(0.3, "rgba(184,119,35,0.15)");
    glow.addColorStop(1, "rgba(184,119,35,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(0, 0, R * 3.3, 0, 7); g.fill();

    streaks = [];
    for (i = 0, n = W < 700 ? 600 : 1300; i < n; i++) {
      var d = Math.pow(rnd(), 1.75), r = 1.58 + d * 1.7;
      streaks.push({
        r: r * R, a: rnd() * 6.2832, len: 0.08 + rnd() * rnd() * 1.1, v: 0.42 / Math.pow(r, 1.5),
        w: 0.5 + rnd() * 1.1, o: (0.2 + rnd() * 0.65) * Math.pow(1 - d, 1.1),
        c: d < 0.05 ? "#ffe6bd" : d < 0.22 ? "#f9c67c" : d < 0.6 ? "#f0a23b" : "#b87723"
      });
    }
  }

  function draw() {
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.globalCompositeOperation = "source-over"; bctx.globalAlpha = 1;
    bctx.clearRect(0, 0, back.width, back.height);
    bctx.drawImage(backdrop, 0, 0);
    bctx.setTransform(dpr, 0, 0, dpr, cx * dpr, cy * dpr);
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, front.width, front.height);
    fctx.setTransform(dpr, 0, 0, dpr, R * dpr, R * dpr);
    bctx.globalCompositeOperation = fctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < streaks.length; i++) {
      var s = streaks[i], a = (s.a + t * s.v) % 6.2832, mid = a + s.len / 2;
      // the side turning toward the viewer is brighter, as in a real disk
      stroke(bctx, s, a, s.o * (1 + 0.7 * Math.cos(mid)));
      if (s.r * FLAT < R && Math.sin(mid) > 0) stroke(fctx, s, a, s.o * (1 + 0.7 * Math.cos(mid)));
    }
  }
  function stroke(ctx, s, a, o) {
    ctx.globalAlpha = Math.min(o, 1); ctx.strokeStyle = s.c; ctx.lineWidth = s.w;
    ctx.beginPath(); ctx.ellipse(0, 0, s.r, s.r * FLAT, TILT, a, a + s.len); ctx.stroke();
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    var dt = now - last;
    if (dt < FRAME) return;
    last = now; t += Math.min(dt, 100) / 1000;
    draw();
  }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (!still.matches && visible && !document.hidden) raf = requestAnimationFrame(tick);
  }

  build(); if (W) draw();
  hero.classList.add("has-orbit");
  run();
  new ResizeObserver(function () { build(); if (W) draw(); }).observe(hero);
  new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; run(); }).observe(hero);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
})();
