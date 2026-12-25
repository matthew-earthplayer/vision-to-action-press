(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const zh=document.documentElement.lang==='zh-Hant';
const menu=$('#menu'), nav=$('#nav');
const toggle=on=>{menu.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on)};
menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
const example=$('.try');
if(example){
 example.addEventListener('click',()=>{
  const state=example.getAttribute('aria-pressed')!=='true';
  example.setAttribute('aria-pressed',String(state));
  $('.status-text').textContent=state?(zh?'完成五分鐘散步，今天多了一顆星':'Walk recorded. One star for today.'):(zh?'示範已重設':'Example reset.');
 });
}
const video=$('video');
if(video){
 const films=JSON.parse($('#tracks').textContent), select=all('[data-film]'), play=$('#play'), cues=$('.cues');
 const params=new URLSearchParams(location.search);
 let current, pending=0;
 const sync=()=>{
  const stamp=pending||video.currentTime;
  const cue=Array.from(cues.children).reverse().find(b=>Number(b.dataset.seek)<=stamp+0.03);
  for(const btn of cues.children)btn.classList.toggle('active',btn===cue);
 };
 function setStart(){
  if(pending&&video.readyState>=1){video.currentTime=pending;pending=0}
 }
 function start(time=0){
  pending=time;
  setStart();
  const p=video.play();if(p)p.catch(()=>{if(video.paused){play.hidden=true;video.controls=true}});
  if(matchMedia('(max-width:760px)').matches){
   const r=video.getBoundingClientRect();if(r.top<0||r.bottom>window.innerHeight)video.scrollIntoView({block:'center'});
  }
 }
 function choose(id,seek=0,update=true){
  const d=films.find(f=>f.id===id)||films[0];
  if(current===d.id)return;
  video.pause();current=d.id;pending=seek;
  if(video.getAttribute('src')!==d.url){video.poster=d.poster;video.src=d.url;video.load()}
  video.setAttribute('aria-label',d.label);play.hidden=false;video.controls=false;
  $('#title').textContent=d.title;$('#note').textContent=d.note;$('#line').textContent=d.line;$('#open').href=d.url;
  select.forEach((b,i)=>b.setAttribute('aria-pressed',String(b.dataset.film===current)));
  const base=cues.querySelector('button').cloneNode(true);
  cues.replaceChildren(...d.times.map(([t,name])=>{
   const b=base.cloneNode(true);b.dataset.seek=t;
   b.firstElementChild.textContent='0:'+String(Math.floor(t)).padStart(2,'0');
   b.childNodes[1].textContent=name;
   return b;
  }));
  const link=new URL(location.href);link.search='';
  if(d.id!=='preview')link.searchParams.set('film',d.id);
  if(seek)link.searchParams.set('t',seek);
  if(update)history.replaceState(null,'',link);
  for(const a of all('.swap,.lang')){const dest=new URL(a.href);dest.search=link.search;a.href=dest.href}
  sync();
 }
 video.addEventListener('loadedmetadata',setStart);
 video.addEventListener('timeupdate',sync);
 video.addEventListener('play',()=>{play.hidden=true;video.controls=true});
 video.addEventListener('ended',()=>{video.controls=false;play.hidden=false;pending=0;video.currentTime=0});
 video.addEventListener('error',()=>{play.hidden=true;video.controls=true});
 play.addEventListener('click',()=>start(pending));
 cues.addEventListener('click',e=>{const b=e.target.closest('button');if(b)start(Number(b.dataset.seek))});
 select.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.film)));
 const t=Number(params.get('t'));choose(params.get('film'),t>0&&t<29.5?t:0,false);
}
const dialog=$('dialog');
if(dialog&&dialog.showModal){
 const items=all('.tile'), big=$('#large'), download=$('#original'), title=$('.zoomfoot span');
 let index=0,touchStart,trigger;
 function show(n){
  index=(n+items.length)%items.length;const link=items[index];
  big.alt=link.querySelector('img').alt;big.src=link.href;
  title.textContent=(index+1)+' / '+items.length+' · '+link.dataset.title;
  download.href=link.href;download.download='Vision-to-Action-'+(zh?'TW':'EN')+'-'+String(index+1).padStart(2,'0')+'.webp';
  if(!dialog.open)dialog.showModal();
 }
 items.forEach((item,i)=>item.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();trigger=item;show(i);
 }));
 $('#dismiss').onclick=()=>dialog.close();
 $('#next').onclick=()=>show(index+1);$('#prev').onclick=()=>show(index-1);
 dialog.addEventListener('click',e=>{if(e.target.classList.contains('zoom'))dialog.close()});
 dialog.addEventListener('close',()=>{if(trigger)trigger.focus({preventScroll:true})});
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)});
 big.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?e.touches[0]:null},{passive:true});
 big.addEventListener('touchend',e=>{
  if(!touchStart)return;
  const dx=e.changedTouches[0].clientX-touchStart.clientX;
  const dy=e.changedTouches[0].clientY-touchStart.clientY;
  if(Math.abs(dx)>52&&Math.abs(dx)>1.5*Math.abs(dy))show(index+(dx<0?1:-1));
  touchStart=null;
 },{passive:true});
 const i=items.findIndex(item=>'#'+item.id===location.hash);
 if(i>=0){trigger=items[i];show(i)}
}
})();
