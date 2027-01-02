'use strict';
$('#nav').innerHTML=pages.map(([k,i,label,short])=>`<a href="#${k}" data-page="${k}">${ic(i)}<span class="long">${label}</span><span class="short">${short}</span></a>`).join('');
function pageName(key,t){
 if(key==='tide')return 'strategy';
 if(key==='building')return 'signals';
 if(key==='home'&&t)return 'signals';
 return key;
}
// Keep previously shared review links working under the signal section.
function resolveRoute(parts){
 const [key,t,date,term]=parts;
 if(key!=='ticket')return parts;
 if(!t)return ['signals','lookup'];
 if(t==='week')return ['signals','records',date,term].filter(Boolean);
 return ['signals','review',t,date,term].filter(Boolean);
}
function route(){
 if(!data)return;
 const raw=location.hash.slice(1).split('/'),parts=resolveRoute(raw),[key,t,d,h]=parts;
 if(parts!==raw)history.replaceState(history.state,'','#'+parts.join('/'));
 const page=pages.find(x=>x[0]===pageName(key,t))||pages[0];
 const stocks=key==='building'||(key==='signals'&&t==='stocks');
 const review=key==='signals'&&t==='review';
 const weeks=Number(parts[review?4:3]),term=[4,13,26,52].includes(weeks)?weeks:0;
 // A strategy subtab changes only its panel. Keep the mounted scene and filters.
 const desk=key==='tide'?'tide':t;
 if(page[0]==='strategy'&&nowPage==='strategy'&&StrategyTabs.select(desk,d)){
   if(modal.open)modal.close();
   return;
 }
 Living.clear();
 nowPage=page[0];visitId++;
 document.body.classList.toggle('inLobby',nowPage==='home');
 document.body.classList.toggle('inSettings',nowPage==='settings');
 modal.close();document.title=page[2]+' · 시스템 트레이딩';
 $$('#nav a').forEach(a=>{if(a.dataset.page===nowPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 view.className='shell '+(stocks?'building':review?'ticket':nowPage==='signals'?'home':nowPage==='home'?'headquarters':nowPage);
 window.scrollTo(0,0);
 if(nowPage==='home')lobby();
 if(stocks){
  document.title='종목 신호등 · 시스템 트레이딩';
  // Legacy building bookmarks keep their selected signal or reason.
  stockPage(key==='building'?(t?[t]:['building']):parts.slice(2));
 }else if(review){
  document.title=(term?'주간 신호 기록':'매수일 복기')+' · 신호등 · 시스템 트레이딩';
  ticket(d,h,visitId,term);
 }else if(nowPage==='signals'){
  const market=data.market.findIndex(x=>x.ticker===t);
  activeMarket=market===-1?0:market;
  chosenDate=market>=0&&data.market[activeMarket].history.some(r=>r[0]===d)?d:data.market[activeMarket].history.at(-1)[0];
  signalPage(t,d,term);
 }
 const inBook=nowPage==='office'||nowPage==='strategy';
 document.body.classList.toggle('workmode',inBook);
 $('footer p').textContent=(inBook||nowPage==='home')?BOOK_NOTICE:'신호와 종목 정보는 매수 추천이 아닙니다. 투자 시 원금 손실이 발생할 수 있습니다.';
 if(nowPage==='office')office(t);
 if(nowPage==='strategy')StrategyTabs.mount(desk,d);
 if(nowPage==='settings')settingsPage();
 if(inBook)Living.scenes(view);
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a');if(!target)return;
 const d=target.dataset;
 if(d.do==='close')modal.close();
 if(d.do==='help'||target.id==='guide')if(data){if(nowPage==='office'||nowPage==='strategy')officeHelp();else if(nowPage==='home')lobbyHelp();else guide()}
 if(d.do==='ledger')officeHelp();
 if(d.do==='risk'&&data)investmentRisks();
 if(d.star)saveToggle(d.star);
 if(d.stock)stockDetail(d.stock,target.hasAttribute('data-change-date'));
 if(d.signalTab==='stocks'&&bQuery&&location.hash!==target.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();history.pushState({term:bQuery},'',target.hash);route();
 }else if(d.page==='signals'&&nowPage==='signals'&&!/^#signals\/(review|records|lookup)(\/|$)/.test(location.hash)){
  e.preventDefault();window.scrollTo(0,0);
 }else if(d.page&&location.hash===target.hash){e.preventDefault();route()}
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
$('#theme').onclick=()=>chooseTheme(document.documentElement.hasAttribute('data-night')?'day':'night');
setTheme();
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
async function load(){
 try{
  data=deskData;
  today=data.calendar.at(-1);stockMap=new Map(data.stock.map(v=>[v[0],v]));chosenDate=data.market[0].history.at(-1)[0];
  route()
 }catch(e){view.innerHTML='<p class="empty">기록을 불러오지 못했습니다. <button class="soft" id="retry">다시 열기</button></p>';$('#retry').onclick=()=>location.reload();console.error(e)}
}
load()

