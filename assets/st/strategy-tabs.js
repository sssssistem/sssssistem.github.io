'use strict';
// Hashes remain shareable. Only changing the employee mounts a new scene.
const StrategyTabs=(()=>{
 const types={tide:'매매 기록',five:'주문표',bitgak:'월별 기록',alpha:'매매 기록',accum:'적립 기록'};
 const detailBox=content=>`<section class="strategyNotes box shelf">${content}</section>`;
 const notice=t=>riskNotice(t.key==='five'?'모의 주문은 매수 추천이 아니에요':'매수 추천이 아니에요',t.risk);
 const team=key=>teams.find(t=>t.key===key)||teams[0];
 const path=(key,tab)=>navTeam(key,tab==='status'?'':tab);
 const money=n=>Number.isFinite(n)?'$'+n.toFixed(2):'—';
 const num=(n,d=1)=>Number.isFinite(n)?pct(n,d):'—';
 const dateLabel=s=>typeof s==='string'?esc(fmt(s)):'—';

 function mount(key,section){
   const t=team(key),idx=teams.indexOf(t);
   const links=[['status','운용 현황'],['trades',types[t.key]],['logic','운용 원리'],['test','과거 시험']];
   const jump=t.key==='tide'?'':`<a class="recordJump" href="${path(t.key,'trades')}">${ic('list')} ${types[t.key]} 전체 보기 ${ic('right')}</a>`;
   view.innerHTML=`${shiftHeading(t)}
    <div class="strategyTabs" data-team="${t.key}" role="tablist" aria-label="${t.name} 세부 정보">
     ${links.map(([id,title])=>`<a href="${path(t.key,id)}" role="tab" id="book-${id}" aria-controls="pane-${id}" data-section="${id}">${title}</a>`).join('')}
    </div>
    ${links.map(([id])=>`<section role="tabpanel" aria-labelledby="book-${id}" class="strategyPane" tabindex="0" id="pane-${id}" hidden></section>`).join('')}
    <div class="returnOffice"><a href="#office">${ic('office')} 근무표 보기</a><a href="#office/performance">조합 성과 보기</a></div>`;
   $('#pane-status').innerHTML=`<div class="strategyGrid"><div class="reportCol">
     ${[tideView,fiveView,slopeView,alphaView,accumView][idx]()}
   </div><div class="strategyAside">${detailBox(workLog(t)+jump)}</div></div>`;
   const bar=$('.strategyTabs');
   $('#pickTeam').onclick=()=>chooser(t.key,bar.dataset.active==='status'?'':bar.dataset.active);
   bar.onkeydown=e=>{
     const tabs=$$('[role=tab]',bar),i=tabs.indexOf(e.target);
     if(i<0||e.altKey||e.ctrlKey||e.metaKey)return;
     const n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1,' ':i}[e.key];
     if(n===undefined)return;
     e.preventDefault();
     const link=tabs[(n+tabs.length)%tabs.length];
     link.focus({preventScroll:true});
     if(link.getAttribute('aria-selected')!=='true')link.click();
   };
   if(t.key==='tide')bindPort();else bindField(t);
   if(t.key==='alpha'||t.key==='tide')bindPerformance();
   if(t.key==='bitgak')bindMonths();
   select(t.key,section);
 }

 function select(key,section){
   const bar=$('.strategyTabs',view),t=team(key);
   if(!bar||bar.dataset.team!==t.key)return false;
   const tabs=$$('[role=tab]',bar);
   const active=tabs.find(a=>a.dataset.section===section)||tabs[0];
   const id=active.dataset.section,panel=$('#'+active.getAttribute('aria-controls'));
   const prev=bar.dataset.active;
   const moveFocus=prev&&(bar.contains(document.activeElement)||document.activeElement.closest('.strategyPane'));
   const top=$('.fieldHeading',view).getBoundingClientRect().bottom;
   if(!panel.hasChildNodes())fill(panel,t,id);
   if(t.key==='five'&&id==='trades')refreshOrders(panel);
   for(const a of tabs){
     const selected=a===active;
     a.setAttribute('aria-selected',String(selected));
     a.tabIndex=selected?0:-1;
     $('#'+a.getAttribute('aria-controls')).hidden=!selected;
   }
   bar.dataset.active=id;
   $$('[data-crew]',view).forEach(a=>a.href=path(a.dataset.crew,id));
   document.title=t.name+' '+active.textContent+' · 시스템 트레이딩';
   if(moveFocus)active.focus({preventScroll:true});
   if(prev&&top<0)window.scrollTo(0,0);
   return true;
 }

 function fill(panel,t,id){
   panel.classList.add('recordContent');
   if(id==='logic'){
     const steps=t.rules.map(([n,d])=>`<dt>${n}</dt><dd>${d}</dd>`).join('');
     panel.innerHTML=detailBox(`<h3>${t.lead}</h3><dl class="howTo">${steps}</dl>`);
   }else if(id==='test'){
     panel.innerHTML=detailBox(testBox(t.key,t.test,t.caution))+(t.key==='alpha'?alphaComparison():'');
   }else if(t.key==='tide'){
     const host=document.createElement('div');
     panel.append(host);
     mountTideLog(host);
     tideLookup(host);
   }else if(t.key==='alpha')panel.innerHTML=alphaRecords();
   else if(t.key==='accum'){
     panel.innerHTML=detailBox(workLog(t,true))+detailBox(`<h3>종목별 배분</h3>
      <p class="since">${fmt(apr.d)} 기준 · ${apr.pit?'적립 중':'적립 대기'}</p>
      <table class="flowTable"><thead><tr><th>종목</th><th>매수 배분</th><th>계좌 비중</th></tr></thead>
      <tbody>${apr.mix.map(x=>`<tr><td>${esc(x.name||x.t)}</td><td>${fnum(x.w)}</td><td>${fnum(x.v)}</td></tr>`).join('')}</tbody></table>`);
   }else if(t.key==='bitgak')panel.innerHTML=detailBox(workLog(t,true));
   else if(t.key==='five')panel.innerHTML='<div class="orderSheet"></div>';
   panel.insertAdjacentHTML('beforeend',notice(t));
 }

 // The lookup is independent of the trade filter. Candidates never count as fills.
 function tideLookup(host){
   const box=document.createElement('details');
   box.className='lookupTide box';
   const markets={COIN:'코인',KQ:'코스닥',US:'나스닥',KS:'코스피'};
   const picks=['KQ','COIN'].map(key=>{
     const list=SIM.candidates[key]||[];
     return `<p><b>${markets[key]}</b> ${list.length?list.map((name,i)=>esc((i+1)+'. '+name)).join('  '):'공개된 후보 없음'}</p>`;
   });
   const funds=[['US','QLD · USD'],['KS','KODEX 레버리지']].map(([key,name])=>{
     const w=SIM.weights[key]?.w;
     return `<p><b>${markets[key]}</b> ${name} · 시장 내 비중 ${Number.isFinite(w)?fnum(w):'—'}</p>`;
   });
   box.innerHTML=`<summary>${ic('search')} 종목 찾기 · 보유와 후보 ${ic('right')}</summary>
    <div class="lookupBody">
     <input type="search" autocomplete="off" placeholder="종목명 또는 티커 검색" aria-label="TIDE 종목 검색">
     <div class="lookupResults" aria-live="polite"></div>
     <h3>매수 후보 순서</h3>${picks.join('')}
     <p>시장 비중이 0%면 후보에 있어도 매수하지 않아요.</p>
     <h3>지수 ETF</h3>${funds.join('')}
     <p>지수 비중은 개별 매매 건수에서 제외돼요. USD는 ETF 티커예요.</p>
    </div>`;
   host.prepend(box);
   const input=$('input',box),out=$('.lookupResults',box);
   const norm=s=>String(s||'').toUpperCase().replaceAll(' ','');
   input.oninput=()=>{
     const query=norm(input.value);
     if(!query){out.innerHTML='';return}
     const matches=[];
     for(const item of SIM.universe){
       if(!Array.isArray(item))continue;
       const [ticker,name,k]=item,alias=k==='US'?stockClose.listings.get(ticker)?.[1]:'';
       const terms=[ticker,name,alias].map(norm);
       const rank=terms.includes(query)?0:terms.some(s=>s.startsWith(query))?1:terms.some(s=>s.includes(query))?2:3;
       if(rank<3)matches.push({ticker,name,k,alias,rank});
     }
     out.innerHTML=matches.sort((a,b)=>a.rank-b.rank).slice(0,8).map(({ticker,name,k,alias})=>{
       const m=markets[k]||k;
       const hold=SIM.tideLog.open.find(r=>r.name===name&&!r.short);
       const pos=(SIM.candidates[k]||[]).indexOf(name);
       const status=hold?'보유 중':k==='US'||k==='KS'?'지수 ETF로 운용':pos>=0?'후보 '+(pos+1)+'순위':'보유·후보 기록 없음';
       return `<p><b>${esc(alias||name)} · ${esc(ticker)}</b><span>${esc(m)} · ${status}</span></p>`;
     }).join('')||'<p>일치하는 종목이 없어요.</p>';
   };
 }

 function comparisonChart(rows,first,second,log=false){
   const data=rows.filter(r=>Array.isArray(r)&&r[1]>0&&r[2]>0&&Number.isFinite(Date.parse(r[0])));
   if(data.length<2)return '<p>비교할 기록이 쌓이고 있어요.</p>';
   const scale=log?Math.log:v=>v,firstDay=Date.parse(data[0][0]),last=data.at(-1);
   const values=data.flatMap(r=>[scale(r[1]),scale(r[2])]);
   const min=Math.min(...values,scale(100)),max=Math.max(...values,scale(100));
   const y=v=>10+140*(max-scale(v))/(max-min||1);
   const x=d=>600*(Date.parse(d)-firstDay)/(Date.parse(last[0])-firstDay||1);
   const line=i=>data.map(r=>x(r[0]).toFixed(2)+','+y(r[i]).toFixed(2)).join(' ');
   const number=v=>Number(v).toLocaleString('ko-KR',{maximumFractionDigits:2});
   return `<figure class="historyComparison">
     <figcaption><span>${first} <b>${number(last[1])}</b></span><span>${second} <b>${number(last[2])}</b></span></figcaption>
     <svg viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label="${first}와 ${second} 추이 · 시작 100${log?' · 로그 눈금':''}">
      <path d="M0 ${y(100)}H600" stroke="#ffffff55" stroke-dasharray="5 6"/>
      <polyline points="${line(2)}" stroke="#a5d0ff" fill="none" stroke-dasharray="5 3" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
      <polyline points="${line(1)}" stroke="#ffda8b" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/>
     </svg>
     <div><span>${dateLabel(data[0][0])}</span><span>시작 100${log?' · 로그':''}</span><span>${dateLabel(last[0])}</span></div>
   </figure>`;
 }
 function alphaComparison(){
   const h=al.history,s=h.stat;
   if(!s)return '';
   return detailBox(`<h3>ALPHA와 TQQQ 보유 비교</h3>
    <p class="since">${dateLabel(s.since)}부터 · 주간 기록 · 위 시험과 기간이 달라요.</p>
    ${comparisonChart(h.curve||[],'ALPHA','TQQQ',true)}
    <table class="flowTable"><thead><tr><th>전략</th><th>연 수익률</th><th>최대 낙폭</th></tr></thead>
    <tbody><tr><td>ALPHA</td><td>${num(s.cagr)}</td><td>${num(s.mdd)}</td></tr>
    <tr><td>TQQQ 보유</td><td>${num(s.q_cagr)}</td><td>${num(s.q_mdd)}</td></tr></tbody></table>`);
 }
 function alphaRecords(){
   const fills=(al.history.fills||[]).slice(0,20);
   const history=fills.filter(r=>r.d<book.start),paper=fills.filter(r=>r.d>=book.start);
   const table=rows=>rows.length?`<table class="flowTable executionLog">
    <thead><tr><th>체결일</th><th>구분</th><th>체결가</th><th>전후 비중</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td>${dateLabel(r.d)}</td><td>${esc(r.kind)}</td><td>${money(r.c)}</td><td>${esc(r.wb)}% → ${esc(r.wa)}%</td></tr>`).join('')}</tbody></table>`:'<p>이 기간의 공개 체결 기록이 없어요.</p>';
   const calls=al.recent.slice().reverse().map(r=>`<tr><td>${dateLabel(r.d)}</td><td>${r.type==='buy'?'매수':'매도'}</td><td>${money(r.c)}</td></tr>`).join('');
   const dates=new Map(SIM.tide.map(r=>[r.date,r.value]));
   const shadow=al.shadow.map(r=>[r.date,r.value,dates.get(r.date)]);
   return detailBox(`<h3>TQQQ 모의 체결</h3>
    <p class="since">${dateLabel(al.asof)} 기준 · 종가에 신호를 확인하고 다음 거래일 시가에 체결해요.</p>
    ${metricRow([[al.est?'비중 추정':'보유 비중',fnum(al.pct)],['평균 단가',money(al.avg)],['모의 체결',paper.length+'건']])}
    ${table(paper)}
    <p class="fineprint">공개된 최근 20건 중 ${dateLabel(book.start)}부터의 모의 기록이에요.</p>
    ${history.length?`<details class="recordFold"><summary>이전 과거 시험 체결 ${history.length}건</summary>${table(history)}</details>`:''}
    <details class="recordFold"><summary>매수·매도 예고</summary>
    <p>예고일의 종가와 모의 체결 가격은 다를 수 있어요.</p>
    ${al.next?`<p>다음 미국장 시가 모의 ${al.next==='buy'?'매수':'매도'} 예정</p>`:''}
    ${calls?`<table class="flowTable"><thead><tr><th>예고일</th><th>구분</th><th>종가</th></tr></thead><tbody>${calls}</tbody></table>`:'<p>예고가 없어요.</p>'}</details>`)
   +detailBox(`<h3>TIDE에 ALPHA를 넣으면?</h3>
    <p class="since">나스닥에만 ALPHA를 적용한 별도 모의 기록이에요.</p>
    ${comparisonChart(shadow,'ALPHA 적용','기본 TIDE')}`);
 }

 // Keep the same US-session expiry rule as the standalone five.html sheet.
  function orderExpired(cd) {
    var OFF = ["2026-12-25", "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31", "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24"], HALF = ["2026-12-24", "2027-11-26"];
    var x = new Date(cd + "T12:00:00Z"), iso;
    do { x.setUTCDate(x.getUTCDate() + 1); iso = x.toISOString().slice(0, 10); } while (x.getUTCDay() % 6 === 0 || OFF.indexOf(iso) >= 0);
    var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date()).forEach(function (q) { p[q.type] = q.value; });
    return p.year + "-" + p.month + "-" + p.day + " " + p.hour + ":" + p.minute >= iso + (HALF.indexOf(iso) >= 0 ? " 13:00" : " 16:00");
  }

 function refreshOrders(panel){
   const host=$('.orderSheet',panel);
   const {date,usd,rows,updated,fee}=SIM.orders;
   const expired=orderExpired(date);
   if(expired||!Number.isFinite(usd)||usd<=0){
     host.innerHTML=detailBox(`<h3>새 모의 주문표를 기다리고 있어요</h3>
      <p>${dateLabel(date)} 종가 기준 주문표는 ${expired?'적용할 장이 끝났어요.':'수량 계산에 필요한 자료가 없어요.'} 이전 주문 가격과 수량은 숨겼어요.</p>`)+detailBox(workLog(teams[1]));
     return;
   }
   if($('input',host))return;
   host.innerHTML=detailBox(`<h3>다음 미국장 모의 주문표</h3>
    <p class="since">${dateLabel(date)} 종가 기준 · 수수료 ${esc(fee)}%</p>
    <label class="orderCapital"><b>모의 투자금 ($)</b><input aria-label="모의 투자금 달러" type="number" inputmode="decimal" min="0" step="any"></label>
    <p class="fineprint">모델 계좌 금액에 비례해 수량을 계산해요. 1주 미만은 0주로 표시해요. 모의 주문은 실제로 전송되지 않아요.</p>
    <div class="orderLines"></div>
    <details class="recordFold"><summary>모델 계좌의 보유 비중</summary>
     <div class="orderMix"></div><p class="fineprint">금액은 입력한 모의 투자금에 맞춘 종목별 보유액이에요. USD는 ETF 티커예요.</p>
    </details>
    <p class="fineprint">${esc(updated)} 갱신 · 실제 체결 여부와 수량은 다를 수 있어요.</p>`);
   const input=$('input',host);
   let saved;
   try{saved=localStorage.getItem('five_inv')}catch{}
   input.value=saved&&Number.isFinite(+saved)&&+saved>=0?saved:Math.round(usd);
   function update(){
     if(orderExpired(date)){refreshOrders(panel);return}
     const ratio=Math.max(0,input.valueAsNumber||0)/usd;
     $('.orderLines',host).innerHTML=rows.map(r=>{
       const lines=r.lines.map(o=>{
         const quantity=Number.isFinite(o.qty)?Math.floor(o.qty*ratio+1e-9):null;
         return `<tr><td>${o.side==='buy'?'매수':'매도'}</td><td>${esc(o.kind)}</td>
          <td>${Number.isSafeInteger(quantity)?quantity.toLocaleString('ko-KR')+'주':'—'}</td><td>${money(o.price)} ${esc(o.cond)}</td></tr>`;
       }).join('');
       return `<h4>${esc(r.ticker)} <small>${r.lines.length}건</small></h4>${lines?
         `<table class="flowTable"><thead><tr><th>구분</th><th>방식</th><th>수량</th><th>가격 조건</th></tr></thead><tbody>${lines}</tbody></table>`
         :`<p>${esc(r.note||'모의 주문이 없어요.')}</p>`}`;
     }).join('');
     $('.orderMix',host).innerHTML=`<table class="flowTable"><thead><tr><th>ETF</th><th>보유 비중</th><th>모의 금액</th></tr></thead><tbody>
     ${rows.map(r=>`<tr><td>${esc(r.ticker)}</td><td>${Number.isFinite(r.ratio)?fnum(r.ratio):'—'}</td><td>${Number.isFinite(r.invested*ratio)&&r.invested!==null?'$'+Math.round(r.invested*ratio).toLocaleString('ko-KR'):'—'}</td></tr>`).join('')}</tbody></table>`;
   }
   input.oninput=()=>{try{localStorage.setItem('five_inv',input.value)}catch{}update()};
   update();
 }
 document.addEventListener('visibilitychange',()=>{
   const panel=$('#pane-trades',view);
   if(!document.hidden&&panel&&!panel.hidden&&$('.orderSheet',panel))refreshOrders(panel);
 });
 return {mount,select};
})();
