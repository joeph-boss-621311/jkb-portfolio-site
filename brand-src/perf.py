import os,re,shutil,glob,time
from PIL import Image
R='/home/claude/jkb-portfolio-site';O=R+'/brand'
def rd(f): return open(f,encoding='utf-8').read()
def wr(f,s): open(f,'w',encoding='utf-8').write(s)
texts=glob.glob(O+'/*.html')+glob.glob(O+'/assets/js/*.js')+glob.glob(O+'/assets/css/*.css')
# home: swipe row instead of the pinned strip
s=rd(O+'/index.html')
s=s.replace('<div class="hs"><div class="hs-stick">','',1)
s=re.sub(r'<div class="hs-bar"><i class="hs-fill"></i></div></div></div>','<div class="hs-nav"><button type="button" data-dir="-1" aria-label="Previous project">&#8249;</button><button type="button" data-dir="1" aria-label="Next project">&#8250;</button></div>',s,count=1)
# WebGL black hole on every device; phones draw it lighter (30 fps, rests while scrolling)
p=O+'/assets/js/shader-fx.js'; t=rd(p)
for x,y in [
 ("const TIERS_PHONE = [[1.25, 1], [0.9, 1], [0.65, 1]];","const TIERS_PHONE = [[1.0, 1], [0.75, 1], [0.55, 1]];"),
 ("  function frame(now) {\n    raf = 0;\n    if (!alive || !running) return;\n",
  "  let scrolledAt = -1e4;\n  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });\n  function frame(now) {\n    raf = 0;\n    if (!alive || !running) return;\n    if (!still && frames && small() && (now - scrolledAt < 140 || now - last < 30)) { raf = requestAnimationFrame(frame); return; }\n")]:
    assert x in t,x
    t=t.replace(x,y,1)
wr(p,t)
wr(O+'/index.html',s)
# pictures: webp, sized for screens
alltext=''.join(rd(f) for f in texts)
for p in glob.glob(O+'/assets/pics-vids/**/*',recursive=True):
    ext=p.rsplit('.',1)[-1].lower()
    if ext not in ('png','jpg','jpeg'): continue
    name=os.path.basename(p)
    if name not in alltext: os.remove(p); continue
    new=p.rsplit('.',1)[0]+'.webp'
    if os.path.exists(new): new=p.rsplit('.',1)[0]+'-s.webp'
    im=Image.open(p); im=im.convert('RGBA' if 'A' in im.mode or 'transparency' in im.info else 'RGB'); im.thumbnail((1000,1400)); im.save(new,'WEBP',quality=74,method=6); os.remove(p)
    for f in texts:
        t=rd(f)
        if name in t: wr(f,t.replace(name,os.path.basename(new)))
# canvases rest when off screen
NEXT="<script>window.__next=(function(){var m=new WeakMap(),io=new IntersectionObserver(function(es){es.forEach(function(e){m.set(e.target,e.isIntersecting)})});return function(el,fn){if(!m.has(el)){m.set(el,true);io.observe(el)}if(m.get(el))requestAnimationFrame(fn);else setTimeout(function(){__next(el,fn)},300)}})()</script>"
def sub(f,a,b,count=-1):
    p=O+'/assets/js/'+f; t=rd(p); assert a in t,(f,a); wr(p,t.replace(a,b,count))
t=rd(O+'/assets/js/hero-canvas.js'); i=t.rindex('requestAnimationFrame(animate);',0,t.rindex('requestAnimationFrame(animate);'))
wr(O+'/assets/js/hero-canvas.js',t[:i]+'__next(canvas,animate);'+t[i+len('requestAnimationFrame(animate);'):])
sub('hero-canvas.js','Math.min(window.devicePixelRatio || 1, 2)','Math.min(window.devicePixelRatio || 1, innerWidth <= 900 ? 1.25 : 2)')
t=rd(O+'/assets/js/section-orbits.js'); wr(O+'/assets/js/section-orbits.js',t.replace('      requestAnimationFrame(draw);\n','      __next(canvas, draw);\n'))
sub('mini-orbit.js','    requestAnimationFrame(animate);','    if (innerWidth > 900) __next(instances[0].ctx.canvas, animate);',1)
sub('page-starfield.js',"const canvas = document.createElement('canvas');","if (innerWidth <= 900) return;\n  const canvas = document.createElement('canvas');")
# services scene: follow the finger almost at once, fewer stars on phones
sub('orbit-journey.js','Math.pow(.0008, dt)','Math.pow(1e-9, dt)')
sub('orbit-journey.js','i < 220','i < (innerWidth < 900 ? 80 : 180)')
sub('orbit-journey.js','Math.min(2, window.devicePixelRatio || 1)','Math.min(innerWidth < 900 ? 1.25 : 2, window.devicePixelRatio || 1)')
sub('main.js','const dur = 1800;','const dur = 700;')
sub('main.js','i * 70','i * 25')
sub('main.js',"{ threshold: 0.1, rootMargin: '0px 0px -40px 0px' }","{ threshold: 0, rootMargin: '0px 0px 60px 0px' }")
# pages: lazy pictures, versioned files so the browser can keep them
v=str(int(time.time()))
for f in glob.glob(O+'/*.html'):
    s=rd(f)
    s=re.sub(r'<img(?![^>]*loading=)',r'<img loading="lazy" decoding="async"',s)
    s=re.sub(r'((?:href|src)="assets/(?:css|js)/[^"?]+\.(?:css|js))(\?v=\d+)?"',r'\1?v='+v+'"',s)
    s=s.replace('</head>','  '+NEXT+'\n</head>',1)
    wr(f,s)
