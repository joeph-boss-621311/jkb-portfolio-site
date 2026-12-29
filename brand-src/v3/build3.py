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
    ul='<ul><li><a href="index.html#services">Services</a></li><li><a href="index.html#work">Work</a></li><li><a href="index.html#pricing">Pricing</a></li><li><a href="book.html">Book</a></li></ul>' if links else ''
    return f'<header class="nav glass blur"><a class="logo" href="index.html">JKB<b>.</b></a>{ul}<a class="btn gold" href="{wa(msg)}">WhatsApp us</a></header>'
def hero(badge,h1,lead,msg,book,stats=''):
    return f'''<div class="wrap hero" data-stage="0"><div>
<span class="pill"><i></i>{badge}</span><h1>{h1}</h1><p class="lead">{lead}</p>
<div class="row"><a class="btn gold" href="{wa(msg)}">Chat with us on WhatsApp →</a><a class="btn" href="{book}">Book a session</a></div>{stats}
</div><div class="hole" id="hole" aria-hidden="true"><canvas></canvas></div></div>'''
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
def work(ids):
    out='<div class="work">'
    for i in ids:
        img,n,tag,line=P[i]
        m=re.search(r'projects\.html#'+i+r'".{0,400}?<img[^>]*src="([^"]+)"',old,re.S)
        if m: img=m.group(1)
        out+=f'<article class="shot"><a class="screen" href="projects.html#{i}"><img src="{img}" alt="{n} website" loading="lazy" decoding="async"></a><div class="meta"><h3>{n}</h3><span>{tag}</span></div><p>{line}</p></article>'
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
    return f'''<footer><div class="wrap"><div><a class="logo" href="index.html">JKB<b>.</b></a><p>Websites and AI automation for clients worldwide.</p></div>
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
# the other pages join the same universe
for n in ['projects.html','book.html','start.html','contact.html','ventures.html','safegate.html','trading.html','luxe.html']:
    p=O+'/'+n; s=open(p,encoding='utf-8').read()
    if 'id="universe"' not in s:
        s=s.replace('</head>','<link rel="stylesheet" href="assets/css/space.css?v='+V+'"></head>',1)
        s=re.sub(r'(<body[^>]*>)',r'\1<canvas id="universe" data-fixed="1" aria-hidden="true"></canvas>',s,count=1)
        s=s.replace('</body>','<script src="assets/js/universe.js?v='+V+'" defer></script></body>')
        write(n,s)
write('assets/css/space.css','''#universe{position:fixed;left:0;top:0;width:100vw;height:100lvh;z-index:-1;pointer-events:none;opacity:.75}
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
