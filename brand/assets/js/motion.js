(function(){
var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
$('.np-tab').forEach(function(t){t.onclick=function(){$('.np-tab').forEach(function(x){x.setAttribute('aria-selected',x===t)});$('.np-pane').forEach(function(p){p.hidden=p.dataset.n!==t.dataset.n})}});
var bar=d.createElement('div');bar.id='scrollbar';d.body.appendChild(bar);
var wait=false;addEventListener('scroll',function(){if(wait)return;wait=true;requestAnimationFrame(function(){wait=false;var m=d.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')'})},{passive:true});
var rail=d.querySelector('.hs-rail');
if(rail)$('.hs-nav button').forEach(function(b){b.onclick=function(){rail.scrollBy({left:+b.dataset.dir*rail.clientWidth*.8,behavior:'smooth'})}});
if(rm)return;
d.documentElement.classList.add('mo');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px 60px 0px'});
$('.section-title,.page-hero-title,.bp-title,#niche h2').forEach(function(h){var i=0;[].slice.call(h.childNodes).forEach(function(n){
 if(n.nodeType===3){var f=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w.trim()){f.appendChild(d.createTextNode(w));return}var s=d.createElement('i');s.className='w';s.textContent=w;s.style.setProperty('--i',i++);f.appendChild(s)});h.replaceChild(f,n)}
 else if(n.tagName!=='BR'){n.classList.add('w');n.style.setProperty('--i',i++)}});io.observe(h)});
$('.pricing-card,.testimonial-card,.proj-card,.proj-card-sm,.case-stage,.case-head,.bp-steps li,.np-box,.np-price,.v-card').forEach(function(el){el.classList.add('sc');io.observe(el)});
var hero=d.querySelector('#hero .hero-title');
if(hero)[].slice.call(hero.parentNode.children).forEach(function(k,i){k.classList.add('hk');k.style.setProperty('--i',i)});
})();
