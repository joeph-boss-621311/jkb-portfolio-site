/* JKB Universe: one particle field that changes shape as you scroll.
   0 orbits round the black hole, 1 spiral galaxy, 2 warp tunnel, 3 helix, 4 gold sea, 5 the JKB mark.
   WebGL draws it; phones without WebGL get the same shapes on a 2D canvas. */
(function () {
'use strict';
var cv = document.getElementById('universe'); if (!cv) return;
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
var phone = Math.min(screen.width, innerWidth) < 820;
var TAU = Math.PI * 2, W = 0, H = 0, dpr = 1, chapters = [], stage = 0, target = 0, shown = false;

/* deterministic random so both renderers agree */
var s0 = 7; function rnd() { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }

var N = phone ? 16000 : 42000;
var seed = new Float32Array(N * 4), gal = new Float32Array(N * 3), hel = new Float32Array(N * 3), mark = new Float32Array(N * 3);

function markPoints() {
  var c = document.createElement('canvas'); c.width = 520; c.height = 200;
  var g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 170px "Space Grotesk", Arial, sans-serif'; g.fillText('JKB.', 260, 108);
  var d = g.getImageData(0, 0, 520, 200).data, pts = [];
  for (var y = 0; y < 200; y += 2) for (var x = 0; x < 520; x += 2) if (d[(y * 520 + x) * 4 + 3] > 128) pts.push([(x - 260) / 100, -(y - 100) / 100]);
  return pts;
}
function fillMark() {
  var p = markPoints();
  for (var i = 0; i < N; i++) {
    var q = p[(i * 7919) % p.length] || [0, 0], stray = i % 11 === 0;
    mark[i * 3] = q[0] + (stray ? (rnd() - .5) * 6 : (rnd() - .5) * .03);
    mark[i * 3 + 1] = q[1] + (stray ? (rnd() - .5) * 4 : (rnd() - .5) * .03);
    mark[i * 3 + 2] = stray ? (rnd() - .5) * 3 : (rnd() - .5) * .25;
  }
}
for (var i = 0; i < N; i++) {
  seed[i * 4] = rnd(); seed[i * 4 + 1] = rnd(); seed[i * 4 + 2] = rnd(); seed[i * 4 + 3] = rnd();
  var arm = i % 3, r = Math.pow(rnd(), .8) * 2.6 + .08, a = arm * TAU / 3 + r * 2.1 + (rnd() - .5) * .7 / (r * .6 + .4);
  gal[i * 3] = Math.cos(a) * r; gal[i * 3 + 1] = (rnd() - .5) * .24 * Math.exp(-r * .6); gal[i * 3 + 2] = Math.sin(a) * r;
  var y = (rnd() - .5) * 5, st = i % 2, t = y * 2.3 + st * Math.PI, rung = i % 9 === 0, k = rung ? rnd() * 2 - 1 : 1;
  if (rung) { y = Math.round(y * 4) / 4; t = y * 2.3; }
  hel[i * 3] = Math.cos(t) * .85 * k + (rnd() - .5) * .08; hel[i * 3 + 1] = y; hel[i * 3 + 2] = Math.sin(t) * .85 * k + (rnd() - .5) * .08;
}
fillMark();

/* where each shape sits on screen: x, y (share of half screen), size, brightness */
var DESK = [[.46, .02, 1.05, 1], [.55, 0, .95, .62], [0, 0, 1.1, .8], [.62, 0, 1, .6], [0, -.55, 1.15, .55], [0, .3, 1, 1]];
var PHON = [[0, .52, .93, 1], [0, .15, 1, .45], [0, 0, 1.25, .85], [.5, 0, .9, .4], [0, -.6, 1.3, .45], [0, .46, .62, 1]];
var TINT = [[1, .72, .34], [1, .62, .26], [.62, .72, 1], [1, .8, .45], [1, .55, .2], [1, .8, .46]];
function mix(a, b, t) { return a + (b - a) * t; }
function place() {
  var i = Math.min(4, Math.max(0, Math.floor(stage))), f = stage - i, T = (innerWidth < 900 ? PHON : DESK);
  f = f * f * (3 - 2 * f);
  var o = { x: mix(T[i][0], T[i + 1][0], f), y: mix(T[i][1], T[i + 1][1], f), s: mix(T[i][2], T[i + 1][2], f), a: mix(T[i][3], T[i + 1][3], f),
    w: i === 0 ? 1 - f : 0, c: [mix(TINT[i][0], TINT[i + 1][0], f), mix(TINT[i][1], TINT[i + 1][1], f), mix(TINT[i][2], TINT[i + 1][2], f)] };
  o.u = unit() * o.s;
  if (holeEl && o.w > 0) { findHole(); var k = o.w; o.x = mix(o.x, holePos.x, k); o.y = mix(o.y, holePos.y, k); o.u = mix(o.u, holePos.u / 1, k) ; }
  return o;
}
var holeEl = document.getElementById('hole'), holePos = null;
function findHole() { if (!holeEl) return; var r = holeEl.getBoundingClientRect(); holePos = { x: (r.left + r.width / 2) / innerWidth * 2 - 1, y: 1 - (r.top + r.height / 2) / innerHeight * 2, u: r.width / 13 * (innerWidth < 900 ? 1 : .95) }; }
function formed() { return window.__collapse === undefined ? 1 : window.__collapse; }
function unit() { return innerWidth < 900 ? Math.min(W * .2, H * .12) : Math.min(W * .115, H * .2); }

function measure() {
  findHole();
  chapters = [].slice.call(document.querySelectorAll('[data-stage]')).map(function (el) {
    return { at: el.getBoundingClientRect().top + scrollY, v: +el.getAttribute('data-stage') };
  });
}
function scrollStage() {
  if (!chapters.length) return +(cv.getAttribute('data-fixed') || 0);
  var mid = scrollY + innerHeight * .55, v = chapters[0].v;
  for (var i = 1; i < chapters.length; i++) {
    var c = chapters[i], start = c.at - innerHeight * .25, p = (mid - start) / (innerHeight * .6);
    if (p <= 0) break;
    v = mix(chapters[i - 1].v, c.v, Math.min(1, p));
  }
  return v;
}
function size() {
  dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); measure();
}

var VS = [
'attribute vec4 aS; attribute vec3 aG; attribute vec3 aH; attribute vec3 aM;',
'uniform float uT, uStage, uUnit, uDpr, uA, uSize, uForm; uniform vec2 uRes, uC, uTilt; uniform vec3 uTint; uniform float uLens, uE;',
'varying vec3 vCol;',
'vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}',
'vec3 rotX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}',
/* orbiting structures: tilted rings of dust with bright planets, around the hole */
'vec4 hole(vec4 s){',
'  float n=floor(s.x*4.); float r=2.15+n*.62+(s.y-.5)*.05*(1.+n);',
'  bool planet=s.w>.9965; float a=s.z*6.2831+uT*.7/(1.+n*.7); if(planet) a=n*2.3+uT*.7/(1.+n*.7);',
'  if(planet) r=2.15+n*.62;',
'  float fm=smoothstep(.6+n*.06,.84+n*.05,uForm); r*=mix(2.7,1.,fm); a+=(1.-fm)*(2.+n);'+
'  vec3 p=vec3(cos(a)*r,(s.y-.5)*(1.-fm)*2.5,sin(a)*r); p=rotX(p,.33+n*.03); float c=cos(-.2),q=sin(-.2); p=vec3(c*p.x-q*p.y,q*p.x+c*p.y,p.z);',
'  float br=planet?2.6:(.22+.3*s.y); if(length(p.xy)<1.55) br*=.12;',
'  return vec4(p,br*fm);',
'}',
'vec4 shape(float k){',
'  if(k<.5) return hole(aS);',
'  if(k<1.5){vec3 p=rotX(rotY(aG,uT*.12),.95); return vec4(p, .55+1.1*exp(-length(aG)*1.1));}',
'  if(k<2.5){float a=aS.x*6.2831+uT*.05; float r=1.25+aS.y*aS.y*1.9; float z=mod(aS.z*14.+uT*1.3+scrollz(),14.)-11.;',
'    return vec4(cos(a)*r,sin(a)*r,z,.35+.9*smoothstep(-11.,1.,z));}',
'  if(k<3.5){vec3 p=rotY(aH,uT*.45+uStage); return vec4(p,.9);}',
'  if(k<4.5){float x=(aS.x-.5)*9., z=(aS.y-.5)*6.; float y=sin(x*1.3+uT)*.22+sin(z*1.9-uT*1.3)*.2+sin((x+z)*.7+uT*.6)*.18;',
'    vec3 p=rotX(vec3(x,y,z),.34); return vec4(p,.45+max(y,0.)*2.2);}',
'  vec3 p=rotY(aM,sin(uT*.5)*.28); return vec4(p,1.05);',
'}',
'void main(){',
'  float i=floor(min(uStage,4.999)), f=clamp(uStage-i,0.,1.);',
'  float g=clamp(f*1.5-aS.w*.5,0.,1.); g=g*g*(3.-2.*g);',
'  vec4 p=shape(i); if(g>0.001) p=mix(p,shape(i+1.),g);',
'  float burst=sin(g*3.14159); p.xy+=vec2(aS.x-.5,aS.y-.5)*burst*1.3; p.z+=(aS.z-.5)*burst*1.6;',
'  vec3 q=rotX(rotY(p.xyz,uTilt.x*.22),uTilt.y*.16);',
'  float persp=5./max(.6,5.-q.z);',
'  vec2 px=q.xy*uUnit*persp; vec2 c=uC*uRes*.5;',
'  if(aS.w>.985){ px=(vec2(fract(aS.x*7.13+uT*.004),fract(aS.y*3.71))-.5)*uRes/uDpr; c=vec2(0.); persp=.7; p.w=.45+.4*sin(uT*2.+aS.z*40.); }',
'  gl_Position=vec4((px*uDpr+c)/(uRes*.5),0.,1.);',
'  gl_PointSize=clamp((1.1+aS.z*aS.z*2.3)*persp*uDpr*uSize,1.,9.*uDpr);',
'  vec3 hot=vec3(1.,.95,.84); vec3 col=mix(uTint,hot,clamp(p.w-.95,0.,.8));',
'  vCol=col*p.w*uA*(.42+aS.y*.5);',
/* the card hole bends this field too: light is pushed out to a bright ring and dragged round */
'  if(uLens>0.001){ vec2 d=gl_Position.xy*uRes*.5; float b=max(length(d),1.); float o=.5*(b+sqrt(b*b+4.*uE*uE)); float tw=uLens*1.1*exp(-b/(uE*1.3));',
'    vec2 n=d/b; n=vec2(cos(tw)*n.x-sin(tw)*n.y,sin(tw)*n.x+cos(tw)*n.y); float r=mix(b,o,uLens); gl_Position.xy=n*r/(uRes*.5);',
'    float near=exp(-abs(r-uE*1.08)/(uE*.22))*uLens; vCol*=1.+near*2.2; gl_PointSize*=1.+near*.9; }',
'}'].join('\n').replace('vec4 shape(float k){', 'float scrollz(){return uStage*9.;}\nvec4 shape(float k){');
var FS = 'precision mediump float; varying vec3 vCol; void main(){vec2 d=gl_PointCoord-.5; float a=smoothstep(.25,0.,dot(d,d)); gl_FragColor=vec4(vCol*a,a);}';

var tilt = [0, 0], want = [0, 0];
addEventListener('pointermove', function (e) { want = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
addEventListener('deviceorientation', function (e) { if (e.gamma != null) want = [Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30))]; }, { passive: true });

var draw, gl = null;
try { gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true }); } catch (e) {}

function initGL() {
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'precision highp float;\n' + VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  function attr(name, data, n) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); var l = gl.getAttribLocation(pr, name); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); return b; }
  attr('aS', seed, 4); attr('aG', gal, 3); attr('aH', hel, 3); var mb = attr('aM', mark, 3);
  var U = {}; ['uT', 'uStage', 'uUnit', 'uDpr', 'uA', 'uSize', 'uForm', 'uRes', 'uC', 'uTilt', 'uTint', 'uLens', 'uE'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  if (document.fonts) document.fonts.load('700 170px "Space Grotesk"').then(function () { fillMark(); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, mark, gl.STATIC_DRAW); });
  var count = N, slow = 0;
  draw = function (t, dt) {
    if (dt > .034) slow++; else if (slow) slow--;
    if (slow > 45 && count > 6000) { count = Math.round(count * .7); slow = 0; }
    var p = place();
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uStage, stage); gl.uniform1f(U.uUnit, p.u); gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uA, p.a); gl.uniform1f(U.uForm, formed()); gl.uniform1f(U.uSize, phone ? .95 : 1.1); gl.uniform2f(U.uRes, cv.width, cv.height);
    gl.uniform2f(U.uC, p.x, p.y); gl.uniform2f(U.uTilt, tilt[0], tilt[1]); gl.uniform3f(U.uTint, p.c[0], p.c[1], p.c[2]);
    var L = window.__lens || { k: 0, E: 1 }; gl.uniform1f(U.uLens, L.k); gl.uniform1f(U.uE, Math.max(1, L.E * dpr));
    gl.drawArrays(gl.POINTS, 0, count);
  };
}

/* 2D fallback: black hole, galaxy, tunnel, helix, sea and mark with fewer points */
function init2D() {
  if (gl) { var n = cv.cloneNode(); cv.parentNode.replaceChild(n, cv); cv = n; size(); }
  var g = cv.getContext('2d'), M = phone ? 3200 : 6000;
  function shape(k, i, t) {
    var x = seed[i * 4], y = seed[i * 4 + 1], z = seed[i * 4 + 2], w = seed[i * 4 + 3], j = i * 3, r, a, d, c, s;
    if (k === 0) {
      var n = Math.floor(x * 4), pl = w > .9965; r = 2.15 + n * .62 + (pl ? 0 : (y - .5) * .05 * (1 + n));
      var fm = Math.max(0, Math.min(1, (formed() - .6 - n * .06) / (.24 - n * .01))); fm = fm * fm * (3 - 2 * fm); r *= mix(2.7, 1, fm);
      a = (pl ? n * 2.3 : z * TAU) + t * .7 / (1 + n * .7) + (1 - fm) * (2 + n);
      var X = Math.cos(a) * r, Z0 = Math.sin(a) * r, el = .33 + n * .03, Y = -Math.sin(el) * Z0, Zz = Math.cos(el) * Z0; c = Math.cos(-.2); s = Math.sin(-.2);
      var rx = c * X - s * Y, ry = s * X + c * Y, br = pl ? 2.6 : .22 + .3 * y; if (Math.hypot(rx, ry) < 1.55) br *= .12;
      return [rx, ry + (y - .5) * (1 - fm) * 2.5, Zz, br * fm];
    }
    if (k === 1 || k === 3) { var src = k === 1 ? gal : hel, ang = k === 1 ? t * .12 : t * .45; c = Math.cos(ang); s = Math.sin(ang);
      var px = c * src[j] + s * src[j + 2], pz = c * src[j + 2] - s * src[j], py = src[j + 1];
      if (k === 1) { c = Math.cos(.95); s = Math.sin(.95); return [px, c * py - s * pz, s * py + c * pz, .55 + 1.1 * Math.exp(-Math.hypot(src[j], src[j + 2]) * 1.1)]; }
      return [px, py, pz, .9]; }
    if (k === 2) { a = x * TAU; r = 1.25 + y * y * 1.9; var Z = (z * 14 + t * 1.3 + stage * 9) % 14 - 11; return [Math.cos(a) * r, Math.sin(a) * r, Z, .35 + .9 * Math.max(0, (Z + 11) / 12)]; }
    if (k === 4) { var ex = (x - .5) * 9, ez = (y - .5) * 6, ey = Math.sin(ex * 1.3 + t) * .22 + Math.sin(ez * 1.9 - t * 1.3) * .2; c = Math.cos(.34); s = Math.sin(.34); return [ex, c * ey - s * ez, s * ey + c * ez, .45 + Math.max(ey, 0) * 2.2]; }
    return [mark[j], mark[j + 1], mark[j + 2], 1.05];
  }
  var last = 0;
  draw = function (t) {
    if (t - last < .032 && !still) return; last = t;
    var p = place(), u = p.u, k = Math.min(4, Math.floor(stage)), f = stage - k;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    var cx = W / 2 * (1 + p.x), cy = H / 2 * (1 - p.y), step = Math.floor(N / M);
    for (var i = 0; i < N; i += step) {
      var a = shape(k, i, t);
      if (f > .001) { var e = Math.max(0, Math.min(1, f * 1.5 - seed[i * 4 + 3] * .5)), b = shape(k + 1, i, t); a = [mix(a[0], b[0], e), mix(a[1], b[1], e), mix(a[2], b[2], e), mix(a[3], b[3], e)]; }
      var pr = 5 / Math.max(.6, 5 - a[2]), al = Math.min(1, a[3] * p.a * (.42 + seed[i * 4 + 1] * .5)), sz = (.9 + seed[i * 4 + 2] * 1.5) * pr;
      var hot = Math.max(0, Math.min(.8, a[3] - .95));
      g.fillStyle = 'rgba(' + Math.round(mix(p.c[0], 1, hot) * 255) + ',' + Math.round(mix(p.c[1], .95, hot) * 255) + ',' + Math.round(mix(p.c[2], .84, hot) * 255) + ',' + al.toFixed(2) + ')';
      var X = cx + a[0] * u * pr, Y = cy - a[1] * u * pr, L = window.__lens;
      if (L && L.k > 0) { var dx = X - W / 2, dy = Y - H / 2, bb = Math.max(1, Math.hypot(dx, dy)), rr = mix(bb, (bb + Math.sqrt(bb * bb + 4 * L.E * L.E)) / 2, L.k), an = Math.atan2(dy, dx) - L.k * 1.1 * Math.exp(-bb / (L.E * 1.3)); X = W / 2 + Math.cos(an) * rr; Y = H / 2 + Math.sin(an) * rr; }
      g.fillRect(X, Y, sz, sz);
    }
  };
}

size();
try { if (!gl) throw 0; initGL(); cv.setAttribute('data-gl', '1'); }
catch (e) { init2D(); cv.setAttribute('data-gl', '0'); }
cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = gl || true; init2D(); });

var t0 = performance.now(), prev = t0, running = false;
var intro = still ? 1 : 0;
function frame(now) {
  if (!running) return;
  var dt = Math.min(.1, (now - prev) / 1000); prev = now;
  target = scrollStage();
  stage += (target - stage) * Math.min(1, dt * 6);
  if (Math.abs(target - stage) < .001) stage = target;
  tilt[0] += (want[0] - tilt[0]) * .04; tilt[1] += (want[1] - tilt[1]) * .04;
  draw((now - t0) / 1000 + (still ? 3 : 0), dt);
  requestAnimationFrame(frame);
}
function go(on) { if (on && !running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; }
var rs; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(size, 150); });
addEventListener('load', size); setTimeout(measure, 1500);
document.addEventListener('visibilitychange', function () { go(!document.hidden); });
stage = target = scrollStage(); go(true);
window.__universe = { chapters: measure };
})();
