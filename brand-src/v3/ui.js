(function(){
'use strict';
var WA='https://wa.me/2349159234190?text=';
/* each chapter gets its own mood */
var moods=[['rgba(160,98,30,.24)','rgba(70,40,110,.15)','72%','28%'],['rgba(120,70,20,.22)','rgba(30,70,120,.18)','80%','45%'],['rgba(40,60,120,.26)','rgba(120,60,20,.14)','50%','50%'],['rgba(140,90,30,.2)','rgba(20,90,90,.15)','75%','55%'],['rgba(170,70,20,.26)','rgba(90,30,20,.18)','50%','90%'],['rgba(180,120,40,.28)','rgba(80,45,120,.18)','50%','35%']];
var st=document.body.style;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var m=moods[+e.target.dataset.stage]||moods[0];st.setProperty('--m1',m[0]);st.setProperty('--m2',m[1]);st.setProperty('--mx',m[2]);st.setProperty('--my',m[3])})},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('[data-stage]').forEach(function(s){io.observe(s)});
/* cards rise in, and once read they are dragged into the void at the middle of the screen */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var els=[].slice.call(document.querySelectorAll('.card,.shot,.steps li,.price,details,.offer')),hole=document.querySelector('.void'),box=[],queued=false;
  if(!els.length)return;
  els.forEach(function(e){e.classList.add('falls')});
  function measure(){box=els.map(function(e){var x=0,y=0,n=e;while(n){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return{x:x+e.offsetWidth/2,y:y,h:e.offsetHeight}});paint()}
  function paint(){
    queued=false;var H=innerHeight,W=document.documentElement.clientWidth,pull=0;
    for(var i=0;i<els.length;i++){
      var b=box[i],e=els[i],top=b.y-scrollY,bottom=top+b.h,cy=top+b.h/2;
      var fall=Math.max(0,Math.min(1,(H*.6-bottom)/(H*.52))),rise=Math.max(0,Math.min(1,(H-top)/(H*.22)));
      if(fall>0){var k=fall*fall*(3-2*fall),dx=b.x-W/2,dy=cy-H/2,turn=(dx<0?1:-1)*k*k*2.4,cs=Math.cos(turn),sn=Math.sin(turn),left=1-k;
        var x=(dx*cs-dy*sn)*left,y=(dx*sn+dy*cs)*left,ang=Math.atan2(y,x),sw=Math.sin(Math.PI*Math.min(1,k*1.15));
        /* spirals in, stretched towards the hole and squeezed across, as tides would pull it */
        e.style.transform='translate('+(W/2+x-b.x)+'px,'+(H/2+y-cy)+'px) rotate('+ang+'rad) scale('+(left*(1+1.3*sw))+','+(left*(1-.55*sw))+') rotate('+(-ang)+'rad) rotate('+(turn*.6)+'rad)';
        e.style.opacity=(1-k*k*k*k).toFixed(3);if(bottom>-H*.2)pull=Math.max(pull,Math.sin(Math.min(1,fall)*Math.PI))}
      else if(rise<1){e.style.transform='translateY('+((1-rise)*46)+'px) scale('+(.94+.06*rise)+')';e.style.opacity=rise.toFixed(3)}
      else{e.style.transform='';e.style.opacity=''}
    }
    if(hole){hole.style.opacity=Math.min(1,pull*2).toFixed(3);hole.style.setProperty('--s',(.5+pull*.55).toFixed(3));window.__lens={k:Math.min(1,pull*2),E:hole.clientWidth*(.5+pull*.55)*.26*2.3}}
  }
  function ask(){if(!queued){queued=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);
  document.addEventListener('toggle',measure,true);setTimeout(measure,1200);measure();
})();
/* dock hides while a form is on screen */
var dock=document.querySelector('.dock'),forms=document.querySelectorAll('form,.hero .row');
if(dock&&forms.length){var seen=new Set();var f=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});dock.classList.toggle('off',seen.size>0)},{threshold:.25});forms.forEach(function(x){f.observe(x)})}
/* tell the ad pixels about a lead */
function lead(kind){try{window.ttq&&ttq.track(kind==='form'?'SubmitForm':'Contact')}catch(e){}try{window.fbq&&fbq('track',kind==='form'?'Lead':'Contact')}catch(e){}try{window.gtag&&gtag('event','generate_lead',{method:kind})}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="https://wa.me"]');if(a)lead('whatsapp')});
/* quick enquiry: saved on our server, emailed through Formspree, then offered on WhatsApp */
var q=document.getElementById('quick');
if(q)q.addEventListener('submit',function(ev){
  ev.preventDefault();var b=q.querySelector('button'),s=q.querySelector('[role=status]'),d={};new FormData(q).forEach(function(v,k){d[k]=v});
  b.disabled=true;s.textContent='Sending…';
  var text='Hi JKB, I am '+d.name+'. I want '+d.niche+'. '+d.details;
  var link=function(msg){s.textContent=msg+' ';var a=document.createElement('a');a.className='btn gold';a.href=WA+encodeURIComponent(text);a.textContent='Send it on WhatsApp too';s.appendChild(a)};
  fetch('/api/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'brief',name:d.name,email:d.email,phone:d.phone,niche:d.niche,details:d.details,company:d.company})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error)})}).then(function(){
    if(!d.company){fetch('https://formspree.io/f/mgopgyga',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({name:d.name,email:d.email,phone:d.phone,service:d.niche,message:d.details,_subject:'New lead: '+d.niche})}).catch(function(){});lead('form')}
    q.querySelectorAll('input,textarea').forEach(function(x){x.value=''});b.hidden=true;link('Got it. We reply within 24 hours.');
  }).catch(function(e){b.disabled=false;link(e.message||'That did not send.')});
});
})();
