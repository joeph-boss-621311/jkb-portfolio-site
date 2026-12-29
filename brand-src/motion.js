(function(){
var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
$('.np-tab').forEach(function(t){t.onclick=function(){$('.np-tab').forEach(function(x){x.setAttribute('aria-selected',x===t)});$('.np-pane').forEach(function(p){p.hidden=p.dataset.n!==t.dataset.n})}});
var bar=d.createElement('div');bar.id='scrollbar';d.body.appendChild(bar);
function prog(){var m=d.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0}
if(rm){addEventListener('scroll',function(){bar.style.transform='scaleX('+prog()+')'},{passive:true});return}
d.documentElement.classList.add('mo');
/* headings: each part rises out of a blur */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2});
$('.section-title,.page-hero-title,.bp-title,#process h2,#niche h2').forEach(function(h){var i=0;[].slice.call(h.childNodes).forEach(function(n){
 if(n.nodeType===3){var f=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w.trim()){f.appendChild(d.createTextNode(w));return}var s=d.createElement('i');s.className='w';s.textContent=w;s.style.setProperty('--i',i++);f.appendChild(s)});h.replaceChild(f,n)}
 else if(n.tagName!=='BR'){n.classList.add('w');n.style.setProperty('--i',i++)}});io.observe(h)});
/* cards that follow your finger down the page */
var sc=$('.fp-grid,.pricing-card,.testimonial-card,.proj-card,.proj-card-sm,.case-stage,.case-head,.bp-steps li,.np-box,.np-price,.contact-form,.v-card,.tw-box,.stat-capsule,.case-strip,#experience .fade-up + .fade-up');
var items=sc.map(function(el,i){el.classList.add('sc');el.style.setProperty('--dir',i%2?1:-1);return{el:el,p:0,t:0}});
/* featured work: vertical scroll drives a sideways film */
var pin=d.querySelector('.hs'),stick=pin&&pin.firstElementChild,rail=pin&&pin.querySelector('.hs-rail'),cards=rail?$('.fp-card',rail):[],span=0;
function measure(){if(!pin)return;span=Math.max(0,rail.scrollWidth-stick.clientWidth);pin.style.height=(span+innerHeight)+'px'}
measure();addEventListener('resize',measure);addEventListener('load',function(){measure();if(location.hash){var t=d.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({behavior:'instant'})}});
var hero=d.getElementById('hero'),hk=hero?$('.hero-content > *',hero):[];
if(hero&&!hk.length){var c=hero.querySelector('.hero-title,h1');if(c)hk=[].slice.call(c.parentNode.children)}
hk.forEach(function(k,i){k.classList.add('hk');k.style.setProperty('--i',i)});
var mq=d.querySelector('.marquee-track,.marquee,#marquee'),ghosts=$('.hero-ghost,.projects-hero [class*=ghost],.page-hero-orb'),last=scrollY,vel=0,sm=scrollY;
function frame(){
 var h=innerHeight,y=scrollY;sm+=(y-sm)*.12;vel+=((y-last)-vel)*.12;last=y;
 bar.style.transform='scaleX('+prog()+')';d.documentElement.style.setProperty('--sy',(sm%600).toFixed(0));
 items.forEach(function(o){var r=o.el.getBoundingClientRect();if(r.top>h*1.3||r.bottom<-h*.5){return}
  var own=parseFloat(o.el.dataset.shift||0);o.t=Math.max(0,Math.min(1,(h-(r.top-own))/(h*.55)));o.p+=(o.t-o.p)*.14;if(Math.abs(o.t-o.p)<.002)o.p=o.t;
  o.el.dataset.shift=(1-o.p)*70;o.el.style.setProperty('--p',o.p.toFixed(3));o.el.style.setProperty('--c',((r.top+r.height/2-h/2)/h).toFixed(3))});
 if(hero&&sm<h*1.3){var k=Math.min(1,sm/h);hk.forEach(function(el,i){el.style.translate=(i%2?1:-1)*k*k*60+'px '+(-k*(18+i*14))+'px'});
  $('canvas',hero).forEach(function(cv){cv.style.scale=(1+k*.45).toFixed(3);cv.style.rotate=(k*-7).toFixed(2)+'deg'})}
 ghosts.forEach(function(g){g.style.translate=(-sm*.18).toFixed(0)+'px 0'});
 if(mq)mq.style.skew=Math.max(-9,Math.min(9,vel*-.35)).toFixed(2)+'deg';
 if(pin&&span){var p=Math.max(0,Math.min(1,-pin.getBoundingClientRect().top/(pin.offsetHeight-h)));
  rail.style.translate=(-p*span).toFixed(1)+'px 0';var mid=innerWidth/2;
  cards.forEach(function(c){var r=c.getBoundingClientRect(),o=Math.max(-1,Math.min(1,(r.left+r.width/2-mid)/innerWidth));c.style.setProperty('--o',o.toFixed(3))});
  var f=pin.querySelector('.hs-fill');if(f)f.style.transform='scaleX('+p+')'}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
