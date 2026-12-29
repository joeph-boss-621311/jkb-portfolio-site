(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.np-tab').forEach(function(t){t.onclick=function(){document.querySelectorAll('.np-tab').forEach(function(x){x.setAttribute('aria-selected',x===t)});document.querySelectorAll('.np-pane').forEach(function(p){p.hidden=p.dataset.n!==t.dataset.n})}});
var bar=document.createElement('div');bar.id='scrollbar';document.body.appendChild(bar);
var imgs=[].slice.call(document.querySelectorAll('.fp-img-wrap img,.proj-img-wrap img,.v-pic')),hero=document.querySelector('#hero .hero-content, #hero .container'),steps=document.querySelector('.bp-steps'),wait=false;
function run(){wait=false;var h=innerHeight,max=document.documentElement.scrollHeight-h;bar.style.transform='scaleX('+(max>0?scrollY/max:0)+')';if(rm)return;
imgs.forEach(function(i){var r=i.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>h)return;var p=(r.top+r.height/2-h/2)/h;i.style.setProperty('--py',(p*-14).toFixed(1)+'px')});
if(hero&&scrollY<h*1.2){var k=Math.min(1,scrollY/h);hero.style.translate='0 '+(k*70).toFixed(1)+'px';hero.style.opacity=(1-k*.85).toFixed(3)}}
addEventListener('scroll',function(){if(!wait){wait=true;requestAnimationFrame(run)}},{passive:true});addEventListener('resize',run);run();
})();
