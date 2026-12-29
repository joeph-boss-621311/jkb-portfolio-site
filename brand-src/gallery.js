(function(){
var $=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
$('.case').forEach(function(c){
 var shots=$('.case-strip img',c),name=c.querySelector('h2').textContent,win=$('.win-view img',c),i=0;
 if(win.length>1)setInterval(function(){var r=c.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;win[i].classList.remove('on');i=(i+1)%win.length;win[i].classList.add('on')},3200);
 function open(src){
  var v=document.createElement('div');v.className='viewer';v.setAttribute('role','dialog');
  v.innerHTML='<header><span></span><button type="button" aria-label="Close">✕</button></header><div class="viewer-rail">'+shots.map(function(s){return '<div><img src="'+s.getAttribute('src')+'" alt=""></div>'}).join('')+'</div>';
  document.body.appendChild(v);document.body.style.overflow='hidden';
  var rail=v.querySelector('.viewer-rail'),lab=v.querySelector('span'),n=Math.max(0,shots.findIndex(function(s){return s.getAttribute('src')===src}));
  function set(){lab.textContent=name+'  '+(Math.round(rail.scrollLeft/rail.clientWidth)+1)+' / '+shots.length}
  rail.scrollLeft=n*rail.clientWidth;set();rail.onscroll=set;
  function close(){v.remove();document.body.style.overflow='';removeEventListener('keydown',key)}
  function key(e){if(e.key==='Escape')close();if(e.key==='ArrowRight')rail.scrollBy({left:rail.clientWidth,behavior:'smooth'});if(e.key==='ArrowLeft')rail.scrollBy({left:-rail.clientWidth,behavior:'smooth'})}
  addEventListener('keydown',key);v.querySelector('button').onclick=close;
 }
 $('.win,.phone,.case-strip button',c).forEach(function(el){el.addEventListener('click',function(){var im=el.querySelector('img.on')||el.querySelector('img');open(im.getAttribute('src'))})});
});
})();
