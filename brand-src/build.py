import os, shutil, html, json
from PIL import Image
import numpy as np
SRC='/home/claude/joeph-boss-621311/jkb-portfolio-site/assets/pics-vids'
B='/home/user/brand'; OUT=B+'/site'
os.makedirs(OUT+'/assets/img',exist_ok=True); os.makedirs(OUT+'/assets/fonts',exist_ok=True)
for f in os.listdir('/home/user/build/site/assets/fonts'): shutil.copy('/home/user/build/site/assets/fonts/'+f,OUT+'/assets/fonts/'+f)

def silk(w,h,seed,cx,cy,name,freq=9.0):
    rng=np.random.default_rng(seed); y,x=np.mgrid[0:h,0:w].astype(np.float32); x/=w; y/=w
    u,v=x.copy(),y.copy()
    for i in range(1,5):
        a=rng.uniform(0,6.28,2); u=u+0.16/i*np.sin(i*3.1*v+a[0]); v=v+0.16/i*np.sin(i*2.7*u+a[1])
    ridge=(0.5+0.5*np.sin((u*1.3+v*2.1)*freq))**6
    mask=np.exp(-(((x-cx)/0.34)**2+((y-h/w*cy)/(h/w*0.55))**2)); t=ridge*mask
    base=np.array([8,7,6],np.float32); deep=np.array([150,96,30],np.float32); hi=np.array([255,224,160],np.float32)
    img=base+(deep-base)*np.clip(t*1.1+mask**2*.1,0,1)[...,None]+(hi-deep)*np.clip((t-.55)*1.7,0,1)[...,None]
    img+=rng.normal(0,1.6,(h,w,1))
    Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(f'{OUT}/assets/img/{name}.webp',quality=82,method=6)
silk(1800,1150,4,.75,.45,'silk-home'); silk(1600,800,11,.8,.3,'silk-a'); silk(1600,800,23,.2,.4,'silk-b',12); silk(1600,800,31,.6,.6,'silk-c',7)

P=[ # key,file,name,kind,niche,desc
('safegate','gallery/safegate-1.webp','SafeGate','Web app · In-house','apps',"Escrow for WhatsApp and Instagram commerce. Funds are held until the sale is confirmed, with buyer, seller and admin roles."),
('andre','expert-andre.png','ExpertAndre','Landing page · Client','portfolio',"Dark luxury portfolio for a Shopify strategist: work slider, FAQ, lightbox gallery and WhatsApp call to action."),
('kai','ecome-kai.png','Ecome Kai','Brand website · Client','portfolio',"E-commerce brand site for Juan Kai with glass effects, gold accents and product storytelling."),
('vault','gallery/vault-1.webp','Vault','Web app · Client','apps',"Courier tracking with admin-defined checkpoints, unlock codes, a live world map and real-time updates."),
('floatbook','gallery/floatbook-1.png','FloatBook','PWA · In-house','apps',"Offline-first float, transaction and profit tracker for POS agents, with cloud sync."),
('jkbops','gallery/jkbops-1.webp','JKB Ops','Personal app · In-house','automation',"Daily checklist, deals pipeline, an AI coach and a guided workout trainer in one installable app."),
('hadley','coach-hadley.png','Coach Hadley','Portfolio · Client','portfolio',"Portfolio for a dropshipping coach: theme toggle, work carousel, video section and custom typography."),
('wlbc','wlbc-bethel.jpg','WLBC Bethel','Church website · Client','community',"Word of Life Bible Church, Bethel Branch: website, admin dashboard and a contact and prayer inbox."),
('omodelight','omodelight.png','Omodelight Technical','Business website · Client','business',"Welding and fabrication company: services, a real project gallery and an admin dashboard."),
('annie','gallery/annie-1.png','Annie Super Store','Catalog · Client','store',"Supermarket catalog with a page per aisle and WhatsApp ask-and-order."),
('seg','seg.png','SEG','E-commerce · In-house','store',"Clothing store with shop, checkout, customer accounts and admin dashboard."),
]
for k,f,*_ in P:
    im=Image.open(f'{SRC}/{f}').convert('RGB'); im.thumbnail((1200,900),Image.LANCZOS); im.save(f'{OUT}/assets/img/{k}.webp',quality=82,method=6)
PK={p[0]:p for p in P}
NICHES=[ # id,label,line,build list,examples
('dropship','Dropshipping portfolio',"Show your stores, your story and your services so clients trust you before the first chat.",['Work and results gallery','Services and FAQ','WhatsApp and booking buttons','Your own brand look'],['andre','hadley']),
('store','Online store',"A shop that looks premium and is easy to order from on a phone.",['Product pages and cart','Payments or WhatsApp ordering','Customer accounts','Admin dashboard'],['seg','annie']),
('business','Business website',"Explain what you do, show real work and collect enquiries.",['Services and gallery pages','Enquiry inbox','Admin dashboard','Google-ready structure'],['omodelight','wlbc']),
('community','Church or community',"One home for events, messages, media and contact.",['Events and devotions','Sermons and gallery','Contact and prayer inbox','Easy admin'],['wlbc']),
('apps','Web app or platform',"Logins, database, payments and dashboards built around your process.",['Accounts and roles','Database and payments','Live dashboards','Installable on phones'],['safegate','floatbook','vault']),
('automation','AI automation',"Hand repeat work to systems that run while you sleep.",['Chatbots and auto replies','Content and posting pipelines','Lead follow-up','n8n workflows'],['jkbops']),
]
e=html.escape
WA='https://wa.me/2349159234190'; MAIL='jkb.global0@gmail.com'
NAV=[('index','Home'),('services','Services'),('work','Work'),('pricing','Pricing'),('ventures','Ventures'),('about','About'),('contact','Contact')]

def page(slug,title,desc,body,bg='silk-a'):
    nav=''.join(f'<a href="{"./" if s=="index" else s+".html"}"{" aria-current=page" if s==slug else ""}>{l}</a>' for s,l in NAV)
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="theme-color" content="#080706">
<link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="assets/site.css"></head><body style="--bg-img:url(img/{bg}.webp)">
<div class="backdrop" style="background-image:url(assets/img/{bg}.webp)"></div>
<header><nav class="glass"><a class="logo" href="./">JKB<span>.</span></a><div class="links" id="links">{nav}<a class="only-m" href="book.html">Book a session</a></div>
<a class="btn gold sm" href="book.html">Book a session</a><button id="menu" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></nav></header>
<main>{body}</main>
<footer><div class="wrap fgrid"><div><a class="logo big" href="./">JKB<span>.</span></a><p>AI · Technology · Consulting</p></div>
<div><h4>Explore</h4>{''.join(f'<a href="{s}.html">{l}</a>' for s,l in NAV[1:])}</div>
<div><h4>Ventures</h4><a href="services.html">Web development</a><a href="services.html#automation">AI automation</a><a href="luxe.html">JKB Luxe</a><a href="safegate.html">SafeGate</a><a href="trading.html">Forex trading</a></div>
<div><h4>Talk to us</h4><a href="start.html">Describe your project</a><a href="book.html">Book a session</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:{MAIL}">{MAIL}</a><a href="https://www.instagram.com/jkb.global" target="_blank" rel="noopener">Instagram</a><a href="https://www.tiktok.com/@jkb.global" target="_blank" rel="noopener">TikTok</a></div></div>
<p class="wrap legal">© 2026 JKB Global · Eyioyo Itse Joseph</p><div class="giant" aria-hidden="true">JKB<span>.</span></div></footer>
<div class="dock glass"><a href="./">Home</a><a href="work.html">Work</a><a class="go" href="start.html">Start</a><a href="book.html">Book</a><a href="{WA}" target="_blank" rel="noopener">Chat</a></div>
<dialog id="box"><img alt="Project screenshot"><button aria-label="Close">×</button></dialog><script src="assets/site.js"></script></body></html>'''

def hero(kicker,h1,lead,extra=''):
    return f'<section class="phero"><div class="wrap"><p class="kicker">{kicker}</p><h1>{h1}</h1><p class="lead">{lead}</p>{extra}</div></section>'
def card(k,cls=''):
    _,_,n,kind,niche,d=PK[k]
    return f'<article class="work rv {cls}" data-g="{niche}"><button class="shot" data-full="assets/img/{k}.webp" aria-label="Enlarge {e(n)}"><img src="assets/img/{k}.webp" alt="{e(n)} screenshot" loading="lazy"></button><div class="wb"><p class="kicker">{e(kind)}</p><h3>{e(n)}</h3><p>{e(d)}</p></div></article>'
def cta(h='Got something in mind?',p='Describe it in your own words, or pick a time to talk it through.'):
    return f'<section><div class="wrap"><div class="cta glass rv"><h2>{h}</h2><p>{p}</p><p class="actions"><a class="btn gold" href="start.html">Describe your project</a><a class="btn glass" href="book.html">Book a session</a></p></div></div></section>'
def picker():
    tabs=''.join(f'<button role="tab" aria-selected="{str(i==0).lower()}" data-n="{n[0]}">{e(n[1])}</button>' for i,n in enumerate(NICHES))
    panes=''.join(f'''<div class="pane" data-n="{i}"{' hidden' if x else ''}><div><h3>{e(l)}</h3><p>{e(line)}</p><ul>{''.join(f'<li>{e(b)}</li>' for b in bl)}</ul><a class="btn gold" href="start.html?niche={i}">Start a {e(l.lower() if l!="AI automation" else l)} brief</a></div>
<div class="ex">{''.join(f'<figure><img src="assets/img/{k}.webp" alt="{e(PK[k][2])}" loading="lazy"><figcaption>{e(PK[k][2])}</figcaption></figure>' for k in ex[:2])}</div></div>''' for x,(i,l,line,bl,ex) in enumerate(NICHES))
    return f'<section id="niche"><div class="wrap"><p class="kicker">Pick your niche</p><h2>What are you <em>building?</em></h2><div class="tabs" role="tablist">{tabs}</div><div class="panes glass">{panes}</div></div></section>'

SERV=[('Landing pages','High-converting pages with smooth motion and precise layouts.'),('Business websites','Multi-page sites for businesses, coaches and brands.'),('Full-stack web apps','Backend, database, logins and payments on Supabase and Paystack.'),('UI/UX design','From wireframe to polished interface with a clear hierarchy.'),('Fixes and updates','Bug fixes, redesigns, new features and speed work.'),('Hosting and care','Domains, servers, security and fixes, handled for you.')]
AUTO=[('Chatbots and replies','Answer common questions and pass real leads to you.'),('Content pipelines','Scheduled posts with AI-written captions and artwork.'),('Follow-ups','Leads and customers hear from you without manual chasing.'),('Custom workflows','n8n automations that connect the tools you already use.')]
STEPS=[('Listen','Your goal, customers and deadline, on one page.'),('Sketch','A layout and look to approve before any code.'),('Build','Phone-first pages with the forms and payments you need.'),('Launch','Domain, testing and go-live. You see it first.'),('Look after','Hosting, fixes and small changes stay with us.')]
def steps(): return '<section><div class="wrap"><p class="kicker">How we work</p><h2>Idea to live in <em>five steps.</em></h2><ol class="steps">'+''.join(f'<li class="glass rv"><span>{i+1}</span><h3>{a}</h3><p>{e(b)}</p></li>' for i,(a,b) in enumerate(STEPS))+'</ol></div></section>'
def rows(L): return '<ol class="rows">'+''.join(f'<li class="rv"><span>{i+1:02d}</span><div><h3>{a}</h3><p>{e(b)}</p></div></li>' for i,(a,b) in enumerate(L))+'</ol>'
QUOTES=[("They understood exactly what I needed for my Shopify expert site. Clean, professional and made my brand look credible. Already recommended them to others.",'Andre','Shopify Expert'),("The team delivered an absolutely stunning website for my brand. The design was beyond what I imagined: dark, luxury, and exactly on point. Very fast too.",'Juan Kai','Founder, Ecome Kai'),("Fast, communicates well, and the site looks incredible. My students always comment on how professional my website looks. Highly recommend!",'Coach Hadley','Dropshipping Coach')]
quotes='<section><div class="wrap"><p class="kicker">Clients</p><h2>What they <em>say.</em></h2><div class="quotes">'+''.join(f'<figure class="rv"><blockquote>{e(q)}</blockquote><figcaption><b>{n}</b>{r}</figcaption></figure>' for q,n,r in QUOTES)+'</div></div></section>'
VENT=[('services.html','Web development','Websites, stores and web apps built end to end.'),('services.html#automation','AI automation','Workflows and assistants that take repeat work off your plate.'),('luxe.html','JKB Luxe','Fragrance and body care. Smell expensive, glow always.'),('safegate.html','SafeGate','Escrow that protects buyers and sellers in social commerce.'),('trading.html','Forex trading','Our own trading in the currency markets.')]
vent='<div class="vent">'+''.join(f'<a class="v glass rv" href="{u}"><span>{i+1:02d}</span><h3>{n}</h3><p>{d}</p><i>Explore →</i></a>' for i,(u,n,d) in enumerate(VENT))+'</div>'

pages={}
pages['index']=page('index','JKB Global · AI · Technology · Consulting','JKB Global builds websites, web apps and AI automation, and runs JKB Luxe, SafeGate and forex trading.',f'''
<section class="hero"><div class="wrap grid"><div><p class="kicker">AI · Technology · Consulting</p><h1>One brand.<br>Built to <em>look expensive</em><br>and work hard.</h1>
<p class="lead">Websites, web apps and AI automation for businesses, plus our own ventures in commerce, fragrance and markets.</p>
<p class="actions"><a class="btn gold" href="start.html">Describe your project</a><a class="btn glass" href="book.html">Book a session</a></p></div>
<div class="stage" id="stage"><img class="s1" src="assets/img/andre.webp" alt=""><img class="s2" src="assets/img/safegate.webp" alt=""><img class="s3" src="assets/img/kai.webp" alt=""><a class="lens glass" href="work.html"><b>See the work</b><span>real projects, real screens</span></a></div></div></section>
<div class="ticker" aria-hidden="true"><div>{'<span>Web development</span><span>AI automation</span><span>JKB Luxe</span><span>SafeGate</span><span>Forex trading</span><span>Consulting</span>'*4}</div></div>
<section><div class="wrap"><p class="kicker">The group</p><h2>Five things we <em>do.</em></h2>{vent}</div></section>
{picker()}
<section><div class="wrap"><p class="kicker">Selected work</p><h2>Built and <em>shipped.</em></h2><div class="works">{card("safegate","wide")}{card("andre")}{card("kai")}</div><p class="actions center"><a class="btn line" href="work.html">All projects</a></p></div></section>
{steps()}{quotes}{cta()}''','silk-home')

pages['services']=page('services','Services · JKB Global','Web development and AI automation from JKB Global.',hero('Services','Websites that sell.<br>Systems that <em>run.</em>','Pick one piece or the whole stack.')+f'''
<section id="web"><div class="wrap split"><div class="sticky"><p class="kicker">Web development</p><h2>Design, build, <em>launch.</em></h2><a class="btn gold" href="start.html">Describe your project</a></div>{rows(SERV)}</div></section>
<section id="automation" class="band"><div class="wrap split"><div class="sticky"><p class="kicker">AI automation</p><h2>Less busywork, <em>more business.</em></h2><a class="btn glass" href="start.html?niche=automation">Brief an automation</a></div>{rows(AUTO)}</div></section>{steps()}{cta()}''','silk-b')

pages['work']=page('work','Work · JKB Global','Projects built by JKB Global.',hero('Portfolio','Every project,<br><em>built to last.</em>','Filter by the kind of thing you need. Tap a screen to enlarge it.')+'<section class="tight"><div class="wrap"><div class="tabs filters" role="group" aria-label="Filter">'+''.join(f'<button data-f="{i}" aria-pressed="{str(i=="all").lower()}">{l}</button>' for i,l in [('all','All'),('portfolio','Portfolios'),('store','Stores'),('business','Business'),('community','Community'),('apps','Web apps'),('automation','Automation')])+'</div><div class="works">'+''.join(card(p[0],'wide' if p[0]=='safegate' else '') for p in P)+'</div></div></section>'+cta('Want yours next?'),'silk-c')

pages['pricing']=page('pricing','Pricing · JKB Global','Dropshipping portfolio pricing and quotes from JKB Global.',hero('Pricing','Clear where it can be.<br>Quoted where it <em>should be.</em>','Dropshipping portfolios have a set price. Everything else is scoped to what you describe.')+'''
<section class="tight"><div class="wrap plans"><article class="plan glass rv"><p class="flag">Set price</p><h3>Dropshipping portfolio</h3><p class="price">₦100,000</p><p class="when">plus hosting at ₦15,000 a month</p><ul><li>Custom design in your brand</li><li>Your work, services and story</li><li>Works on phone and desktop</li><li>WhatsApp contact buttons</li></ul><a class="btn gold" href="start.html?niche=dropship">Start yours</a></article>
<article class="plan rv"><h3>Websites and stores</h3><p class="price">Quote</p><p class="when">based on pages and features</p><ul><li>Business and community sites</li><li>Online stores</li><li>Admin dashboards</li></ul><a class="btn line" href="start.html?niche=business">Get a quote</a></article>
<article class="plan rv"><h3>Apps and automation</h3><p class="price">Quote</p><p class="when">scoped after a session</p><ul><li>Web apps and platforms</li><li>AI automation</li><li>Ongoing care</li></ul><a class="btn line" href="book.html">Book a session</a></article></div></section>'''+cta('Not sure which you need?'),'silk-a')

pages['ventures']=page('ventures','Ventures · JKB Global','The JKB Global ventures.',hero('Ventures','One name,<br><em>several engines.</em>','Client work pays attention to detail. Our own ventures keep us sharp.')+f'<section class="tight"><div class="wrap">{vent}</div></section>'+cta(),'silk-b')
pages['luxe']=page('ventures','JKB Luxe · Fragrance by JKB Global','JKB Luxe: fragrance and body care.',hero('JKB Luxe','Smell expensive,<br><em>glow always.</em>','Fragrance and body care under the JKB name. Tell us the scent or product you want and we will reply with what is available.',f'<p class="actions"><a class="btn gold" href="{WA}?text=Hi%20JKB%20Luxe%2C%20I%27m%20looking%20for" target="_blank" rel="noopener">Ask on WhatsApp</a></p>')+'''<section><div class="wrap"><p class="kicker">Scent finder</p><h2>What mood are you <em>after?</em></h2><div class="tabs mood"><button>Fresh and clean</button><button>Warm and sweet</button><button>Deep and woody</button><button>Soft and floral</button><button>A gift</button></div><p><a class="btn glass" id="moodgo" target="_blank" rel="noopener" href="'''+WA+'''">Send my pick on WhatsApp</a></p></div></section>''','silk-c')
pages['safegate']=page('ventures','SafeGate · by JKB Global','SafeGate escrow for social commerce.',hero('SafeGate','Pay safely.<br>Sell with <em>proof.</em>','Escrow for WhatsApp and Instagram commerce: the buyer’s money is held while the seller ships.',f'<p class="actions"><a class="btn gold" href="https://safegate.com.ng" target="_blank" rel="noopener">Visit SafeGate</a></p>')+'<section class="tight"><div class="wrap"><button class="shot solo" data-full="assets/img/safegate.webp" aria-label="Enlarge"><img src="assets/img/safegate.webp" alt="SafeGate screenshot"></button><ol class="steps three">'+''.join(f'<li class="glass rv"><span>{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i,(a,b) in enumerate([('Pay','The buyer pays into SafeGate, not straight to the seller.'),('Ship','The seller sends the order with the money already secured.'),('Release','The buyer checks the order and confirms, or raises a dispute.')]))+'</ol></div></section>','silk-a')
pages['trading']=page('ventures','Forex trading · JKB Global','Forex trading at JKB Global.',hero('Markets','Forex,<br>with <em>patience.</em>','One of the JKB ventures: our own trading in the currency markets, alongside the software we build.')+'''<section><div class="wrap"><p class="kicker">Sessions clock</p><h2>Which market is <em>open?</em></h2><div class="clock" id="clock"><div class="glass" data-s="0" data-e="9"><h3>Tokyo</h3><p></p></div><div class="glass" data-s="8" data-e="17"><h3>London</h3><p></p></div><div class="glass" data-s="13" data-e="22"><h3>New York</h3><p></p></div></div><p class="lead">Approximate hours, shown from your device clock.</p></div></section>''','silk-b')
pages['about']=page('about','About · JKB Global','About JKB Global.',hero('About','A studio that <em>ships.</em>','Founded in 2023. We handle work end to end, from design to deployment, for clients in e-commerce, coaching and personal brands.')+f'''
<section class="tight"><div class="wrap split"><div><p class="kicker">Journey</p><h2>So <em>far.</em></h2></div><ul class="time"><li class="rv"><b>2023</b><div><h3>JKB Global founded</h3><p>Client websites and in-house products.</p></div></li><li class="rv"><b>2024</b><div><h3>SafeGate shipped</h3><p>A full escrow platform with buyer, seller and admin roles.</p></div></li><li class="rv"><b>2026</b><div><h3>AI automation stack</h3><p>Self-hosted n8n pipelines for content and scheduling.</p></div></li></ul></div></section>{steps()}{cta()}''','silk-c')

faq=[('How fast do you deliver?','It depends on scope. You get a clear timeline before we start.'),('Do you work with international clients?','Yes, worldwide. We talk on WhatsApp, email or a booked session.'),('Do you provide hosting?','Yes. Portfolio hosting is ₦15,000 a month; other projects are quoted.'),('What is AI automation?','AI tools and systems that handle repetitive work such as replies, content and follow-ups.')]
pages['contact']=page('contact','Contact · JKB Global','Contact JKB Global.',hero('Contact','Say <em>hello.</em>','Choose the way that suits you.')+f'''<section class="tight"><div class="wrap ways"><a class="v glass" href="start.html"><h3>Describe your project</h3><p>A guided brief, about two minutes.</p><i>Start →</i></a><a class="v glass" href="book.html"><h3>Book a session</h3><p>Pick a day and time.</p><i>Choose →</i></a><a class="v glass" href="{WA}" target="_blank" rel="noopener"><h3>WhatsApp</h3><p>Quick questions.</p><i>Chat →</i></a><a class="v glass" href="mailto:{MAIL}"><h3>Email</h3><p>{MAIL}</p><i>Write →</i></a></div></section>
<section><div class="wrap narrow"><p class="kicker">FAQ</p><h2>Common <em>questions.</em></h2>{''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q,a in faq)}</div></section>''','silk-a')

who='''<div class="two"><label>Your name<input name="name" required maxlength="80" autocomplete="name"></label><label>Email<input type="email" name="email" required maxlength="120" autocomplete="email"></label></div><label>WhatsApp number (optional)<input name="phone" maxlength="30" autocomplete="tel" inputmode="tel"></label><input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'''
pages['book']=page('book','Book a session · JKB Global','Book a session with JKB Global.',hero('Sessions','Pick a time.<br><em>Talk it through.</em>','Choose a day and time. We confirm it by email or WhatsApp.')+f'''<section class="tight"><div class="wrap"><form class="glass flow" id="book" data-kind="booking">
<h3>1. What is it about?</h3><div class="chips">{''.join(f'<label><input type="radio" name="niche" value="{e(l)}"{" checked" if i==0 else ""}><span>{e(l)}</span></label>' for i,(_,l,*r) in enumerate(NICHES))}<label><input type="radio" name="niche" value="Something else"><span>Something else</span></label></div>
<h3>2. Day</h3><div class="days" id="days"></div><h3>3. Time</h3><div class="chips" id="times"></div><p class="hint" id="tz"></p><input type="hidden" name="date"><input type="hidden" name="time">
<h3>4. You</h3>{who}<label>Anything we should know first?<textarea name="details" rows="3" maxlength="1500"></textarea></label><button class="btn gold">Request this session</button><p class="status" role="status"></p></form></div></section>''','silk-b')
pages['start']=page('start','Describe your project · JKB Global','Tell JKB Global what you want built.',hero('Start','Describe it.<br>We’ll <em>shape it.</em>','Four short steps. Your answers stay on this device until you send.')+f'''<section class="tight"><div class="wrap"><form class="glass flow" id="brief" data-kind="brief" novalidate><div class="bar"><i></i></div>
<fieldset><legend>Pick your niche</legend><div class="chips">{''.join(f'<label><input type="radio" name="niche" value="{e(l)}" data-id="{i}" required><span>{e(l)}</span></label>' for i,l,*r in NICHES)}<label><input type="radio" name="niche" value="Something else" data-id="other"><span>Something else</span></label></div></fieldset>
<fieldset><legend>What should it do?</legend><div class="chips">{''.join(f'<label><input type="checkbox" name="features" value="{x}"><span>{x}</span></label>' for x in ['Show my work','Sell products','Take bookings','Take payments','Customer logins','Admin dashboard','AI chat or replies','Auto posting','Blog or updates'])}</div></fieldset>
<fieldset><legend>Describe what you want</legend><label>In your own words<textarea name="details" rows="6" required maxlength="3000" placeholder="What is it for, who will use it, what should it look like, any sites you like…"></textarea></label><div class="two"><label>When do you need it?<select name="when"><option>As soon as possible</option><option>Within a month</option><option>Flexible</option></select></label><label>Budget (optional)<input name="budget" maxlength="60"></label></div></fieldset>
<fieldset><legend>Where do we reply?</legend>{who}</fieldset>
<div class="nav2"><button type="button" class="btn line" id="back">Back</button><button type="button" class="btn gold" id="next">Next</button><button class="btn gold" id="send">Send my brief</button></div><p class="status" role="status"></p></form></div></section>''','silk-c')

for k,v in pages.items(): open(f'{OUT}/{k}.html','w').write(v)
open(OUT+'/assets/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#080706"/><text x="30" y="42" font-family="monospace" font-size="24" fill="#f4efe6" text-anchor="middle">JKB</text><circle cx="55" cy="40" r="4" fill="#d99a4e"/></svg>')
old=open('/home/user/build/site.css').read()
faces=open('/home/user/build/site/assets/site.css').read().split(':root')[0]
open(OUT+'/assets/site.css','w').write(faces+old+open(B+'/extra.css').read())
shutil.copy(B+'/site.js',OUT+'/assets/site.js')
