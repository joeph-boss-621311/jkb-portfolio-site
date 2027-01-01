import re,os,shutil,time,urllib.parse,glob
R='/home/claude/jkb-portfolio-site';O=R+'/brand';H='/home/user/v3' if os.path.exists('/home/user/v3/jkb.css') else R+'/brand-src/v3'
V=str(int(time.time()))
for f,d in [('jkb.css','css'),('universe.js','js'),('blackhole.js','js'),('ui.js','js')]: shutil.copy(H+'/'+f,O+'/assets/'+d+'/'+f)
old=open(O+'/index.html',encoding='utf-8').read()
pixel=re.search(r'<!-- TikTok Pixel Code Start -->.*?<!-- TikTok Pixel Code End -->',open(R+'/index.html',encoding='utf-8').read(),re.S)
pixel=pixel.group(0) if pixel else ''
def wa(msg): return 'https://wa.me/2349159234190?text='+urllib.parse.quote(msg)
def head(title,desc):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#050406">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/jkb.css?v={V}">
{pixel}
</head><body><canvas id="universe" aria-hidden="true"></canvas>'''
def nav(msg,links=True):
    ul='<ul><li><a href="index.html#services">Services</a></li><li><a href="projects.html">Work</a></li><li><a href="index.html#pricing">Pricing</a></li><li><a href="book.html">Book</a></li></ul>' if links else ''
    return f'<header class="nav glass blur"><a class="logo" href="index.html">JKB<b>.</b></a>{ul}<a class="btn gold" href="{wa(msg)}">WhatsApp us</a></header>'
def hero(badge,h1,lead,msg,book,stats=''):
    return f'''<div class="hero-track" data-stage="0"><div class="wrap hero"><div>
<span class="pill"><i></i>{badge}</span><h1>{h1}</h1><p class="lead">{lead}</p>
<div class="row"><a class="btn gold" href="{wa(msg)}">Chat with us on WhatsApp →</a><a class="btn" href="{book}">Book a session</a></div>
</div><div class="hole" id="hole" aria-hidden="true"><canvas></canvas></div><span class="cue" aria-hidden="true">Scroll to collapse the star ↓</span></div></div>'''+(f'<div class="wrap">{stats}</div>' if stats else '')
def sec(id,stage,eyebrow,h2,lead,body,cls=''):
    return f'<section id="{id}" data-stage="{stage}" class="{cls}"><div class="wrap"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2>'+(f'<p class="lead">{lead}</p>' if lead else '')+body+'</div></section>'
P={ # id: image, name, tag, line
'safegate':('/s/safegate-1','SafeGate','Our product','Built for the Nigerian market: escrow holds the money while the seller ships. Dashboard shown with demo data.'),
'mason':('/s/mason-1','Mason Ecom','Client','Dropshipping coach site with a bag that opens as you scroll.'),
'wenzel':('/s/wenzel-1','Coach Wenzel','Client','A 48-hour store build story, told with 3D gold art and packages.'),
'ethan':('/s/ethan-1','Ethan Ecom','Client','Black and silver coaching site with services, past work and pricing.'),
'andre':('/s/andre-1','ExpertAndre','Client','Personal brand site for an e-commerce strategist.'),
'medics':('/s/medics-1','MedicsConnect','Client','Community platform for medical professionals, in 10 languages.'),
'floatbook':('/s/floatbook-1','FloatBook','Our product','Float and profit tracker for POS agents. Shown with demo data.'),
'omodelight':('/s/omo-1','Omodelight Technical','Client','Welding and fabrication company: services and project gallery.'),
'wlbc':('/s/wlbc-1','WLBC Bethel','Client','Church website with an admin dashboard and prayer inbox.')}
import json
CASES={c['id']:c for c in json.load(open(H+'/cases.json',encoding='utf-8'))}
# Shopify stores: their own section, not mixed into the other work
SHOPS={ # id: name, tag, live, text (only what the store itself shows)
'everglow':('Everglow Market','Client','https://everglowmarkets.com','Gift store in US dollars with New Year, Christmas and everyday collections, and a delivery date on each product.'),
'lostinstyle':('LOSTINSTYLE','Client','https://lostinstyle.store','UK store in pounds: clothing, smart gadgets and Christmas gifts, with a gift planner.'),
'colberts':('Colberts','Client','https://colbertia.com','Skin care, fashion, watches and gadgets, with a wishlist and a shop-the-look section.'),
'luxe':('JKB Beauty Luxe','Our store','https://mjeu5k-bb.myshopify.com','Our South African store in rand: jewellery storage, make-up organisers and beauty tools, with gifts by budget.')}
for i,(n,t,u,x) in SHOPS.items(): CASES[i]={'id':i,'name':n,'tag':t,'live':u,'text':x,'badge':'Shopify store','desk':[f'assets/shots/store-{i}-d.webp?v={V}'],'phone':[f'assets/shots/store-{i}-p.webp?v={V}']}
def cover(c):
    if c['desk']: return f'<img src="{c["desk"][0]}" alt="{c["name"]} website" loading="lazy" decoding="async">'
    cls='tiles' if c['id']=='avyra' else 'phones'
    return f'<span class="{cls}">'+''.join(f'<img src="{x}" alt="" loading="lazy" decoding="async">' for x in c['phone'][:3])+'</span>'
def work(ids):
    out='<div class="work">'
    for i in ids:
        c=CASES[i];img,n,tag,line=P.get(i,(None,c['name'],c.get('tag','Client'),c['text']))
        out+=f'<article class="shot"><a class="screen" href="work-{i}.html">{cover(c)}</a><div class="meta"><h3>{n}</h3><span>{tag}</span></div><p>{line}</p><a class="more" href="work-{i}.html">See the project →</a></article>'
    return out+'</div>'
STEPS=[('Listen','We start with your goal, your customers and your deadline.'),('Sketch','You see a layout and a look before any code is written.'),('Build','Fast pages that work on a phone first, with the forms and payments you need.'),('Launch','We connect your domain, test everything and you see it first.'),('Look after','Hosting, fixes and small changes stay with us.')]
def steps(): return '<ol class="steps">'+''.join(f'<li class="glass"><b>{i+1}</b><h3>{a}</h3><p>{b}</p></li>' for i,(a,b) in enumerate(STEPS))+'</ol>'
PLANS=[('Starter','100','Landing page · 1-day delivery',['1-page responsive website','Animated design','2 custom assets','Functional website'],''),
('Standard','250','Multi-page website · 5-day delivery',['Up to 6 pages (3 included)','Fully animated and responsive','2 custom assets','Content upload'],' hot'),
('Premium','550','Full stack · 14-day delivery',['Up to 20 pages (10 included)','Frontend and backend','Admin dashboard','5 custom assets','2 revisions','Content upload'],'')]
def prices(which=(0,1,2)):
    return '<div class="prices">'+''.join(f'<div class="price glass{h}"><h3>{n}</h3><div class="amt">${a}</div><small>{p}</small><ul>'+''.join(f'<li>{x}</li>' for x in l)+f'</ul><a class="btn{" gold" if h else ""}" href="{wa("Hi JKB, I am interested in the "+n+" package ($"+a+").")}">Choose {n}</a></div>' for n,a,p,l,h in (PLANS[i] for i in which))+'</div>'
def end(niche,msg):
    return f'''<section id="start" data-stage="5" class="close"><div class="wrap"><p class="eyebrow" style="justify-content:center">Start</p><h2>Tell us what you <em>want built</em></h2><p class="lead">Message us, or leave your details. We reply within 24 hours.</p>
<div class="row"><a class="btn gold" href="{wa(msg)}">Chat on WhatsApp →</a><a class="btn" href="book.html">Book a session</a></div>
<form id="quick" class="glass blur"><div class="two"><label>Name<input name="name" required maxlength="80" autocomplete="name"></label><label>WhatsApp number<input name="phone" type="tel" maxlength="30" autocomplete="tel"></label></div>
<label>Email<input name="email" type="email" required maxlength="120" autocomplete="email"></label><input type="hidden" name="niche" value="{niche}">
<label>What do you need?<textarea name="details" rows="3" required maxlength="1500"></textarea></label><input name="company" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<button class="btn gold">Send my request</button><p role="status" class="lead"></p></form></div></section>'''
def foot(msg):
    return f'''<div class="void" aria-hidden="true"></div><footer><div class="wrap"><div><a class="logo" href="index.html">JKB<b>.</b></a><p>Websites and AI automation for clients worldwide.</p></div>
<div class="row"><a href="projects.html">Projects</a><a href="ventures.html">Ventures</a><a href="start.html">Start a project</a><a href="contact.html">Contact</a><a href="https://www.instagram.com/jkb.global">Instagram</a><a href="https://www.tiktok.com/@jkb.global">TikTok</a><a href="https://www.fiverr.com/s/611mkZP">Fiverr</a><a href="mailto:jkb.global0@gmail.com">Email</a></div></div></footer>
<nav class="dock glass blur" aria-label="Contact"><a class="btn gold" href="{wa(msg)}">WhatsApp us</a><a class="btn" href="#start">Get a quote</a></nav>
<script src="assets/js/blackhole.js?v={V}" defer></script><script src="assets/js/universe.js?v={V}" defer></script><script src="assets/js/ui.js?v={V}" defer></script></body></html>'''
def write(n,s): open(O+'/'+n,'w',encoding='utf-8').write(s)
# home
S=[('Landing pages','One page built to turn visitors into messages.'),('Business websites','Several pages for businesses, coaches and brands.'),('Online stores and web apps','Logins, database and Paystack payments.'),('AI automation','Chatbots and workflows that save you hours.'),('UI/UX design','A clear layout, from sketch to finished design.'),('Fixes and updates','Redesigns, bug fixes and faster loading.')]
msg='Hi JKB, I want a website.'
stats='<div class="stats glass"><div><b>11+</b><span>Projects built</span></div><div><b>7+</b><span>Happy clients</span></div><div><b>3+</b><span>Years building</span></div></div>'
write('index.html',head('JKB Global — Websites that bring you customers','Premium websites, online stores and AI automation for coaches, dropshippers and businesses.')+nav(msg)+'<main>'
+hero("We're JKB Global",'Websites that <em>bring you customers</em>','Premium websites, stores and booking systems for coaches, dropshippers and growing businesses. Landing pages from $100.',msg,'book.html',stats)
+sec('services',1,'What we build','Pick what <em>you need</em>','','<div class="cards">'+''.join(f'<article class="card glass"><small>0{i+1}</small><h3>{a}</h3><p>{b}</p></article>' for i,(a,b) in enumerate(S))+'</div><div class="row" style="margin-top:28px"><a class="btn" href="dropshipping.html">Dropshipping portfolios</a><a class="btn" href="online-store.html">Online stores</a><a class="btn" href="business-website.html">Business websites</a></div>')
+sec('work',2,'Proof','Real work, <em>built by us</em>','Open any one to see more of it.',work(list(P))+'<div class="row" style="margin-top:90px"><a class="btn" href="projects.html">See every project →</a></div>')
+sec('shops',2,'Shopify','Shopify <em>builds</em>','Stores set up on Shopify. Open one to see it.',work(list(SHOPS)))
+sec('process',3,'How it goes','Five clear <em>steps</em>','',steps())
+sec('pricing',4,'Pricing','Clear prices, <em>no surprises</em>','Dropshipping portfolios are $70, with hosting at $10 a month.',prices())
+end('a website',msg)+'</main>'+foot(msg))
# ad landing pages: one offer, one action, no menu to wander off into
def faq(q): return ''.join(f'<details class="glass"><summary>{a}</summary><p>{b}</p></details>' for a,b in q)
def landing(file,title,badge,h1,lead,niche,msg,points,ids,price):
    write(file,head(title,lead)+nav(msg,False)+'<main>'+hero(badge,h1,lead,msg,'book.html')
    +sec('services',1,'What you get','Built to get you <em>enquiries</em>','','<div class="cards">'+''.join(f'<article class="card glass"><small>0{i+1}</small><h3>{a}</h3><p>{b}</p></article>' for i,(a,b) in enumerate(points))+'</div>')
    +sec('work',2,'Proof','Sites we have <em>already built</em>','',work(ids))
    +sec('process',3,'How it goes','Five clear <em>steps</em>','',steps())
    +sec('pricing',4,'Price','What it <em>costs</em>','',price)
    +sec('faq',4,'Questions','Before you <em>message us</em>','',faq([('How do I start?','Send a WhatsApp message or the short form below. We ask about your goal and deadline, then show you a layout.'),('Will it work on phones?','Yes. We design for the phone first.'),('What happens after launch?','We can host it and make fixes and small changes.')]))
    +end(niche,msg)+'</main>'+foot(msg))
ds='<div class="prices"><div class="price glass hot"><h3>Dropshipping portfolio</h3><div class="amt">$70</div><small>.site domain included · .com is $10 extra · hosting $10 a month</small><ul><li>Your story and services</li><li>Store and work gallery</li><li>Booking and contact buttons</li><li>Your own brand look</li></ul><a class="btn gold" href="'+wa('Hi JKB, I want a dropshipping portfolio ($70).')+'">Start my portfolio</a></div></div>'
landing('dropshipping.html','Dropshipping coach portfolio websites — JKB','For dropshipping coaches and store builders','A portfolio that <em>wins clients</em>','Show your stores, story and services in one premium site, so people trust you before the first chat. $70.','a dropshipping portfolio','Hi JKB, I want a dropshipping portfolio.',
[('Your stores on show','Screens of your work, laid out so visitors can judge it fast.'),('One clear next step','Booking and message buttons where people need them.'),('Your own look','Designed around your brand, not a template.')],['mason','wenzel','ethan','andre'],ds)
landing('online-store.html','Online store websites — JKB','For sellers and brands','An online store <em>people trust</em>','A fast store with payments, built for buyers on their phones.','an online store','Hi JKB, I want an online store.',
[('Easy to buy from','Clear products, a short checkout and secure payments.'),('Fast on phones','Light pages that open quickly on mobile data.'),('You can run it','An admin area for the Premium package.')],['safegate','floatbook','medics','andre'],prices((1,2)))
landing('business-website.html','Business websites — JKB','For businesses, churches and coaches','A website that <em>gets you calls</em>','A premium site that explains what you do and makes it easy to reach you. From $100.','a business website','Hi JKB, I want a business website.',
[('Says it plainly','Visitors see what you do and who it is for at once.'),('Easy to reach you','Message and booking buttons on every screen.'),('Looked after','Hosting and fixes handled for you.')],['omodelight','wlbc','andre','medics'],prices())
# one clear page per project
KIND={'mason':0,'wenzel':0,'ethan':0,'andre':0,'safegate':3,'floatbook':3,'medics':3,'omodelight':2,'wlbc':2,'avyra':4,'luxe':4}
OFFER={0:('Dropshipping portfolio','$70','Hosting $10 a month'),2:('Multi-page website','$250','5-day delivery'),3:('Full stack build','$550','14-day delivery'),4:('Online store','$550','Frontend and backend')}
ids=[i for i,c in CASES.items() if c['desk'] or c['phone']]
for k,i in enumerate(ids):
    c=CASES[i];name=c['name'];txt=P[i][3] if i in P else c['text'];o=('Shopify store','','Built around your brand') if i in SHOPS else ('Shopify work','','For a store you already have') if i=='avyra' else OFFER[KIND.get(i,2)];msg=f'Hi JKB, I want something like {name}.'
    live=f'<a class="btn" href="{c["live"]}" target="_blank" rel="noopener">Visit the live site ↗</a>' if c['live'] else ''
    desk=''.join(f'<figure class="win glass"><figcaption><i></i><i></i><i></i></figcaption><img src="{x}" alt="{name} desktop screen {n+1}" loading="{"eager" if n==0 else "lazy"}"></figure>' for n,x in enumerate(c['desk']))
    if i=='avyra': ph='<div class="tilerow">'+''.join(f'<img class="glass" src="{x}" alt="{name} ad creative {n+1}" loading="lazy">' for n,x in enumerate(c['phone']))+'</div>'
    else: ph=('<div class="phonerow">'+''.join(f'<img src="{x}" alt="{name} phone screen {n+1}" loading="lazy">' for n,x in enumerate(c['phone']))+'</div>') if c['phone'] else ''
    pics=('<h2>On a <em>computer</em></h2><div class="wins">'+desk+'</div>' if desk else '')+(('<h2>'+('Ad <em>creatives</em>' if i=='avyra' else 'On a <em>phone</em>')+'</h2>'+ph) if ph else '')
    nxt=CASES[ids[(k+1)%len(ids)]]
    write(f'work-{i}.html',head(name+' — a JKB project',c['text'])+nav(msg)+'<main>'
    +f'<section class="detail-top" data-stage="1"><div class="wrap"><a class="back" href="projects.html">← All projects</a><p class="eyebrow">{c["badge"]}</p><h1>{name}</h1><p class="lead">{txt}</p><div class="row"><a class="btn gold" href="{wa(msg)}">I want one like this →</a>{live}</div></div></section>'
    +f'<section class="detail-pics" data-stage="2"><div class="wrap">{pics}</div></section>'
    +f'<section id="start" data-stage="4"><div class="wrap"><div class="offer glass"><div><p class="eyebrow">{"Similar help" if i=="avyra" else "A similar build"}</p><h3>{o[0]}</h3><small>{o[2]}</small></div><b>{o[1]}</b><a class="btn gold" href="{wa(msg)}">Ask on WhatsApp</a></div><a class="next glass" href="work-{nxt["id"]}.html"><small>Next project</small><span>{nxt["name"]} →</span></a></div></section></main>'+foot(msg).replace('href="#start">Get a quote','href="book.html">Book a call'))
write('projects.html',head('Our work — JKB','Websites, stores and apps built by JKB.')+nav('Hi JKB, I saw your work and want a website.')+'<main><section class="detail-top" data-stage="1"><div class="wrap"><p class="eyebrow">Our work</p><h1>Built <em>by us</em></h1><p class="lead">Client sites and our own products. Open one to see every screen.</p></div></section><section id="work" data-stage="2" style="padding-top:0"><div class="wrap">'+work([i for i in ids if i not in SHOPS])+'</div></section>'+sec('shops',2,'Shopify','Shopify <em>builds</em>','Stores set up on Shopify.',work(list(SHOPS)))+'</main>'+foot('Hi JKB, I saw your work and want a website.').replace('href="#start">Get a quote','href="book.html">Book a call'))
# the other pages join the same universe
for n in ['book.html','start.html','contact.html','ventures.html','safegate.html','trading.html','luxe.html']:
    p=O+'/'+n; s=open(p,encoding='utf-8').read()
    if 'id="universe"' not in s:
        s=s.replace('</head>','<link rel="stylesheet" href="assets/css/space.css?v='+V+'"></head>',1)
        s=re.sub(r'(<body[^>]*>)',r'\1<canvas id="universe" data-fixed="1" aria-hidden="true"></canvas>',s,count=1)
        s=s.replace('</body>','<script src="assets/js/universe.js?v='+V+'" defer></script></body>')
        write(n,s)
write('assets/css/space.css','''#universe{position:fixed;left:0;top:0;width:100vw;height:100lvh;z-index:-1;pointer-events:none;opacity:.4}
html{background:#050406}body{background:transparent!important;isolation:isolate}
#pageStarfield,.page-hero-orb{display:none!important}
.page-hero,.page-hero-section,main>section{background:transparent!important}''')
# JKB is global: the only Nigerian things left are the WhatsApp number and SafeGate
SWAP=[('A web development &amp; AI automation studio based in Nigeria.','A web development &amp; AI automation studio.'),('A web development & AI automation studio based in Nigeria.','A web development & AI automation studio.'),
('Made with ❤️ in <span>Nigeria 🇳🇬</span>','Built for clients <span>worldwide</span>'),('Nigeria, West Africa','Online, worldwide'),('for a Nigerian snack brand','for a snack brand'),
('Escrow for Nigerian social commerce.','Escrow built for the Nigerian market.'),('(WAT)','(UTC+1)'),('(WAT).','(UTC+1).'),('West Africa Time (UTC+1).','Times are UTC+1.')]
for p in glob.glob(O+'/*.html')+[O+'/assets/js/forms.js']:
    s=open(p,encoding='utf-8').read()
    for a,b in SWAP: s=s.replace(a,b)
    if p.endswith('.html'): s=re.sub(r'(assets/js/forms\.js)(\?v=\d+)?',r'\1?v='+V,s)
    open(p,'w',encoding='utf-8').write(s)
left=[(os.path.basename(p),m) for p in glob.glob(O+'/*.html')+glob.glob(O+'/assets/js/*.js') for m in re.findall(r'[^>"\n]{0,30}(?:Nigeri|₦|\bWAT\b|West Africa)[^<"\n]{0,30}',open(p,encoding='utf-8').read())]
print(left)
print('built',V)

# the old JKB Instagram was disabled; boss's current handle is @itseeyioyo
import glob as _g
for _f in _g.glob(O+'/*.html'):
    _s=open(_f).read()
    _t=re.sub(r'instagram\.com/jkb\.global/?','instagram.com/itseeyioyo',_s)
    _t=re.sub(r'(<a\b[^>]*instagram\.com/itseeyioyo[^>]*>)@jkb\.global(</a>)',r'\1@itseeyioyo\2',_t)
    if _f.endswith('contact.html'):
        _t=re.sub(r'(<a\b[^>]*href="https://wa\.me/2349159234190"[^>]*>)\+234[\d ]+(</a>)',r'\1Chat on WhatsApp\2',_t)
    if _t!=_s: open(_f,'w').write(_t)

# fonts: boss picked style B on Dec 31: Unbounded headings (gold second line), Outfit text
FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@300;600;800&family=Outfit:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">'
write('assets/css/type.css',"""body,input,textarea,select,.shot p,.lead,.more,.logo,.eyebrow,.meta span,.pill,.stats span,label,.cue{font-family:Outfit,system-ui,sans-serif!important}
.btn,button{font-family:Outfit,system-ui,sans-serif!important;font-weight:600}
h1,h2,h3,.price .amt,.stats b{font-family:Unbounded,sans-serif!important}
h1,h2{text-transform:uppercase;font-weight:800;letter-spacing:-.03em;overflow-wrap:break-word}
h1{font-size:clamp(28px,8.4vw,58px)!important;line-height:1.1!important}
.detail-top h1{font-size:clamp(24px,7vw,56px)!important}
h1 em,h2 em{font-family:Unbounded,sans-serif!important;font-style:normal;font-weight:800;font-size:1em;background:linear-gradient(180deg,#fff0cc 10%,#e9b45f 55%,#a8661f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 12px rgba(224,168,95,.55))}
h1 *,h2 *{font-family:Unbounded,sans-serif!important;font-style:normal!important;font-weight:800!important;letter-spacing:-.03em}
h3{font-weight:600}.shot h3,.card h3{font-size:19px!important}
""")
for _f in _g.glob(O+'/*.html')+_g.glob(O+'/assets/css/*.css')+_g.glob(O+'/assets/js/*.js'):
    if _f.endswith('type.css'): continue
    _s=open(_f,encoding='utf-8').read(); _t=_s
    if _f.endswith('.html'):
        _t=re.sub(r'<link rel="preconnect"[^>]*(?:fontshare|fonts\.g)[^>]*>','',_t)
        _t=re.sub(r'<link[^>]*href="https://(?:api\.fontshare\.com|fonts\.googleapis\.com/css2)[^"]*"[^>]*>','',_t)
        _t=re.sub(r'<link rel="stylesheet" href="assets/css/type\.css[^>]*>','',_t)
        _t=_t.replace('</head>',FONTS+'<link rel="stylesheet" href="assets/css/type.css?v='+V+'"></head>',1)
    elif _f.endswith('.css'):
        _t=re.sub(r"@import url\('https://api\.fontshare[^)]*\);","@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@300;600;800&family=Outfit:wght@300;400;500;600;700&display=swap');",_t)
    for _a in ('Clash Display','Space Grotesk'): _t=_t.replace(_a,'Unbounded')
    for _a in ('Switzer','Satoshi','JetBrains Mono'): _t=_t.replace(_a,'Outfit')
    _t=re.sub(r"""(['"])Inter\1""",r'\1Outfit\1',_t)
    _t=re.sub(r'(font(?:-family)?:[^;{}<>]*?)\bInter\b(?=\s*[,;}"\x27])',r'\1Outfit',_t)
    if _t!=_s: open(_f,'w',encoding='utf-8').write(_t)
