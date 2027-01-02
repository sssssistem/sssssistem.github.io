'use strict';
// Same public editorial feed as the main office. Keep each desk's date with its own stories.
const pressSource='data/news.json';
function parsePress(feed){
 const items=[],seen=new Set();
 for(const [key,area] of [['us','미국'],['kr','국내']]){
  const edition=feed?.[key];
  if(!Array.isArray(edition?.lines)||typeof edition.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(edition.date))continue;
  for(const line of edition.lines){
   const text=typeof line==='string'?line:line?.summary;
   if(typeof text!=='string'||!text.trim()||seen.has(text))continue;
   seen.add(text);
   const headline=(typeof line.title==='string'&&line.title.trim())||text.split(/,(?!\d)|。/)[0].trim()||text;
   const world=/미중|EU|유럽|국제|무역|관세|中|중국|대중 |미·중|원유|환율|연준|세계|OPEC|일본|수출\s*(통제|규제)/i.test(text);
   const asset=/칩|반도체|AI/.test(text)?'alpha':area==='국내'?'index':'news';
   const url=typeof line.url==='string'&&/^https:\/\/[^\s]+$/i.test(line.url)?line.url:'';
   items.push({area,date:edition.date,text,headline,world,asset,url,market:edition.title,source:line.source||edition.src});
  }
 }
 const top=[];
 for(const area of ['미국','국내','글로벌']){
  const story=items.find(s=>!top.includes(s)&&(area==='글로벌'?s.world:s.area===area));
  if(story){story.badge=area;story.asset=area==='글로벌'?'tide':area==='미국'?'news':'index';top.push(story)}
 }
 return [...top,...items.filter(s=>!top.includes(s))];
}
function pressDetail(stories,i){
 const n=stories[i];if(!n)return;
 show('오늘의 뉴스',`<div class="pressStory">
  <div class="pressByline">${mascot(n.asset)}<b>${n.area} · ${fmt(n.date)} 브리핑</b></div>
  <h3>${esc(n.headline)}</h3><p>${esc(n.text)}</p>
  ${n.market?`<div class="pressIndex">${esc(n.market)}</div>`:''}
  ${n.source?`<p class="pressCredit">브리핑 자료 출처 · ${esc(n.source)}</p>`:''}
  ${n.url?`<a class="soft" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">원문 보기</a>`:''}
  ${stories.length>1?`<div class="pressPages"><button class="soft" id="prevStory">이전 뉴스</button><span>${i+1} / ${stories.length}</span><button class="soft" id="nextStory">다음 뉴스</button></div>`:''}</div>`,'pressDialog');
 if(stories.length>1){
  const move=step=>{
   pressDetail(stories,(i+step+stories.length)%stories.length);
   $(step>0?'#nextStory':'#prevStory',modal).focus({preventScroll:true});
  };
  $('#prevStory',modal).onclick=()=>move(-1);
  $('#nextStory',modal).onclick=()=>move(1);
 }
}
function pressRow(item,index,category){
 const label=category==='전체'?(item.badge||item.area):category;
 return `<button type="button" class="pressRow" data-story="${index}">
  ${mascot(item.asset)}<span class="pressTag" data-kind="${label}">${label}</span>
  <span class="pressTitle">${esc(item.headline)}</span><time datetime="${item.date}">${cut(item.date)}</time></button>`;
}
function dragResult(raised,dy,cancelled=false){
 if(cancelled)return raised;
 return raised?dy<=45:dy< -24;
}
function mountBriefing(room){
 const pane=$('.briefPane'),body=$('#briefScroll'),bar=$('.briefBar'),shade=$('.briefShade'),handle=$('#briefGrip');
 const filters=$('.pressFilters'),list=$('#storyList'),dates=$('#pressDates'),heading=$('#briefHeading'),expand=$('#expandBrief');
 const mobile=matchMedia('(max-width:760px) and (min-height:500px)');
 let raised=false,category='전체',articles=parsePress(pressSnapshot),past=false,selected=[],received=false;
 let gesture=null,blockedUntil=0,restore=false;
 function render(){
  const choices=['전체','미국','국내','글로벌'].filter(k=>k==='전체'||articles.some(a=>k==='글로벌'?a.world:a.area===k));
  if(!choices.includes(category))category='전체';
  selected=articles.filter(a=>category==='전체'||(category==='글로벌'?a.world:a.area===category));
  filters.hidden=!raised;
  filters.innerHTML=raised?choices.map(k=>`<button type="button" data-area="${k}" aria-pressed="${category===k}">${k}${k==='전체'?' '+articles.length:''}</button>`).join(''):'';
  list.innerHTML=(raised?selected:selected.slice(0,3)).map((n,i)=>pressRow(n,i,category)).join('');
  if(!articles.length)list.innerHTML='<p class="meta">아직 뉴스가 도착하지 않았어요.</p>';
dates.hidden=!raised;
  const stamp=['미국','국내'].map(area=>{
   const item=articles.find(a=>a.area===area);return item?area+' '+cut(item.date):'';
  }).filter(Boolean).join(' · ');
  dates.textContent=(received?'최신 브리핑':'브리핑')+' · '+stamp;
 }
 function settle(on){
  raised=on;gesture=null;category='전체';
  pane.classList.remove('dragging');
  pane.style.setProperty('--pull','0px');
  pane.classList.toggle('raised',on);
  for(const control of [heading,handle,expand])control.setAttribute('aria-expanded',String(on));
  handle.setAttribute('aria-label',on?'브리핑 접기':'브리핑 펼치기');
  expand.textContent=on?'접기':mobile.matches||past?'전체 보기':'뉴스 전체';
  shade.hidden=!(on&&mobile.matches);
  room.inert=on&&mobile.matches;
  body.scrollTop=0;
  render();
 }
 function choose(){
  if(past&&!mobile.matches)return;
  restore=false;settle(!raised);
 }
 heading.onclick=handle.onclick=expand.onclick=choose;
 shade.onclick=()=>settle(false);
 filters.onclick=e=>{
  const button=e.target.closest('[data-area]');if(!button)return;
  category=button.dataset.area;render();body.scrollTop=0;
  $('[data-area="'+category+'"]',filters)?.focus({preventScroll:true});
 };
 list.onclick=e=>{
  const b=e.target.closest('[data-story]');if(b)pressDetail(selected,+b.dataset.story);
 };
 // Use the whole closed sheet as a grip. Once open, leave article scrolling native.
 function start(id,x,y,target){
  const head=bar.contains(target);
  if(!mobile.matches&&!head&&!list.contains(target))return;
  if(raised&&!head&&body.scrollTop>1)return;
  blockedUntil=0;
  gesture={id,x,y,head,delta:0,active:false};
 }
 function move(id,x,y,event){
  if(!gesture||gesture.id!==id)return;
  const dy=y-gesture.y,dx=x-gesture.x;
  if(!gesture.active){
   if(Math.abs(dy)<6&&Math.abs(dx)<6)return;
   if(Math.abs(dy)<Math.abs(dx)||(raised&&!gesture.head&&dy<0)){gesture=null;return}
   if(event.type==='touchmove'&&!event.cancelable){gesture=null;return}
   gesture.active=true;
   pane.classList.add('dragging');
   if(event.pointerId!=null)pane.setPointerCapture(event.pointerId);
  }
  if(event.cancelable)event.preventDefault();
  gesture.delta=dy;
  pane.style.setProperty('--pull',dy+'px');
 }
 function end(id,cancelled){
  if(!gesture||gesture.id!==id)return;
  const {active,delta}=gesture;gesture=null;
  if(!active)return;
  blockedUntil=performance.now()+380;
  const next=dragResult(raised,delta,cancelled);
  if(next!==raised){restore=false;settle(next)}
  else{pane.classList.remove('dragging');pane.style.setProperty('--pull','0px')}
 }
 pane.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'&&e.isPrimary&&e.button===0)start(e.pointerId,e.clientX,e.clientY,e.target);
 });
 pane.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY,e));
 for(const name of ['pointerup','pointercancel','lostpointercapture'])pane.addEventListener(name,e=>end(e.pointerId,name!=='pointerup'));
 pane.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){end('touch',true);return}
  const t=e.touches[0];start('touch',t.clientX,t.clientY,e.target);
 },{passive:true});
 pane.addEventListener('touchmove',e=>{
  if(e.touches.length===1)move('touch',e.touches[0].clientX,e.touches[0].clientY,e);
 },{passive:false});
 pane.addEventListener('touchend',()=>end('touch',false));
 pane.addEventListener('touchcancel',()=>end('touch',true));
 pane.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockedUntil){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 pane.addEventListener('keydown',e=>{
  if(raised&&e.key==='Escape'){e.preventDefault();settle(false);heading.focus({preventScroll:true})}
  if(e.target===handle&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();settle(e.key==='ArrowUp')}
 });
 function replay(isPast){
  if(past!==isPast)body.scrollTop=0;
  past=isPast;
  pane.classList.toggle('pastBrief',past);
  $('#headlines').hidden=past;
  expand.hidden=heading.disabled=past&&!mobile.matches;
 }
 const layout=()=>{replay(past);settle(false)};
 mobile.addEventListener?.('change',layout);
 const resize=new ResizeObserver(()=>view.style.setProperty('--dockHeight',$('#nav').getBoundingClientRect().height+'px'));
 resize.observe($('#nav'));
 settle(false);
 const request=new AbortController();
 if(typeof window.fetch==='function'){
  fetch(pressSource,{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer',signal:request.signal})
  .then(r=>{if(!r.ok)throw Error();return r.json()})
  .then(feed=>{
   if(request.signal.aborted||!pane.isConnected)return;
   const incoming=parsePress(feed);
   // A stale cache or incomplete edition should never erase a newer local close.
   if(!['us','kr'].every(k=>feed?.[k]?.date>=(pressSnapshot[k]?.date||''))||
      !['미국','국내'].every(k=>incoming.some(a=>a.area===k)))return;
   received=true;
   if(JSON.stringify(incoming)!==JSON.stringify(articles)){articles=incoming;render()}
   else dates.textContent=dates.textContent.replace('저장된 뉴스','홈페이지 뉴스');
  }).catch(()=>{ /* The bundled, dated edition stays available offline. */ });
 }
 return {
  meeting(active){
   pane.classList.toggle('inMeeting',active);
   if(!mobile.matches)return;
   if(active){restore=raised;settle(false)}
   else if(restore){restore=false;settle(true)}
  },
  replay,
  dispose(){request.abort();resize.disconnect();mobile.removeEventListener?.('change',layout)}
 };
}
