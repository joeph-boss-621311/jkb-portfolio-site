/* JKB black hole. Light paths around a Schwarzschild hole are traced once (in a worker) into a
   lookup table; after that each frame only paints the moving disk, so phones stay smooth.
   Units: Schwarzschild radius = 1. No WebGL: the same maths paints a smaller 2D picture. */
(function () {
'use strict';
var box = document.getElementById('hole'), sink = document.querySelector('.void'); if (!box && !sink) return;
var cv = box && box.querySelector('canvas');
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
var RIN = 2.35, ROUT = 10.5, HX = 13, HY = 8.125;
var track = document.querySelector('.hero-track'), P = still || !track ? 1 : 0, goal = P;
function progress(dt) {
  if (track && !still) { var span = track.offsetHeight - innerHeight; goal = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / (span * .92 || 1))); }
  P += (goal - P) * Math.min(1, (dt || .016) * 9); if (Math.abs(goal - P) < .001) P = goal;
  window.__collapse = P; box.classList.toggle('formed', P > .9); return P;
}

function tracer(o) {
  var W = o.w, H = o.h, A = new Float32Array(W * H * 4).fill(90), B = new Float32Array(W * H * 4);
  var D = 34, el = o.el, ce = Math.cos(el), se = Math.sin(el);
  for (var j = 0; j < H; j++) for (var i = 0; i < W / 2; i++) {
    var sx = ((i + .5) / W * 2 - 1) * o.hx, sy = ((j + .5) / H * 2 - 1) * o.hy;
    /* camera above the disk plane, looking at the hole */
    var px = 0, py = D * se, pz = D * ce;
    var tx = sx, ty = sy * ce, tz = -sy * se;
    var vx = tx - px, vy = ty - py, vz = tz - pz, n = Math.hypot(vx, vy, vz); vx /= n; vy /= n; vz /= n;
    var cx = py * vz - pz * vy, cy = pz * vx - px * vz, cz = px * vy - py * vx, h2 = cx * cx + cy * cy + cz * cz;
    var hits = 0, k = (j * W + i) * 4, rmin = 1e9, cap = 0;
    for (var s = 0; s < 420; s++) {
      var r2 = px * px + py * py + pz * pz, r = Math.sqrt(r2);
      if (r < rmin) rmin = r;
      if (r < 1) { cap = 1; break; }
      if (r > D + 4 && px * vx + py * vy + pz * vz > 0) break;
      var dt = Math.max(.012, Math.min(1.4, (r - .85) * .09));
      var f = -1.5 * h2 / (r2 * r2 * r);
      vx += px * f * dt; vy += py * f * dt; vz += pz * f * dt;
      var nx = px + vx * dt, ny = py + vy * dt, nz = pz + vz * dt;
      if (py * ny < 0 && hits < 2) {
        var u = py / (py - ny), x = px + (nx - px) * u, z = pz + (nz - pz) * u, rr = Math.hypot(x, z);
        if (rr > o.rin && rr < o.rout) { A[k + hits * 2] = x; A[k + hits * 2 + 1] = z; hits++; }
      }
      px = nx; py = ny; pz = nz;
    }
    var vn = Math.hypot(vx, vy, vz);
    B[k] = cap ? 0 : Math.exp(-Math.abs(rmin - 1.52) * 9);   /* photon ring */
    B[k + 1] = cap; B[k + 2] = vx / vn; B[k + 3] = vy / vn;
    var m = (j * W + (W - 1 - i)) * 4;                       /* the picture mirrors left to right */
    A[m] = -A[k]; A[m + 1] = A[k + 1]; A[m + 2] = -A[k + 2]; A[m + 3] = A[k + 3];
    B[m] = B[k]; B[m + 1] = B[k + 1]; B[m + 2] = -B[k + 2]; B[m + 3] = B[k + 3];
  }
  return { A: A, B: B, w: W, h: H };
}
function trace(o, done) {
  try {
    var src = 'onmessage=function(e){var r=(' + tracer + ')(e.data);postMessage(r,[r.A.buffer,r.B.buffer])}';
    var w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    w.onmessage = function (e) { w.terminate(); done(e.data); };
    w.onerror = function () { w.terminate(); done(tracer(o)); };
    w.postMessage(o);
  } catch (e) { setTimeout(function () { done(tracer(o)); }, 50); }
}

/* tiling noise for the gas streaks */
var NS = 256, noise = new Uint8Array(NS * NS * 4);
(function () {
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function layer(cx, cy) { var g = []; for (var i = 0; i < cx * cy; i++) g.push(rnd()); return function (u, v) { var x = u * cx, y = v * cy, x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = g[(y0 % cy) * cx + x0 % cx], b = g[(y0 % cy) * cx + (x0 + 1) % cx], c = g[((y0 + 1) % cy) * cx + x0 % cx], d = g[((y0 + 1) % cy) * cx + (x0 + 1) % cx]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }; }
  /* u runs round the disk, v outwards: long in u, fine in v gives streaks */
  var l1 = layer(6, 24), l2 = layer(14, 64), l3 = layer(40, 128), l4 = layer(8, 8), l5 = layer(12, 12), l6 = layer(34, 34);
  for (var y = 0; y < NS; y++) for (var x = 0; x < NS; x++) {
    var u = x / NS, v = y / NS, k = (y * NS + x) * 4;
    noise[k] = 255 * (l1(u, v) * .5 + l2(u, v) * .32 + l3(u, v) * .18); noise[k + 1] = 255 * l4(u, v); noise[k + 2] = 255 * (l5(u, v) * .55 + l6(u, v) * .3 + l3(u, v) * .15); noise[k + 3] = 255;
  }
})();

var VS = 'attribute vec2 p; varying vec2 v; void main(){v=p*.5+.5; gl_Position=vec4(p,0.,1.);}';
var FS = [
'precision highp float; varying vec2 v; uniform sampler2D uA,uB,uN; uniform float uT,uP; uniform vec2 uTexel; float uRo;',
'const float RIN=' + RIN.toFixed(2) + ', ROUT=' + ROUT.toFixed(2) + ';',
'float flow(float a,float r){',
'  float s=texture2D(uN,vec2(a*2., r*.16+uT*.01)).r, s2=texture2D(uN,vec2(a*3.+.37, r*.37)).r, s3=texture2D(uN,vec2(a*7.+.71, r*.83)).r;',
'  float hot=smoothstep(.6,.86,texture2D(uN,vec2(a*2.+.19, r*.21)).b);',
'  return smoothstep(.24,.82,s*.55+s2*.4+s3*.2)+hot*1.1;}',
'vec4 disk(vec2 q){',
'  float r=length(q); if(r<RIN||r>uRo) return vec4(0.);',
'  float a=atan(q.y,q.x)/6.28318; float k=2.6/pow(r,1.5);',
'  float t1=mod(uT,7.), t2=mod(uT+3.5,7.); float m=abs(t1-3.5)/3.5;',
'  float gas=mix(flow(a+k*t1,r),flow(a+.43+k*t2,r+.71),m);',
'  float t=clamp((r-RIN)/(ROUT-RIN),0.,1.);',
'  vec3 col=mix(vec3(1.,.97,.9),vec3(1.,.74,.34),smoothstep(0.,.22,t));',
'  col=mix(col,vec3(.86,.40,.10),smoothstep(.2,.55,t)); col=mix(col,vec3(.36,.11,.03),smoothstep(.5,1.,t));',
'  float beam=pow(1.+.52*(-q.x/r),2.4);',
'  float I=(1.6/(1.+t*t*7.))*(.07+1.6*gas*gas)*beam;',
'  float edge=smoothstep(RIN,RIN+.35,r)*smoothstep(uRo,uRo-mix(1.,4.5,(uRo-RIN)/(ROUT-RIN)),r);',
'  return vec4(col*I*edge, clamp(edge*(.35+gas)*(1.25-t),0.,.97));',
'}',
'float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}',
/* boiling plasma, sampled from three sides so the sphere has no seam */
'float surf(vec2 q){',
'  vec2 w=vec2(texture2D(uN,q*.9+vec2(uT*.045,0.)).g,texture2D(uN,q*.9+vec2(.37,-uT*.05)).g)-.5; q+=w*.34;',
'  return texture2D(uN,q*.55+vec2(uT*.022,-uT*.016)).b*.55+texture2D(uN,q*1.7-vec2(uT*.06,uT*.02)).b*.3+texture2D(uN,q*4.3+vec2(uT*.04,uT*.11)).b*.25;}',
/* the dying star: c is how far it has been crushed */
'vec4 starBody(vec2 w,float c){',
'  float R=mix(4.9,.45,c)*(1.+.018*sin(uT*2.1)*(1.-c)); float len=length(w); float d=len/R; float an=atan(w.y,w.x)/6.28318;',
'  vec3 hot=mix(vec3(1.,.55,.14),vec3(.72,.84,1.),smoothstep(.45,1.,c));',
'  vec3 col=vec3(0.); float al=0.;',
'  if(d<1.){',
'    vec3 n=vec3(w/R,sqrt(1.-d*d)); float ro=uT*.2+c*c*5.; float cs=cos(ro),sn=sin(ro); vec3 m=vec3(cs*n.x+sn*n.z,n.y,cs*n.z-sn*n.x);',
'    vec3 k=m*m; float f=surf(m.yz)*k.x+surf(m.xz+.31)*k.y+surf(m.xy+.63)*k.z;',
'    float gr=smoothstep(.32,.8,f);',
'    float spot=smoothstep(.66,.8,texture2D(uN,m.xy*.42+m.z*.17).g)*(1.-c);',
'    col=mix(hot*vec3(.62,.34,.2),hot*1.15,smoothstep(0.,.6,gr)); col=mix(col,mix(vec3(1.,.95,.72),vec3(1.),c),smoothstep(.55,1.,gr));',
'    col*=1.-spot*.45; col*=.42+.72*pow(n.z,.55); col+=hot*pow(1.-n.z,3.)*.8; col*=1.+c*.9;',
'    al=smoothstep(1.,.985,d);',
'  }',
'  float o=max(d-1.,0.);',
'  float flame=texture2D(uN,vec2(an*3.+.03*sin(uT*.7+an*19.),o*.35-uT*.17)).r; float wisps=texture2D(uN,vec2(an*7.+uT*.035,o*.12-uT*.11)).r;',
'  float corona=(exp(-o*5.5)*(.5+flame*1.1)+exp(-o*1.5)*pow(wisps,2.)*.75)*step(1.,d+.015);',
'  col+=hot*corona*(1.-al)*(1.+c); al=clamp(al+corona*(1.-al),0.,1.);',
/* matter falling inwards while it is crushed */
'  float fall=smoothstep(.62,.92,texture2D(uN,vec2(an*11.,len*.05+uT*.45*(.3+c))).r)*c*(1.-c)*4.*exp(-len*.16)*step(1.,d);',
'  col+=vec3(1.,.82,.55)*fall; al=clamp(al+fall,0.,1.);',
'  return vec4(col,al);',
'}',
'void main(){',
'  vec2 wp=(v-.5)*vec2(' + (2 * HX).toFixed(2) + ',' + (2 * HY).toFixed(3) + ');',
'  float born=smoothstep(.47,.66,uP); float grow=mix(.16,1.,1.-pow(1.-born,3.));',
'  uRo=mix(RIN+.3,ROUT,smoothstep(.52,.82,uP));',
'  vec2 hv=(v-.5)/grow+.5; float inside=step(0.,hv.x)*step(hv.x,1.)*step(0.,hv.y)*step(hv.y,1.);',
'  vec4 A=texture2D(uA,hv), B=texture2D(uB,hv);',
'  vec4 d1=disk(A.xy), d2=disk(A.zw);',
'  vec3 c=d1.rgb; float al=d1.a;',
'  c+=(1.-al)*d2.rgb; al+=(1.-al)*d2.a;',
'  float cap=smoothstep(.35,.65,B.g);',
'  vec2 g=B.ba*46.+vec2(uT*.55,uT*.12); vec2 cell=floor(g); float h=hash(cell);',
'  float star=step(.965,h)*smoothstep(.22,0.,length(fract(g)-.5))*(.6+.4*sin(uT*2.+h*90.));',
'  vec2 e=abs(hv-.5)*2.; float fade=smoothstep(1.,.55,e.x)*smoothstep(1.,.62,e.y);',
'  c+=(1.-al)*(1.-cap)*(vec3(star)*.9*fade);',
'  c+=vec3(1.,.82,.52)*B.r*1.15*(1.-al*.6)*(.82+.45*texture2D(uN,vec2(atan(wp.y,wp.x)*.48-uT*.33,uT*.05)).b);',
/* cheap bloom: what the neighbours emit spills over */
'  vec3 bl=vec3(0.); for(int i=0;i<8;i++){float an=float(i)*.785398; vec2 o=vec2(cos(an),sin(an))*uTexel*(i<4?9.:15.);',
'    vec4 n=texture2D(uA,hv+o); bl+=disk(n.xy).rgb+texture2D(uB,hv+o).r*vec3(1.,.8,.5);}',
'  c+=bl*.075;',
'  c=vec3(1.)-exp(-c*1.15); c*=mix(1.,fade,1.-cap*(1.-al));',
'  float alpha=clamp(max(max(c.r,c.g),c.b)*1.3 + max(al,cap)*fade,0.,1.);',
'  float show=inside*smoothstep(.455,.5,uP); c*=show; alpha*=show;',
'  vec2 ev=abs(v-.5)*2.; float frame=smoothstep(1.,.6,ev.x)*smoothstep(1.,.66,ev.y);',
'  float len=length(wp); float an=atan(wp.y,wp.x)/6.28318;',
'  if(uP<.475){ float cr=smoothstep(.03,.43,uP); vec4 st=starBody(wp,cr*cr); float k=(1.-smoothstep(.445,.475,uP))*frame; st*=k;',
'    st.rgb=vec3(1.)-exp(-st.rgb*1.5); c=st.rgb+c*(1.-st.a); alpha=max(alpha,max(st.a,max(st.r,st.g))); }',
/* the collapse: flash, lens streak and a shock wave thrown outwards */
'  float fl=exp(-pow((uP-.462)/.028,2.));',
'  float sw=clamp((uP-.462)/.3,0.,1.); float rr=1.+sw*14.; float ew=length(wp*vec2(1.,1.5));',
'  float shock=exp(-pow((ew-rr)*(1.6-sw),2.))*(1.-sw)*step(.462,uP)*(.45+texture2D(uN,vec2(an*5.,.3+sw)).r);',
'  vec3 burst=vec3(1.,.93,.8)*fl*(exp(-len*.5)*2.4+exp(-abs(wp.y)*2.6)*exp(-abs(wp.x)*.2)*1.3)+vec3(1.,.7,.38)*shock;',
'  burst*=frame; c+=burst*(1.-c*.5); alpha=clamp(alpha+max(burst.r,burst.g),0.,1.);',
'  gl_FragColor=vec4(min(c,vec3(1.)),alpha);',
'}'].join('\n');

function startGL(lut) {
  var gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl || !gl.getExtension('OES_texture_float')) return false;
  var linear = !!gl.getExtension('OES_texture_float_linear');
  var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) return false;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  function tex(unit, w, h, type, data, filter, wrap) { gl.activeTexture(gl.TEXTURE0 + unit); var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, type, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); }
  var f = linear ? gl.LINEAR : gl.NEAREST;
  tex(0, lut.w, lut.h, gl.FLOAT, lut.A, f, gl.CLAMP_TO_EDGE); tex(1, lut.w, lut.h, gl.FLOAT, lut.B, f, gl.CLAMP_TO_EDGE);
  tex(2, NS, NS, gl.UNSIGNED_BYTE, noise, gl.LINEAR, gl.REPEAT);
  gl.uniform1i(gl.getUniformLocation(pr, 'uA'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'uB'), 1); gl.uniform1i(gl.getUniformLocation(pr, 'uN'), 2);
  gl.uniform2f(gl.getUniformLocation(pr, 'uTexel'), 1 / lut.w, 1 / lut.h);
  var ut = gl.getUniformLocation(pr, 'uT'), up = gl.getUniformLocation(pr, 'uP'), scale = 1, slow = 0;
  function size() { var d = Math.min(devicePixelRatio || 1, 1.75) * scale; cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); gl.viewport(0, 0, cv.width, cv.height); }
  size(); addEventListener('resize', size);
  loop(function (t, dt) {
    if (dt > .034) slow++; else if (slow) slow--;
    if (slow > 40 && scale > .55) { scale *= .75; slow = 0; size(); }
    gl.uniform1f(ut, t); gl.uniform1f(up, progress(dt)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, 0);
  cv.addEventListener('webglcontextlost', function () { box.classList.remove('on'); });
  return true;
}

function start2D(lut) {
  var fresh = cv.cloneNode(); cv.parentNode.replaceChild(fresh, cv); cv = fresh;
  var w = lut.w, h = lut.h, g = cv.getContext('2d'); cv.width = w; cv.height = h;
  var img = g.createImageData(w, h), px = img.data, A = lut.A, B = lut.B, out = [0, 0, 0, 0];
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function tx(u, v) { var x = ((u % 1 + 1) % 1) * NS | 0, y = ((v % 1 + 1) % 1) * NS | 0; return noise[(y * NS + x) * 4] / 255; }
  function flow(a, r, t) { var hot = sm(.6, .86, noise[(((r * .21 % 1 + 1) % 1) * NS | 0) * NS * 4 + ((((a * 2 + .19) % 1 + 1) % 1) * NS | 0) * 4 + 2] / 255); return sm(.2, .86, tx(a * 2, r * .16 + t * .01) * .55 + tx(a * 3 + .37, r * .37) * .4 + tx(a * 7 + .71, r * .83) * .2) + hot * 1.1; }
  function disk(x, z, t) {
    var r = Math.sqrt(x * x + z * z); if (r < RIN || r > ro) return null;
    var a = Math.atan2(z, x) / 6.28318, k = 2.6 / Math.pow(r, 1.5), t1 = t % 7, t2 = (t + 3.5) % 7, m = Math.abs(t1 - 3.5) / 3.5;
    var gas = flow(a + k * t1, r, t) * (1 - m) + flow(a + .43 + k * t2, r + .71, t) * m;
    var q = (r - RIN) / (ROUT - RIN), a1 = sm(0, .22, q), a2 = sm(.2, .55, q), a3 = sm(.5, 1, q);
    var cr = 1, cg = .97 + (.74 - .97) * a1, cb = .9 + (.34 - .9) * a1;
    cr += (.86 - cr) * a2; cg += (.4 - cg) * a2; cb += (.1 - cb) * a2; cr += (.36 - cr) * a3; cg += (.11 - cg) * a3; cb += (.03 - cb) * a3;
    var edge = sm(RIN, RIN + .35, r) * (1 - sm(ro - mx(1, 4.5, (ro - RIN) / (ROUT - RIN)), ro, r)), I = (1.6 / (1 + q * q * 7)) * (.07 + 1.6 * gas * gas) * Math.pow(1 - .52 * x / r, 2.4) * edge;
    out[0] = cr * I; out[1] = cg * I; out[2] = cb * I; out[3] = Math.max(0, Math.min(.97, edge * (.35 + gas) * (1.25 - q))); return out;
  }
  var t0 = 0, lastP = -1, ro;
  function ns(u, v, c) { var x = ((u % 1 + 1) % 1) * NS | 0, y = ((v % 1 + 1) % 1) * NS | 0; return noise[(y * NS + x) * 4 + c] / 255; }
  function surf(a, b, t) { var wa = (ns(a * .9 + t * .045, b * .9, 1) - .5) * .34, wb = (ns(a * .9 + .37, b * .9 - t * .05, 1) - .5) * .34; a += wa; b += wb; return ns(a * .55 + t * .022, b * .55 - t * .016, 2) * .55 + ns(a * 1.7 - t * .06, b * 1.7 - t * .02, 2) * .3 + ns(a * 4.3 + t * .04, b * 4.3 + t * .11, 2) * .25; }
  function mx(a, b, t) { return a + (b - a) * t; }
  loop(function (t, dt) {
    var p = progress(dt);
    if (t - t0 < (p === lastP ? .05 : .03)) return; t0 = t; lastP = p;
    var born = sm(.47, .66, p), grow = mx(.16, 1, 1 - Math.pow(1 - born, 3)), show = sm(.455, .5, p);
    ro = mx(RIN + .3, ROUT, sm(.52, .82, p));
    var cr = sm(.03, .43, p), c = cr * cr, sk = 1 - sm(.445, .475, p), R = mx(4.9, .45, c) * (1 + .018 * Math.sin(t * 2.1) * (1 - c)), blue = sm(.45, 1, c);
    var hr = mx(1, .72, blue), hg = mx(.55, .84, blue), hb = mx(.14, 1, blue), spin = t * .2 + c * c * 5, cs = Math.cos(spin), sn = Math.sin(spin);
    var fl = Math.exp(-Math.pow((p - .462) / .028, 2)), sw = Math.max(0, Math.min(1, (p - .462) / .3)), rr = 1 + sw * 14;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var o = (j * w + i) * 4, r = 0, g2 = 0, b2 = 0, alpha = 0;
      var u = (i + .5) / w - .5, v = .5 - (j + .5) / h, wx = u * 2 * HX, wy = v * 2 * HY, len = Math.sqrt(wx * wx + wy * wy);
      var ex = Math.abs(u) * 2, ey = Math.abs(v) * 2, frame = (1 - sm(.6, 1, ex)) * (1 - sm(.66, 1, ey));
      var hu = u / grow + .5, hv = v / grow + .5;
      if (show > 0 && hu >= 0 && hu < 1 && hv >= 0 && hv < 1) {
        var k = ((hv * h | 0) * w + (hu * w | 0)) * 4, al = 0, d;
        d = disk(A[k], A[k + 1], t); if (d) { r = d[0]; g2 = d[1]; b2 = d[2]; al = d[3]; }
        d = disk(A[k + 2], A[k + 3], t); if (d) { r += (1 - al) * d[0]; g2 += (1 - al) * d[1]; b2 += (1 - al) * d[2]; al += (1 - al) * d[3]; }
        var ring = B[k] * 1.15 * (1 - al * .6), cap = B[k + 1];
        r += ring; g2 += ring * .82; b2 += ring * .52;
        var fade = (1 - sm(.55, 1, Math.abs(hu - .5) * 2)) * (1 - sm(.62, 1, Math.abs(hv - .5) * 2));
        r = (1 - Math.exp(-r * 1.15)) * fade * show; g2 = (1 - Math.exp(-g2 * 1.15)) * fade * show; b2 = (1 - Math.exp(-b2 * 1.15)) * fade * show;
        alpha = Math.min(1, Math.max(r, g2, b2) * 1.3 + Math.max(al, cap) * fade * show);
      }
      if (sk > 0) {
        var dd = len / R, an = Math.atan2(wy, wx) / 6.28318, sr = 0, sg = 0, sb = 0, sa = 0;
        if (dd < 1) {
          var nx = wx / R, ny = wy / R, nz = Math.sqrt(1 - dd * dd), X = cs * nx + sn * nz, Z = cs * nz - sn * nx;
          var f = surf(ny, Z, t) * X * X + surf(X + .31, Z + .31, t) * ny * ny + surf(X + .63, ny + .63, t) * Z * Z;
          var gr = sm(.32, .8, f), lo = sm(0, .6, gr), hi = sm(.55, 1, gr), spot = sm(.66, .8, ns(X * .42 + Z * .17, ny * .42 + Z * .17, 1)) * (1 - c);
          sr = mx(mx(hr * .62, hr * 1.15, lo), 1, hi); sg = mx(mx(hg * .34, hg * 1.15, lo), mx(.95, 1, c), hi); sb = mx(mx(hb * .2, hb * 1.15, lo), mx(.72, 1, c), hi);
          var lit = (1 - spot * .45) * (.42 + .72 * Math.pow(nz, .55)), rim = Math.pow(1 - nz, 3) * .8, boost = 1 + c * .9;
          sr = (sr * lit + hr * rim) * boost; sg = (sg * lit + hg * rim) * boost; sb = (sb * lit + hb * rim) * boost; sa = 1;
        }
        var out2 = Math.max(dd - 1, 0);
        if (dd > .985) {
          var cor = (Math.exp(-out2 * 5.5) * (.5 + ns(an * 3 + .03 * Math.sin(t * .7 + an * 19), out2 * .35 - t * .17, 0) * 1.1) + Math.exp(-out2 * 1.5) * Math.pow(ns(an * 7 + t * .035, out2 * .12 - t * .11, 0), 2) * .75) * (1 - sa);
          sr += hr * cor * (1 + c); sg += hg * cor * (1 + c); sb += hb * cor * (1 + c); sa = Math.min(1, sa + cor);
        }
        if (dd > 1) { var fall = sm(.62, .92, ns(an * 11, len * .05 + t * .45 * (.3 + c), 0)) * c * (1 - c) * 4 * Math.exp(-len * .16); sr += fall; sg += fall * .82; sb += fall * .55; sa = Math.min(1, sa + fall); }
        var kk = sk * frame; sa *= kk; sr = 1 - Math.exp(-sr * kk * 1.5); sg = 1 - Math.exp(-sg * kk * 1.5); sb = 1 - Math.exp(-sb * kk * 1.5);
        r = sr + r * (1 - sa); g2 = sg + g2 * (1 - sa); b2 = sb + b2 * (1 - sa); alpha = Math.max(alpha, sa, sr, sg);
      }
      if (fl > .01 || (p > .462 && sw < 1)) {
        var ew = Math.sqrt(wx * wx + wy * wy * 2.25), shock = p > .462 ? Math.exp(-Math.pow((ew - rr) * (1.6 - sw), 2)) * (1 - sw) * (.45 + ns(Math.atan2(wy, wx) / 6.28318 * 5, .3 + sw, 0)) : 0;
        var core = fl * (Math.exp(-len * .5) * 2.4 + Math.exp(-Math.abs(wy) * 2.6) * Math.exp(-Math.abs(wx) * .2) * 1.3);
        var br = (core + shock) * frame, bg = (core * .93 + shock * .7) * frame, bb = (core * .8 + shock * .38) * frame;
        r = Math.min(1, r + br); g2 = Math.min(1, g2 + bg); b2 = Math.min(1, b2 + bb); alpha = Math.min(1, alpha + Math.max(br, bg));
      }
      r = Math.min(1, r); g2 = Math.min(1, g2); b2 = Math.min(1, b2);
      var m = alpha > 0 ? 255 / alpha : 0;
      px[o] = r * m; px[o + 1] = g2 * m; px[o + 2] = b2 * m; px[o + 3] = alpha * 255;
    }
    g.putImageData(img, 0, 0);
  });
}

function loop(draw) {
  var on = false, t0 = performance.now(), prev = t0, first = true;
  function f(now) {
    if (!on) return;
    var dt = (now - prev) / 1000; prev = now;
    draw((now - t0) / 1000 + 20, dt);
    if (first) { first = false; box.classList.add('on'); if (still) return; }
    requestAnimationFrame(f);
  }
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; prev = performance.now(); requestAnimationFrame(f); } else if (!v) on = false; }).observe(box);
}

(function () {
  if (still) return;
  var mode = /[?&]jkb=b\b/.test(location.search) ? 'b' : 'a';
  var el = document.createElement('div'); el.className = 'jkbm jkbm-' + mode;
  el.innerHTML = (mode === 'b' ? '<em></em>' : '') + '<b>J</b><b>K</b><b>B</b>';
  box.appendChild(el);
  var L = el.querySelectorAll('b'), ring = el.querySelector('em'), start = 0, prev = 0, th = Math.PI / 2;
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function f(now) {
    requestAnimationFrame(f);
    if (!box.classList.contains('on')) return;
    if (!start) start = prev = now;
    var dt = Math.min(.1, (now - prev) / 1000); prev = now;
    var p = window.__collapse || 0, intro = sm(.9, 2.2, (now - start) / 1000), o = intro * (1 - sm(.02, .16, p));
    el.style.opacity = o; el.style.visibility = o > .005 ? 'visible' : 'hidden';
    if (o <= .005) return;
    var c = box.querySelector('canvas'), W = c.clientWidth, H = c.clientHeight, cx = c.offsetLeft + W / 2, cy = c.offsetTop + H / 2;
    var scale = Math.min(H / 16.25, W / 26), R = 4.9 * scale;
    if (mode === 'a') {
      el.style.transform = 'translate(' + cx + 'px,' + Math.min(cy + R * 1.32, c.offsetTop + H - 16) + 'px) translate(-50%,-50%) translateY(' + (1 - intro) * 14 + 'px)';
      return;
    }
    var d = Math.max(30, Math.min(58, R * .42)), orbit = (R + d * .62 + 6) * (1 - .45 * sm(0, .16, p));
    th += dt * (.62 - .34 * Math.sin(th));                       /* lingers underneath, where it reads J K B */
    ring.style.cssText = 'left:' + (cx - orbit) + 'px;top:' + (cy - orbit) + 'px;width:' + 2 * orbit + 'px;height:' + 2 * orbit + 'px';
    var step = Math.asin(Math.min(.9, d * .62 / orbit)) * 2;
    for (var i = 0; i < 3; i++) {
      var a = th + (1 - i) * step, x = Math.cos(a), y = Math.sin(a), k = 1 + .14 * y;
      L[i].style.cssText = 'width:' + d + 'px;height:' + d + 'px;font-size:' + d * .52 + 'px;line-height:' + d + 'px;transform:translate(' + (cx + x * orbit - d / 2) + 'px,' + (cy + y * orbit - d / 2) + 'px) scale(' + k + ');' +
        'background:radial-gradient(circle at ' + (50 - 34 * x) + '% ' + (50 - 34 * y) + '%,#ffe9b8,#c98a34 26%,#5a3312 55%,#1c0f07 82%);box-shadow:' + (-x * 4) + 'px ' + (-y * 4) + 'px 14px rgba(255,170,60,.55)';
    }
  }
  requestAnimationFrame(f);
})();

var probe = document.createElement('canvas').getContext('webgl'), gpu = !!(probe && probe.getExtension('OES_texture_float'));
var big = innerWidth >= 900;
if (box) trace({ w: gpu ? (big ? 960 : 720)  : 360, h: gpu ? (big ? 600 : 450) : 225, hx: HX, hy: HY, el: .17, rin: 1, rout: ROUT + 7 }, function (lut) {
  box.setAttribute('data-gl', gpu ? '1' : '0');
  if (!gpu || !startGL(lut)) { box.setAttribute('data-gl', '0'); start2D(lut); }
});

/* the hole that swallows the cards: a perfectly round shadow and ring; the stars behind it are bent by its gravity */
(function () {
  if (!sink || still) return;
  var cv2 = document.createElement('canvas'); sink.appendChild(cv2);
  var g = cv2.getContext('2d'), last = 0, stars = [];
  for (var n = 0; n < 260; n++) stars.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, s: .35 + Math.random() * Math.random() * 1.6, v: .6 + Math.random() * .8 });
  function circle(c, r) { g.beginPath(); g.arc(c, c, r, 0, 6.283185); }
  function lensed(c, hole, dt) {
    var E = hole * 1.9, half = c;                 /* E: the Einstein radius */
    g.lineCap = 'round';
    for (var i = 0; i < stars.length; i++) {
      var p = stars[i];
      p.x += dt * .045 * p.v; p.y += dt * .012 * p.v; if (p.x > 1) p.x -= 2; if (p.y > 1) p.y -= 2;
      var bx = p.x * half, by = p.y * half, b = Math.max(2, Math.sqrt(bx * bx + by * by)), phi = Math.atan2(by, bx);
      var root = Math.sqrt(b * b + 4 * E * E), outer = (b + root) / 2, inner = (root - b) / 2;
      var arc = Math.min(1.5, p.s * half * .05 / b), edge = 1 - Math.max(0, Math.min(1, (outer / half - .6) / .38));
      if (edge <= 0) continue;
      var near = Math.min(1, E / b);
      g.strokeStyle = 'rgba(255,' + (232 - near * 30 | 0) + ',' + (205 - near * 70 | 0) + ',' + (edge * (.55 + near * .45)).toFixed(3) + ')';
      g.lineWidth = p.s * half / 170;
      g.beginPath(); g.arc(c, c, outer, phi - arc, phi + arc); g.stroke();
      if (inner > hole * 1.03) { g.globalAlpha = .7 * edge; g.beginPath(); g.arc(c, c, inner, phi + Math.PI - arc, phi + Math.PI + arc); g.stroke(); g.globalAlpha = 1; }
    }
  }
  /* the far background: stars in three depths that travel with your scroll and stretch when you move fast */
  var sky = document.createElement('canvas'), k2 = sky.getContext('2d'), deep = [], sp = scrollY, vel = 0, then = 0;
  sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true'); document.body.insertBefore(sky, document.body.firstChild);
  for (var m = 0; m < 190; m++) deep.push({ x: Math.random(), y: Math.random(), z: [.22, .5, 1][m % 3] * (.8 + Math.random() * .4) });
  function drift(now) {
    requestAnimationFrame(drift);
    if (now - then < 30 || document.hidden) return; then = now;
    var W = sky.clientWidth, H = sky.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    if (sky.width !== Math.round(W * d)) { sky.width = Math.round(W * d); sky.height = Math.round(H * d); }
    vel += (scrollY - sp - vel) * .25; sp = scrollY;
    k2.setTransform(d, 0, 0, d, 0, 0); k2.clearRect(0, 0, W, H); k2.lineCap = 'round';
    var L = window.__lens || { k: 0, E: 1 }, cx = W / 2, cy = innerHeight / 2;
    for (var i = 0; i < deep.length; i++) {
      var p = deep[i], x = p.x * W, y = (((p.y * H - scrollY * p.z * .55 - now * .006 * p.z) % H) + H) % H;
      var tail = Math.max(-150, Math.min(150, vel * p.z * 2.6));
      k2.strokeStyle = 'rgba(' + (p.z > .7 ? '255,226,176' : p.z > .35 ? '214,222,255' : '170,160,230') + ',' + Math.min(.85, .25 + p.z * .5) + ')';
      k2.lineWidth = .6 + p.z * 1.5; k2.beginPath();
      var dx = x - cx, dy = y - cy, b = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      if (L.k > 0 && b < L.E * 3) {
        var r = b + ((b + Math.sqrt(b * b + 4 * L.E * L.E)) / 2 - b) * L.k, a = Math.atan2(dy, dx), h = L.k * Math.min(1, (10 + 26 * p.z) / b);
        k2.globalAlpha = 1 - .75 * Math.min(1, r / (L.E * 2.6)) * L.k; h *= 1 - .5 * Math.min(1, r / (L.E * 3)); k2.arc(cx, cy, r, a - h - .02, a + h + .02);
      } else { k2.moveTo(x, y); k2.lineTo(x, y + tail + 1); }
      k2.stroke(); k2.globalAlpha = 1;
    }
  }
  requestAnimationFrame(drift);
  function f(now) {
    requestAnimationFrame(f);
    if (!(+sink.style.opacity > .01) || now - last < 30) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var full = Math.round(sink.clientWidth * 2.2 * Math.min(devicePixelRatio || 1, 1.5)); if (!full) return;
    if (cv2.width !== full) cv2.width = cv2.height = full;
    var t = now / 1000, c = full / 2, R = full / 4.4, hole = R * .52, spin = -Math.PI / 2 + t * 6.283185 / 3.5, ring;
    g.clearRect(0, 0, full, full);
    /* the ring, masked soft at both rims */
    if (g.createConicGradient) {
      ring = g.createConicGradient(spin, c, c);
      [[0, '246,200,120,0'], [.22, '246,200,120,.95'], [.3, '255,244,220,.9'], [.55, '185,122,47,.5'], [.72, '185,122,47,0'], [.88, '224,168,95,.7'], [1, '224,168,95,0']].forEach(function (x) { ring.addColorStop(x[0], 'rgba(' + x[1] + ')'); });
    } else ring = 'rgba(224,168,95,.6)';
    g.fillStyle = ring; circle(c, R); g.fill(); g.fill();
    var m = g.createRadialGradient(c, c, 0, c, c, R);
    m.addColorStop(.44, 'rgba(0,0,0,0)'); m.addColorStop(.52, '#000'); m.addColorStop(.76, 'rgba(0,0,0,.4)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, full, full); g.globalCompositeOperation = 'source-over';
    lensed(c, hole, dt);
    circle(c, hole); g.fillStyle = '#000'; g.shadowColor = 'rgba(224,168,95,.75)'; g.shadowBlur = R * .14; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,226,170,.85)'; g.lineWidth = Math.max(1, R / 150); g.stroke();
  }
  requestAnimationFrame(f);
})();
})();
