(function(){
'use strict';
var WA='https://wa.me/2349159234190?text=';
/* each chapter gets its own mood */
var moods=[['rgba(160,98,30,.24)','rgba(70,40,110,.15)','72%','28%'],['rgba(120,70,20,.22)','rgba(30,70,120,.18)','80%','45%'],['rgba(40,60,120,.26)','rgba(120,60,20,.14)','50%','50%'],['rgba(140,90,30,.2)','rgba(20,90,90,.15)','75%','55%'],['rgba(170,70,20,.26)','rgba(90,30,20,.18)','50%','90%'],['rgba(180,120,40,.28)','rgba(80,45,120,.18)','50%','35%']];
var st=document.body.style;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var m=moods[+e.target.dataset.stage]||moods[0];st.setProperty('--m1',m[0]);st.setProperty('--m2',m[1]);st.setProperty('--mx',m[2]);st.setProperty('--my',m[3])})},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('[data-stage]').forEach(function(s){io.observe(s)});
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
