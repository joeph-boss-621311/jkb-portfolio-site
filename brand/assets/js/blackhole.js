/* JKB black hole. Light paths around a Schwarzschild hole are traced once (in a worker) into a
   lookup table; after that each frame only paints the moving disk, so phones stay smooth.
   Units: Schwarzschild radius = 1. No WebGL: the same maths paints a smaller 2D picture. */
(function () {
'use strict';
var box = document.getElementById('hole'); if (!box) return;
var cv = box.querySelector('canvas');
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

/* the JKB emblem written on the star, stored as distance to its strokes */
var MW = 512, MH = 512, SPAN = .86, mask = new Uint8Array(MW * MH * 4);
(function () {
  var segs = [], arcs = [], H = .25, gap = .17, x = -(.21 + .28 + .26 + 2 * gap) / 2;
  function line(x1, y1, x2, y2) { segs.push([x1, y1, x2, y2]); }
  line(x + .21, H, x + .21, -H + .105); arcs.push([x + .105, -H + .105, .105, Math.PI, 2 * Math.PI]);      /* J */
  x += .21 + gap; line(x, H, x, -H); line(x, -.035, x + .27, H); line(x + .085, .045, x + .28, -H);          /* K */
  x += .28 + gap; line(x, H, x, -H);                                                                        /* B */
  line(x, H, x + .125, H); arcs.push([x + .125, H - .123, .123, -Math.PI / 2, Math.PI / 2]); line(x + .125, .004, x, .004);
  arcs.push([x + .13, -H + .127, .127, -Math.PI / 2, Math.PI / 2]); line(x, -H, x + .13, -H);
  for (var j = 0; j < MH; j++) for (var i = 0; i < MW; i++) {
    var px = ((i + .5) / MW * 2 - 1) * SPAN, py = (1 - (j + .5) / MH * 2) * SPAN, d = 9, k, s;
    for (k = 0; k < segs.length; k++) { s = segs[k]; var vx = s[2] - s[0], vy = s[3] - s[1], t = Math.max(0, Math.min(1, ((px - s[0]) * vx + (py - s[1]) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(px - s[0] - vx * t, py - s[1] - vy * t)); }
    for (k = 0; k < arcs.length; k++) { s = arcs[k]; var an = Math.atan2(py - s[1], px - s[0]), mid = (s[3] + s[4]) / 2, off = Math.atan2(Math.sin(an - mid), Math.cos(an - mid)); if (Math.abs(off) <= (s[4] - s[3]) / 2) d = Math.min(d, Math.abs(Math.hypot(px - s[0], py - s[1]) - s[2])); }
    d -= .034;                                                                   /* stroke weight */
    d = Math.min(d, Math.abs(Math.hypot(px, py) - .68) - .006);                  /* the thin seal ring */
    var o = (j * MW + i) * 4; mask[o] = Math.max(0, Math.min(255, (.5 + d / .24) * 255)); mask[o + 3] = 255;
  }
})();

var VS = 'attribute vec2 p; varying vec2 v; void main(){v=p*.5+.5; gl_Position=vec4(p,0.,1.);}';
var FS = [
'precision highp float; varying vec2 v; uniform sampler2D uA,uB,uN,uM; uniform float uT,uP; uniform vec2 uTexel; float uRo;',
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
'float mk(vec2 q){vec2 u=vec2(q.x,-q.y)/' + (2 * SPAN).toFixed(2) + '+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return .12; return (texture2D(uM,u).r-.5)*.24;}',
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
'    float tw=c*c*5.5*(1.-d); vec2 q=w/R; q=vec2(.9877*q.x-.1564*q.y,.1564*q.x+.9877*q.y);',
'    q=vec2(cos(tw)*q.x-sin(tw)*q.y,sin(tw)*q.x+cos(tw)*q.y)/(.74+.26*n.z);',
'    float sd=mk(q); float L=smoothstep(.007,-.007,sd);',
'    col*=1.-.68*smoothstep(.69,.655,length(q))*(1.-c);',
'    col*=1.-.45*exp(-max(sd,0.)*26.)*(1.-L)*(1.-c);',
'    vec2 gr2=vec2(mk(q+vec2(.012,0.))-mk(q-vec2(.012,0.)),mk(q+vec2(0.,.012))-mk(q-vec2(0.,.012)));',
'    float lit=dot(gr2/(length(gr2)+.0001),vec2(-.53,.85))*smoothstep(-.03,-.004,sd);',
'    vec3 face=mix(vec3(.93,.66,.27),vec3(1.,.95,.79),smoothstep(-.24,.25,q.y))+lit*.34;',
'    float sweep=exp(-pow((q.x+q.y*.6-(mod(uT*.55,3.2)-1.6))*6.,2.)); face+=sweep*.3;',
'    col=mix(col,-log(1.-clamp(face,0.,.98))/1.5,L*(1.-smoothstep(.7,1.,c)));',
'    col+=vec3(1.,.86,.55)*exp(-abs(sd-.004)*120.)*.3*(1.-c);',
'    col=mix(col,vec3(1.3),L*smoothstep(.55,.9,c));',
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
  tex(3, MW, MH, gl.UNSIGNED_BYTE, mask, gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(pr, 'uM'), 3);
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
  function mk(x, y) { var u = x / (2 * SPAN) + .5, v = .5 - y / (2 * SPAN); return u < 0 || u >= 1 || v < 0 || v >= 1 ? .12 : (mask[((v * MH | 0) * MW + (u * MW | 0)) * 4] / 255 - .5) * .24; }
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
          var tw = c * c * 5.5 * (1 - dd), tc = Math.cos(tw), ts = Math.sin(tw), wrap = .74 + .26 * nz, ux = .9877 * nx - .1564 * ny, uy = .1564 * nx + .9877 * ny, qx = (tc * ux - ts * uy) / wrap, qy = (ts * ux + tc * uy) / wrap;
          var sd = mk(qx, qy), L = 1 - sm(-.007, .007, sd), dim = 1 - .6 * Math.exp(-Math.max(sd, 0) * 22) * (1 - L) * (1 - c), burn = L * sm(.55, .9, c);
          var med = 1 - .68 * (1 - sm(.655, .69, Math.hypot(qx, qy))) * (1 - c); dim = med * (1 - .45 * Math.exp(-Math.max(sd, 0) * 26) * (1 - L) * (1 - c));
          sr *= dim; sg *= dim; sb *= dim;
          if (L > 0) {
            var gx = mk(qx + .012, qy) - mk(qx - .012, qy), gy = mk(qx, qy + .012) - mk(qx, qy - .012), ll = (-.53 * gx + .85 * gy) / (Math.hypot(gx, gy) + .0001) * sm(-.03, -.004, sd);
            var up = sm(-.24, .25, qy), sweep = Math.exp(-Math.pow((qx + qy * .6 - (t * .55 % 3.2 - 1.6)) * 6, 2)), add = ll * .34 + sweep * .3, on = L * (1 - sm(.7, 1, c));
            sr = mx(sr, -Math.log(1 - Math.max(0, Math.min(.98, mx(.93, 1, up) + add))) / 1.5, on); sg = mx(sg, -Math.log(1 - Math.max(0, Math.min(.98, mx(.66, .95, up) + add))) / 1.5, on); sb = mx(sb, -Math.log(1 - Math.max(0, Math.min(.98, mx(.27, .79, up) + add))) / 1.5, on);
          }
          sr = mx(sr, 1.3, burn); sg = mx(sg, 1.3, burn); sb = mx(sb, 1.3, burn);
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

var probe = document.createElement('canvas').getContext('webgl'), gpu = !!(probe && probe.getExtension('OES_texture_float'));
var big = innerWidth >= 900;
trace({ w: gpu ? (big ? 960 : 720)  : 360, h: gpu ? (big ? 600 : 450) : 225, hx: HX, hy: HY, el: .17, rin: 1, rout: ROUT + 7 }, function (lut) {
  box.setAttribute('data-gl', gpu ? '1' : '0');
  if (!gpu || !startGL(lut)) { box.setAttribute('data-gl', '0'); start2D(lut); }
});
})();
