(function () {
  var wrap = document.getElementById("twBox");
  var svg = document.getElementById("tower");
  if (!wrap || !svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = [].slice.call(document.querySelectorAll(".tw-step"));
  var bar = document.getElementById("twBar");

  var GAP = 84, TH = 15, K = 92;
  function P(x, y, z, k, cy) { return [300 + (x - y) * 0.866 * k, cy + (x + y) * 0.5 * k - z]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  var layers = [];
  for (var i = 0; i < 5; i++) {
    var k = K * (1 - i * 0.045), base = i * GAP, top = base + TH, cy = 520;
    var g = el("g", { "class": "tw-layer" }, svg);
    var c = function (x, y, z) { return P(x, y, z, k, cy); };
    var body = el("g", { "class": "tw-body" }, g);
    el("polygon", { points: pts([c(-1, 1, base), c(1, 1, base), c(1, 1, top), c(-1, 1, top)]), "class": "tw-face side" }, body);
    el("polygon", { points: pts([c(1, -1, base), c(1, 1, base), c(1, 1, top), c(1, -1, top)]), "class": "tw-face side r" }, body);
    var tp = pts([c(-1, -1, top), c(1, -1, top), c(1, 1, top), c(-1, 1, top)]);
    el("polygon", { points: tp, "class": "tw-face topf" }, body);
    el("polygon", { points: tp, "class": "tw-tint" }, body);
    el("polyline", { points: pts([c(-1, 1, top), c(1, 1, top), c(1, -1, top)]), "class": "tw-edge" }, body);

    var det = el("g", { "class": "tw-detail" }, g), t = top;
    var c0 = c;
    c = function (x, y, z) { return c0(x * 0.62 + 0.4, y * 0.62 + 0.4, z); };
    var L = function (a, cls) { el("polyline", { points: pts(a), "class": "tw-d " + (cls || ""), pathLength: 1 }, det); };
    if (i === 0) {
      L([c(-.62, -.5, t), c(.5, -.5, t)]); L([c(-.62, -.1, t), c(.2, -.1, t)]); L([c(-.62, .3, t), c(.6, .3, t)], "hot");
    } else if (i === 1) {
      L([c(-.7, -.7, t), c(.7, -.7, t), c(.7, .7, t), c(-.7, .7, t), c(-.7, -.7, t)]);
      L([c(-.7, -.3, t), c(.7, -.3, t)]); L([c(-.1, -.3, t), c(-.1, .7, t)], "hot");
    } else if (i === 2) {
      L([c(-.1, -.55, t), c(-.6, 0, t), c(-.1, .55, t)], "hot"); L([c(.1, -.55, t), c(.6, 0, t), c(.1, .55, t)], "hot");
    } else if (i === 3) {
      L([c(-.15, 0, t), c(.15, 0, t)]);
      L([c(0, 0, t), c(0, 0, t + 46)], "hot"); L([c(-.28, -.28, t + 30), c(0, 0, t + 52), c(.28, .28, t + 30)], "hot");
    } else {
      var ring = []; for (var a = 0; a <= 24; a++) { var r = a / 24 * Math.PI * 2; ring.push(c(Math.cos(r) * .62, Math.sin(r) * .62, t)); }
      L(ring); L([c(0, 0, t), c(0, 0, t + 80)], "hot beam");
      var r2 = []; for (a = 0; a <= 24; a++) { r = a / 24 * Math.PI * 2; r2.push(c(Math.cos(r) * .3, Math.sin(r) * .3, t + 80)); }
      L(r2, "hot");
    }
    layers.push(g);
  }

  var cur = -1, timer = null, paused = false, seen = false;
  function show(act) {
    cur = act;
    layers.forEach(function (g, i) {
      g.classList.toggle("in", i <= act);
      g.classList.toggle("on", i === act);
    });
    items.forEach(function (it, i) { it.classList.toggle("on", i === act); it.classList.toggle("past", i < act); });
    bar.style.transform = "scaleY(" + ((act + 1) / 5).toFixed(2) + ")";
  }
  function next() { show(cur >= 4 ? -1 : cur + 1); }
  function tick() {
    if (paused || !seen) return;
    if (cur >= 4) { show(-1); timer = setTimeout(tick, 900); return; }
    next();
    timer = setTimeout(tick, cur === 4 ? 3800 : 2600);
  }
  function restart(ms) { clearTimeout(timer); timer = setTimeout(tick, ms); }

  items.forEach(function (it, i) {
    it.addEventListener("click", function () { paused = false; show(i); restart(6000); });
    it.addEventListener("mouseenter", function () { paused = true; clearTimeout(timer); show(i); });
    it.addEventListener("mouseleave", function () { paused = false; restart(3500); });
  });

  if (reduce) { show(4); return; }
  show(-1);
  new IntersectionObserver(function (es, io) {
    if (es[0].isIntersecting) { seen = true; io.disconnect(); restart(500); }
  }, { threshold: 0.35 }).observe(wrap);
})();
