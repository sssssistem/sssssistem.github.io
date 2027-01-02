'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const view=$('#view'), modal=$('#modal'), ic=k=>`<svg class="ic" aria-hidden="true"><use href="#ic-${k}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cut=d=>d.slice(5).replace('-','.'), fmt=d=>d.replaceAll('-','.'), day=d=>+d.slice(5,7)+'월 '+ +d.slice(8,10)+'일', clean=n=>n.toLocaleString('en-US');
const percent=(x,p=1)=>{
 if(!Number.isFinite(x))return '—';
 const sign=x>0?'+':x<0?'-':'',v=Math.abs(x);
 if(p===1&&v>0&&v<.05)return sign+(v<.005?'<0.01':v.toFixed(2))+'%';
 return sign+v.toFixed(p)+'%';
};
const pnl=x=>x>0?'gain':x<0?'loss':'';
const kind=n=>n>=90?2:n>=80?1:0, lamps=['red','gold','green'], names=['빨간불','노란불','초록불'];
const mark=(n,word=names[kind(n)])=>`<span class="light ${lamps[kind(n)]}"><i></i>${word}</span>`;
const mascot=(k,cls='')=>`<img class="mascot ${cls}" alt="" src="assets/c_${k}.webp" draggable="false">`;
const pages=[['home','house','홈','홈'],['signals','light','바닥 신호등','신호등'],['office','office','운용','운용'],['strategy','stack','전략','전략'],['settings','settings','설정','설정']];
let data, stockMap, today, nowPage, lastDate, activeMarket=0, chosenDate, visitId=0, toastTimer, saved=[];
try{saved=JSON.parse(localStorage.getItem('st-watch-v1')||'[]');saved=Array.isArray(saved)?saved.filter(x=>typeof x==="string"&&/^[A-Z0-9.-]+$/.test(x)):[]}catch{}
const cache=new Map();
async function detail(t){
 if(!stockMap.has(t))throw Error('종목을 확인해 주세요.');
 const id=data.buckets[t];
 if(!cache.has(id))cache.set(id,fetch('assets/st/history/'+id+'.json').then(r=>{
   if(!r.ok)throw Error('종목 기록을 불러오지 못했습니다.');return r.json()
 }).catch(e=>{cache.delete(id);throw e}));
 const row=(await cache.get(id))[t];if(!row)throw Error('종목 기록이 없습니다.');return row;
}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),3100)}
function show(title,html,style=''){
 modal.className=style;
 $('.dialogBody').innerHTML=`<div class="dialogTitle"><h2 id="modal-title">${title}</h2><button autofocus class="circle" data-do="close" aria-label="닫기">${ic('close')}</button></div>${html}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function indexDates(){return data.market.map(m=>m.ticker+' '+fmt(m.history.at(-1)[0])).join(' · ')}
function guide(){
 show('신호를 읽는 법',`<div class="guide">
 <div class="guideLead">${mascot('index')}<div><b>초록불은 평소보다 가격이 많이 눌렸다는 표시예요.</b><p>90점이 상승 확률 90%를 뜻하지 않아요. 초록불은 매수 추천이 아니며 이후에도 가격이 더 떨어질 수 있어요.</p></div></div>
 <div class="legend">${mark(10,'80점 미만')}${mark(85,'80점대')}${mark(91,'90점 이상')}</div>
 <h3>무엇을 살펴보면 좋을까요?</h3><p>관심 종목을 찾을 때는 눌림 점수, 하락이 멈췄는지 살펴볼 때는 실제 가격 흐름을 따로 보세요. 빨간불만으로 주가 하락을 예상할 수도 없어요.</p><h3>어느 날짜의 기록인가요?</h3><p>종목 신호등의 점수와 이름표는 미국 거래일 ${fmt(stockClose.date)} 종가 기준이에요. 지수별 최근 종가는 ${indexDates()}입니다. 종목별 주간 기록과 매수일 복기는 ${fmt(today)}까지의 고정 기록이에요. 과거 신호와 최근 이름표의 기준일을 구분해 주세요.</p><h3>이름표는 언제 붙나요?</h3><p>개별 종목이 80점 이상이면 최근 60거래일 하락의 시장·업종·종목 몫을 살펴봐요. 60거래일 하락폭이 5% 미만이면 오래 눌림으로 표시해요. 초록불은 그대로 90점부터예요.</p>
 <h3>빌딩은 어떻게 보나요?</h3><p>종목 신호등에서 빌딩을 누르면 점수대별로 모아 볼 수 있어요. 지하로 내려갈수록 눌림 점수가 높아요. 층을 누르면 그 층의 종목이 보여요.</p>
 <h3>매수일 기록은 어떻게 계산하나요?</h3><p>선택일 종가까지 확인된 가장 최근 주간 점수를 씁니다. 주중에는 직전 주 점수일 수 있어요. 거래일 종가부터 관측 마지막 날까지 조정 종가의 변화를 계산합니다. 신호일과 수익률 시작일을 구분해 보세요.</p>
 <p>493종목은 일봉, 17종목은 주간 종가가 있는 날에만 조회할 수 있어요. 날짜는 종목마다 다릅니다. 추가 하락은 시작 종가와 이후 최저 종가를 비교하고, SPY와 같은 기간의 등락률을 비교합니다. 실제 체결가·세금·환율·비용은 반영하지 않습니다.</p>
 <h3>자료 출처</h3><p>시스템 트레이딩 공개 신호와 모의 운용 장부, 프로젝트의 조정 종가 자료를 사용했습니다. ETF 장기 비교는 프로젝트의 점수대별 성과표, 개별 종목 비교는 주간 점수와 종가를 이용합니다. 현재 추적 종목으로 과거를 집계해 당시 구성 종목과 차이가 날 수 있습니다.</p>
 <p>관심 종목은 이 브라우저에만 저장합니다. 이미지와 링크에는 선택한 종목과 날짜가 담깁니다. 링크를 받은 사람도 선택한 기록을 볼 수 있습니다.</p></div>`);
}
const at=(a,x)=>{let lo=0,hi=a.length;while(lo<hi){const mid=(lo+hi)>>1;if(a[mid]<=x)lo=mid+1;else hi=mid}return lo-1};
function pathOf(arr,w,h,top,bottom){
 return arr.map((v,i)=>(i?'L':'M')+(i/(arr.length-1||1)*w).toFixed(2)+' '+((top-v)/(top-bottom||1)*h).toFixed(2)).join('');
}
function saveToggle(t){
 saved=saved.includes(t)?saved.filter(v=>v!==t):[...saved,t];let a=saved.includes(t);
 try{localStorage.setItem('st-watch-v1',JSON.stringify(saved));toast(a?'관심 종목에 저장했어요.':'관심 종목에서 뺐어요.')}catch{toast('현재 화면에서만 저장됩니다.')}
 $$('[data-star="'+t+'"]').forEach(x=>{x.setAttribute('aria-pressed',String(a));x.classList.toggle('saved',a)});
 if(nowPage==='signals'&&$('#stockRows'))stockList()
}
function star(t){return `<button class="circle star ${saved.includes(t)?'saved':''}" aria-pressed="${saved.includes(t)}" aria-label="${esc(t)} 관심 종목" data-star="${esc(t)}">${ic('star')}</button>`}
function setTheme(){
 const dark=document.documentElement.hasAttribute('data-night');
 $('#theme').innerHTML=ic(dark?'sun':'moon');
 $('#theme').setAttribute('aria-label',dark?'밝은 화면':'어두운 화면');
 $('meta[name=theme-color]').content=dark?'#0f1b2d':'#f5f7fb';
}
function normalize(t){return String(t||'').toLowerCase().replace(/[\s.,_-]/g,'')}
function match(q,stock=data.stock){
 const v=normalize(q);if(!v)return stock;
 return stock.filter(a=>a.slice(0,3).some(k=>normalize(k).includes(v))).sort((a,b)=>Number(normalize(b[0])===v)-Number(normalize(a[0])===v)||Number(normalize(b[0]).startsWith(v))-Number(normalize(a[0]).startsWith(v)));
}
function go(href){
 if(location.hash===href)route();else location.hash=href;
}
let marketTabHref='#signals',stockTabHref='#signals/stocks';
function signalTabs(stocks){
 return `<div class="signalTabs" role="navigation" aria-label="신호등 종류">
 <a href="${marketTabHref}" data-signal-tab="market"${stocks?'':' aria-current="page"'}>${mascot('index')}시장 신호등</a>
 <a href="${stockTabHref}" data-signal-tab="stocks"${stocks?' aria-current="page"':''}>${mascot('stock')}종목 신호등</a>
 </div>`;
}
function heroMarkup(){
 return `<section id="hero" class="crossing" aria-label="바닥 신호등">
 <div class="crossInfo">
 <div class="marketTools">
 <div class="marketSwitch" role="group" aria-label="지수 선택">${data.market.map((x,i)=>`<button data-market="${i}" aria-pressed="${i===activeMarket}">${x.ticker}</button>`).join('')}</div>
 <button id="chooseDay" aria-label="신호등 날짜 선택">${ic('calendar')}<span></span></button>
 </div>
 <div class="marketRead" aria-live="polite"><div class="marketName"><span id="asset"></span><span id="headline"></span></div>
 <h1 id="when"></h1>
 <div class="ruler"><span>눌림 점수</span><b id="points"></b></div>
 <div class="scoreTrack" aria-hidden="true"><div class="trackBase"><div id="scoreInk"></div><i id="pointer"></i></div>
 <div class="ticks"><span>0</span><span>80</span><span>90</span><span>100</span></div></div>
 ${signalRisk()}</div>
 <div class="sceneActions"><button id="replay">${ic('clock')}<span></span></button><button id="explain" data-do="help">신호 기준 ${ic('info')}</button></div>
 </div>
 <div class="district"><div class="diorama">
 <img class="avenue" src="assets/st/art/avenue.webp" width="1536" height="1024" fetchpriority="high" alt="서울 야경과 상점 앞 횡단보도에 모인 직원들" draggable="false">
 <canvas class="traffic" aria-hidden="true" width="1536" height="336"></canvas>
 <div class="lens" aria-hidden="true"></div>
 <div class="balloon" role="status" id="speech"></div>
 ${crosswalkCrew()}
 </div></div>
 </section><aside id="replayBreadth" class="box" aria-live="polite" hidden></aside>`;
}
function drawMarket(keepSection=false){
 const m=data.market[activeMarket];
 const [dt,n]=m.history.find(r=>r[0]===chosenDate)||m.history.at(-1);
 chosenDate=dt;
 const k=kind(n),past=dt!==m.history.at(-1)[0],hero=$('#hero');
 hero.dataset.lamp=lamps[k];
 Living.wake();
 $$('[data-market]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.market===activeMarket)));
 $('#chooseDay span').textContent=fmt(dt);
 $('#chooseDay').setAttribute('aria-label',fmt(dt)+' 기준일 바꾸기');
 $('#asset').textContent=activeMarket?'미국 반도체':'나스닥 100';
 $('#headline').textContent=names[k];
 $('#when').textContent=['크게 눌리진 않았어요','눌림이 큰 편이에요','평소보다 깊게 눌렸어요'][k];
 $('#points').innerHTML=n.toFixed(1)+'<small>점</small>';
 hero.style.setProperty('--reading',n+'%');
 const speech=$('#speech');
 const greeting=['초록불은 깊은 눌림을 뜻해요','80점대는 노란불이에요','90점이 오를 확률 90%는 아니에요'][k];
 speech.textContent=greeting;
 const previous=m.history[m.history.findIndex(v=>v[0]===dt)-1];
 const remarks=[
   ['빨간불은 80점 미만이에요','80점부터 노란불이에요','90점부터 초록불이에요'][k],
   previous?'직전 점수는 '+previous[1].toFixed(1)+'점이었어요':'과거 가격과 비교한 점수예요',
   '초록불이 켜져도 더 내릴 수 있어요',
   '점수는 눌린 정도를 보여 줘요',
   '날짜를 눌러 지난 신호도 볼까요?',
   k===2?'반등을 보장하진 않아요':'초록불까지 '+(90-n).toFixed(1)+'점 남았어요'
 ];
 $$('.staff',hero).forEach((el,i)=>{
  el.onclick=()=>{
   speech.textContent=speech.textContent===remarks[i]?greeting:remarks[i];
   if(Living.enabled()){
    $('img',el).animate([{transform:'translateY(0)'},{transform:'translateY(-13%) rotate('+((i%2?1:-1)*6)+'deg)',offset:.38},{transform:'translateY(0)'}],{duration:480,easing:'ease-out'});
   }
  };
 });
 // Replay the most recent weekly close with both a green index and the stock snapshot.
 const lastGreen=lastWeeklyGreen(m,data.breadth);
 const target=past?'#signals/'+m.ticker+'/'+dt:activeMarket?'#signals/'+m.ticker:'#signals';
 marketTabHref=target;
 $('[data-signal-tab="market"]').setAttribute('href',target);
 if(!keepSection&&(location.hash||past||activeMarket)&&location.hash!==target)history.replaceState(null,'',target);
 $('#replay').hidden=!past&&!lastGreen;
 $('#replay span').textContent=past?'최근 종가로 돌아가기':'주간 초록불 보기';
 $('#replay').onclick=()=>{chosenDate=past?m.history.at(-1)[0]:lastGreen[0];drawMarket()};
 marketEvidence(m.ticker);
 const replay=$('#replayBreadth');
 replay.hidden=!past;
 if(past){
  const [week,red,gold,green]=data.breadth[at(data.breadth.map(r=>r[0]),dt)];
  replay.innerHTML=`<div><strong>${fmt(week)} 주간 종목 신호</strong><p class="meta">${dt>today?"주간 기록은 "+fmt(today)+"까지예요.":"선택한 날까지 나온 마지막 주간 기록이에요."}</p></div>
   <div class="replayCounts">${mark(95,'초록불 '+green+'개')}${mark(85,'노란불 '+gold+'개')}</div>
   ${green?`<a class="soft" href="#signals/records/${week}/4">${day(week)} 전체 기록 보기</a>`:''}<button class="soft" id="useReplay">${day(dt)}을 매수일로 입력</button>`;
  $('#useReplay').hidden=dt>today;
  $('#useReplay').onclick=()=>{
   const field=$('#buydate');field.value=dt;field.dispatchEvent(new Event('change'));
   $('.issue').scrollIntoView({block:'center'});toast(day(dt)+'을 매수일로 입력했어요.');
  };
 }
}
function timeMachine(){
 let m=data.market[activeMarket],ds=m.history.map(d=>d[0]),v=m.history.map(d=>d[1]),index=ds.indexOf(chosenDate);
 const curve=pathOf(v,500,134,100,0);
 show('바닥 신호등 다시 보기',`<div class="timeline">
 <div class="between"><b>${m.ticker} · 미국장 종가</b><input type="date" id="mhDate" aria-label="시장 기준일" value="${chosenDate}" min="${ds[0]}" max="${ds.at(-1)}"></div>
 <div id="pastStatus"></div>
 <div class="plot"><svg viewBox="0 0 500 134" preserveAspectRatio="none"><rect width="500" height="13.4" fill="#0bc786" opacity=".13"/><path d="M0 13.4H500" stroke="#05a583" stroke-dasharray="4 4"/><path d="${curve}" stroke="#6088d5" stroke-width="2" fill="none"/><path id="probe" stroke="currentColor" opacity=".5" d="M0 0v134"/><circle id="focuspt" cx="0" cy="0" r="6" fill="currentColor"/></svg></div>
 <input class="slide" id="daySlider" type="range" min="0" max="${ds.length-1}" value="${index}" aria-label="거래일 이동"><div class="between meta"><span>${fmt(ds[0])}</span><span>${fmt(ds.at(-1))}</span></div><div class="between goDays"><button id="prev" class="soft">전 거래일</button><button class="soft" id="next">다음 거래일</button></div>
 <p class="meta" id="msgDay"></p><button class="primary wide" id="dayGo">이날의 신호등 보기</button></div>`);
 const update=i=>{
  index=Math.min(Math.max(0,i),ds.length-1);
  $('#mhDate').value=ds[index];$('#daySlider').value=index;
  $('#prev').disabled=index===0;$('#next').disabled=index===ds.length-1;
  $('#pastStatus').innerHTML=mark(v[index])+' <strong>'+v[index].toFixed(1)+'점</strong>';
  $('#probe').setAttribute('transform','translate('+index*500/(ds.length-1)+' 0)');
  $('#focuspt').setAttribute('cx',index*500/(ds.length-1));$('#focuspt').setAttribute('cy',(100-v[index])*1.34);
  $('#msgDay').textContent='';};
 $('#prev').onclick=()=>update(index-1);$('#next').onclick=()=>update(index+1);
 $('#daySlider').oninput=e=>update(+e.target.value);
 $('#mhDate').onchange=e=>{let v=e.target.value;if(!v)return;update(at(ds,v));if(v!==ds[index])$('#msgDay').textContent='기록에 없는 날짜여서 가장 가까운 이전 거래일로 표시했어요.'};
 $('#dayGo').onclick=()=>{chosenDate=ds[index];modal.close();drawMarket()};update(index);
}
function signalPage(section,week,term){
 const counts=closeCounts;
 view.innerHTML=signalTabs(false)+heroMarkup()+`<div class="studies">
 <section class="box marketStudy" id="marketStudy" aria-live="polite"></section>
 <section class="box streetCounts" aria-label="최근 미국 종목 신호">
 <div class="readHead"><h2>미국 주식 ${stockClose.stocks.length}종목</h2><span>${fmt(stockClose.date)} 종가</span></div>
 <div class="stockLights">${counts.map((n,i)=>`<button data-fl="${i}" class="${lamps[i]}"><span>${mark(i*10+75)}</span><strong>${n}<small>개</small></strong><small>${['80점 미만','80점대','90점 이상'][i]}</small></button>`).join('')}</div>
 ${reasonsPanel(true)}
 <div class="openBuilding"><span>${mascot('stock')}<b>${counts[2]?'초록불이 켜진 종목을 살펴보세요.':'이날은 초록불이 없었어요.'}</b></span><a href="#signals/stocks">전체 종목 보기</a></div>
 </section></div>`+comparePanel()+issueBox();
 drawMarket(section==='records'||section==='lookup');
 mountCrosswalk($('#hero'),Living);
 $('#chooseDay').onclick=timeMachine;
 $$('[data-market]').forEach(b=>b.onclick=()=>{const latest=chosenDate===data.market[activeMarket].history.at(-1)[0];activeMarket=+b.dataset.market;
   if(latest)chosenDate=data.market[activeMarket].history.at(-1)[0];drawMarket()});
 $$('[data-fl]').forEach(b=>b.onclick=()=>go('#signals/stocks/'+lamps[+b.dataset.fl]));
 bindIssue();
 const dated=section==='records'&&data.breadth.some(r=>r[0]===week&&r[3]);
 if(section==='records'&&!dated){reviewMode='total';reviewWeek=''}
 const ready=bindReview(dated?week:'',term||4);
 if(section==='records'||section==='lookup'){
  const target=$(section==='records'?'#weekPanel':'.issue');
  ready.then(()=>{if(target.isConnected)target.scrollIntoView({block:section==='records'?'start':'center'})});
 }
}
