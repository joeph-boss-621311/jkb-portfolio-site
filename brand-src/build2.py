import os, re, shutil, subprocess, html
from PIL import Image
R='/home/claude/jkb-portfolio-site'; O=R+'/brand'; S='/mnt/project-files/screenshots/page-2026-12-29T08-'
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
for f in ['index.html','projects.html','contact.html','assets']:
    (shutil.copytree if os.path.isdir(f'{R}/{f}') else shutil.copy)(f'{R}/{f}',f'{O}/{f}')
os.makedirs(O+'/assets/shots')
def shot(k,src,box=(0,0,1374,868)):
    im=Image.open(src).convert('RGB'); im.crop(box).save(f'{O}/assets/shots/{k}.webp',quality=88,method=6)
for k,t in [('safegate','02-20-101Z'),('medics','02-27-914Z'),('andre','04-44-308Z'),('mason','04-51-157Z'),('wenzel','04-57-494Z'),('ethan','05-04-080Z'),('floatbook','07-21-172Z'),('safegate-dash','09-02-512Z'),('medics-app','07-36-780Z')]:
    shot(k,S+t+'.png')
for k,f in [('omodelight','gallery/omodelight-1.webp'),('wlbc','wlbc-bethel.jpg')]:
    Image.open(f'{R}/assets/pics-vids/{f}').convert('RGB').save(f'{O}/assets/shots/{k}.webp',quality=88)
# key, name, badge, category(filters), desc, url, shots
P=[
('safegate','SafeGate','Web App · In-House','personal webapp','Escrow for Nigerian social commerce. Money is held while the seller ships. Seller dashboard shown with demo data.','https://safegate.com.ng',['safegate','safegate-dash']),
('mason','Mason Ecom','Portfolio · Client','client','Dropshipping coach site with a scroll-opening bag, live store previews and package buttons.','https://masonecom.site',['mason']),
('wenzel','Coach Wenzel','Portfolio · Client','client','A 48-hour store build story told as you scroll, with 3D gold art and packages.','https://wenzelecom.site',['wenzel']),
('ethan','Ethan Ecom','Portfolio · Client','client','Black and silver coaching site with story, services, past work and pricing.','https://expertethan.site',['ethan']),
('andre','ExpertAndre','Portfolio · Client','client','Personal brand site for an e-commerce strategist, with work, packages and free guides.','https://andrecom.site',['andre']),
('medics','MedicsConnect','Platform · Client','client webapp','Verified community for medical professionals: matching, chat and coins in 10 languages. Preview; app screen uses demo data.','https://medicsconnect.com',['medics','medics-app']),
('floatbook','FloatBook','PWA · In-House','personal webapp','Float, transaction and profit tracker for POS agents. Shown with demo data.','https://floatbook.jkbglobal.site',['floatbook']),
('omodelight','Omodelight Technical','Business · Client','client','Welding and fabrication company: services, project gallery and admin dashboard.','https://omodelight.com.ng',['omodelight']),
('wlbc','WLBC Bethel','Church · Client','client','Church website with admin dashboard and a contact and prayer inbox.','https://wlbcbethelbranch.com.ng',['wlbc']),
]
PK={p[0]:p for p in P}
NICHES=[('dropship','Dropshipping portfolio','Show your stores, story and services so clients trust you before the first chat.',['Work and results gallery','Services and FAQ','Booking and contact buttons','Your own brand look'],['mason','ethan'],['Show my work','Take bookings']),
('store','Online store','A premium shop that is easy to order from on a phone.',['Product pages and cart','Payments or chat ordering','Customer accounts','Admin dashboard'],['safegate','omodelight'],['Sell products','Take payments','Admin dashboard']),
('business','Business website','Explain what you do, show real work and collect enquiries.',['Services and gallery pages','Enquiry inbox','Admin dashboard','Google-ready structure'],['omodelight','wlbc'],['Show my work','Admin dashboard']),
('community','Church or community','One home for events, media and contact.',['Events and devotions','Sermons and gallery','Contact and prayer inbox','Easy admin'],['wlbc','medics'],['Blog or updates','Admin dashboard']),
('apps','Web app or platform','Logins, database, payments and dashboards built around your process.',['Accounts and roles','Database and payments','Live dashboards','Installable on phones'],['safegate','floatbook'],['Customer logins','Take payments','Admin dashboard']),
('automation','AI automation','Hand repeat work to systems that run while you sleep.',['Chatbots and auto replies','Posting pipelines','Lead follow-up','n8n workflows'],['floatbook','medics'],['AI chat or replies','Auto posting'])]
e=html.escape
def rd(f): return open(f'{O}/{f}').read()
def wr(f,s): open(f'{O}/{f}','w').write(s)
def img(k): return f'assets/shots/{k}.webp'
ARROW='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'

def common(s):
    s=s.replace('<li><a href="index.html#pricing">Pricing</a></li>','<li><a href="index.html#pricing">Pricing</a></li>\n          <li><a href="ventures.html">Ventures</a></li>')
    s=re.sub(r'<a href="contact.html" class="btn btn-primary">Hire Us →</a>','<a href="book.html" class="btn btn-primary">Book a Session</a>',s)
    s=s.replace('<a href="index.html#pricing">Pricing</a>\n    <a href="contact.html"','<a href="index.html#pricing">Pricing</a>\n    <a href="ventures.html">Ventures</a>\n    <a href="start.html">Start a Project</a>\n    <a href="book.html">Book a Session</a>\n    <a href="contact.html"')
    s=re.sub(r'(<div class="footer-col-title">Navigation</div>\s*<ul class="footer-links">)',r'\1\n            <li><a href="book.html">Book a Session</a></li>\n            <li><a href="start.html">Start a Project</a></li>\n            <li><a href="ventures.html">Ventures</a></li>',s)
    s=s.replace('</head>','  <link rel="stylesheet" href="assets/css/brand.css">\n</head>',1)
    s=s.replace('</body>','<script src="assets/js/fx.js"></script>\n</body>',1)
    return s

# HOME
s=common(rd('index.html'))
def fp(i,p):
    k,n,b,_,d,u,sh=p
    return f'''<div class="fp-card fade-up fd{min(i,3)}"><a href="projects.html#{k}" class="fp-card-inner"><div class="fp-img-wrap"><img src="{img(sh[0])}" alt="{e(n)}" class="fp-img" loading="lazy"/><div class="fp-img-overlay"></div><span class="fp-badge">{e(b.split(' · ')[0])}</span><div class="fp-hover-cta">View Project <span>↗</span></div></div><div class="fp-body"><div class="fp-meta"><span class="fp-num">{i+1:02d}</span><span class="fp-category">{e(b.split(' · ')[1])}</span></div><h3 class="fp-name">{e(n)}</h3><p class="fp-desc">{e(d)}</p></div></a></div>'''
a=s.index('<div class="fp-track" id="fpTrack">'); z=s.index('<!-- Bottom CTA strip -->'); 
s=s[:a]+'<div class="fp-track" id="fpTrack">'+''.join(fp(i,p) for i,p in enumerate(P))+'</div>\n      </div>\n\n      '+s[z:]
tabs=''.join(f'<button type="button" role="tab" class="np-tab" aria-selected="{str(i==0).lower()}" data-n="{n[0]}">{e(n[1])}</button>' for i,n in enumerate(NICHES))
panes=''.join(f'''<div class="np-pane" data-n="{k}"{' hidden' if i else ''}><div><h3>{e(l)}</h3><p>{e(line)}</p><ul>{''.join(f'<li>{e(b)}</li>' for b in bl)}</ul><div class="np-act"><a class="btn btn-primary" href="start.html?niche={k}">Start this project</a><a class="btn btn-outline" href="book.html?niche={k}">Book a session</a></div></div><div class="np-ex">{''.join(f'<a href="projects.html#{x}"><img src="{img(x)}" alt="{e(PK[x][1])}" loading="lazy"><span>{e(PK[x][1])}</span></a>' for x in ex)}</div></div>''' for i,(k,l,line,bl,ex,_) in enumerate(NICHES))
picker=f'<section id="niche"><div class="container"><div class="fade-up"><div class="section-tag">Your niche</div><h2 class="section-title">What are you <span>building?</span></h2></div><div class="np-tabs fade-up" role="tablist">{tabs}</div><div class="glass np-box fade-up">{panes}</div></div></section>\n\n  '
s=s.replace('<!-- SERVICES — orbit story -->',picker+'<!-- SERVICES — orbit story -->')
s=s.replace('<!-- TESTIMONIALS','<div class="container"><div class="glass np-price fade-up"><div><b>Dropshipping portfolio</b><span>₦100,000 · hosting ₦15,000 a month</span></div><a class="btn btn-primary" href="start.html?niche=dropship">Start yours '+ARROW+'</a></div></div>\n\n  <!-- TESTIMONIALS')
hero=s[s.index('<section id="hero">'):s.index('<!-- MARQUEE')]
new=re.sub(r'(<div[^>]*class="hero-actions[^"]*"[^>]*>)',r'\1<a href="book.html" class="btn btn-primary">Book a Session</a>',hero,1)
s=s.replace(hero,new)
wr('index.html',s)

# PROJECTS: latest work first
s=common(rd('projects.html'))
def pc(i,p):
    k,n,b,c,d,u,sh=p
    ims=''.join(f'<img class="proj-gallery-img{"" if j else " active"}" src="{img(x)}" alt="{e(n)} screen {j+1}" loading="lazy"/>' for j,x in enumerate(sh))
    return f'''<div class="proj-card{' pi-reverse' if i%2 else ''} fade-up" id="{k}" data-category="{c}" data-card data-url="{u}"><div class="proj-img-wrap">{ims}<div class="proj-img-overlay"></div><div class="proj-number">{i+1:02d}</div><div class="proj-badge">{e(b)}</div></div><div class="proj-body"><h2>{e(n)}</h2><p>{e(d)}</p><div class="proj-actions"><a href="start.html" class="btn btn-primary">Build Something Similar →</a></div></div></div>\n'''
# older projects not in the new list stay below, unchanged
a=s.index('<div class="projects-grid">')+len('<div class="projects-grid">')
starts=[m.start() for m in re.finditer(r'[ \t]*<!--[^>]*-->\s*<div class="proj-card',s)]
for x,y in reversed(list(zip(starts,starts[1:]))):
    h=re.search(r'<h2[^>]*>(.*?)</h2>',s[x:y],re.S)
    if h and re.sub(r'<[^>]+>','',h.group(1)).strip().split(' ')[0] in ('SafeGate','ExpertAndre','FloatBook','Omodelight','WLBC','Word'): s=s[:x]+s[y:]
s=s[:a]+'\n'+''.join(pc(i,p) for i,p in enumerate(P))+s[a:]
wr('projects.html',s)
wr('contact.html',common(rd('contact.html')))

# new pages on the original contact page shell
shell=rd('contact.html')
head=shell[:shell.index('<section class="page-hero">')]
foot=shell[shell.index('<footer id="footer">'):]
foot=re.sub(r'<script>\s*if \(window.location.search.*?</script>','',foot,flags=re.S)
head=head.replace(' class="active">Contact','>Contact')
def page(name,title,tag,h1,lead,body,forms=False):
    h=re.sub(r'<title>.*?</title>',f'<title>{title}</title>',head,flags=re.S)
    f=foot.replace('<script src="assets/js/fx.js"></script>','<script src="assets/js/forms.js"></script>\n<script src="assets/js/fx.js"></script>') if forms else foot
    wr(name,h+f'<section class="page-hero"><div class="container"><div class="page-hero-inner fade-up"><div class="section-tag"><canvas class="mini-orbit" width="20" height="20"></canvas>{tag}</div><h1 class="page-hero-title">{h1}</h1><p>{lead}</p></div></div><div class="page-hero-orb"></div></section>\n<section class="contact-section"><div class="container">{body}</div></section>\n'+f)
def chips(name,vals,typ='radio'):
    return '<div class="chips">'+''.join(f'<label><input type="{typ}" name="{name}" value="{e(l)}"{f" data-id={i}" if i else ""}><span>{e(l)}</span></label>' for l,i in vals)+'</div>'
who='''<div class="form-row"><div class="form-group"><label class="form-label">Name<input class="form-input" name="name" required maxlength="80" autocomplete="name"></label></div><div class="form-group"><label class="form-label">Email<input class="form-input" type="email" name="email" required maxlength="120" autocomplete="email"></label></div></div><div class="form-group"><label class="form-label">WhatsApp number (optional)<input class="form-input" name="phone" maxlength="30" autocomplete="tel"></label></div><input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'''
nv=[(n[1],n[0]) for n in NICHES]+[('Something else','other')]
done='<div class="glass done" id="done" hidden><div class="tick">✓</div><h2></h2><p class="ref"></p><pre></pre><div class="np-act"><a class="btn btn-primary" id="wa" target="_blank" rel="noopener">Send a copy on WhatsApp</a><a class="btn btn-outline" id="cal" target="_blank" rel="noopener" hidden>Add to Google Calendar</a><a class="btn btn-outline" id="ics" download="jkb-session.ics" hidden>Download calendar file</a></div></div>'
page('book.html','Book a Session · JKB Global','Sessions','Pick a Time.<br><span>Talk It Through.</span>','Choose a day and time. We confirm by email or WhatsApp.',f'''<form class="glass flow" id="book" data-kind="booking"><h3>1. What is it about?</h3>{chips('niche',nv)}<h3>2. Day</h3><div class="days" id="days"></div><h3>3. Time</h3><div class="chips" id="times"></div><p class="hint" id="tz"></p><input type="hidden" name="date"><input type="hidden" name="time"><h3>4. You</h3>{who}<div class="form-group"><label class="form-label">Anything we should know?<textarea class="form-textarea" name="details" rows="3" maxlength="1500"></textarea></label></div><p class="summary" id="summary">Pick a day and time.</p><button class="btn btn-primary send">Request this session</button><p class="status" role="status"></p></form>{done}''',True)
feats=[(x,'') for x in ['Show my work','Sell products','Take bookings','Take payments','Customer logins','Admin dashboard','AI chat or replies','Auto posting','Blog or updates']]
page('start.html','Start a Project · JKB Global','Start a Project','Describe It.<br><span>We\'ll Shape It.</span>','Four short steps. Your answers stay on this device until you send.',f'''<form class="glass flow" id="brief" data-kind="brief" novalidate><div class="bar"><i></i></div><p class="hint" id="stepn"></p><fieldset><h3>Pick your niche</h3>{chips('niche',nv)}</fieldset><fieldset><h3>What should it do?</h3><p class="hint">We ticked the usual ones for your niche. Change anything.</p>{chips('features',feats,'checkbox')}</fieldset><fieldset><h3>Describe what you want</h3><div class="form-group"><label class="form-label">In your own words<textarea class="form-textarea" name="details" rows="6" required maxlength="2800" placeholder="What is it for, who will use it, any sites you like…"></textarea></label></div><div class="form-row"><div class="form-group"><label class="form-label">When?<select class="form-select" name="when"><option>As soon as possible</option><option>Within a month</option><option>Flexible</option></select></label></div><div class="form-group"><label class="form-label">Budget (optional)<input class="form-input" name="budget" maxlength="60"></label></div></div></fieldset><fieldset><h3>Where do we reply?</h3>{who}<pre id="review"></pre></fieldset><div class="nav2"><button type="button" class="btn btn-outline" id="back">Back</button><button type="button" class="btn btn-primary" id="next">Next</button><button class="btn btn-primary send" id="send">Send my brief</button></div><p class="status" role="status"></p></form>{done}<script type="application/json" id="nf">{{{",".join(f'"{n[0]}":{str(n[5]).replace(chr(39),chr(34))}' for n in NICHES)}}}</script>''',True)
V=[('luxe','JKB Luxe','Fragrance and body care. Smell expensive, glow always.','Fragrance and body care under the JKB name. Tell us the scent or product you want and we reply with what is available.','<a class="btn btn-primary" href="https://wa.me/2349159234190?text=Hi%20JKB%20Luxe%2C%20I%27m%20looking%20for" target="_blank" rel="noopener">Ask on WhatsApp</a>'),
('safegate','SafeGate','Escrow that protects buyers and sellers in social commerce.','The buyer pays into SafeGate, the seller ships, and the money is released when the buyer confirms.','<a class="btn btn-primary" href="https://safegate.com.ng" target="_blank" rel="noopener">Visit SafeGate</a>'),
('trading','Forex Trading','Our own trading in the currency markets.','One of the JKB ventures: our own trading, alongside the software we build.','<a class="btn btn-outline" href="contact.html">Contact us</a>')]
cards=''.join(f'<a class="glass v-card fade-up" href="{k}.html"><b>0{i+1}</b><h3>{n}</h3><p>{d}</p><span>Explore →</span></a>' for i,(k,n,d,_,_) in enumerate(V))
page('ventures.html','Ventures · JKB Global','Ventures','One Name.<br><span>Several Engines.</span>','Web development, AI automation and our own ventures.',f'<div class="v-grid">{cards}</div>')
for k,n,d,long,cta in V:
    pic=f'<img class="v-pic fade-up" src="{img("safegate")}" alt="SafeGate"><img class="v-pic fade-up" src="{img("safegate-dash")}" alt="SafeGate seller screen with demo data">' if k=='safegate' else ''
    page(k+'.html',f'{n} · JKB Global','Venture',f'<span>{n}</span>',d,f'<div class="glass v-card fade-up"><p>{long}</p><div class="np-act">{cta}<a class="btn btn-outline" href="ventures.html">All ventures</a></div></div>{pic}')

wr('assets/css/brand.css','''html{color-scheme:dark;overflow-x:clip}html[data-theme=light]{color-scheme:light}
#niche{padding:90px 0}.np-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 18px}.np-tab{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid var(--glass-border);background:var(--chip-bg);color:var(--text-muted);font:500 13px var(--font-body);cursor:pointer;transition:transform .25s,background .25s}.np-tab:hover{transform:translateY(-2px)}.np-tab[aria-selected=true]{background:var(--foil);color:#1b1206;border-color:transparent}
.np-box{border-radius:30px;padding:32px}.np-pane{display:grid;grid-template-columns:1fr 1.15fr;gap:32px;align-items:center;animation:npin .55s cubic-bezier(.2,.8,.2,1)}.np-pane[hidden]{display:none}@keyframes npin{from{opacity:0;transform:translateY(18px)}}.np-pane h3{font:700 30px var(--font-display);margin-bottom:8px}.np-pane p{color:var(--text-muted)}.np-pane ul{list-style:none;margin:18px 0 24px;padding:0}.np-pane li{padding:5px 0}.np-pane li:before{content:"◆";color:var(--gold);font-size:8px;margin-right:12px}
.np-act{display:flex;flex-wrap:wrap;gap:10px}.np-ex{display:grid;gap:14px}.np-ex img{width:100%;aspect-ratio:16/8.6;object-fit:cover;object-position:top;border-radius:16px;border:1px solid var(--glass-border);display:block;transition:transform .5s}.np-ex a:hover img{transform:scale(1.025)}.np-ex span{display:block;font-size:12px;color:var(--text-muted);margin-top:6px}
.np-price{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;padding:24px 28px;border-radius:24px;margin:0 auto 60px}.np-price b{display:block;font:700 20px var(--font-display)}.np-price span{color:var(--gold-text)}
.fp-img,.proj-gallery-img{object-position:top}
form.flow,.done{box-sizing:border-box;width:100%;min-width:0;max-width:780px;margin:0 auto;padding:32px;border-radius:30px;display:flex;flex-direction:column;gap:16px}[hidden]{display:none!important}
.flow>*{min-width:0;max-width:100%}.contact-section .container{min-width:0;width:100%}
.flow h3{font:600 18px var(--font-display)}.flow fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:14px;min-width:0;animation:npin .45s}.flow .form-label{display:block}.flow .form-label input,.flow .form-label textarea,.flow .form-label select{display:block;width:100%;margin-top:8px}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips label{position:relative}.chips input{position:absolute;opacity:0;width:1px;height:1px}.chips span{display:flex;align-items:center;min-height:46px;padding:0 18px;border-radius:99px;border:1px solid var(--glass-border);background:var(--chip-bg);font-size:14px;cursor:pointer;transition:transform .2s}.chips span:active{transform:scale(.95)}.chips input:checked+span{background:var(--foil);color:#1b1206;border-color:transparent}.chips input:focus-visible+span{outline:2px solid var(--gold-light);outline-offset:2px}.chips input:disabled+span{opacity:.3;text-decoration:line-through;cursor:not-allowed}
.days{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.days button{flex:0 0 74px;scroll-snap-align:start;border-radius:20px;border:1px solid var(--glass-border);background:var(--chip-bg);color:var(--text);padding:12px 0;cursor:pointer;font:500 12px var(--font-body)}.days b{display:block;font:700 24px var(--font-display)}.days button[aria-pressed=true]{background:var(--foil);color:#1b1206}
.hint{font-size:12px;color:var(--text-muted)}.summary{color:var(--gold-text);font-weight:600}.status{color:var(--gold-text);min-height:1.4em}.hp{position:absolute;left:-9999px;width:1px}
.bar{height:4px;background:var(--border);border-radius:9px}.bar i{display:block;height:100%;width:25%;background:var(--foil);border-radius:9px;transition:width .5s cubic-bezier(.2,.8,.2,1)}.nav2{display:flex;justify-content:space-between;gap:10px}.nav2 .btn-primary{margin-left:auto}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.7 var(--font-body);color:var(--text-muted)}.done{text-align:center;align-items:center;animation:npin .6s}.done pre{text-align:left}.tick{width:64px;height:64px;border-radius:50%;background:var(--foil);color:#1b1206;display:grid;place-items:center;font-size:30px;animation:pop .6s cubic-bezier(.2,1.8,.4,1)}@keyframes pop{from{transform:scale(0)}}
.v-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.v-card{display:flex;flex-direction:column;gap:12px;padding:30px;border-radius:28px;transition:translate .3s}a.v-card:hover{translate:0 -6px}.v-card b,.v-card span{color:var(--gold)}.v-card h3{font:700 24px var(--font-display)}.v-card p{color:var(--text-muted)}.v-pic{display:block;width:100%;border-radius:22px;margin-top:20px;border:1px solid var(--glass-border)}
/* scroll motion */
#scrollbar{position:fixed;left:0;top:0;height:3px;width:100%;background:var(--foil);transform-origin:0 50%;transform:scaleX(0);z-index:9999;box-shadow:0 0 14px var(--gold)}
.js .fade-up{opacity:0;transform:translateY(48px) scale(.965);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}.js .fade-up.visible{opacity:1;transform:none}
.js .fade-up .section-title span,.js .fade-up .page-hero-title span{clip-path:inset(0 100% -20% 0);transition:clip-path 1.1s cubic-bezier(.16,1,.3,1) .25s}.js .fade-up.visible .section-title span,.js .fade-up.visible .page-hero-title span{clip-path:inset(-15% -15% -25% -5%)}
.js .fp-img-wrap img,.js .proj-img-wrap img,.js .v-pic{translate:0 var(--py,0px);scale:1.07}
@media(max-width:860px){.np-pane,.v-grid{grid-template-columns:minmax(0,1fr)}.np-box,form.flow,.done{padding:20px}}
@media(prefers-reduced-motion:reduce){.js .fade-up,.js .fade-up.visible{opacity:1;transform:none;transition:none}.js .fade-up span{clip-path:none!important}.js .fp-img-wrap img,.js .proj-img-wrap img,.js .v-pic{translate:none;scale:1}.np-pane,.flow fieldset{animation:none}}
''')
wr('assets/js/fx.js','''(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.np-tab').forEach(function(t){t.onclick=function(){document.querySelectorAll('.np-tab').forEach(function(x){x.setAttribute('aria-selected',x===t)});document.querySelectorAll('.np-pane').forEach(function(p){p.hidden=p.dataset.n!==t.dataset.n})}});
var bar=document.createElement('div');bar.id='scrollbar';document.body.appendChild(bar);
var imgs=[].slice.call(document.querySelectorAll('.fp-img-wrap img,.proj-img-wrap img,.v-pic')),hero=document.querySelector('#hero .hero-content, #hero .container'),steps=document.querySelector('.bp-steps'),wait=false;
function run(){wait=false;var h=innerHeight,max=document.documentElement.scrollHeight-h;bar.style.transform='scaleX('+(max>0?scrollY/max:0)+')';if(rm)return;
imgs.forEach(function(i){var r=i.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>h)return;var p=(r.top+r.height/2-h/2)/h;i.style.setProperty('--py',(p*-14).toFixed(1)+'px')});
if(hero&&scrollY<h*1.2){var k=Math.min(1,scrollY/h);hero.style.translate='0 '+(k*70).toFixed(1)+'px';hero.style.opacity=(1-k*.85).toFixed(3)}}
addEventListener('scroll',function(){if(!wait){wait=true;requestAnimationFrame(run)}},{passive:true});addEventListener('resize',run);run();
})();
''')
shutil.copy('/home/user/v2/forms.js',O+'/assets/js/forms.js')
s=rd('projects.html')
def card_end(t,a):
    d=0
    for m in re.finditer(r'<div\b|</div>',t[a:]):
        d+=1 if m.group(0)=='<div' else -1
        if d==0: return a+m.end()
for a in reversed([m.start() for m in re.finditer(r'<div class="proj-card(?:-sm)?[ "]',s)]):
    z=card_end(s,a); c=s[a:z]
    h=re.search(r'<h3[^>]*>(.*?)</h3>',c,re.S)
    if h and re.sub(r'<[^>]+>','',h.group(1)).strip() in ('FloatBook','WLBC Bethel','Omodelight Technical'): s=s[:a]+s[z:]
n=[0]
def num(m): n[0]+=1; return f'{m.group(1)}{n[0]:02d}<'
s=re.sub(r'(class="proj(?:-sm)?-number"[^>]*>)\d+<',num,s)
wr('projects.html',s)
s=rd('index.html')
s=s.replace('<li><a href="#pricing">Pricing</a></li>\n','<li><a href="#pricing">Pricing</a></li>\n          <li><a href="ventures.html">Ventures</a></li>\n',1)
s=s.replace('<a href="#pricing">Pricing</a>\n    <a href="contact.html">','<a href="#pricing">Pricing</a>\n    <a href="ventures.html">Ventures</a>\n    <a href="start.html">Start a Project</a>\n    <a href="book.html">Book a Session</a>\n    <a href="contact.html">')
wr('index.html',s)
