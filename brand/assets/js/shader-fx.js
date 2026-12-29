/* JKB hero: a realistic black hole (custom WebGL2 shader, no library).
   Two black holes share one space: the supermassive one in the centre, with its glowing accretion disk,
   and on mouse/trackpad devices a stellar-mass one (a fifth of the mass) that follows the cursor with
   inertia. Every pixel's light ray is traced through the gravity of both at once (Schwarzschild), so
   each bends the light around it, the far side of the disk wraps over the top of the central hole, the
   two shadows merge into one void when they come close, and light that skims a hole draws its photon
   ring. Behind them, the hero's grid, stars and gold light rays are redrawn so they bend too; the rays
   come from a source behind the central hole but off its centre, so the hole visibly bends them.
   Visual layer only: hero-canvas.js keeps drawing its 2D black hole until this is ready, and again
   whenever it is off (no WebGL2, or a device too slow even at the lowest quality). With reduce-motion
   on it draws one still frame. The hero is a permanently dark band, so it runs in both themes. The
   hole's position is declared by the hero's CSS (--bh-x / --bh-y, px or %), so a phone can lift it
   above the headline. Add ?fxdebug to the address to see what it is doing. */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const pageLoaded = () => document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
const idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 2500 }) : setTimeout(r, 1200)));

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 uRes;     // drawing buffer (device px)
uniform vec2 uSize;    // hero size (CSS px)
uniform float uScale;  // device px per CSS px
uniform float uTime;
uniform vec2 uCenter;  // central black hole (CSS px from the hero's top-left)
uniform vec2 uLight;   // where the gold light rays come from: behind the hole, off its centre
uniform float uRs;     // its Schwarzschild radius (CSS px)
uniform vec3 uMouse;   // cursor black hole: x, y (CSS px), presence 0..1 (grows in and out)
uniform float uRays;   // gold light-ray strength
uniform float uReach;  // how far the light rays reach (CSS px)
uniform float uGain;   // accretion disk brightness
uniform int uSS;       // rays per pixel near the shadows (4 = smooth void edges, 1 on slower devices)

const float RIN = 3.0;          // disk inner edge: innermost stable orbit (Schwarzschild radii)
const float ROUT = 9.5;         // disk outer edge
const float MCUR = 0.2;         // cursor black hole mass (central = 1): stellar-mass next to supermassive
const float RB = 20.0;          // rays are traced within RB * mass of a hole; weak-field bending beyond
const float LBG = 18.0;         // distance from the two holes to the background they bend
const float ROLL = 0.32;        // on-screen tilt of the disk (rises to the right, like the 2D one)
const float ELEV = 0.21;        // camera height above the disk plane (rad)

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

// Everything behind the two black holes, as style.css + hero-canvas.js drew it (#hero colour and gold
// glow, the ::before grid, the stars) plus gold light rays fanning out from a bright source behind the
// central hole but off its centre, so its light passes beside the hole and visibly bends around it,
// exactly like light passing the cursor hole. s = CSS px, already bent.
vec3 background(vec2 s) {
  const vec3 INK = vec3(242.0, 240.0, 236.0) / 255.0;
  const vec3 GOLD = vec3(217.0, 154.0, 78.0) / 255.0;
  vec3 col = vec3(10.0 / 255.0);
  float dg = length((s - uCenter) / vec2(500.0, 320.0));
  col = mix(col, GOLD, 0.22 * max(0.0, 1.0 - dg / 0.65));
  vec2 gd = abs(mod(s - 0.5 + 32.0, 64.0) - 32.0);
  vec2 line = clamp(1.0 - (gd - 0.5) * uScale, 0.0, 1.0);
  float mg = 0.5 * 0.10 * max(0.0, 1.0 - length((s - (uCenter + vec2(0.02, -0.02) * uSize)) / vec2(700.0, 500.0)) / 0.72);
  col = mix(col, INK, mg * line.x);
  col = mix(col, INK, mg * line.y);
  vec2 cell = floor(s / 95.0);
  vec2 sp = (cell + 0.15 + 0.7 * vec2(h21(cell), h21(cell + 5.3))) * 95.0;
  float sr = 0.3 + 1.1 * h21(cell + 3.1);
  float tw = 0.35 + 0.25 * sin(uTime * (0.3 + 0.5 * h21(cell + 7.7)) + 6.2832 * h21(cell + 1.3));
  col = mix(col, INK, clamp((sr - length(s - sp)) * uScale + 0.5, 0.0, 1.0) * tw * 0.42);
  vec2 rv = s - uLight;
  float rr = length(rv);
  vec2 dir = rv / max(rr, 1e-3);
  float beams = 0.55 * pow(vnoise(dir * 7.0 + vec2(uTime * 0.05, -uTime * 0.03)), 3.0)
              + 0.60 * pow(vnoise(dir * 23.0 + vec2(-uTime * 0.04, uTime * 0.06) + 13.0), 5.0)
              + 0.50 * pow(vnoise(dir * 61.0 + vec2(uTime * 0.03, uTime * 0.02) + 41.0), 8.0);
  beams *= 0.65 + 0.35 * vnoise(dir * 15.0 + vec2(rr * 0.012 - uTime * 0.08));
  col += vec3(0.85, 0.58, 0.28) * (beams * exp(-rr / uReach) * smoothstep(15.0, 90.0, rr) + 0.45 * exp(-rr / 30.0)) * uRays;
  return col;
}

// Light from the accretion disk where a ray crosses it: rgb = radiance, a = opacity.
vec4 disk(vec3 hit, float r, vec3 rayDir, vec3 N) {
  vec2 dp = vec2(hit.x, dot(hit, cross(N, vec3(1.0, 0.0, 0.0))));
  // gas orbits at the Keplerian rate (faster inside); two texture layers hand over every 5 s so the
  // shear never winds the pattern into hairlines
  float om = sqrt(0.5 / (r * r * r)) * 5.0;
  float T = 10.0, t1 = mod(uTime, T), t2 = mod(uTime + 0.5 * T, T);
  float wA = 1.0 - abs(2.0 * t1 / T - 1.0);
  float turb = mix(fbm(rot(dp, -om * t2) * 1.3 + 17.0), fbm(rot(dp, -om * t1) * 1.3 + 3.0), wA);
  float band = 0.75 + 0.25 * vnoise(vec2(r * 3.0, 0.5));
  // emission: zero at the inner edge, peaks just outside it, falls off gently outwards
  float prof = max(1.0 - sqrt(RIN / r), 0.0) * pow(4.08 / r, 2.2) / 0.1428;
  prof *= smoothstep(ROUT, ROUT - 2.5, r);
  // Doppler beaming (gas moving towards the viewer is brighter) and gravitational redshift
  vec3 vdir = normalize(cross(N, hit));
  float beta = clamp(sqrt(0.5 / max(r - 1.0, 0.05)), 0.0, 0.95);
  float delta = sqrt(1.0 - beta * beta) / (1.0 - beta * dot(vdir, -rayDir));
  float g = delta * sqrt(max(1.0 - 1.0 / r, 0.0));
  float I = prof * mix(1.0, pow(g, 3.0), 0.55) * (0.55 + 0.9 * turb) * band;   // beaming, softened ~3:1
  vec3 c = mix(vec3(0.55, 0.16, 0.03), vec3(0.95, 0.58, 0.24), smoothstep(0.0, 0.6, I));
  c = mix(c, vec3(1.0, 0.86, 0.62), smoothstep(0.5, 1.3, I));
  c = mix(c, vec3(1.0, 0.97, 0.92), smoothstep(1.3, 2.6, I));
  float a = clamp(I * 1.5, 0.0, 0.98) * smoothstep(RIN * 0.92, RIN * 1.05, r);
  return vec4(c * I * 1.2 * uGain, a);
}

// Weak-field bend picked up on a straight line beyond |z| > z0 (one side) from a hole of mass m at
// transverse offset d. Integrating both sides from 0 gives the familiar 2m/b.
vec2 tailBend(vec2 d, float m, float z0) {
  float bb = max(dot(d, d), 1e-6), b = sqrt(bb), s = sqrt(bb + z0 * z0);
  return -d / b * (m / b - m * z0 * (2.0 * z0 * z0 + 3.0 * bb) / (2.0 * b * s * s * s));
}

// Photon acceleration from both holes: each pulls like a Schwarzschild black hole (-1.5 m h^2 r / |r|^5),
// summed, which is what makes the two shadows merge into one void when they come close.
vec3 pull(vec3 x, vec3 v, vec3 c2, float m2) {
  float i1 = inversesqrt(dot(x, x));
  vec3 h1 = cross(x, v);
  vec3 a = -1.5 * dot(h1, h1) * x * (i1 * i1 * i1 * i1 * i1);
  if (m2 > 0.0) {
    vec3 r2 = x - c2;
    float i2 = inversesqrt(dot(r2, r2));
    vec3 h2 = cross(r2, v);
    a -= 1.5 * m2 * dot(h2, h2) * r2 * (i2 * i2 * i2 * i2 * i2);
  }
  return a;
}

// Colour of one pixel (q = camera-frame position in central Schwarzschild radii).
vec3 shade(vec2 q, vec2 c2xy, float m2) {
  vec3 c2 = vec3(c2xy, 0.0);
  float b1 = length(q), b2 = length(q - c2xy), rb2 = RB * m2;
  float zs = b1 < RB ? sqrt(RB * RB - b1 * b1) : 0.0;
  if (m2 > 0.0 && b2 < rb2) zs = max(zs, sqrt(rb2 * rb2 - b2 * b2));
  vec2 tin = tailBend(q, 1.0, zs) + (m2 > 0.0 ? tailBend(q - c2xy, m2, zs) : vec2(0.0));
  vec3 emit = vec3(0.0);
  float alpha = 0.0, glow = 0.0;
  bool captured = false;
  vec2 defl;
  if (zs <= 0.0) {
    defl = 2.0 * tin;                                       // far from both: weak field all the way
  } else {
    vec3 pos = vec3(q, -zs);
    vec3 vel = normalize(vec3(tin, 1.0));                   // bend picked up before the traced stretch
    vec3 N = vec3(0.0, cos(ELEV), -sin(ELEV));              // disk normal: camera slightly above it
    float side = dot(pos, N), rmin1 = 1e9, rmin2 = 1e9;
    for (int i = 0; i < 260; i++) {
      float r1 = length(pos), r2 = m2 > 0.0 ? length(pos - c2) : 1e9;
      rmin1 = min(rmin1, r1);
      rmin2 = min(rmin2, r2 / max(m2, 1e-4));
      float dt = clamp(0.06 * min(r1, r2), 0.003, 0.8);
      vel += pull(pos, vel, c2, m2) * 0.5 * dt;             // velocity Verlet
      vec3 np = pos + vel * dt;
      vel += pull(np, vel, c2, m2) * 0.5 * dt;
      float nside = dot(np, N);
      if (side * nside < 0.0) {
        vec3 hit = mix(pos, np, side / (side - nside));
        float rh = length(hit);
        if (rh > RIN * 0.92 && rh < ROUT) {
          vec4 dc = disk(hit, rh, normalize(vel), N);
          emit += (1.0 - alpha) * dc.rgb * dc.a;
          alpha += (1.0 - alpha) * dc.a;
        }
      }
      side = nside;
      pos = np;
      if (dot(pos, pos) < 1.0 || (m2 > 0.0 && length(pos - c2) < m2)) { captured = true; break; }   // horizons
      if ((pos.z > zs && vel.z > 0.0) || dot(pos, pos) > 2500.0 || alpha > 0.995) break;
    }
    // photon rings: light that skimmed a hole's photon sphere (1.5 Schwarzschild radii) without falling in
    if (!captured) glow = 0.5 * exp(-(rmin1 - 1.5) * 7.0) + (m2 > 0.0 ? 0.4 * exp(-(rmin2 - 1.5) * 4.0) : 0.0);
    vec3 v = normalize(vel);
    float z0 = max(pos.z, 0.0);
    defl = v.xy / max(v.z, 0.05) + tailBend(pos.xy, 1.0, z0) + (m2 > 0.0 ? tailBend(pos.xy - c2xy, m2, z0) : vec2(0.0));
  }
  if (captured) return 1.0 - exp(-emit * 1.6);                 // fell in: only disk light in front of it
  vec2 ub = rot(q + defl * LBG, ROLL);
  vec3 bg = background(vec2(uCenter.x + ub.x * uRs, uCenter.y - ub.y * uRs));
  return bg * (1.0 - alpha) + (1.0 - exp(-emit * 1.6)) + vec3(1.0, 0.8, 0.55) * glow * uGain * (1.0 - alpha);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;   // CSS px from the top-left
  vec2 toCam = vec2(1.0, -1.0) / uRs;
  vec2 q = rot((p - uCenter) * toCam, -ROLL);                        // camera frame, y up, rs units
  float m2 = MCUR * uMouse.z;
  vec2 c2 = rot((uMouse.xy - uCenter) * toCam, -ROLL);
  // near either shadow, average uSS rays per pixel so the void edges stay smooth; a runtime loop
  // count keeps a single copy of shade() in the compiled shader (phone compilers choke on four)
  float px = 1.0 / (uScale * uRs);
  bool near = length(q) < 4.0 || (m2 > 0.0 && length(q - c2) < 5.0 * m2 + 6.0 * px);
  int n = near ? max(uSS, 1) : 1;
  vec3 sum = vec3(0.0);
  for (int k = 0; k < n; k++) {
    vec2 o = n == 1 ? vec2(0.0) : rot(vec2(k == 1 || k == 2 ? -0.25 : 0.25, k < 2 ? 0.25 : -0.25) * px, -ROLL);
    sum += shade(q + o, c2, m2);
  }
  fragColor = vec4(sum / float(n), 1.0);
}
`;

// Adding ?fxdebug to the address shows what the effect is doing on this device (for troubleshooting).
const DEBUG = /[?&]fxdebug\b/.test(location.search);
let debugBox = null;
function debug(msg) {
  if (!DEBUG) return;
  if (!debugBox) {
    debugBox = document.createElement('div');
    debugBox.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;font:12px/1.45 ui-monospace,monospace;color:#9f9;background:rgba(0,0,0,.85);padding:10px 12px;border-radius:10px;white-space:pre-wrap;pointer-events:none';
    document.body.appendChild(debugBox);
  }
  debugBox.textContent += msg + '\n';
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  debug('shader did not compile: ' + (gl.getShaderInfoLog(s) || '').slice(0, 300));
  return null;
}

// Quality steps: [max drawing scale, rays per pixel near the shadows]. A device that can't keep the
// page smooth steps down to a lower resolution before the effect gives up.
const TIERS_DESKTOP = [[1.5, 4], [1.0, 1], [0.7, 1]];
const TIERS_PHONE = [[1.0, 1], [0.75, 1], [0.55, 1]];

function mountBlackHole(hero) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) { debug('WebGL2 not available: keeping the 2D black hole'); return; }
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  debug('GPU: ' + gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const t0 = performance.now();
  const vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { debug('shader did not link: ' + (gl.getProgramInfoLog(prog) || '').slice(0, 300)); return; }
  debug(`shader ready in ${Math.round(performance.now() - t0)} ms`);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const n of ['uRes', 'uSize', 'uScale', 'uTime', 'uCenter', 'uLight', 'uRs', 'uMouse', 'uRays', 'uReach', 'uGain', 'uSS']) U[n] = gl.getUniformLocation(prog, n);
  hero.prepend(canvas);

  // With reduce-motion on, draw one still frame (no swirling gas, no cursor hole) instead of animating.
  const still = reduceMotion;
  let alive = true, running = false, raf = 0, frames = 0, last = 0, tier = 0;
  const small = () => hero.clientWidth <= 768;
  const tiers = () => (small() ? TIERS_PHONE : TIERS_DESKTOP);
  const drawScale = () => Math.min(window.devicePixelRatio || 1, tiers()[tier][0]);
  let bhX = '', bhY = '';
  const bhAxis = (v, size, dflt) => {            // '64%' -> a share of the hero, '236px' -> fixed
    const n = parseFloat(v);
    if (!isFinite(n)) return size * dflt;
    return /px\s*$/.test(v) ? n : size * n / 100;
  };
  function resize() {
    const cs = getComputedStyle(hero);
    bhX = cs.getPropertyValue('--bh-x').trim();
    bhY = cs.getPropertyValue('--bh-y').trim();
    canvas.width = Math.max(1, Math.round(hero.clientWidth * drawScale()));
    canvas.height = Math.max(1, Math.round(hero.clientHeight * drawScale()));
    if (still && frames && running && !raf && alive) raf = requestAnimationFrame(frame);   // resizing clears it
  }

  // The cursor black hole (stellar-mass, a fifth of the central one) follows the mouse on a critically
  // damped spring, trailing it slightly like a dense mass; it grows in when the mouse enters the hero
  // and shrinks away when it leaves.
  const mouse = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, m: 0, tm: 0, seen: false };
  if (finePointer && !still) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
      if (!mouse.seen) { mouse.x = mouse.tx; mouse.y = mouse.ty; mouse.seen = true; }
      mouse.tm = 1;
    });
    hero.addEventListener('pointerleave', () => { mouse.tm = 0; });
  }

  function destroy() {
    alive = false;
    if (raf) cancelAnimationFrame(raf);
    hero.classList.remove('fx-bh');
    canvas.remove();
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); debug('graphics context lost: back to the 2D black hole'); if (alive) destroy(); });

  // Frame-rate check, 1 s after the first frame and after each step down: under 24 fps, draw at the
  // next lower quality and measure again; if even the lowest one runs under 20 fps, go back to the 2D
  // black hole. Skipped in automated browsers (navigator.webdriver), which render on the CPU.
  function measureFps(done) {
    let n = 0, t0 = 0;
    const restart = () => { n = 0; t0 = 0; };   // a hidden tab stops frames: measure again when back
    document.addEventListener('visibilitychange', restart);
    const tick = now => {
      if (!alive) return;
      if (!t0) t0 = now;
      n++;
      if (now - t0 < 2000) { requestAnimationFrame(tick); return; }
      document.removeEventListener('visibilitychange', restart);
      done(n * 1000 / (now - t0));
    };
    setTimeout(() => requestAnimationFrame(tick), 1000);
  }
  function checkSpeed() {
    if (navigator.webdriver && !DEBUG) return;
    measureFps(fps => {
      if (!alive) return;
      debug(`quality ${tier + 1}/${tiers().length} (scale ${drawScale().toFixed(2)}, ${tiers()[tier][1]} ray/px): ${fps.toFixed(1)} fps`);
      if (fps >= 24) { debug('running'); return; }
      if (tier < tiers().length - 1) { tier++; resize(); checkSpeed(); return; }
      if (fps < 20) { debug('too slow even at the lowest quality: back to the 2D black hole'); destroy(); }
      else debug('running (lowest quality)');
    });
  }

  let scrolledAt = -1e4;
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });
  function frame(now) {
    raf = 0;
    if (!alive || !running) return;
    if (!still && frames && small() && (now - scrolledAt < 140 || now - last < 30)) { raf = requestAnimationFrame(frame); return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const k = 70, c = 2 * Math.sqrt(k);
    mouse.vx += ((mouse.tx - mouse.x) * k - mouse.vx * c) * dt;
    mouse.vy += ((mouse.ty - mouse.y) * k - mouse.vy * c) * dt;
    mouse.x += mouse.vx * dt;
    mouse.y += mouse.vy * dt;
    mouse.m += (mouse.tm - mouse.m) * Math.min(1, dt * 3.5);
    const w = hero.clientWidth, h = hero.clientHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform2f(U.uSize, w, h);
    gl.uniform1f(U.uScale, canvas.width / Math.max(w, 1));
    gl.uniform1f(U.uTime, still ? 12.0 : now / 1000);
    const cx = bhAxis(bhX, w, 0.64), cy = bhAxis(bhY, h, 0.46);   // where the hero's CSS puts the black hole
    gl.uniform2f(U.uCenter, cx, cy);
    gl.uniform2f(U.uLight, cx - 40, cy - 35);   // light source just up-left of it, behind it
    gl.uniform1f(U.uRs, 14);
    gl.uniform3f(U.uMouse, mouse.x, mouse.y, mouse.m);
    // phones: the black hole sits behind the intro text, so softer light that fades before the buttons
    gl.uniform1f(U.uRays, small() ? 0.6 : 1.0);
    gl.uniform1f(U.uReach, small() ? 130 : 260);
    gl.uniform1f(U.uGain, small() ? 0.75 : 1.0);
    gl.uniform1i(U.uSS, tiers()[tier][1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (++frames === 1) {
      canvas.classList.add('is-ready');
      hero.classList.add('fx-bh');
      debug(still ? 'drawn as a still image (reduce-motion)' : 'first frame drawn: the realistic black hole is on');
      if (!still) checkSpeed();
    }
    if (!still) raf = requestAnimationFrame(frame);
  }
  function setRunning(on) {
    running = on;
    if (on && !raf && alive) { last = 0; raf = requestAnimationFrame(frame); }
  }
  resize();
  new ResizeObserver(resize).observe(hero);
  // stop drawing while scrolled away (a display:none canvas never intersects either)
  new IntersectionObserver(([e]) => setRunning(e.isIntersecting)).observe(canvas);
}

async function start() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  await pageLoaded();
  debug('JKB black hole effect v2 loaded');
  if (reduceMotion) debug('reduce-motion is on in this device\'s settings: showing a still image');
  await idle();
  mountBlackHole(hero);
}
start();
