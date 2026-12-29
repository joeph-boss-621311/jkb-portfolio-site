(function(){
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const WA='https://wa.me/2349159234190?text=';
const book=$('#book'),brief=$('#brief'),q=new URLSearchParams(location.search).get('niche');
const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
function finish(form,data){
  const bk=data.kind==='booking',d=$('#done');
  const text=['Ref: '+data.ref,'Name: '+data.name,data.niche&&'About: '+data.niche,bk&&'When: '+data.date+' at '+data.time+' (WAT)',data.features&&'Features: '+data.features,data.details&&'Details: '+data.details].filter(Boolean).join('\n');
  $('h2',d).textContent=bk?'Session requested':'Brief received';
  $('.ref',d).textContent=bk?'We will confirm your time by email or WhatsApp.':'We will reply by email or WhatsApp.';
  $('pre',d).textContent=text;
  $('#wa').href=WA+encodeURIComponent((bk?'Hi JKB, I requested a session.\n':'Hi JKB, I sent a project brief.\n')+text);
  if(bk){const a=new Date(data.date+'T'+data.time+':00+01:00'),b=new Date(+a+36e5),c=$('#cal'),i=$('#ics');
    c.href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('JKB Global session (requested)')+'&dates='+stamp(a)+'/'+stamp(b)+'&details='+encodeURIComponent('Ref '+data.ref);c.hidden=false;
    i.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JKB Global//EN','BEGIN:VEVENT','UID:'+data.ref+'@jkb','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(a),'DTEND:'+stamp(b),'SUMMARY:JKB Global session (requested)','END:VEVENT','END:VCALENDAR'].join('\r\n'));i.hidden=false;}
  form.hidden=true;d.hidden=false;d.scrollIntoView({behavior:'smooth',block:'center'});
}
async function send(form){
  const st=$('.status',form),fd=new FormData(form),data={kind:form.dataset.kind};
  for(const k of new Set(fd.keys()))data[k]=fd.getAll(k).join(', ');
  const btn=$('.send',form);btn.disabled=true;st.textContent='Sending…';
  data.ref='JKB-'+Date.now().toString(36).slice(-5).toUpperCase();
  const body={...data,details:((data.details||'')+'\nRef: '+data.ref).trim()};
  try{
    const r=await fetch('/api/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||'Could not send. Please try again or message us on WhatsApp.');
    const {company,...mail}=body;
    fetch('https://formspree.io/f/mgopgyga',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({...mail,_subject:data.kind==='booking'?'New session request':'New project brief'})}).catch(()=>{});
    try{if(form===brief)localStorage.removeItem('jkb-brief')}catch{}
    finish(form,data);
  }catch(e){st.textContent=e.message;btn.disabled=false;if(form===book)pickDay(form.elements.date.value)}
}
let pickDay;
function sum(){const d=book.elements.date.value,t=book.elements.time.value;$('#summary').textContent=t?'You picked '+new Date(d+'T12:00:00Z').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})+' at '+t+' (WAT).':'Pick a day and time.'}
if(book){
  const days=$('#days'),times=$('#times'),SLOTS=['10:00','12:00','14:00','16:00','18:00'];
  $('#tz').textContent='West Africa Time (UTC+1). Your own time is shown beside each slot ('+Intl.DateTimeFormat().resolvedOptions().timeZone+').';
  pickDay=async d=>{
    book.elements.date.value=d;book.elements.time.value='';sum();$$('button',days).forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));
    times.innerHTML='<span class="hint">Checking free times…</span>';
    let taken=[];try{taken=(await (await fetch('/api/slots?date='+d)).json()).taken||[]}catch{}
    if(book.elements.date.value!==d)return;
    times.innerHTML='';SLOTS.forEach(t=>{const at=new Date(d+'T'+t+':00+01:00'),gone=taken.includes(t)||at<new Date(Date.now()+3*36e5);
      const l=document.createElement('label');l.innerHTML=`<input type="radio" name="slot" value="${t}"${gone?' disabled':''}><span>${t} · ${at.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})} yours</span>`;
      $('input',l).onchange=()=>{book.elements.time.value=t;sum()};times.append(l)});
  };
  for(let i=0,c=0;c<18;i++){const x=new Date(Date.now()+36e5+i*864e5),d=x.toISOString().slice(0,10),u=new Date(d+'T12:00:00Z');if(u.getUTCDay()===0)continue;c++;
    const b=document.createElement('button');b.type='button';b.dataset.d=d;const f=o=>u.toLocaleDateString('en',{...o,timeZone:'UTC'});b.innerHTML=f({weekday:'short'})+'<b>'+u.getUTCDate()+'</b>'+f({month:'short'});b.onclick=()=>pickDay(d);days.append(b)}
  pickDay($('button',days).dataset.d);
  const r=$(`input[data-id="${q&&CSS.escape(q)}"]`,book)||$('input[name=niche]',book);r.checked=true;
  book.onsubmit=e=>{e.preventDefault();if(!book.elements.time.value){$('.status',book).textContent='Pick a time first.';return}send(book)};
}
if(brief){
  const steps=$$('fieldset',brief),back=$('#back'),next=$('#next'),sb=$('#send'),NF=JSON.parse($('#nf').textContent);let i=0;
  const vals=n=>new FormData(brief).getAll(n).join(', ');
  const show=()=>{steps.forEach((s,k)=>s.hidden=k!==i);back.style.visibility=i?'visible':'hidden';next.hidden=i===steps.length-1;sb.hidden=!next.hidden;$('.bar i',brief).style.width=(i+1)*25+'%';$('#stepn').textContent='Step '+(i+1)+' of 4';
    if(i===3)$('#review').textContent='Check before sending\nNiche: '+vals('niche')+'\nFeatures: '+(vals('features')||'none')+'\nWhen: '+vals('when')+'\n'+vals('details')};
  const ok=()=>{const st=$('.status',brief);st.textContent='';if(i===0&&!vals('niche')){st.textContent='Pick a niche to continue.';return false}const bad=$$('input,textarea,select',steps[i]).find(x=>!x.checkValidity());if(bad){bad.reportValidity();return false}return true};
  const suggest=id=>$$('input[name=features]',brief).forEach(x=>x.checked=(NF[id]||[]).includes(x.value));
  next.onclick=()=>{if(ok()){i++;show();brief.scrollIntoView({behavior:'smooth'})}};back.onclick=()=>{i--;show()};
  brief.onsubmit=e=>{e.preventDefault();if(i<steps.length-1){next.click();return}if(ok())send(brief)};
  try{const s=JSON.parse(localStorage.getItem('jkb-brief')||'{}');$$('input,textarea,select',brief).forEach(x=>{if(x.name in s&&x.name!=='company'){if(x.type==='radio'||x.type==='checkbox')x.checked=s[x.name].includes(x.value);else x.value=s[x.name][0]}})}catch{}
  brief.addEventListener('change',e=>{if(e.target.name==='niche')suggest(e.target.dataset.id)});
  brief.addEventListener('input',()=>{const fd=new FormData(brief),o={};for(const k of new Set(fd.keys()))o[k]=fd.getAll(k);try{localStorage.setItem('jkb-brief',JSON.stringify(o))}catch{}});
  const r=q&&$(`input[data-id="${CSS.escape(q)}"]`,brief);if(r){r.checked=true;suggest(q);i=1}
  show();
}
})();
