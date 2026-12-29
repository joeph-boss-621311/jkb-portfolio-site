const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
if('IntersectionObserver' in window){document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});$$('.rv').forEach(el=>io.observe(el))}
const menu=$('#menu'),links=$('#links');menu.onclick=()=>menu.setAttribute('aria-expanded',links.classList.toggle('open'));
const box=$('#box');$$('.shot').forEach(s=>s.onclick=()=>{$('img',box).src=s.dataset.full;box.showModal()});box.onclick=()=>box.close();
$$('.glass').forEach(g=>g.addEventListener('pointermove',e=>{const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')}));
const stage=$('#stage');if(stage&&matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)addEventListener('pointermove',e=>{stage.style.setProperty('--rx',(e.clientX/innerWidth-.5)*10+'deg');stage.style.setProperty('--ry',(.5-e.clientY/innerHeight)*6+'deg')});
$$('[role=tab]').forEach(t=>t.onclick=()=>{$$('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x===t));$$('.pane').forEach(p=>p.hidden=p.dataset.n!==t.dataset.n)});
$$('.filters button').forEach(b=>b.onclick=()=>{$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.f;$$('.work').forEach(w=>{w.hidden=f!=='all'&&w.dataset.g!==f;w.classList.add('in')})});
$$('.mood button').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{$$('.mood button').forEach(x=>x.setAttribute('aria-pressed',x===b));const a=$('#moodgo');a.href=a.href.split('?')[0]+'?text='+encodeURIComponent('Hi JKB Luxe, I am after: '+b.textContent)}});
$$('#clock>div').forEach(d=>{const h=new Date().getUTCHours(),day=new Date().getUTCDay(),o=day>0&&day<6&&h>=+d.dataset.s&&h<+d.dataset.e;d.classList.toggle('open',o);$('p',d).textContent=(o?'Open now':'Closed now')+' · '+d.dataset.s+':00 to '+d.dataset.e+':00 UTC'});

async function send(form){
  const st=$('.status',form),fd=new FormData(form),data={kind:form.dataset.kind};
  for(const k of new Set(fd.keys()))data[k]=fd.getAll(k).join(', ');
  const btn=$$('button.gold',form).pop();btn.disabled=true;st.textContent='Sending…';
  try{
    const r=await fetch('/api/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||'Could not send. Please try again or message us on WhatsApp.');
    const {company,...mail}=data;
    fetch('https://formspree.io/f/mgopgyga',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({...mail,_subject:data.kind==='booking'?'New session request':'New project brief'})}).catch(()=>{});
    st.textContent=data.kind==='booking'?'Requested. We will confirm your time by email or WhatsApp.':'Received. We will reply by email or WhatsApp.';
    form.reset();if(form.id==='book')pickDay($('.days [aria-pressed=true]').dataset.d);try{localStorage.removeItem('jkb-brief')}catch{};btn.textContent='Sent ✓';
  }catch(e){st.textContent=e.message;btn.disabled=false;if(form.id==='book')pickDay(form.elements.date.value)}
}
const book=$('#book');let pickDay;
if(book){
  const days=$('#days'),times=$('#times'),SLOTS=['10:00','12:00','14:00','16:00','18:00'],local=Intl.DateTimeFormat().resolvedOptions().timeZone;
  $('#tz').textContent='Times are West Africa Time (UTC+1). Your own time is shown under each one. Your zone: '+local;
  pickDay=async d=>{
    book.elements.date.value=d;book.elements.time.value='';$$('button',days).forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));
    let taken=[];try{taken=(await (await fetch('/api/slots?date='+d)).json()).taken||[]}catch{}
    if(book.elements.date.value!==d)return;
    times.innerHTML='';SLOTS.forEach(t=>{const at=new Date(d+'T'+t+':00+01:00'),gone=taken.includes(t)||at<new Date(Date.now()+3*36e5);
      const l=document.createElement('label');l.innerHTML=`<input type="radio" name="slot" value="${t}"${gone?' disabled':''}><span>${t} · ${at.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</span>`;
      $('input',l).onchange=()=>book.elements.time.value=t;times.append(l)});
  };
  const n=new Date();for(let i=0,c=0;c<18;i++){const x=new Date(Date.now()+36e5+i*864e5),d=x.toISOString().slice(0,10),u=new Date(d+'T12:00:00Z');if(u.getUTCDay()===0)continue;c++;
    const b=document.createElement('button');b.type='button';b.dataset.d=d;const f=o=>u.toLocaleDateString('en',{...o,timeZone:'UTC'});b.innerHTML=f({weekday:'short'})+'<b>'+u.getUTCDate()+'</b>'+f({month:'short'});b.onclick=()=>pickDay(d);days.append(b)}
  pickDay($('button',days).dataset.d);
  book.onsubmit=e=>{e.preventDefault();if(!book.elements.time.value){$('.status',book).textContent='Pick a time first.';return}send(book)};
}
const brief=$('#brief');
if(brief){
  const steps=$$('fieldset',brief),back=$('#back'),next=$('#next'),sb=$('#send');let i=0;
  const show=()=>{steps.forEach((s,k)=>s.hidden=k!==i);back.style.visibility=i?'visible':'hidden';next.hidden=i===steps.length-1;sb.hidden=!next.hidden;$('.bar i',brief).style.width=(i+1)*25+'%'};
  const ok=()=>{const bad=$$('input,textarea,select',steps[i]).find(x=>!x.checkValidity());if(bad){bad.reportValidity();$('.status',brief).textContent=i===0?'Pick a niche to continue.':'Please fill in the highlighted field.';return false}$('.status',brief).textContent='';return true};
  next.onclick=()=>{if(ok()){i++;show();brief.scrollIntoView({behavior:'smooth'})}};back.onclick=()=>{i--;show()};
  brief.onsubmit=e=>{e.preventDefault();if(i<steps.length-1){next.click();return}if(ok())send(brief)};
  try{const s=JSON.parse(localStorage.getItem('jkb-brief')||'{}');$$('input,textarea,select',brief).forEach(x=>{if(x.name in s&&x.name!=='company'){if(x.type==='radio'||x.type==='checkbox')x.checked=s[x.name].includes(x.value);else x.value=s[x.name][0]}})}catch{}
  brief.addEventListener('input',()=>{const fd=new FormData(brief),o={};for(const k of new Set(fd.keys()))o[k]=fd.getAll(k);try{localStorage.setItem('jkb-brief',JSON.stringify(o))}catch{}});
  const q=new URLSearchParams(location.search).get('niche'),r=q&&$(`input[data-id="${CSS.escape(q)}"]`,brief);if(r){r.checked=true;i=1}
  show();
}
