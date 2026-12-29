import os,re,shutil,html
R='/home/claude/jkb-portfolio-site';O=R+'/brand';V='/home/user/v2';e=html.escape
rd=lambda f:open(f'{O}/{f}').read()
def wr(f,s): open(f'{O}/{f}','w').write(s)
for f,t in [('motion.js','js'),('gallery.js','js'),('motion.css','css')]:
    shutil.copy(f'{V}/{f}',f'{O}/assets/{t}/{f}'); shutil.copy(f'{V}/{f}',f'{R}/brand-src/{f}')
shutil.copytree(R+'/brand-src/creatives',O+'/assets/creatives',dirs_exist_ok=True)
fx=rd('assets/css/brand.css'); fx=fx[:fx.index('/* scroll motion */')]
fx=fx.replace('html{color-scheme:dark;overflow-x:clip}','html{color-scheme:dark}')
fx+='#scrollbar{position:fixed;left:0;top:0;height:3px;width:100%;background:var(--foil);transform-origin:0 50%;transform:scaleX(0);z-index:9999;box-shadow:0 0 14px var(--gold)}\n@media(max-width:860px){.np-pane,.v-grid{grid-template-columns:minmax(0,1fr)}.np-box,form.flow,.done{padding:20px}}\n'
wr('assets/css/brand.css',fx)
S=lambda n:'/s/'+n
def rng(k,a): return [S(f'{k}-{i}') for i in a]
# key: (desktop, phone)
SH={'safegate':(rng('safegate',[1,4,5]),rng('safegate',[3])),
'mason':(rng('mason',[1,2]),rng('mason',[4])),'wenzel':(rng('wenzel',[1,2,3]),rng('wenzel',[4,5])),
'ethan':(rng('ethan',[1,2,3]),rng('ethan',[4,5])),'andre':(rng('andre',[1,2,3,4]),rng('andre',[5])),
'medics':(rng('medics',[1,2]),rng('medics',[3,4])),'floatbook':([],rng('floatbook',[1,3,2,4,5,6])),
'omodelight':(rng('omo',[1,2,3,4]),rng('omo',[5,6])),'wlbc':(rng('wlbc',[1,3,4]),rng('wlbc',[5]))}
P=[('safegate','SafeGate','Web App · In-House','personal webapp','Escrow for Nigerian social commerce. Money is held while the seller ships. Seller screen shown with demo data.','https://safegate.com.ng'),
('mason','Mason Ecom','Portfolio · Client','client','Dropshipping coach site with a scroll-opening bag, live store previews and package buttons.','https://masonecom.site'),
('wenzel','Coach Wenzel','Portfolio · Client','client','A 48-hour store build story told as you scroll, with 3D gold art and packages.','https://wenzelecom.site'),
('ethan','Ethan Ecom','Portfolio · Client','client','Black and silver coaching site with story, services, past work and pricing.','https://expertethan.site'),
('andre','ExpertAndre','Portfolio · Client','client','Personal brand site for an e-commerce strategist, with work, packages and free guides.','https://andrecom.site'),
('medics','MedicsConnect','Platform · Client','client webapp','Verified community for medical professionals: matching, chat and coins. Preview; app screen uses demo data.','https://medicsconnect.com'),
('floatbook','FloatBook','PWA · In-House','personal webapp','Float, transaction and profit tracker for POS agents. All screens use demo data.','https://floatbook.jkbglobal.site'),
('omodelight','Omodelight Technical','Business · Client','client','Welding and fabrication company: services and project gallery.','https://omodelight.com.ng'),
('wlbc','WLBC Bethel','Church · Client','client','Church website with events, sermons, gallery and a contact and prayer inbox.','https://wlbcbethelbranch.com.ng'),
('avyra','Avyra Beauty Shop','Store · Client','client','Beauty and self-care store. The pictures here are ad creatives made for the store.',''),
('luxe','JKB Luxe','E-Commerce · In-House','personal','Fragrance and body care under the JKB name. Smell expensive, glow always.','')]
def case(i,p):
    k,n,b,c,d,u=p
    desk,ph=SH.get(k,([],[]))
    art=[f'assets/creatives/avyra-{j}.webp' for j in range(1,7)] if k=='avyra' else []
    live=f'<a class="btn btn-outline" href="{u}" target="_blank" rel="noopener">Visit live ↗</a>' if u else ''
    stage=''
    if desk:
        dom=u.split('//')[1]
        stage='<div class="case-stage"><figure class="win"><div class="win-bar"><i></i><i></i><i></i><span>'+dom+'</span></div><div class="win-view">'+''.join(f'<img{" class=on" if j==0 else ""} src="{x}" alt="{e(n)} desktop screen {j+1}" loading="lazy">' for j,x in enumerate(desk))+'</div></figure>'+(f'<figure class="phone"><img src="{ph[0]}" alt="{e(n)} on a phone" loading="lazy"></figure>' if ph else '')+'</div>'
    elif ph:
        stage='<div class="case-stage phones">'+''.join(f'<figure class="phone"><img src="{x}" alt="{e(n)} phone screen" loading="lazy"></figure>' for x in ph[:3])+'</div>'
    allp=desk+ph+art
    strip='<div class="case-strip">'+''.join(f'<button type="button" aria-label="Open {e(n)} picture {j+1}"><img src="{x}" alt="" loading="lazy"></button>' for j,x in enumerate(allp))+'</div>' if allp else ''
    note=f'<p class="case-note">{len(allp)} pictures. Swipe, then tap one to open it.</p>' if allp else ''
    return f'<article class="case" id="{k}" data-card data-category="{c}"><div class="case-head"><div class="case-no">{i+1:02d}</div><div class="case-badge">{e(b)}</div><h2>{e(n)}</h2><p>{e(d)}</p><div class="case-act">{live}<a class="btn btn-primary" href="start.html">Build Something Similar →</a></div></div>{stage}{strip}{note}</article>\n'
s=rd('projects.html')
a=s.index('<div class="projects-grid">')+len('<div class="projects-grid">')
# drop the earlier plain cards for the latest work
for p in P[:9]:
    s=re.sub(r'<div class="proj-card[^"]*" id="'+p[0]+r'" data-category.*?</div></div></div>\n','',s,count=1,flags=re.S)
s=s[:a]+'\n'+''.join(case(i,p) for i,p in enumerate(P))+s[a:]
s=s.replace('</body>','<script src="assets/js/gallery.js"></script>\n</body>')
wr('projects.html',s)
j=rd('assets/js/projects-orbit.js').replace('".projects-grid > .proj-card"','".projects-grid > .case, .projects-grid > .proj-card"'); wr('assets/js/projects-orbit.js',j)
# home: film strip of work
s=rd('index.html')
a=s.index('<section id="featured-projects">'); z=s.index('<!-- Bottom CTA strip -->'); sec=s[a:z]
cards=sec[sec.index('id="fpTrack">')+13:sec.rindex('</div>\n      </div>')]
cards=re.sub(r'(class="fp-card) fade-up fd\d',r'\1',cards)
head=sec[:sec.index('<div class="fp-track-wrap">')]
head=re.sub(r'<div class="fp-carousel-nav">.*?</button>\s*</div>\s*(?=<a data-cms="index-a-32")','',head,flags=re.S)
sec=head+'</div>\n    <div class="hs"><div class="hs-stick"><div class="hs-rail">'+cards+'</div><div class="hs-bar"><i class="hs-fill"></i></div></div></div>\n    <div class="container">\n      '
for k,n in {'safegate':'safegate-1','mason':'mason-1','wenzel':'wenzel-1','ethan':'ethan-1','andre':'andre-1','medics':'medics-1','omodelight':'omo-1','wlbc':'wlbc-1'}.items():
    old=f'assets/shots/{k}.webp'; sec=sec.replace(old,S(n))
    s=s
s=s[:a]+sec+s[z:]
for k,n in {'safegate':'safegate-1','mason':'mason-1','wenzel':'wenzel-1','ethan':'ethan-1','andre':'andre-1','medics':'medics-1','omodelight':'omo-1','wlbc':'wlbc-1'}.items():
    s=s.replace(f'assets/shots/{k}.webp',S(n))
wr('index.html',s)
for f in os.listdir(O):
    if f.endswith('.html'):
        s=rd(f).replace('<script src="assets/js/fx.js"></script>','<script src="assets/js/motion.js"></script>').replace('<link rel="stylesheet" href="assets/css/brand.css">','<link rel="stylesheet" href="assets/css/brand.css">\n  <link rel="stylesheet" href="assets/css/motion.css">')
        wr(f,s)
os.remove(O+'/assets/js/fx.js')
# older cards: drop the small JKB Luxe duplicate and continue the numbering after the showcases
s=rd('projects.html')
i=s.index('>JKB Luxe</h3>'); a=s.rfind('<div class="proj-card-sm',0,i); z=s.index('<div class="proj-card-sm',i)
s=s[:a]+s[z:]
c=[11]
def num(m): c[0]+=1; return f'<div class="proj-number">{c[0]}</div>'
s=re.sub(r'<div class="proj-number">\d+</div>',num,s)
wr('projects.html',s)
