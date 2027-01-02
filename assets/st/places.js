'use strict';
const floorMap=[['5층',0,20],['4층',20,30],['3층',30,40],['2층',40,50],['1층',50,60],['지하 1층',60,70],['지하 2층',70,80],['지하 3층',80,90],['지하 4층',90,101]];
const floorOf=n=>floorMap.findIndex(x=>n>=x[1]&&n<x[2]);
const pageSize=25;
let currentFloor='all',causeFilter='',bQuery='',limit=pageSize,buildingRows=[];
// The two displays use the same close, search, signal, reason and watchlist.
let stockMode='list',stockLamp='all',onlyStars=false;
function readStockRoute(parts){
 const tower=parts.includes('building');
 const selected=parts.find(k=>/^floor-[0-8]$/.test(k));
 const lamp=parts.find(k=>lamps.includes(k))||'all';
 const reason=parts.find(k=>causeIds.includes(k)||k==='labels')||'';
 return {tower,lamp,reason:lamp==='red'?'':reason,stars:parts.includes('stars'),
         floor:(!tower&&selected)?Number(selected.slice(-1)):'all'};
}
function stockRoute({tower,lamp,reason,stars,floor}){
 const paths=['#signals/stocks'];
 if(tower)paths.push('building');
 if(lamps.includes(lamp))paths.push(lamp);
 if(reason)paths.push(reason);
 if(stars)paths.push('stars');
 if(!tower&&Number.isInteger(floor))paths.push('floor-'+floor);
 return paths.join('/');
}
function stockPage(parts){
 const route=readStockRoute(parts);
 stockMode=route.tower?'building':'list';stockLamp=route.lamp;causeFilter=route.reason;
 currentFloor=route.floor;onlyStars=route.stars;
 bQuery=typeof history.state?.term==='string'?history.state.term:'';
 limit=pageSize;
 buildingRows=stockClose.stocks.map(([ticker,score,why])=>{
  const [,name,en,,sector,type]=stockClose.listings.get(ticker);
  return [ticker,name,en,score,sector,type,why];
 });
 view.innerHTML=signalTabs(true)+`<div class="stockWorkspace">
 <div class="stockOverview">
 <section class="lampPanel" aria-label="신호등별 종목 수">
 <div class="between"><h1>미국 주식 ${buildingRows.length}종목</h1><span>${fmt(stockClose.date)} 종가</span></div>
 <div class="lampFilters">${closeCounts.map((n,i)=>`<button type="button" class="${lamps[i]}" data-lamp-filter="${lamps[i]}" aria-pressed="false">${mark(75+10*i)}<strong>${n}<small>개</small></strong><span>${['80점 미만','80점대','90점 이상'][i]}</span></button>`).join('')}</div>
 ${riskNotice('종목 순위는 매수 추천이 아니에요','눌림 점수가 높아도 주가는 더 떨어질 수 있어요.')}
 <a class="stockHistoryLink" href="#signals/records">${ic('graph')} 초록불 이후 수익률 <span>4주 ~ 1년</span>${ic('right')}</a>
 </section>
 <div class="reasonIntro between"><h2>왜 눌렸을까요?</h2><button id="causeInfo">이름표 기준 ${ic('info')}</button></div>
 ${reasonsPanel()}
 <button id="labelSet" data-cause="labels" type="button" aria-pressed="false">80점 이상 · 이름표 ${causeCount()}개 모아 보기</button>
 </div>
 <section class="box listing" id="listing" aria-label="종목 찾기">
 <div class="stockSearch"><label class="inputLine">${ic('search')}<input id="buildingSearch" type="search" autocomplete="off" aria-label="종목 검색" placeholder="종목명 또는 티커 검색"></label>
 <button id="watchOnly" aria-label="관심 종목만 보기" aria-pressed="false">${ic('star')} 관심</button></div>
 <div class="browseTools between">
 <div id="headList" aria-live="polite" aria-atomic="true"></div>
 <div class="viewSwitch" role="group" aria-label="종목 표시 방식">
 <button type="button" data-stock-view="list" aria-label="목록 보기">${ic('list')}목록</button>
 <button type="button" data-stock-view="building" aria-label="빌딩 보기">${ic('block')}빌딩</button></div></div>
 <div id="stockRows"></div><button class="soft wide" id="more" hidden>더 보기</button>
 <p class="listGuide">80점부터 이름표가 붙어요. 초록불은 90점 이상으로, 평소보다 깊게 눌렸다는 뜻이에요.</p></section></div>`;
 $('#causeInfo').onclick=reasonGuide;
 const search=$('#buildingSearch');search.value=bQuery;
 const refresh=()=>{
  currentFloor='all';limit=pageSize;stockList();
  const panel=$('#listing');
  if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'});
 };
 search.oninput=()=>{bQuery=search.value;refresh()};
 $('#watchOnly').onclick=()=>{onlyStars=!onlyStars;refresh()};
 $$('[data-lamp-filter]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.lampFilter;
  stockLamp=stockLamp===k?'all':k;
  if(stockLamp==='red')causeFilter='';
  refresh();
 });
 $$('[data-cause]').forEach(b=>b.onclick=()=>{
  causeFilter=causeFilter===b.dataset.cause?'':b.dataset.cause;
  if(stockLamp==='red')stockLamp='all';
  refresh();
 });
 $$('[data-stock-view]').forEach(b=>b.onclick=()=>{
  if(stockMode===b.dataset.stockView)return;
  stockMode=b.dataset.stockView;refresh();
  if(stockMode==='building'&&matchMedia('(max-width:760px)').matches){
   $('#listing').scrollIntoView({block:'start',behavior:Living.enabled()?'smooth':'instant'});
  }
 });
 $('#more').onclick=()=>{limit+=30;stockList()};
 stockList();
}
function filteredStocks(rows,term,floor,cause,favorites){
 return match(term,rows).filter(s=>{
  const inGroup=floor==='all'||(floor==='stars'&&favorites.includes(s[0]))||floor===floorOf(s[3])||floor===lamps[kind(s[3])];
  return inGroup&&(!cause||(cause==='labels'?!!s[6]:s[6]?.t===cause));
 });
}
function stockRow([t,name,en,n,sector,type,w]){
 const floor=floorMap[floorOf(n)][0];
 return `<div class="stockItem"><button class="stockBtn" data-stock="${esc(t)}" aria-label="${esc(t+' '+name+' '+floor+' '+names[kind(n)]+' '+n.toFixed(1)+'점'+(w?' '+byCause[w.t].title:''))}">
 <div class="assetName"><b>${esc(name)}</b><small>${esc(t)} · ${esc(sector)}</small></div><span class="assetFloor">${floor}</span>
 <span class="assetResult">${badgeHtml(w)}${mark(n,n.toFixed(1)+'점')}</span></button>${star(t)}</div>`;
}
function floorDisplay(pool){
 const floors=floorMap.map(()=>[]);
 for(const stock of pool)floors[floorOf(stock[3])].push(stock[0]);
 const levels=floors.map((tickers,i)=>{
  const [name,min]=floorMap[i],n=tickers.length;
  const range=i===0?'20점 미만':i===8?'90점 이상':min+'점대';
  const preview=tickers.slice(0,3).map(esc).join(' · ');
  return `<button class="levelRoom ${lamps[kind(min)]}" data-level="${i}" ${n?'':'disabled'}>
    <strong>${name}</strong><span class="levelCaption"><b>${range}</b>${n?`<small>${preview}${n>3?' …':''}</small>`:''}</span>
    <span class="levelCount">${n?n+'개':'빈방'}</span></button>`;
 });
 return `<div class="stockTower"><div class="towerRoof"><div><h2>종목 빌딩</h2><p>아래층일수록 더 깊게 눌렸어요.</p></div>${mascot('stock')}</div>
 <div class="towerSky">${levels.slice(0,5).join('')}</div><div class="towerSoil">${levels.slice(5).join('')}</div></div>`;
}
function stockList(drillDown=false){
 const tower=stockMode==='building';
 const filtered=filteredStocks(buildingRows,bQuery,stockLamp,causeFilter,saved);
 const pool=filtered.filter(s=>(!onlyStars||saved.includes(s[0]))&&(currentFloor==='all'||floorOf(s[3])===currentFloor));
 const selected=[Number.isInteger(currentFloor)?floorMap[currentFloor][0]:'',
   stockLamp==='all'?'':names[lamps.indexOf(stockLamp)],causeFilter==='labels'?'이름표 전체':byCause[causeFilter]?.title,
   onlyStars?'관심':''].filter(Boolean);
 // Keep old links and browser navigation useful without putting search text in shared URLs.
 stockTabHref=stockRoute({tower,lamp:stockLamp,reason:causeFilter,stars:onlyStars,floor:currentFloor});
 if(drillDown)history.pushState({term:bQuery},'',stockTabHref);
 else if(location.hash!==stockTabHref||history.state?.term!==bQuery)history.replaceState({term:bQuery},'',stockTabHref);
 $('[data-signal-tab="stocks"]').setAttribute('href',stockTabHref);
 $$('[data-cause]').forEach(b=>b.setAttribute('aria-pressed',String(causeFilter===b.dataset.cause)));
 $$('[data-lamp-filter]').forEach(b=>b.setAttribute('aria-pressed',String(stockLamp===b.dataset.lampFilter)));
 $$('[data-stock-view]').forEach(b=>b.setAttribute('aria-pressed',String(stockMode===b.dataset.stockView)));
 $('#watchOnly').setAttribute('aria-pressed',String(onlyStars));
 $('#headList').innerHTML=`<span>${selected.length?selected.join(' · ')+' · ':bQuery?'검색 결과 ':''}<b>${pool.length}종목</b></span>${selected.length?`<button id="resetFilters" aria-label="필터 해제">${ic('close')}</button>`:''}`;
 const reset=clear=>{
  currentFloor='all';stockLamp='all';onlyStars=false;causeFilter='';limit=pageSize;
  if(clear){bQuery='';$('#buildingSearch').value=''}
  stockList();
 };
 if($('#resetFilters'))$('#resetFilters').onclick=()=>reset(false);
 const noGreen=stockLamp==='green'&&!closeCounts[2],noSaved=onlyStars&&!saved.length;
 const none=noGreen?'초록불이 켜진 종목이 없어요':noSaved?'아직 관심 종목이 없어요':'맞는 종목이 없어요';
 const note=noGreen?'이날은 90점 이상인 종목이 없어요.':noSaved?'종목 옆 별을 눌러 저장해 보세요.':'검색어나 조건을 바꿔 보세요.';
 const rows=$('#stockRows');
 rows.innerHTML=pool.length?(tower?floorDisplay(pool):pool.slice(0,limit).map(stockRow).join('')):
   `<div class="empty">${mascot('stock')}<div><h3>${none}</h3><p>${note}</p></div><button class="soft" id="clearstock">전체 종목 보기</button></div>`;
 if($('#clearstock'))$('#clearstock').onclick=()=>reset(true);
 $$('[data-level]:not(:disabled)',rows).forEach(b=>b.onclick=()=>{
  currentFloor=+b.dataset.level;stockMode='list';limit=pageSize;
  stockList(true);
  if(matchMedia('(max-width:760px)').matches||$('#listing').getBoundingClientRect().top<0)$('#listing').scrollIntoView({block:'start'});
  $('.stockBtn',rows)?.focus({preventScroll:true});
 });
 $('#more').hidden=tower||pool.length<=limit;
}
async function stockDetail(t,editingDate=false){
 if(!closeMap.has(t)){
   if(stockMap.has(t))show(esc(stockMap.get(t)[1]),'<p>이번 종목 목록에는 없는 과거 기록입니다.</p>');
   return;
 }
 const [_,name,en,,sector,type]=stockClose.listings.get(t),{score,why}=closeMap.get(t);
 const snapshot=stockSummary(t,score,sector,type,why);
 const origin=$('#issued')?'<p class="originNote">아래 점수와 이름표는 최근 종가 기준이에요. 매수일을 선택하면 그때까지 나온 주간 신호를 볼 수 있어요.</p>':'';
 show(esc(name),origin+snapshot+`<div class="loader">과거 기록을 확인하고 있어요.</div>`,'stockModal');modal.dataset.stock=t;
 if(!stockMap.has(t)){$('.loader',modal).textContent='복기 자료에 없는 종목입니다.';return}
 let q;try{q=await detail(t)}catch(e){if(modal.open&&modal.dataset.stock===t&&$('.loader',modal))$('.loader',modal).textContent=e.message;return}
 if(!modal.open||modal.dataset.stock!==t||!modal.classList.contains('stockModal')||!$('.loader',modal))return;
 const a=q.s.slice(-52),defaultDate=formStock===t&&available(q).includes(formDay)?formDay:'';
 $('.loader',modal).outerHTML=stockReviewForm(t,defaultDate)+`<div class="between historyTop"><h3>최근 1년 주간 신호</h3><small>${fmt(today)}까지</small></div>
 <svg class="weekly" viewBox="0 0 502 99" role="img" aria-label="주간 눌림 점수 추이"><path stroke="#10b08a" stroke-width="2" stroke-dasharray="4 4" d="M0 10h461"/><text x="468" y="16" fill="currentColor" font-size="14">90점</text>
 <path stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="2.5" d="${pathOf(a,460,96,100,0)}"/></svg>
 <p class="meta">연간 변동성 ${q.vol??'—'}% · S&amp;P 500 대비 베타 ${q.b??'—'} <small>최근 3년 주간 기준</small></p>
 <section class="events"><h3>일간 초록불 ${q.e.length}건</h3><div id="periods" class="filters">${[20,60,120,250].map((n,i)=>`<button class="soft" data-h="${i}">${n}일</button>`).join('')}</div><div id="eventRows"></div></section>`;

 function stats(i){
  $$('[data-h]').forEach(b=>b.setAttribute('aria-pressed',String(i===+b.dataset.h)));
  const subset=q.e.filter(e=>e[2+i]&&Number.isFinite(e[2+i][0])),n=subset.length;
  const items=subset.map(e=>e[2+i]);
  let out=n?`<div class="metrics">${statBox('평균 등락률',percent(items.reduce((a,b)=>a+b[0],0)/n),'') }${statBox('상승 비율',(100*items.filter(s=>s[0]>0).length/n).toFixed(1)+'%','') }${statBox('10% 이상 하락',items.filter(s=>s[1]<=-10).length+' / '+n,'기간 중 종가')}</div>`:'<p class="empty">이 기간을 채운 과거 사례가 없어요.</p>';
  if(n)out+=`<p class="meta">${[20,60,120,250][i]}거래일을 채운 ${n}건 기준. ${n<5?'표본이 적어 해석에 주의하세요.':''}</p>
   <details><summary>날짜별 기록</summary><table><thead><tr><th>신호일</th><th>등락률</th><th>추가 하락</th></tr></thead><tbody>${[...subset].reverse().map(e=>`<tr><td>${e[0]}</td><td class="${pnl(e[2+i][0])}">${percent(e[2+i][0])}</td><td>${percent(e[2+i][1])}</td></tr>`).join('')}</tbody></table></details>`;
  $('#eventRows').innerHTML=out+'<p class="caption">일간 기록에서 처음 90점에 도달한 뒤 60점 미만으로 내려가야 다음 신호를 셉니다. 복기 화면의 주간 점수와 다를 수 있어요.</p>'
 }
 $$('[data-h]').forEach(b=>b.onclick=()=>stats(+b.dataset.h));stats(2);
 bindIssue(t);
 if(editingDate){
  const field=$('#stockDay',modal);
  field.focus({preventScroll:true});
  $('#stockReview',modal).scrollIntoView({block:'nearest'});
 }
}
