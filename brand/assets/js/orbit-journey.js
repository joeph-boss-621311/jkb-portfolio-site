(function () {
  const scroller = document.getElementById('osScroller');
  const stage = document.getElementById('osStage');
  if (!scroller || !stage) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAMES = ['LANDING', 'WEBSITE', 'WEB APP', 'AUTOMATION', 'DESIGN', 'FIXES'];
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const sm = x => x * x * (3 - 2 * x);
  const TAU = Math.PI * 2;

  const cv = document.createElement('canvas');
  cv.className = 'oj-cv'; cv.setAttribute('aria-hidden', 'true');
  stage.insertBefore(cv, stage.firstChild);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, F = 1, cx = 0, cy = 0;
  function size() {
    dpr = Math.min(innerWidth < 900 ? 1.25 : 2, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    F = Math.min(W, H * 1.15) * 0.62;
    cx = W / 2; cy = H * (W < 700 ? 0.3 : 0.42);
  }

  const GAP = 3.2, D0 = 1.35;
  const stars = [];
  for (let i = 0; i < (innerWidth < 900 ? 80 : 180); i++) stars.push({ a: Math.random() * TAU, r: .25 + Math.random() * 2.2, z: Math.random() * 18, w: .5 + Math.random() });
  const GOLD = (a) => 'rgba(230,176,119,' + a + ')';
  const PALE = (a) => 'rgba(243,207,152,' + a + ')';

  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };

  // emblems drawn in a -1..1 box (width 2, height 1.25)
  const EMB = [
    function () { // landing: hero page
      rr(-.8, -.5, 1.6, 1, .08); ctx.stroke();
      ctx.fillStyle = GOLD(.9); rr(-.6, -.28, .8, .1, .05); ctx.fill();
      ctx.fillStyle = GOLD(.45); rr(-.6, -.1, 1.0, .06, .03); ctx.fill(); rr(-.6, .02, .7, .06, .03); ctx.fill();
      ctx.fillStyle = PALE(1); rr(-.6, .2, .42, .16, .08); ctx.fill();
      ctx.beginPath(); ctx.arc(.5, .12, .22, 0, TAU); ctx.stroke();
    },
    function () { // website: browser tabs
      rr(-.85, -.52, 1.7, 1.04, .08); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-.85, -.28); ctx.lineTo(.85, -.28); ctx.stroke();
      ctx.fillStyle = GOLD(.9); [-.7, -.58, -.46].forEach(x => { ctx.beginPath(); ctx.arc(x, -.4, .035, 0, TAU); ctx.fill(); });
      ctx.fillStyle = GOLD(.4); rr(-.7, -.15, .5, .5, .06); ctx.fill(); rr(-.1, -.15, .8, .2, .06); ctx.fill(); rr(-.1, .12, .8, .23, .06); ctx.fill();
    },
    function () { // web app: dashboard
      rr(-.85, -.52, 1.7, 1.04, .08); ctx.stroke();
      ctx.fillStyle = 'rgba(150,176,255,.85)';
      [[-.6, .1], [-.3, -.1], [0, .2], [.3, -.25], [.6, 0]].forEach(([x, y]) => { rr(x - .09, y, .18, .38 - y + .1, .05); ctx.fill(); });
      ctx.beginPath(); ctx.moveTo(-.7, .0); ctx.bezierCurveTo(-.3, -.5, .1, .3, .7, -.35); ctx.strokeStyle = PALE(1); ctx.stroke();
    },
    function () { // automation: linked nodes
      const n = [[-.6, .15], [-.1, -.3], [.35, .2], [.7, -.2]];
      ctx.beginPath(); n.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      n.forEach((p, i) => { ctx.beginPath(); ctx.arc(p[0], p[1], .13, 0, TAU); ctx.fillStyle = i % 2 ? PALE(1) : 'rgba(10,8,6,.9)'; ctx.fill(); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(-.1, -.3, .24, 0, TAU * .7); ctx.stroke();
    },
    function () { // design: curve + swatches
      ctx.beginPath(); ctx.moveTo(-.8, .3); ctx.bezierCurveTo(-.4, -.7, .2, .7, .8, -.3); ctx.stroke();
      [[-.8, .3], [.8, -.3]].forEach(p => { ctx.fillStyle = 'rgba(10,8,6,.9)'; rr(p[0] - .07, p[1] - .07, .14, .14, .04); ctx.fill(); ctx.stroke(); });
      ['rgba(246,223,184,1)', 'rgba(224,168,95,1)', 'rgba(150,176,255,1)'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-.3 + i * .3, .45, .1, 0, TAU); ctx.fill(); });
    },
    function () { // fixes: check in ring
      ctx.beginPath(); ctx.arc(0, 0, .5, 0, TAU); ctx.stroke();
      ctx.lineWidth *= 1.6; ctx.strokeStyle = PALE(1);
      ctx.beginPath(); ctx.moveTo(-.22, .02); ctx.lineTo(-.05, .2); ctx.lineTo(.26, -.17); ctx.stroke();
      ctx.save(); ctx.lineWidth /= 2.5; ctx.strokeStyle = GOLD(.5); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * .62, Math.sin(a) * .62); ctx.lineTo(Math.cos(a) * .76, Math.sin(a) * .76); ctx.stroke(); } ctx.restore();
    }
  ];

  const rail = document.createElement('div'); rail.className = 'oj-rail'; rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<i class="oj-fill"></i>' + NAMES.map((n, i) => '<b style="left:' + i * 20 + '%"></b>').join('');
  stage.appendChild(rail);
  const railFill = rail.firstChild;
  let tgt = 0, cur = 0, vel = 0, tt = 0;
  function draw() {
    railFill.style.width = (cur / 5 * 100) + '%';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const c = cur * GAP, glowK = .55 + .45 * Math.sin(tt * .7);
    const sp = Math.min(1, Math.abs(vel) * 6);

    // lens glow
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, F * .9);
    g.addColorStop(0, GOLD(.32 + .1 * glowK)); g.addColorStop(.35, 'rgba(217,154,78,.1)'); g.addColorStop(1, 'rgba(217,154,78,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // tunnel rings (twisting, dashed arcs)
    const RS = .5;
    ctx.lineCap = 'round';
    const k0 = Math.floor(c / RS);
    for (let k = k0; k < k0 + 30; k++) {
      const z = k * RS, d = z - c; if (d < .14) continue;
      const s = F / d, r = 1.05 * s;
      if (r > Math.max(W, H) * 1.6) continue;
      const fade = cl(1 - d / 15, 0, 1) * cl(d / .6, 0, 1);
      ctx.lineWidth = Math.max(.6, Math.min(5, s * .012));
      ctx.strokeStyle = GOLD(fade * .6);
      const rot = z * .55 + tt * .08;
      for (let q = 0; q < 3; q++) { const a0 = rot + q * TAU / 3; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + TAU / 3 * .72); ctx.stroke(); }
    }
    // warp streaks
    ctx.lineWidth = 1;
    for (const st of stars) {
      let d = ((st.z - c) % 18 + 18) % 18; if (d < .2) d = .2;
      const d2 = d + .25 + sp * 1.4;
      const s1 = F / d, s2 = F / d2;
      const ca = Math.cos(st.a), sa = Math.sin(st.a);
      const al = cl(1 - d / 14, 0, 1) * (.35 + sp * .5) * st.w;
      ctx.strokeStyle = PALE(al);
      ctx.beginPath(); ctx.moveTo(cx + ca * st.r * s1, cy + sa * st.r * s1); ctx.lineTo(cx + ca * st.r * s2, cy + sa * st.r * s2); ctx.stroke();
    }

    // black hole at the vanishing point
    const br = F * .085;
    g = ctx.createRadialGradient(cx, cy, br * .9, cx, cy, br * 3.2);
    g.addColorStop(0, GOLD(.85)); g.addColorStop(.18, GOLD(.3)); g.addColorStop(1, 'rgba(217,154,78,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, br * 3.2, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, .3); ctx.strokeStyle = PALE(.9); ctx.lineWidth = br * .22; ctx.beginPath(); ctx.arc(0, 0, br * 1.9, Math.PI, TAU); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, br, 0, TAU); ctx.fill();
    ctx.strokeStyle = PALE(.95); ctx.lineWidth = Math.max(1.5, br * .08); ctx.beginPath(); ctx.arc(cx, cy, br, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, .3); ctx.strokeStyle = PALE(.9); ctx.lineWidth = br * .22; ctx.beginPath(); ctx.arc(0, 0, br * 1.9, 0, Math.PI); ctx.stroke(); ctx.restore();

    // service portals, far to near
    for (let i = 5; i >= 0; i--) {
      const pk = W < 700 ? .85 : 0.7, z = i * GAP + D0, d = z - c;
      if (d < .3 || d > 11) continue;
      const near = 1 - cl(Math.abs(d - D0) / GAP, 0, 1);
      const off = (1 - sm(near)) * 1.15 / pk * .8, a = i * 2.4 + 0.6;
      const s = F / d, w = pk * s, h = w * .68;
      const x = cx + Math.cos(a) * off * s, y = cy + Math.sin(a) * off * s * .7;
      const al = cl(1 - (d - D0) / 8, 0, 1) * Math.pow(cl((d - .95) / (D0 - .95), 0, 1), 1.5);
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(Math.sin(a) * (1 - near) * .35);
      // glass body
      g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      g.addColorStop(0, 'rgba(255,240,214,.16)'); g.addColorStop(1, 'rgba(217,154,78,.05)');
      rr(-w / 2, -h / 2, w, h, h * .2); ctx.fillStyle = 'rgba(8,6,4,.55)'; ctx.fill(); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = Math.max(1, s * .012 + near * 1.5); ctx.strokeStyle = GOLD(.35 + .6 * near); ctx.stroke();
      if (near > .02) { ctx.shadowColor = 'rgba(230,176,119,.9)'; ctx.shadowBlur = 30 * near; ctx.stroke(); ctx.shadowBlur = 0; }
      // emblem
      ctx.save(); const es = w * .42; ctx.scale(es, es); ctx.translate(0, -.05);
      ctx.lineWidth = Math.max(1.2, 2.2 / es * Math.max(1, s / 200)); ctx.strokeStyle = PALE(.95);
      EMB[i](); ctx.restore();
      // tag
      ctx.fillStyle = PALE(.5 + .5 * near); ctx.font = '600 ' + Math.max(9, Math.min(15, w * .075)) + 'px JetBrains Mono, monospace';
      ctx.textAlign = 'center'; ctx.fillText('0' + (i + 1) + '  ' + NAMES[i], 0, h / 2 - h * .075);
      ctx.restore();
    }
    // vignette
    g = ctx.createRadialGradient(cx, H * .5, Math.min(W, H) * .5, cx, H * .5, Math.max(W, H) * .8);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function target() {
    const span = scroller.offsetHeight - stage.offsetHeight;
    const p = span > 0 ? cl(-scroller.getBoundingClientRect().top / span, 0, 1) : 0;
    tgt = p * 5;
  }
  size(); target();
  window.addEventListener('resize', () => { size(); target(); if (reduce) draw(); });
  window.addEventListener('scroll', target, { passive: true });
  if (reduce) { cur = tgt; draw(); window.addEventListener('scroll', () => { cur = tgt; draw(); }, { passive: true }); return; }
  let raf = 0, vis = true, last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt;
    const nx = cur + (tgt - cur) * (1 - Math.pow(1e-9, dt)); vel = (nx - cur) / Math.max(dt, .001) * .05; cur = nx;
    draw();
    raf = vis ? requestAnimationFrame(frame) : 0;
  }
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(stage);
  raf = requestAnimationFrame(frame);
})();
