import re
R='/home/claude/jkb-portfolio-site';O=R+'/brand'
rd=lambda f:open(O+'/'+f,encoding='utf-8').read()
def wr(f,s): open(O+'/'+f,'w',encoding='utf-8').write(s)
s=rd('index.html')
# 1. services: a deck of cards that stack as you scroll
i=s.index('<div class="os-scroller" id="osScroller">'); j=s.index('</section>',i); seg=s[i:j]
defs=''.join(re.findall(r'<svg[^>]*>\s*<defs>.*?</defs>\s*</svg>',seg,re.S))
panels=re.findall(r'<article class="os-panel">\s*<div class="os-copy">(.*?)</div>\s*<div class="os-card glass" aria-hidden="true">\s*(.*?)\s*</div>\s*</article>',seg,re.S)
assert len(panels)==6,len(panels)
deck=defs+'<div class="container"><div class="deck">'+''.join(
 f'<article class="dk" style="--i:{k}"><div class="dk-in"><div class="os-card dk-art" aria-hidden="true">{art}</div>{copy.replace("Orbit ","Service ")}</div></article>' for k,(copy,art) in enumerate(panels))+'</div></div>\n  '
s=s[:i]+deck+s[j:]
s=s.replace('<section id="services" class="orbit-story">','<section id="services" class="svc">')
s=re.sub(r'\s*<script src="assets/js/(orbit-journey|build-tower)\.js[^>]*></script>','',s)
# 2. expertise: meters that fill with the scroll
i=s.index('<div class="tw-box glass" id="twBox">'); j=s.index('<div class="experience-right',i); seg=s[i:j]
steps=re.findall(r'<button type="button" class="tw-step"><em>(\d+)</em><h3>(.*?)</h3><p>(.*?)</p></button>',seg,re.S)
assert len(steps)==5
meters='<div class="meters">'+''.join(f'<div class="meter"><em>{n}</em><h3>{h}</h3><p>{p}</p><i></i></div>' for n,h,p in steps)+'</div>\n        </div>\n        '
s=s[:i]+meters+s[j:]
s=re.sub(r'\s*<link[^>]*build-tower\.css[^>]*>','',s)
s=s.replace('</head>','  <link rel="stylesheet" href="assets/css/scroll.css">\n</head>',1)
wr('index.html',s)
for f in ['projects.html','contact.html','book.html','start.html','ventures.html','luxe.html','safegate.html','trading.html']:
    t=rd(f); wr(f,t.replace('</head>','  <link rel="stylesheet" href="assets/css/scroll.css">\n</head>',1))
m=rd('assets/js/motion.js').replace('.bp-steps li,','')
wr('assets/js/motion.js',m)
css='''/* services deck */
.deck{display:flex;flex-direction:column;gap:28px;max-width:760px;margin:0 auto}
.dk{position:sticky;top:calc(84px + var(--i)*10px)}
.dk-in{transform-origin:50% 0;border-radius:30px;padding:22px 24px 26px;background:linear-gradient(160deg,#2a2015,#120e0a 60%);border:1px solid rgba(230,176,119,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 -14px 34px rgba(0,0,0,.5)}
[data-theme=light] .dk-in{background:linear-gradient(160deg,#fffaf1,#f3e7d3)}
.dk .os-card.dk-art{display:block;overflow:hidden;height:150px;padding:0;margin-bottom:12px;background:none;box-shadow:none;border:0}.dk .os-card.dk-art::before{display:none}.dk-art svg{width:100%;height:100%}
.dk .os-num{font-size:42px}.dk .os-title{font-size:clamp(24px,4vw,34px);margin-bottom:8px}.dk .os-desc{margin-bottom:16px}.dk .os-link{display:inline-flex;gap:8px;min-height:44px;align-items:center;padding:0 20px;border-radius:99px;background:var(--foil);color:#1b1206;font-weight:600}.dk .os-link span{color:#1b1206}
@media(max-height:700px){.dk .os-card.dk-art{display:none}}
/* expertise meters */
.meters{display:flex;flex-direction:column;gap:12px}
.meter{position:relative;overflow:hidden;display:grid;grid-template-columns:40px 1fr;gap:2px 8px;padding:16px 18px 22px;border-radius:22px;border:1px solid var(--gold-border);background:linear-gradient(150deg,rgba(217,154,78,.09),rgba(217,154,78,.02))}
.meter em{grid-row:span 2;font:600 13px var(--font-mono);color:var(--gold);font-style:normal}.meter h3{font-size:17px;margin:0}.meter p{margin:0;font-size:13.5px;color:var(--text-muted)}
.meter i{position:absolute;left:0;bottom:0;height:4px;width:100%;background:var(--foil);transform-origin:0 50%}
/* process route */
#process .bp-steps{position:relative;display:flex;flex-direction:column;gap:18px;max-width:720px;margin:0 auto;padding-left:34px}
#process .bp-steps::before{content:"";position:absolute;left:10px;top:0;bottom:0;width:3px;border-radius:3px;background:var(--foil);transform-origin:top}
#process .bp-step{position:relative;top:auto;translate:none;margin:0;border-style:solid;backdrop-filter:none;-webkit-backdrop-filter:none}
#process .bp-step::before{content:"";position:absolute;left:-31px;top:26px;width:13px;height:13px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 5px rgba(217,154,78,.18)}
#experience .experience-left,#experience .experience-right{opacity:1;transform:none}
@supports (animation-timeline: view()){
@media (prefers-reduced-motion: no-preference){
 .deck{view-timeline:--deck block}
 .dk-in{animation:dkBack linear both;animation-timeline:--deck;animation-range:contain calc(var(--i)*21% + 8%) contain calc(var(--i)*21% + 23%)}
 .dk:last-child .dk-in{animation:none}
 @keyframes dkBack{to{transform:scale(.9) rotate(-1.6deg);filter:brightness(.55)}}
 .dk-art{animation:artIn linear both;animation-timeline:view();animation-range:entry 0% entry 90%}
 @keyframes artIn{from{transform:scale(.6) rotate(-8deg);opacity:0}}
 .meter{view-timeline:--m block;animation:slideR linear both;animation-timeline:view();animation-range:entry 0% entry 80%}
 .meter i{animation:fillX linear both;animation-timeline:--m;animation-range:entry 20% cover 40%}
 #process .bp-steps{view-timeline:--route block}
 #process .bp-steps::before{animation:fillY linear both;animation-timeline:--route;animation-range:entry 30% exit 40%}
 #process .bp-step,.js #process .bp-step{opacity:1;transform:none;transition:none;animation:slideR linear both;animation-timeline:view();animation-range:entry 0% entry 85%}
 #process .bp-step::before{animation:pop linear both;animation-timeline:view();animation-range:entry 40% entry 100%}
 .timeline-bar{transform-origin:top;animation:fillY linear both;animation-timeline:view();animation-range:entry 30% cover 55%}
 .timeline-content{animation:slideR linear both;animation-timeline:view();animation-range:entry 0% entry 80%}
 .timeline-dot{animation:pop linear both;animation-timeline:view();animation-range:entry 20% entry 90%}
 .hs-rail .fp-card{animation:focus linear both;animation-timeline:view(inline);animation-range:cover 0% cover 100%}
 .testimonial-card,.pricing-card{animation:flipUp linear both;animation-timeline:view();animation-range:entry 0% entry 70%}
 .testimonial-card.sc,.pricing-card.sc{opacity:1;translate:none}
 @keyframes slideR{from{transform:translateX(46px);opacity:0}}
 @keyframes fillX{from{transform:scaleX(0)}}@keyframes fillY{from{transform:scaleY(0)}}
 @keyframes pop{from{transform:scale(0)}}
 @keyframes focus{0%{transform:scale(.86) rotate(2deg);opacity:.5}45%,55%{transform:none;opacity:1}100%{transform:scale(.86) rotate(-2deg);opacity:.5}}
 @keyframes flipUp{from{transform:perspective(900px) rotateX(28deg) translateY(30px);opacity:0}}
}}
'''
wr('assets/css/scroll.css',css)
