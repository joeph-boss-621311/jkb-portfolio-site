(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = document.getElementById('hero');

  let dpr = Math.min(window.devicePixelRatio || 1, innerWidth <= 900 ? 1.25 : 2);
  let width, height;
  const dimColor = [242, 240, 236];
  const starColor = [242, 240, 236];
  // The hero is always dark. While shader-fx.js draws the WebGL black hole (it sets .fx-bh on
  // the hero) this 2D black hole and starfield fade out; they fade back in if the shader stops.
  let fade2d = 1;
  let cxPx = 0, cyPx = 0, sc = 1;

  // #hero declares --bh-x / --bh-y (% of the hero, or px): the one place the black hole sits.
  function axis(v, size, dflt) {
    v = (v || '').trim();
    if (!v) return size * dflt;
    const n = parseFloat(v);
    if (isNaN(n)) return size * dflt;
    return v.slice(-1) === '%' ? size * n / 100 : n;
  }

  function resize() {
    width = hero.offsetWidth;
    height = hero.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = getComputedStyle(hero);
    cxPx = axis(cs.getPropertyValue('--bh-x'), width, 0.64);
    cyPx = axis(cs.getPropertyValue('--bh-y'), height, 0.46);
    sc = Math.max(0.42, Math.min(1, width / 1100));
    buildStarfield();
  }

  // ===== BACKGROUND STARFIELD =====
  let starfield = [];
  function buildStarfield() {
    const count = Math.round((width * height) / 9000);
    starfield = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.1 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.5,
    }));
  }

  // ===== ORBITAL SYSTEM =====
  const FOCAL = 620;

  // six orbits (one per service); exactly one planet is cool blue
  const ORBITS = [
    { rx: 120, rz: 84, tilt: 0.35, speed: 0.58, phase: 0.0, planetR: 4.5, color: 'gold', trail: false },
    { rx: 180, rz: 132, tilt: -0.22, speed: 0.44, phase: 1.4, planetR: 4, color: 'gold', trail: false },
    { rx: 250, rz: 196, tilt: 0.5, speed: 0.33, phase: 3.1, planetR: 5.5, color: 'blue', trail: true },
    { rx: 325, rz: 256, tilt: -0.4, speed: 0.24, phase: 4.6, planetR: 3.5, color: 'gold', trail: false },
    { rx: 405, rz: 322, tilt: 0.15, speed: 0.17, phase: 2.2, planetR: 5, color: 'gold', trail: true },
    { rx: 490, rz: 392, tilt: -0.1, speed: 0.12, phase: 5.3, planetR: 3.5, color: 'gold', trail: false },
  ];
  const ORBIT_SEGMENTS = 90;

  let mouseTargetX = 0, mouseTargetY = 0;
  let mouseX = 0, mouseY = 0;
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mouseTargetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseTargetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  hero.addEventListener('mouseleave', () => { mouseTargetX = 0; mouseTargetY = 0; });

  function rotateGlobal(x, y, z, ay, ax) {
    let x1 = x * Math.cos(ay) - z * Math.sin(ay);
    let z1 = x * Math.sin(ay) + z * Math.cos(ay);
    let y1 = y * Math.cos(ax) - z1 * Math.sin(ax);
    let z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
    return { x: x1, y: y1, z: z2 };
  }

  function project(x, y, z) {
    const scale = FOCAL / (FOCAL + z);
    return {
      x: cxPx + x * sc * scale,
      y: cyPx + y * sc * scale,
      scale,
      z,
    };
  }

  function orbitPoint(orbit, angle) {
    // point on ellipse in its own orbital plane (y=0), then tilt around X
    const px = Math.cos(angle) * orbit.rx;
    const pz0 = Math.sin(angle) * orbit.rz;
    const py = pz0 * Math.sin(orbit.tilt);
    const pz = pz0 * Math.cos(orbit.tilt);
    return { x: px, y: py, z: pz };
  }

  // black hole ring — a very dense particle field, pre-rendered ONCE to an
  // offscreen canvas (tens of thousands of dots is fine as a one-time cost;
  // doing that per-frame would tank the framerate). Each animation frame just
  // rotates and draws this texture, which is effectively free.
  const BH_CORE_R = 40;
  const BH_FIELD_SIZE = 320;
  const bhField = document.createElement('canvas');
  bhField.width = BH_FIELD_SIZE;
  bhField.height = BH_FIELD_SIZE;
  (function buildBhField() {
    const fctx = bhField.getContext('2d');
    const c = BH_FIELD_SIZE / 2;
    const rMin = BH_CORE_R * 1.0;
    const rMax = BH_CORE_R * 3.15;
    const count = 70000;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      // biased toward rMin so particles pack tighter near the event horizon
      // and thin out toward the outer edge, instead of even density per area
      const radius = rMin + Math.pow(Math.random(), 2.3) * (rMax - rMin);
      const x = c + Math.cos(angle) * radius;
      const y = c + Math.sin(angle) * radius;
      const b = 0.2 + Math.random() * 0.7;
      const g = 195 + Math.floor(Math.random() * 45);
      const bl = 130 + Math.floor(Math.random() * 55);
      fctx.fillStyle = `rgba(255,${g},${bl},${b.toFixed(2)})`;
      fctx.fillRect(x, y, 1, 1);
    }
  })();

  function drawBlackHole(cx, cy, t) {
    const coreR = BH_CORE_R;
    const tiltAngle = -0.32;
    const squash = 0.36;
    const outerR = coreR * 3.1;

    // tight, contained glow — not a haze covering the whole hero
    const glow = ctx.createRadialGradient(cx, cy, coreR * 0.6, cx, cy, outerR * 1.35);
    glow.addColorStop(0, 'rgba(255,195,130,0.22)');
    glow.addColorStop(0.55, 'rgba(217,140,80,0.08)');
    glow.addColorStop(1, 'rgba(217,140,80,0)');
    ctx.beginPath();
    ctx.fillStyle = glow;
    ctx.arc(cx, cy, outerR * 1.35, 0, Math.PI * 2);
    ctx.fill();

    const fieldRotation = t * 0.04; // 2x the original rotation speed

    function drawField(isBack) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltAngle);
      ctx.scale(1, squash);
      ctx.beginPath();
      if (isBack) ctx.rect(-outerR * 1.2, -outerR * 1.2, outerR * 2.4, outerR * 1.2);
      else ctx.rect(-outerR * 1.2, 0, outerR * 2.4, outerR * 1.2);
      ctx.clip();
      ctx.rotate(fieldRotation);
      ctx.drawImage(bhField, -BH_FIELD_SIZE / 2, -BH_FIELD_SIZE / 2);
      ctx.restore();
    }

    // back half of the particle field (renders behind the core)
    drawField(true);

    // event horizon — solid, always circular
    ctx.beginPath();
    ctx.fillStyle = '#040404';
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    // glowing rim right at the edge of the void
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,225,180,0.9)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(255,200,140,0.85)';
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // front half of the particle field (renders in front of the core)
    drawField(false);
  }

  function animate(timeMs) {
    const t = timeMs / 1000;
    ctx.clearRect(0, 0, width, height);

    mouseX += (mouseTargetX - mouseX) * 0.04;
    mouseY += (mouseTargetY - mouseY) * 0.04;
    const ay = t * 0.06 + mouseX * 0.4;
    const ax = 0.18 + mouseY * 0.25;

    fade2d += ((hero.classList.contains('fx-bh') ? 0 : 1) - fade2d) * 0.06;
    if (fade2d > 0.01) {
      ctx.globalAlpha = fade2d;

      // starfield (subtle twinkle, static positions)
      for (const s of starfield) {
        const tw = 0.35 + Math.sin(t * s.speed + s.phase) * 0.25;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${starColor[0]},${starColor[1]},${starColor[2]},${(tw * 0.5).toFixed(3)})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // centerpiece — a procedurally drawn black hole: tilted accretion disk
      // (conic-gradient ring split into back/front halves around a circular
      // event horizon), plus a thin lensed rim. Matter flows via the slowly
      // rotating gradient sweep, not by spinning the whole shape.
      const core = project(0, 0, 0);
      drawBlackHole(core.x, core.y, t);

      ctx.globalAlpha = 1;
    }

    // orbit paths + planets
    for (const orbit of ORBITS) {
      // path
      ctx.beginPath();
      for (let i = 0; i <= ORBIT_SEGMENTS; i++) {
        const angle = (i / ORBIT_SEGMENTS) * Math.PI * 2;
        const p3 = orbitPoint(orbit, angle);
        const r = rotateGlobal(p3.x, p3.y, p3.z, ay, ax);
        const p = project(r.x, r.y, r.z);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = `rgba(${dimColor[0]},${dimColor[1]},${dimColor[2]},0.10)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // planet position
      const angle = orbit.phase + t * orbit.speed;
      const p3 = orbitPoint(orbit, angle);
      const r = rotateGlobal(p3.x, p3.y, p3.z, ay, ax);
      const p = project(r.x, r.y, r.z);
      const depthT = Math.min(Math.max((p.z + 500) / 1000, 0), 1);
      const radius = orbit.planetR * p.scale;

      const glowR = radius * 6;
      const isGold = orbit.color !== 'blue';
      const rgb = isGold ? '217,154,78' : '150,175,255';
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
      grad.addColorStop(0, `rgba(${rgb},${(0.55 * (0.4 + depthT * 0.6)).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.beginPath();
      ctx.fillStyle = grad;
      ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = isGold ? '#e6b077' : '#9fb4ff';
      ctx.arc(p.x, p.y, Math.max(radius, 1.2), 0, Math.PI * 2);
      ctx.fill();

      // short trailing arc for a couple of planets
      if (orbit.trail) {
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const trailAngle = angle - i * 0.05;
          const tp3 = orbitPoint(orbit, trailAngle);
          const tr = rotateGlobal(tp3.x, tp3.y, tp3.z, ay, ax);
          const tp = project(tr.x, tr.y, tr.z);
          if (i === 0) ctx.moveTo(tp.x, tp.y); else ctx.lineTo(tp.x, tp.y);
        }
        ctx.strokeStyle = `rgba(${rgb},0.25)`;
        ctx.lineWidth = Math.max(radius * 0.6, 1);
        ctx.stroke();
      }
    }

    __next(canvas,animate);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(animate);
})();
