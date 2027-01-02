'use strict';
// Hashes remain shareable. Only changing the employee mounts a new scene.
const StrategyTabs=(()=>{
 const detailBox=content=>`<section class="strategyNotes box shelf">${content}</section>`;
 const notice=t=>riskNotice('매수 추천이 아니에요',t.risk);
 const team=key=>teams.find(t=>t.key===key)||teams[0];
 const path=(key,tab)=>navTeam(key,tab==='status'?'':tab);
 // Links shared before the four tabs became two still open the right panel.
 const home={trades:'status',logic:'about',test:'about'};
 const money=n=>Number.isFinite(n)?'$'+n.toFixed(2):'—';
 const num=(n,d=1)=>Number.isFinite(n)?pct(n,d):'—';
 const dateLabel=s=>typeof s==='string'?esc(fmt(s)):'—';

 function mount(key,section){
   const t=team(key),idx=teams.indexOf(t);
   const links=[['status','현황 · 기록'],['about','원리 · 과거 시험']];
   view.innerHTML=`${shiftHeading(t)}
    <div class="strategyTabs" data-team="${t.key}" role="tablist" aria-label="${t.name} 세부 정보">
     ${links.map(([id,title])=>`<a href="${path(t.key,id)}" role="tab" id="book-${id}" aria-controls="pane-${id}" data-section="${id}">${title}</a>`).join('')}
    </div>
    ${links.map(([id])=>`<section role="tabpanel" aria-labelledby="book-${id}" class="strategyPane" tabindex="0" id="pane-${id}" hidden></section>`).join('')}
    <div class="returnOffice"><a href="#office">${ic('office')} 근무표 보기</a><a href="#office/performance">조합 성과 보기</a></div>`;
   $('#pane-status').innerHTML=`<div class="strategyGrid"><div class="reportCol">
     ${[tideView,alphaView,slopeView,accumView][idx]()}
   </div><div class="strategyAside">${detailBox(workLog(t))}<div id="records" class="recordContent"></div></div></div>`;
   fillRecords($('#records'),t);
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
   const active=tabs.find(a=>a.dataset.section===(home[section]||section))||tabs[0];
   const id=active.dataset.section,panel=$('#'+active.getAttribute('aria-controls'));
   const prev=bar.dataset.active;
   const moveFocus=prev&&(bar.contains(document.activeElement)||document.activeElement.closest('.strategyPane'));
   const top=$('.fieldHeading',view).getBoundingClientRect().bottom;
   if(!panel.hasChildNodes())fill(panel,t);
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
   if(section==='trades'){const box=$('#records');requestAnimationFrame(()=>{if(box.isConnected)box.scrollIntoView({block:'start'})})}
   else if(prev&&top<0)window.scrollTo(0,0);
   return true;
 }

 function fill(panel,t){
   panel.classList.add('recordContent');
   const steps=t.rules.map(([n,d])=>`<dt>${n}</dt><dd>${d}</dd>`).join('');
   panel.innerHTML=detailBox(`<h3>${t.lead}</h3><dl class="howTo">${steps}</dl>`)
     +detailBox(testBox(t.key,t.test,t.caution))+(t.key==='alpha'?alphaComparison():'');
   panel.insertAdjacentHTML('beforeend',notice(t));
 }
 // Every record appears once, under the current state.
 function fillRecords(host,t){
   if(t.key==='tide'){mountTideLog(host);tideLookup(host)}
   else if(t.key==='alpha')host.innerHTML=alphaRecords();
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
   const since=al.history.fills?.some(r=>r.d>=book.start)?book.start:'';
   const now=since?fills.filter(r=>r.d>=since):[],past=since?fills.filter(r=>r.d<since):fills;
   const table=rows=>`<table class="flowTable executionLog">
    <thead><tr><th>체결일</th><th>상품</th><th>구분</th><th>체결가</th><th>전후 비중</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td>${dateLabel(r.d)}</td><td>${esc(r.t||'TQQQ')}</td><td>${esc(r.kind)}</td><td>${money(r.c)}</td><td>${esc(r.wb)}% → ${esc(r.wa)}%</td></tr>`).join('')}</tbody></table>`;
   const soon=[['TQQQ',al.next],['SOXL',al.nextSoxl]].filter(x=>x[1]).map(([n,k])=>n+' '+(k==='buy'?'매수':'매도'));
   return detailBox(`<h3>모의 체결</h3>
    <p class="since">${dateLabel(al.asof)} 기준 · 종가에 신호를 확인하고 다음 거래일 시가에 체결해요.</p>
    ${metricRow([['TQQQ',fnum(al.tqqq,0)],['SOXL',fnum(al.soxl,0)],['현금',fnum(100-Math.round(al.tqqq)-Math.round(al.soxl),0)]])}
    ${soon.length?`<p><b>다음 미국장 시가 모의 ${soon.join(', ')} 예정</b></p>`:''}
    ${now.length?table(now):`<p>${dateLabel(book.start)}부터는 아직 체결이 없어요.</p>`}
    ${past.length?`<details class="recordFold"><summary>이전 과거 시험 체결 ${past.length}건</summary>${table(past)}</details>`:''}
    <p class="fineprint">비중은 ALPHA 자금 안에서의 비중이에요. 최근 20건까지 보여 줘요.</p>`);
 }
 return {mount,select};
})();
