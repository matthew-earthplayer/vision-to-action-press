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
const locale=zh?'tw':'en';
const pick=(en,tw)=>zh?tw:en;
const lab=$('.lab');
if(lab){
 const buttons=all('[data-tick]'),skip=$('#skip-day'),restart=$('#restart');
 let past=0;
 function draw(){
  const count=buttons.filter(b=>b.getAttribute('aria-pressed')==='true').length;
  const stars=Number(!!past)+Number(count>0), n=past+count;
  $('#today-label').textContent=past?pick('Thursday','星期四'):pick('Tuesday','星期二');
  $('#actions').textContent=n;$('#stars').textContent=stars;
  $('.totals').lastChild.textContent=pick(stars===1?'Star':'Stars','顆星');
  $('.totals i').previousSibling.textContent=pick(n===1?'Check-in':'Check-ins','次打卡');
  lab.dataset.earned=String(stars);
  skip.disabled=!count;
  skip.hidden=!!past;
  const before=[
   pick('Check off a habit to earn your first star.','試著勾選一個習慣，留下第一顆星。'),
   pick('One star for Tuesday. Now try the other habit.','星期二多了一顆星。再勾選另一個習慣。'),
   pick('Two actions, one identity. Tuesday still earns one star.','兩次行動，同一個身分。星期二依然是一顆星。')];
  const after=[
   pick('Wednesday was a day off. Tuesday’s star is still here.','星期三休息，星期二的星星還在。'),
   pick('A second star for Thursday. Both days count.','星期四多了一顆星。這兩天的努力都算數。'),
   pick('Both habits count. Thursday adds just one star.','兩個習慣都有記錄，星期四多了一顆星。')];
  $('#feedback').textContent=(past?after:before)[count];
 }
 for(const b of buttons)b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw()};
 function clearDay(){buttons.forEach(b=>b.setAttribute('aria-pressed','false'));draw()}
 skip.onclick=()=>{past=buttons.filter(b=>b.getAttribute('aria-pressed')==='true').length;clearDay();buttons[0].focus({preventScroll:true})};
 restart.onclick=()=>{past=0;clearDay()};
 draw();
}
function captionsFor(v,key){
 const track=document.createElement('track');track.kind='captions';track.srclang=zh?'zh-Hant':'en';
 track.label=pick('English','繁體中文');track.src='media/'+key+'-'+locale+'.vtt?v=27real2';v.replaceChildren(track);
}
function clipPoster(name,t){
 return 'media/'+name+'-'+locale+'-poster.webp?v=27real2';
}
const quick=$('.quickfilm');
if(quick && quick.showModal){
 const player=quick.querySelector('video'), deep=quick.querySelector('a');
 let target=null, cue=0;
 player.addEventListener('loadedmetadata',()=>{if(cue>0){player.currentTime=cue;cue=0}});
 all('.play-in-place').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();target=a;cue=Number(a.dataset.time);
  const key=a.dataset.clip;
  deep.href=a.href;
  $('#quicknote').textContent=key==='check-in'?pick('Edited iPhone recordings from separate sessions. The app and Home Screen use Traditional Chinese and English.','不同時段的 iPhone 實錄，保留繁中與英文介面。'):pick('The Home Screen check-ins are iPhone recordings. The 30-day sequence is illustrated.','主畫面打卡取自 iPhone 實錄，30 天的累積為動畫示意。');
  player.poster=clipPoster(key,cue);captionsFor(player,key);
  player.src='media/'+key+'-'+locale+'.mp4?v=27real2';
  quick.showModal();
  const playing=player.play();if(playing)playing.catch(()=>{player.controls=true});
 }));
 quick.querySelector('button').onclick=()=>quick.close();
 quick.addEventListener('click',e=>{if(e.target.classList.contains('filmview'))quick.close()});
 quick.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.replaceChildren();player.load();if(target)target.focus({preventScroll:true})});
}
function setCopy(el,value,feedback){
 if(!el||!navigator.clipboard?.writeText)return;
 el.hidden=false;let timer;
 el.addEventListener('click',async()=>{
  const content=value();
  try{
   await navigator.clipboard.writeText(content);
   if(!el.dataset.original)el.dataset.original=el.innerHTML;
   el.textContent=pick('Copied ✓','已複製 ✓');feedback.textContent=pick('Copied to clipboard','已複製到剪貼簿');
   clearTimeout(timer);timer=setTimeout(()=>{el.innerHTML=el.dataset.original;feedback.textContent=''},2200);
  }catch{window.prompt(pick('Copy this text','複製以下文字'),content)}
 });
}
setCopy($('#copy-blurb'),()=>$('#presscopy').textContent,$('#copy-status'));
const feature=$('#feature');
if(feature){
 const launch=$('.reel-play'),group=all('.film-jump');
 let startAt=null;
 const seek=()=>{
   if(startAt!==null && feature.readyState>=1){feature.currentTime=startAt;startAt=null}
 };
 const playFrom=time=>{
   startAt=time;seek();
   feature.closest('.feature-player').scrollIntoView({block:'center',behavior:'instant'});
   feature.controls=true;launch.hidden=true;
   feature.play().catch(()=>{feature.controls=true});
 };
 function syncFeature(){
  const current=group.filter(a=>Number(a.dataset.at)<=feature.currentTime+0.015).pop();
  for(const a of group){
    if(current===a&&!feature.ended&&feature.currentTime>0)a.setAttribute('aria-current','time');
    else a.removeAttribute('aria-current');
  }
 }
 feature.addEventListener('loadedmetadata',seek);
 feature.addEventListener('timeupdate',syncFeature);
 feature.addEventListener('play',()=>{feature.controls=true;launch.hidden=true});
 feature.addEventListener('ended',()=>{launch.hidden=false;feature.controls=false;syncFeature()});
 feature.addEventListener('error',()=>{launch.hidden=true;feature.controls=true});
 for(const a of all('[data-at]'))a.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
  e.preventDefault();playFrom(Number(a.dataset.at));
  if(!e.detail)feature.focus({preventScroll:true});
 });
 launch.addEventListener('click',()=>playFrom(0));
 if(!feature.error){feature.controls=false;launch.hidden=false}
 if(location.hash==='#film')$('.lang').hash='film';
}
document.addEventListener('play',e=>{
 if(e.target instanceof HTMLVideoElement)for(const v of all('video'))if(v!==e.target&&!v.paused)v.pause();
},true);

const video=$('.cinema video');

if(video){
 const films=JSON.parse($('#tracks').textContent), select=all('[data-film]'), play=$('#play'), cues=$('.cues');
 const params=new URLSearchParams(location.search);
 let current, pending=0;
 const sync=()=>{
  const stamp=pending||video.currentTime;
  const cue=Array.from(cues.children).reverse().find(b=>Number(b.dataset.seek)<=stamp+0.03);
  for(const btn of cues.children){btn.classList.toggle('active',btn===cue);if(btn===cue)btn.setAttribute('aria-current','time');else btn.removeAttribute('aria-current')}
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
  video.poster=clipPoster(current,seek);
  if(video.getAttribute('src')!==d.url){captionsFor(video,current);video.src=d.url;video.load()}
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
 cues.addEventListener('click',e=>{const b=e.target.closest('button');if(b){const offset=Number(b.dataset.seek);start(offset);
   const url=new URL(location.href);url.searchParams.set('film',current);url.searchParams.set('t',offset);
   history.replaceState(null,'',url);for(const a of all('.swap,.lang')){const dest=new URL(a.href);dest.search=url.search;a.href=dest.href}
  }});
 select.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.film)));
 const initial=params.get('film'), originalTime=Number(params.get('t'));
 const oldCheckIn={'3.1':6.4,'6.87':8.45,'19.3':10.8,'14':24.3};
 const t=initial==='check-in'?(oldCheckIn[originalTime]??originalTime):originalTime;
 choose(initial,t>0&&t<(initial==='story'?53.8:29.8)?t:0,false);
 setCopy($('#chapter-link'),()=>{
  const url=new URL(location.href),selected=cues.querySelector('.active');
  url.searchParams.set('film',current);url.searchParams.set('t',selected?.dataset.seek||0);return url.href;
 },$('#copied'));
}
const dialog=$('dialog:not(.quickfilm)');
if(dialog&&dialog.showModal){
 const items=all('.tile'), big=$('#large'), download=$('#original'), title=$('.zoomfoot span');
 let index=0,touchStart,trigger;
 function show(n){
  index=(n+items.length)%items.length;const link=items[index];
  big.alt=link.querySelector('img').alt;big.src=link.href;
  title.textContent=(index+1)+' / '+items.length+' · '+link.dataset.title;
  download.href=link.href;download.download='Vision-to-Action-'+(zh?'TW':'EN')+'-'+String(index+1).padStart(2,'0')+'.webp';
  if(!dialog.open)dialog.showModal();syncFrame();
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
 function syncFrame(){
  const hash='#frame-'+(index+1);
  const url=new URL(location.href);url.hash=hash;history.replaceState(null,'',url);
  $('.lang').hash=hash;
 }
 dialog.addEventListener('close',()=>{if(location.hash.startsWith('#frame-')){history.replaceState(null,'','#gallery');$('.lang').hash='#gallery'}});
}
})();

