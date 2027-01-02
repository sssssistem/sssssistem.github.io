'use strict';
const artFile=n=>'assets/st/art/'+n;
const BOOK_NOTICE='모의 주문표와 전략은 매수 추천이 아닙니다. 과거 성과는 미래 수익을 보장하지 않으며, 실제 투자 시 원금 손실이 발생할 수 있습니다.';
const pct=(v,precision=2)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(precision)+'%';
const fnum=(v,p=2)=>Number(v.toFixed(p))+'%';
const retOf=curve=>Math.round((curve.at(-1)[1]-100)*1000)/1000;
const book=SIM.combo, totalReturn=retOf(book.now.curve),spReturn=retOf(book.spx);
const countOrders=type=>SIM.orders.rows.reduce((n,row)=>n+row[type],0);
const nOrder=countOrders('buy')+countOrders('sell');
// The monthly table stops at last month, so count wins from the running total.
const wins=Math.round(SIM.slope.recent.n*SIM.slope.recent.win/100);
const apr=SIM.acc,al=SIM.alpha;
const teams=[
 {key:'tide',name:'TIDE',person:'강물결 실장',weight:SIM.alloc[0],asset:'미국 주식 · 코스피 · 코스닥 · 코인',task:'네 시장의 투자 비중을 확인해요.',value:pct(SIM.tide.at(-1).value-100),basis:'모의 누적',date:SIM.asof,
  lead:'네 시장의 추세에 맞춰 투자 비중을 바꿔요.',rules:[['시장별로 따로 판단해요','코인과 코스닥, 나스닥, 코스피의 추세를 각각 봐요. 같은 날에도 시장마다 투자 비중이 달라질 수 있어요.'],['열린 시장에서만 운용해요','시장별 목표 비중 안에서 후보를 순서대로 검토해요. 비중이 0%면 후보가 있어도 현금으로 기다려요.'],['배정과 투자를 구분해요','TIDE가 맡은 돈은 전체 모의 자금의 70%예요. 네 항구의 수위는 각 시장에 배정한 돈 중 투자한 비율이에요.']],
  risk:'여러 시장이 함께 하락하면 분산 투자해도 손실이 날 수 있어요.',
  test:'2018~2026년 · TIDE 1.5',caution:'거래비용을 반영하고 현금 이자는 제외했어요. 순위에서 밀리거나 상장폐지된 종목을 포함해 다시 계산했어요.'},
 {key:'five',name:'퇴근 후 5분',person:'오분만 사원',weight:SIM.alloc[1],asset:'미국 레버리지 ETF 4종',task:day(SIM.orders.date)+' 종가 기준',value:nOrder+'건',basis:'모의 주문',date:SIM.orders.date,
  lead:'미국 ETF를 종가에 나눠 사고팔아요.',rules:[['네 종목에 똑같이 배정해요','QLD, USD, TECL, SOXL에 각각 25%를 배정하고 1년에 한 번 비율을 다시 맞춰요.'],['종가가 확정되면 계산해요','미국 장이 끝나면 모의 계좌의 보유 수량과 현금을 확인하고 다음 거래일 주문표를 만들어요.'],['조건을 충족한 주문만 체결돼요','지정가 등 조건에 따라 일부 주문은 미체결로 남을 수 있어요. 주문 건수는 실제 매매 횟수와 달라요.']],
  risk:'레버리지 ETF는 하락할 때 손실도 커져요. 실제 주문은 체결 가격과 수량이 달라질 수 있어요.',
  test:'2018년 6월부터 · 레버리지 ETF 4종',caution:'과거 시험은 수수료 0.07%, 이 주문표의 모델은 0.25%를 적용해요. 레버리지 상품은 장기 하락에서 손실이 커질 수 있어요.'},
 {key:'bitgak',name:'빗각 파이널',person:'강빗각 과장',weight:SIM.alloc[2],asset:'비트코인 · 4시간봉',task:SIM.slope.recent.n+'건 중 '+wins+'건 수익',value:pct(SIM.slope.recent.ret,1),basis:'2025년 6월부터',date:SIM.slope.made.slice(0,10),
  lead:'비트코인의 4시간봉에서 추세 돌파를 살펴요.',rules:[['4시간 단위로 관찰해요','비트코인의 가격이 추세선을 돌파할 때 움직임을 따라가는 전략이에요.'],['거래 횟수와 수익은 달라요','작은 손절이 여러 번 이어지고 큰 추세가 나올 때 이익이 집중될 수 있어요. 수익으로 끝난 거래 수와 누적 수익률을 함께 봐요.'],['배율을 확인해요','월별 모의 기록과 과거 시험 모두 최대 3배예요. 한 번에 계좌의 3%를 걸어서 손실이 이어지면 낙폭이 깊어져요.']],
  risk:'비트코인이 추세선을 넘은 뒤 다시 급락하면 손절이 반복될 수 있어요.',
  test:'2018년부터 · BTC 4시간봉 · 최대 3배',caution:'바이낸스 시세에 수수료와 밀림, 펀딩비를 넣었어요. 2022년(−31%)과 2026년(−26%)에는 손실이 났어요.'},
 {key:'alpha',name:'ALPHA',person:'알파 수석연구원',asset:'TQQQ · 일봉',task:'TQQQ 비중 '+fnum(al.pct),value:pct(al.curve.at(-1)[1]),basis:'모의 누적',date:al.asof,
  lead:'나스닥 추세에 따라 TQQQ와 현금 비중을 바꿔요.',rules:[['종가로 신호를 확인해요','미국장 종가로 신호를 판단하고 다음 미국 거래일 시가로 모의 체결을 기록해요.'],['나눠 사고 일부를 정리해요','추세가 살아날 때 나눠 사고, 크게 오르면 일부 이익을 실현해요. 추세가 꺾이면 현금으로 전환해요.'],['기록의 경계를 확인해요','여기에는 자체 전략 기록만 담았어요. 2026년 12월 24일 전에 홈페이지에 표시하던 다른 신호와 이어 붙이지 않았어요.']],
  risk:'TQQQ는 레버리지 ETF예요. 등락이 반복되면 지수가 회복해도 손실이 남을 수 있어요.',
  test:'2018년부터 · 자체 ALPHA · TQQQ',caution:'같은 과거 시세로 규칙을 조정했어요. 레버리지 ETF의 위험이 있으며 과거 시험 결과가 높게 나타날 수 있어요.'},
 {key:'accum',name:'적립식',person:'차곡곡 주임',asset:'QLD · 구글 · 스페이스X',task:'한도 '+fnum(apr.cap)+' 중 '+fnum(apr.principal),value:pct(apr.ret),basis:'투입 원금 대비',date:apr.d,
  lead:'시장이 눌렸을 때 남은 현금으로 나눠 모아요.',rules:[['2주 연속으로 확인해요','QQQ가 50주 이동평균선 아래에서 2주 연속 마감하면 적립을 시작하고, 위에서 2주 연속 마감하면 멈춰요.'],['한 번에 2%씩 모아요','적립 기간에는 매주 첫 거래일에 계좌의 2%를 투입해요. QQQ가 하루 3% 넘게 하락하면 다음 날 2%를 추가해요.'],['투입 원금은 20%까지예요','다른 전략이 사용하지 않는 현금으로만 모아요. 다른 전략에 자금이 필요하면 부족한 만큼 정리해요.']],
  risk:'나눠 사도 하락이 길어지면 손실이 쌓여요. 현금이 필요할 때 손실을 보고 팔 수도 있어요.',
  test:'2018.06 ~ 2026.11 · 기본 조합에 추가한 시험',caution:'공개 자료에는 적립식 단독 성과가 없어요. 스페이스X의 과거 자료는 짧고, 구글은 지난 성과를 확인한 뒤 선택했어요.'}
];
const navTeam=(key,tab='')=>'#strategy/'+key+(tab?'/'+tab:'');
const highlight=(kind,value)=>`<b class="${pnl(kind)}">${value}</b>`;
const tail=(text,to)=>`<a class="paperLink" href="${to}">${text}</a>`;
function officeHelp(){
 show('운용 기록을 읽는 법',`<div class="guide">
   <h3>어떤 결과가 합계에 들어가나요?</h3><p>TIDE 70%, 퇴근 후 5분 15%, 빗각 파이널 15%를 목표로 하는 모의 조합이에요. ALPHA와 적립식은 합산에서 제외하고 따로 기록해요. 배정 비율에는 대기 현금도 포함돼요.</p>
   <h3>성과는 언제부터 계산했나요?</h3><p>조합과 S&amp;P 500을 ${fmt(book.start)}에 각각 100으로 맞췄어요. 공개 장부의 마지막 기록은 ${fmt(book.asof)}예요. 최대 낙폭은 기간 중 고점에서 이후 저점까지 가장 크게 떨어진 폭이에요. 주간 그래프에 드러나지 않는 하락도 장부에 포함될 수 있어요.</p>
   <h3>주문표와 시험 결과</h3><p>주문표는 조건별 주문 건수예요. 체결 수나 수익을 뜻하지 않아요. 전략마다 시작일과 수수료, 배율이 달라요. 과거 시험은 같은 기간에 규칙을 여러 번 조정해 성과가 높게 보일 수 있어요.</p>
   <h3>장면을 바꾸면 기록도 달라지나요?</h3><p>상황 예시는 각 전략의 원리를 설명해요. 연구소의 출력은 TQQQ 보유 비중이고 텃밭은 적립 원금을 보여 줘요. 장면을 바꿔도 모의 장부와 차트는 바뀌지 않아요. 빗각의 깃발은 추세선을 넘은 예시예요.</p><h3>자료 출처</h3><p>시스템 트레이딩 공개 모의 장부와 전략별 안내를 가져왔어요. 항목마다 갱신 시점이 달라요. 각 기록의 기준일을 확인해 주세요. 실제 계좌를 연결하거나 주문을 전송하지 않아요.</p>
 </div>`);
}
function positions(){
 return `<div class="budget"><div class="budgetTitle"><b>목표 배분</b><button type="button" data-do="help">대기 현금 포함 ${ic('info')}</button></div>
 <div class="allocTrack" aria-hidden="true">${teams.slice(0,3).map(z=>`<i style="flex:${z.weight}" class="tone-${z.key}"></i>`).join('')}</div>
 <div class="allocNames">${teams.slice(0,3).map(z=>`<a href="${navTeam(z.key)}" class="tone-${z.key}"><i></i>${z.name.replace('빗각 파이널','빗각')} <strong>${z.weight}%</strong></a>`).join('')}</div></div>`
}
function workCard(z,compact=false){
 const c=shiftBook[z.key],s=c.scenes[c.index];
 const performance=z.value.replace('−','-');
 const context=z.key==='tide'?(portCount(portsToday)?tideTitle(portCount(portsToday)):'네 시장 모두 현금 대기'):z.key==='five'?'매수 '+countOrders('buy')+' · 매도 '+countOrders('sell'):z.key==='accum'?'원금 '+fnum(apr.principal)+' / 한도 '+fnum(apr.cap):z.task;
 const card=`<a class="${z.key==='tide'?'tideMain':'workCard room-'+z.key}" href="${navTeam(z.key)}">
  <div class="stage">${compact?mascot(z.key):shiftImage(s,z.key==='tide'?'fetchpriority="high"':'loading="lazy"')}
   ${compact?'':`<span class="stageSpot">${ic('pin')}${c.spot} · ${s.badge}</span>`}</div>
  <div class="workCaption">
   <div class="workWho"><small>${z.person}</small><h3>${z.name}</h3></div>
   <p>${context}</p>
   <div class="workValue"><strong class="${performance.startsWith('-')?'loss':performance.startsWith('+')?'gain':''}">${z.value}</strong><small>${z.basis}</small></div>
  </div></a>`;
 return z.key==='tide'?`<div class="workCard room-tide">${card}${tideShortcut(true)}</div>`:card;
}
function office(mode){
 const compact=mode==='list',report=mode==='performance';
 if(report)return reportPage();
 view.innerHTML=`<div class="deskHeading">
  <div><small>${fmt(book.asof)} 기준 · 모의 운용</small><h1>오늘의 근무표</h1></div>
  <div class="workTabs" aria-label="직원 보기"><a href="#office" ${!compact?'aria-current="page"':''}>현장</a><a href="#office/list" ${compact?'aria-current="page"':''}>목록</a></div></div>
  <section class="fundSummary">
    <a href="#office/performance" class="fundMain"><div><span>${day(book.start)}부터 모의 누적</span><strong>${pct(totalReturn)}</strong></div>
    <div class="fundStats"><div>S&amp;P 500 <b>${pct(spReturn)}</b></div><div>최대 낙폭 <b>${pct(book.now.mdd)}</b></div></div>
    <div class="openPerf"><span>S&amp;P 500 대비 ${pct(totalReturn-spReturn)}p</span>${ic('graph')} 성과 비교</div>
    </a>${positions()}
  </section>
  ${riskNotice('매수 추천이 아니에요','실제 수익률은 체결 가격과 비용에 따라 달라요. 원금을 잃을 수도 있어요.')}
  <section class="officeGroup ${compact?'condensed':''}">
    <div class="staffHeader"><h2>담당 전략</h2><span>ALPHA와 적립식은 합산 제외</span></div>
    <div class="workers">${teams.map(z=>workCard(z,compact)).join('')}</div>
  </section>
  <div class="staffDates">${ic('clock')}<p>퇴근 후 5분은 ${fmt(SIM.orders.date)} 종가 기준의 모의 주문 수예요. 체결 횟수와 다를 수 있어요. 빗각은 2025년 6월부터의 규칙 매매 기록이에요. 전략마다 기준일이 달라요.</p></div>`
}
function curveFigure(dates,items){
 const points=items.flatMap(x=>x.values),max=Math.ceil(Math.max(0,...points))||1,min=Math.floor(Math.min(0,...points));
 const y=v=>100*(max-v)/(max-min||1);
 const x=dates.map(d=>Date.parse(d+'T00:00Z')),xx=i=>(x[i]-x[0])/(x.at(-1)-x[0]||1)*100;
 const line=values=>values.map((n,i)=>(i?'L':'M')+(xx(i)*10).toFixed(2)+' '+(y(n)*3).toFixed(2)).join(' ');
 const base=items[0].values;
 return `<figure class="flowFig">
   <figcaption>${items.map(({name,values},i)=>`<span><i></i>${name} <b>${pct(values.at(-1))}</b></span>`).join('')}</figcaption>
   <div class="flowChart" role="img" aria-label="${items.map(({name,values})=>name+' 누적 '+pct(values.at(-1))).join(', ')}">
   ${[max,0,min].filter((n,i,a)=>a.indexOf(n)===i).map(n=>`<div class="flowLevel" style="top:${y(n)}%"><span>${n}%</span></div>`).join('')}
   <svg preserveAspectRatio="none" viewBox="0 0 1000 300" aria-hidden="true">
    <defs><linearGradient id="fi" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffc158" stop-opacity=".26"/><stop offset="1" stop-color="#ffc158" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#fi)" d="${line(base)}L1000 300 H0 Z"/>
    ${items.map((it,i)=>`<path d="${line(it.values)}" class="flow-${i}" fill="none" vector-effect="non-scaling-stroke"/>`).join('')}
   </svg>
   ${items.map((it,j)=>it.values.map((v,i)=>`<i class="curveMark mark${j}" style="left:${xx(i)}%;top:${y(v)}%"></i>`).join('')).join('')}
   ${[0,1/3,2/3,1].map(t=>x.reduce((a,_,i)=>Math.abs(xx(i)-t*100)<Math.abs(xx(a)-t*100)?i:a,0)).filter((n,i,a)=>a.indexOf(n)===i).map(n=>`<small style="left:${xx(n)}%">${cut(dates[n])}</small>`).join('')}
  </div>
  <div class="performancePicker"><label>기록일별 비교<input type="range" min="0" max="${dates.length-1}" step="1" value="${dates.length-1}" aria-label="비교할 기록일"></label>
   <output aria-live="polite"></output></div>
  <details class="rowDetails"><summary>날짜별 누적 수익률</summary><table class="flowTable">
  <thead><tr><th>기록일</th>${items.map(x=>'<th>'+x.name+'</th>').join('')}</tr></thead><tbody>${dates.map((d,i)=>`<tr data-gap="${pct(items[0].values[i]-items[1].values[i])}p"><td>${cut(d)}</td>${items.map(q=>'<td>'+pct(q.values[i])+'</td>').join('')}</tr>`).join('')}</tbody></table></details>
 </figure>`
}
function bindPerformance(){
 $$('.flowFig').forEach(fig=>{
   const range=$('input[type="range"]',fig),rows=$$('tbody tr',fig),marks=$$('.mark0',fig),heads=$$('thead th',fig);
   const read=()=>{
     const i=Number(range.value),r=rows[i],point=marks[i];
     const parts=[r.cells[0].textContent+' 기준',heads[1].textContent+' '+r.cells[1].textContent,heads[2].textContent+' '+r.cells[2].textContent,'차이 '+r.dataset.gap];
     $$('figcaption b',fig).forEach((el,j)=>el.textContent=r.cells[j+1].textContent);
     $('output',fig).innerHTML=parts.map(t=>'<span>'+t+'</span>').join('');
     range.setAttribute('aria-valuetext',parts.join(' · '));
     fig.style.setProperty('--probe-x',point.style.left);
     $$('.curveMark',fig).forEach((el,j)=>el.classList.toggle('inspected',j%rows.length===i));
     rows.forEach(row=>row.classList.toggle('inspected',row===r));
   };
   range.oninput=read;
   $('.flowChart',fig).onclick=e=>{
     const bounds=e.currentTarget.getBoundingClientRect();
     const x=(e.clientX-bounds.left)/bounds.width*100;
     const dist=el=>Math.abs(x-parseFloat(el.style.left));
     range.value=marks.reduce((best,el,i)=>dist(el)<dist(marks[best])?i:best,0);
     read();
   };
   read();
 });
}
function metricRow(rows){return `<div class="deskMetrics">${rows.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`}
function testBox(key,heading,note){
 const r=SIM.hist[key];
 return `<div class="historyBody"><h3>과거 시세로 시험한 결과</h3><p>${heading}</p>${r?metricRow([['연수익률',pct(r[0],0)],['최대 낙폭',pct(r[1],0)],['샤프 비율',r[2].toFixed(1)]]):metricRow([['연수익률 변화','+3~4%p'],['낙폭 확대','1~2%p']])}
 <p>${note}</p><p class="histLimit">같은 과거 시세로 규칙을 여러 번 조정했어요. 실제 운용에서는 수익이 더 낮거나 손실이 클 수 있어요.</p></div>`
}
function reportPage(){
 view.innerHTML=`<div class="deskHeading"><div><small>${fmt(book.start)} ~ ${fmt(book.asof)}</small><h1>모의 운용 성과</h1></div>${tail('사무실 보기','#office')}</div>
 <div class="strategyGrid"><div class="reportCol">
 <section class="box reportCard"><div class="between chartLegendTop"><h2>수익률 비교</h2><div class="workTabs"><button data-bench="spx" aria-pressed="true">S&amp;P 500</button><button data-bench="new" aria-pressed="false">새 조합</button></div></div><div id="reportChart"></div></section>
 ${riskNotice('모의 성과는 참고용이에요','매수 추천이 아니며 미래 수익을 보장하지 않아요. 실제 손실은 표시된 최대 낙폭보다 클 수 있어요.')}
 <p class="sideNote">수익률 비교는 두 계좌를 같은 날 100으로 놓고 시작해요. 공개 장부의 기록을 날짜순으로 이었어요. 최대 낙폭은 장부에 집계된 값이라 그래프에서 보이는 하락폭과 다를 수 있어요.</p></div>
 <div class="strategyAside"><section class="box allocationDetail"><h2>현재 조합</h2>${positions()}<p>ALPHA와 적립식은 현재 조합에서 제외해요. 월별로 목표 비중에 맞춘 기록이에요.</p></section>
 <details class="box reportPast"><summary>과거 시험과 비교하기</summary>${testBox('combo','2018.06 ~ 2026.11 · 월별 재배분','세 전략을 70 · 15 · 15로 합쳤어요. 빗각은 최대 2.5배로 계산해 펀딩비를 반영하고 대기 현금의 이자는 제외했어요. 조합 비율은 과거 결과를 살펴본 뒤 정했어요.')}</details></div></div>`;
 function draw(k){
   const candidate=k==='new',curve=candidate?book.new.curve:book.spx,other=retOf(curve);
   $$('[data-bench]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bench===k)));
   $('#reportChart').innerHTML=curveFigure(book.now.curve.map(r=>r[0]),[{name:'현재 조합',values:book.now.curve.map(a=>a[1]-100)},{name:candidate?'새 조합':'S&P 500',values:curve.map(a=>a[1]-100)}])+
   metricRow([[cut(book.asof)+' 수익률 차이',pct(totalReturn-other)+'p'],['현재 최대 낙폭',pct(book.now.mdd)],...(candidate?[['새 조합 낙폭',pct(book.new.mdd)]]:[])])+
   `<p>${candidate?'새 조합은 TIDE의 나스닥 부분을 ALPHA로 바꾼 전략 70%, ALPHA 15%, 빗각 15%를 적용한 비교용 기록이에요.':'현재 조합과 S&P 500은 '+fmt(book.start)+'에 각각 100으로 맞췄어요.'}</p>`;
  bindPerformance();
 }
 $$('[data-bench]').forEach(btn=>btn.onclick=()=>draw(btn.dataset.bench));draw('spx');
}

function chooser(active,section){
 const choices=teams.map(z=>`<a href="${navTeam(z.key,section)}" data-choose="${z.key}" ${z.key===active?'aria-current="page"':''}>${mascot(z.key)}<div><b>${z.name}</b><span>${z.asset}</span></div><small>${z.key===active?'선택 중':z.weight?z.weight+'%':'합산 제외'}</small></a>`).join('');
 show('전략 선택',`<div class="strategyPicks">${choices}</div>`,'switchPanel');
 $$('[data-choose]',modal).forEach(a=>a.onclick=()=>modal.close());
}
function workLog(t,full=false){
 if(t.key==='tide'||t.key==='alpha'){
   // A day without an S&P value would turn the whole figure into NaN.
   const tide=t.key==='tide',market=new Map(book.spx);
   const log=(tide?SIM.tide.map(x=>[x.date,x.value-100]):al.curve).filter(x=>market.has(x[0]));
   const dates=log.map(x=>x[0]),ticks=log.map(x=>x[1]);
   return `<h3>모의 누적 수익률</h3><p class="since">${fmt(book.start)} ~ ${fmt(book.asof)}</p>
    ${curveFigure(dates,[{name:t.name,values:ticks},{name:'S&P 500',values:dates.map(d=>market.get(d)-100)}])}
    ${metricRow([['누적 수익률',pct(ticks.at(-1))],['S&P 대비',pct(ticks.at(-1)-spReturn)+'p'],['최대 낙폭',pct(tide?SIM.tideMdd:al.mdd)]])}
    <p class="fineprint">${tide?'수위가 0%인 시장은 배정받은 자금을 현금으로 보유해요.':'자체 전략의 모의 기록이에요. 현재 조합 수익률과는 별도로 계산해요.'} 장부의 최대 낙폭은 표시된 날짜 사이에도 발생할 수 있어요.</p>`;
 }
 if(t.key==='five')return `<h3>종목별 모의 주문</h3><p class="since">${fmt(t.date)} 종가 기준</p>
 <table class="flowTable"><thead><tr><th>ETF</th><th>매수</th><th>매도</th><th>보유 비중</th></tr></thead><tbody>${SIM.orders.rows.map(x=>`<tr><td>${x.ticker}</td><td>${x.buy}건</td><td>${x.sell}건</td><td>${fnum(x.ratio)}</td></tr>`).join('')}</tbody></table>
 <p class="fineprint">보유 비중은 각 ETF에 배정한 자금이 기준이에요. USD는 ETF 티커예요. 주문표만으로 실제 체결이나 계좌 수익률을 계산할 수 없어요.</p>`;
 if(t.key==='bitgak')return `<h3>${full?'월별 매매 기록':'최근 월별 기록'}</h3><p class="since">2025년 6월부터 · 거래가 기록된 달만 표시</p>
 ${metricRow([['거래 수',SIM.slope.recent.n+'건'],['수익 거래',wins+'건'],['최대 낙폭',pct(SIM.slope.recent.mdd,0)]])}
 <div class="monthTable"><table class="flowTable"><thead><tr><th>월</th><th>거래</th><th>수익 거래</th><th>월 수익률</th></tr></thead><tbody>${SIM.slope.months.slice(full?0:-3).reverse().map(r=>`<tr><td>${niceMonth(r.month)}</td><td>${r.n}건</td><td>${r.win}건</td><td class="${pnl(r.ret)}">${pct(r.ret)}</td></tr>`).join('')}</tbody></table></div><p class="fineprint">기록된 월별 수익률을 표시하고 누적 성적과 낙폭은 별도 집계된 값을 사용해요. 최대 3배 기준이고 수수료·밀림·펀딩비(어림)를 뺐어요.</p>`;
 return `<h3>적립한 원금과 평가액</h3><p class="since">${fmt(apr.start)} ~ ${fmt(apr.d)} · 계좌 전체 대비</p>
  ${metricRow([['투입 원금',fnum(apr.principal)],['평가액',fnum(apr.value)],['원금 대비',pct(apr.ret)]])}
  <table class="flowTable"><thead><tr><th>적립일</th><th>구분</th><th>비중</th><th>사유</th></tr></thead><tbody>${apr.log.slice(full?0:-3).reverse().map(l=>`<tr><td>${esc(full?fmt(l[0]):cut(l[0]))}</td><td>${esc(l[1])}</td><td>${esc(l[2])}%</td><td>${esc(l[3])}</td></tr>`).join('')||'<tr><td colspan="4">적립 기록이 없어요.</td></tr>'}</tbody></table><p class="fineprint">원금과 평가액은 반올림한 비중이에요. 수익률은 반올림 전 금액으로 계산한 장부 값을 사용해요. 모의 조합 수익률에는 포함되지 않아요.</p>`;
}
/* The scenes illustrate the rule, not a live trading signal. The ledger and the
   historical charts always read SIM. Only the local stage changes on preview. */
const seaKeys=['COIN','KQ','US','KS'],harbors=['코인','코스닥','나스닥','코스피'],steps=[0,25,50,60,75,100];
const portsToday=seaKeys.map(k=>SIM.weights[k].w);
const portCount=levels=>levels.filter(v=>v>0).length;
const tideTitle=n=>n===0?'네 항구 모두 썰물':n===4?'네 항구 모두 출항':n+'개 항구에서 출항';
const shiftSrc=img=>artFile('shifts/'+img+'.webp');
const shiftBook={
 tide:{index:portCount(portsToday)?1:0,person:'강물결',spot:'항구',scenes:[
   {img:'low-tide',name:'썰물',badge:'휴가 중',alt:'썰물에 모래 위로 드러난 배 네 척 옆에서 쉬는 강물결',line:'물 들어올 때까지는 저도 휴가예요.'},
   {img:'sail',name:'밀물',badge:'출항 중',alt:'돛단배의 키를 잡고 물살을 가르는 강물결',line:'물이 들어온 항구에서만 배를 띄워요.'}
 ]},
 five:{index:nOrder?1:2,person:'오분만',spot:nOrder?'지하철':'집',color:'#ffb882',tag:'퇴근 후 5분',scenes:[
   {img:'leave',name:'퇴근 직후',where:'회사 로비',badge:'퇴근 중',alt:'가방을 들고 사원증을 찍으며 퇴근하는 오분만',title:'회사 일은 끝!',side:'주문표 준비',line:'미국 장이 끝나면 다음 거래일 주문표가 나와요.'},
   {img:'train',name:'지하철',where:'한강을 지나는 지하철',badge:'퇴근길',alt:'노을 지는 한강을 건너는 지하철에서 휴대폰을 확인하는 오분만',title:'주문표 '+nOrder+'건',side:'매수 '+countOrders('buy')+' · 매도 '+countOrders('sell'),line:'다음 역까지 딱 5분. 주문표만 확인할게요.'},
   {img:'rest',name:'집에서',where:'집 거실',badge:'휴식 중',alt:'휴대폰을 내려놓고 소파에서 팝콘을 먹는 오분만',title:'주문표 0건',side:'주문 없는 날',line:'확인할 주문이 없네요. 오늘은 영화 한 편 어때요?'}
 ]},
 bitgak:{index:0,person:'강빗각',spot:'교량 현장',color:'#ffad7c',where:'한강변 교량 현장',tag:'비트코인 4시간봉',scenes:[
   {img:'survey',name:'돌파 전',badge:'외근 중',alt:'교량 현장에서 측량기를 들여다보는 강빗각',title:'추세선 관찰 중',side:'BTC · 4시간봉',line:'다리의 케이블처럼 고점들을 잇고, 가격이 선을 넘는지 봐요.'},
   {img:'flag',name:'돌파 후',badge:'돌파 포착',alt:'푸른 저녁 다리에서 깃발을 드는 강빗각',title:'추세선 돌파',side:'BTC · 4시간봉',line:'가격이 선을 넘어 깃발을 들었어요. 다시 밀릴 수도 있어요.'}
 ]},
 alpha:{index:2,person:'알파',spot:'연구소',color:'#cfafff',where:'사내 에너지 연구소',tag:'TQQQ 보유 비중',scenes:[
   {img:'sleep',name:'절전',badge:'절전 모드',alt:'불이 꺼진 에너지 통 옆에서 달 쿠션을 안고 쉬는 알파',level:0,line:'출력은 0%. 전부 현금으로 두고 잠깐 쉴게요.'},
   {img:'half',name:'절반',badge:'중간 출력',alt:'보랏빛 에너지가 반쯤 찬 연구소에서 태블릿을 확인하는 알파',level:50,line:'계좌의 절반은 TQQQ에, 나머지 절반은 현금으로 둬요.'},
   {img:al.pct===0?'sleep':al.pct<70?'half':'power',name:'모의 기록',badge:al.pct===0?'절전 모드':al.pct<70?'중간 출력':'고출력',alt:'TQQQ 비중에 맞춰 에너지 연구소의 레버를 조절하는 알파',level:al.pct,line:'TQQQ를 담은 만큼만 출력을 올려요. 나머지는 현금이에요.'}
 ]},
 accum:{index:1,person:'차곡곡',spot:'옥상 텃밭',color:'#c6e881',where:'사옥 옥상 텃밭',tag:'적립한 원금 비중',scenes:[
   {img:'seed',name:'씨앗',badge:'적립 전',alt:'점심시간에 옥상 텃밭에 씨앗을 심는 차곡곡',level:0,line:'아직 적립 전이에요. 적립 조건이 맞을 때까지 기다려요.'},
   {img:apr.principal===0?'seed':apr.principal>=apr.cap?'harvest':'sprouts',name:'모의 기록',badge:apr.pit?'적립 중':'보유 중',alt:'작은 새싹에 물을 주는 차곡곡과 옆에 놓인 점심 도시락',level:apr.principal,line:'한 번에 '+apr.step+'%씩 심어요. 지금까지 '+apr.n+'번 적립했어요.'},
   {img:'harvest',name:'열매',badge:'한도 도달',alt:'텃밭에서 토마토가 가득 든 바구니를 안고 있는 차곡곡',level:apr.cap,line:'바구니가 다 찼어요. 열매는 모은 원금이 한도에 닿았다는 뜻이에요.'}
 ]}
};
function shiftImage(scene,extra=''){
 return `<img class="shiftPhoto" data-effect="${scene.img}" width="${['leave','train','rest','sleep','half','power'].includes(scene.img)?1016:760}" height="504" src="${shiftSrc(scene.img)}" alt="${scene.alt}" draggable="false" ${extra}>`;
}
function shiftFrames(c){
 return c.scenes.map((scene,i)=>shiftImage(scene,'data-frame="'+i+'" '+(i===c.index?'fetchpriority="high"':'hidden fetchpriority="low"'))).join('');
}
function revealShift(i){
 $$('[data-frame]').forEach((frame,n)=>{frame.hidden=n!==i});
}
function crewBar(t){
 return `<div class="crewBar" role="group" aria-label="직원별 전략">
 ${teams.map(z=>{const c=shiftBook[z.key];return `<a data-crew="${z.key}" href="${navTeam(z.key)}" aria-label="${z.person} · ${z.name}" ${z===t?'aria-current="page"':''}>${mascot(z.key)}<span>${c.person}</span></a>`}).join('')}</div>`;
}
function shiftHeading(t){
 return `<div class="deskHeading fieldHeading">
   <div class="fieldLabel"><small>${t.person} · ${t.weight?'모의 자금 '+t.weight+'% 배정':'모의 조합 합산 제외'}</small>
   <h1><button type="button" id="pickTeam" aria-label="${t.name}, 전략 선택" aria-haspopup="dialog"><span class="picked">${t.name}<i></i></span></button></h1></div>
   <a class="rosterLink" href="#office">${ic('office')} 근무표</a>
   ${crewBar(t)}
  </div>`;
}
// Decorative example with a fixed descending guide and two different last candles.
// The final candle crosses the same guide only in the second panel.
function trendDemo(crossed){
 const candles=[[14,15,24],[40,23,33],[66,31,24],[92,22,32],[118,31,40],[144,39,32],[170,30,43],[196,44,49],[222,47,40],[248,38,43],[274,44,48],[300,49,crossed?19:42]];
 return `<svg class="trendDemo" viewBox="0 0 314 61" role="img" aria-label="${crossed?'마지막 봉이 추세선을 넘어선 예시':'마지막 봉이 추세선 아래에 있는 예시'}">
   <path d="M0 14H314M0 31H314M0 48H314" stroke="#ffffff15"/>
   ${candles.map(([x,o,c])=>`<g fill="${c<o?'#ff9883':'#8ab4ff'}"><rect x="${x-.75}" y="${Math.min(o,c)-5}" width="1.5" height="${Math.abs(o-c)+10}"/><rect x="${x-5}" y="${Math.min(o,c)}" width="10" height="${Math.abs(o-c)}" rx="1.4"/></g>`).join('')}
   <path d="M0 8.5L314 37.1" stroke="#ffda85" stroke-width="2" stroke-dasharray="5 4"/>
   ${crossed?'<circle cx="300" cy="19" r="10" stroke="#ffda85" stroke-width="1.5" fill="none"/>':''}
 </svg>`;
}
function shiftReadout(t,n){
 const c=shiftBook[t.key],s=c.scenes[n],ledger=n===c.index&&t.key!=='bitgak';
 let {title,side}=s,meter='';
 if(t.key==='alpha'||t.key==='accum'){
   const energy=t.key==='alpha',v=s.level,max=energy?100:apr.cap,progress=Math.max(0,Math.min(100,v/max*100));
   title=(energy?'TQQQ ':'적립 원금 ')+fnum(v);
   side=energy?'현금 '+fnum(100-v):'한도 '+fnum(max);
   meter=`<div class="fieldMeter" aria-hidden="true"><i style="width:${progress}%"></i></div>`;
 }else if(t.key==='bitgak')meter=trendDemo(n===1);
 const marker=ledger?cut(t.date)+' 모의 기록':t.key==='bitgak'?'원리 예시':'상황 예시';
 return `<div class="locationRow"><span>${ic('pin')}${s.where||c.where}</span><span class="origin ${ledger?'record':''}">${marker}</span></div>
 <div class="sceneAmount"><h2>${title}</h2><b>${side}</b></div>${meter}
 <p>${s.line}</p>`;
}
function fieldScene(t){
 const c=shiftBook[t.key],n=c.index;
 return `<section class="fieldScene field-${t.key}" aria-label="${t.person}의 하루" style="--field-accent:${c.color}">
  <div class="sceneFilm" data-film>${shiftFrames(c)}</div>
  <div class="sceneConsole">
   <div class="sceneReadout" aria-live="polite" aria-atomic="true">${shiftReadout(t,n)}</div>
   <div class="sceneSteps" role="group" aria-label="${c.tag} 상황 바꾸기">
    ${c.scenes.map((s,i)=>`<button type="button" data-scene="${i}" aria-pressed="${i===n}">${s.name}${s.level!=null?`<b>${fnum(s.level)}</b>`:''}</button>`).join('')}
   </div>
  </div></section>
  ${riskNotice(t.key==='five'?'주문표는 매수 추천이 아니에요':'매수 추천이 아니에요',t.risk)}`;
}
function bindField(t){
 const c=shiftBook[t.key],film=$('[data-film]'),buttons=$$('[data-scene]');
 if(!film||!buttons.length)return;
 let active=c.index;
 const select=i=>{
   if(i===active||!c.scenes[i])return;
   active=i;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   revealShift(i);
   $('.sceneReadout').innerHTML=shiftReadout(t,i);
 };
 buttons.forEach((b,i)=>{
   b.onclick=()=>select(i);
   b.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
     e.preventDefault();
     const n=buttons.length;
     const next=e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowRight'?1:-1)+n)%n;
     select(next);buttons[next].focus();
   };
 });
 let start;
 film.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 film.addEventListener('touchcancel',()=>{start=null});
 film.addEventListener('touchend',e=>{
   if(!start||!e.changedTouches.length)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.6)select((active+(dx<0?1:-1)+buttons.length)%buttons.length);
 },{passive:true});
}

function tideShortcut(compact){
 const {open,closed,held}=SIM.tideLog;
 const badge=(part,n)=>part+' '+(n===null?'미공개':n+'건');
 const counts=[badge('보유',held?open.length:null),badge('청산',closed.length)];
 const to=navTeam('tide','trades');
 if(compact)return `<a class="tideQuick" href="${to}" aria-label="TIDE 모의 매매 기록 · ${counts.join(' · ')}">
   <b>${ic('list')} 매매 기록</b><span>${counts.join(' · ')}</span>${ic('right')}</a>`;
 const latest=(trade,label)=>trade?`<span class="tideLatest">
   <b>${label}</b><span>${esc(trade.name)}</span><small>${trade.when?(trade.when.length===7?fmt(trade.when):cut(trade.when))+(trade.closed?' 청산':' 매수'):'날짜 미공개'}</small>
   <strong class="${pnl(trade.ret)}">${trade.ret===null?'—':pct(trade.ret)}</strong></span>`:'';
 return `<a class="tidePreview" href="${to}">
   <span class="tideQuick"><b>${ic('list')} 모의 매매 기록</b><span>전체 보기</span>${ic('right')}</span>
   ${latest(open[0],counts[0])}${latest(closed[0],counts[1])}
   ${open.length+closed.length?'':'<span class="noTrades">아직 공개된 매매 기록이 없어요.</span>'}
 </a>`;
}
function mountTideLog(host){
 const {open,closed,held,asof,delay}=SIM.tideLog;
 const all=[...open,...closed].sort((a,b)=>b.when.localeCompare(a.when));
 const sets=[['전체',all],['보유',open],['청산',closed]];
 const bases=seaKeys.map((k,i)=>SIM.base?.[k]?harbors[i]+' '+fmt(SIM.base[k]):'').filter(Boolean);
 const detail=trade=>{
   const {name,buy,sell,slot,ret,short,closed}=trade;
   const label=[slot,short?'단타':'',Number.isFinite(trade.weight)?'비중 '+fnum(trade.weight):''].filter(Boolean).join(' · ');
   const dates=[buy?fmt(buy)+' 매수':'',sell?fmt(sell)+' 청산':''].filter(Boolean).join(' → ');
   return `<li class="tideRow">
    <span class="tideState${closed?' sold':''}">${closed?'청산':'보유'}</span>
    <div><b>${esc(name)}</b>${label&&name!==label?`<small>${esc(label)}</small>`:''}
     <span>${dates||'날짜 미공개'}</span></div>
    <strong class="${pnl(ret)}">${ret===null?'—':pct(ret)}</strong>
   </li>`;
 };
 host.innerHTML=`<section class="tideHistory">
   <div class="journalPanel">
    <div class="workTabs" role="group" aria-label="매매 상태">
      ${sets.map(([label,items],i)=>`<button type="button" aria-pressed="${i===0}" data-journal="${i}">${label} ${i===1&&!held?'미공개':items.length}</button>`).join('')}
    </div>
    <div class="journalMeta"><span>${asof?fmt(asof)+' 기준':''} · 최근순</span><span>건별 수익률</span></div>
    <div id="tradeList" aria-live="polite"></div>
   </div>
   <div class="journalNotes">
    <p>매수 후보와 시장별 목표 비중은 건수에서 제외해요. 보유 수익률에는 일부 청산한 몫이 포함될 수 있어요.</p>
    <p>종목별 청산은 월 단위로 공개돼요. 단타는 매수일 기준 최근 6건까지 상세 날짜가 표시돼요. 수익률이 공개되지 않은 건은 ‘—’로 표시해요.</p>
    ${delay?`<p>청산 기록은 ${delay}일 뒤에 공개돼요.</p>`:''}
    ${bases.length?`<p>시장별 종가 기준<br>${esc(bases.join(' · '))}</p>`:''}
   </div>
 </section>`;
 const buttons=$$('[data-journal]',host);
 function showRows(i){
   const [label,items]=sets[i];
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
   const empty=i===1&&!held?'보유 기록이 공개되지 않았어요.':i===1?'현재 공개된 보유 종목이 없어요.':i===2?'아직 청산 기록이 없어요.':'아직 공개된 매매 기록이 없어요.';
   $('#tradeList',host).innerHTML=items.length?`<ul aria-label="${label} 매매 기록">${items.map(detail).join('')}</ul>`:`<p class="noTrades">${empty}</p>`;
 }
 buttons.forEach((b,i)=>b.onclick=()=>showRows(i));
 showRows(0);
}
function tideView(){
 const c=shiftBook.tide;
 return `${tideShortcut(false)}<section class="box harbor navyPort">
  <div class="sceneFilm" id="seaFilm">${shiftFrames(c)}</div>
  <div class="sceneConsole seaConsole">
   <div class="locationRow"><span>${ic('pin')}강물결의 항구</span><span class="origin demoFlag"></span></div>
   <div class="seaLive" aria-live="polite"><h2 id="portName"></h2><p id="captain"></p></div>
   <button id="waterExperiment" aria-pressed="false" type="button">물 채워 보기</button>
  </div>
  <div class="portArt">${seaKeys.map((m,i)=>`<div class="slice"><img alt="" src="${artFile('bay0.webp')}" style="left:${-100*i}%"></div>`).join('')}${mascot('tide')}</div>
  <div class="docks">${harbors.map(m=>`<div><b>${m}</b><strong></strong><small></small><input class="slide" aria-label="${m} 예시 비중" type="range" min="0" max="5" step="1" value="0" hidden></div>`).join('')}</div>
  <div class="waterNote"><b></b><p></p></div></section>
  ${riskNotice('매수 추천이 아니에요',teams[0].risk)}
  <div class="sideNote">물 높이는 각 시장에 배정한 돈 중 투자한 비율을 나타내요.</div>`;
}
function bindPort(){
 let playing=false,w=portsToday.slice();
 function update(){
  const n=portCount(w),s=shiftBook.tide.scenes[Number(n>0)];
  revealShift(Number(n>0));
  $('.demoFlag').textContent=playing?'상황 예시':cut(SIM.asof)+' 모의 기록';
  $('.demoFlag').setAttribute('data-record',String(!playing));
  $('#portName').textContent=tideTitle(n);
  $('#captain').textContent=s.line;
  $('#waterExperiment').textContent=playing?'기록으로 복귀':'물 채워 보기';
  $('#waterExperiment').setAttribute('aria-pressed',String(playing));
  $$('.slice img').forEach((img,i)=>{
    const nearest=steps.reduce((a,b)=>Math.abs(w[i]-b)<Math.abs(w[i]-a)?b:a);
    img.src=artFile('bay'+nearest+'.webp');
    const dock=$$('.docks>div')[i],input=$('input',dock);
    $('strong',dock).textContent=w[i]+'%';$('small',dock).textContent=SIM.weights[seaKeys[i]].state+' 추세';$('small',dock).hidden=playing;
    input.hidden=!playing;input.value=steps.indexOf(w[i]);input.setAttribute('aria-valuetext',w[i]+'%');
  });
  $('.waterNote b').textContent=playing?'항구마다 물 높이를 조절해 보세요.':n?'출항한 시장의 투자 비중을 확인하세요.':'맡은 돈은 모두 현금으로 대기 중이에요.';
  $('.waterNote p').textContent=playing?'비중을 전부 0%로 내리면 강물결이 휴가를 떠나요. 모의 기록은 그대로예요.':'전체 모의 자금의 '+SIM.alloc[0]+'%를 맡았어요. 시장마다 추세를 따로 판단해요.';
 }
 $('#waterExperiment').onclick=()=>{playing=!playing;w=playing?[50,0,100,60]:portsToday.slice();update()};
 $$('.docks input').forEach((s,i)=>s.oninput=()=>{w[i]=steps[+s.value];update()});update()
}
function fiveView(){
 return `${fieldScene(teams[1])}<section class="box heroBook ledgerBlock">
  <div class="ledgerDate">${fmt(SIM.orders.date)} 모의 기록 · 주문표 ${nOrder}건</div>
  <div class="strategyVitals"><div class="between"><h3>ETF별 주문 수</h3><span class="splitKey"><i></i>매수<i></i>매도</span></div>
   <div class="orderMeter">${SIM.orders.rows.map(row=>`<div><b>${row.ticker}</b><div class="ordersBar"><i style="width:${100*row.buy/6}%"></i><i style="width:${100*row.sell/6}%"></i></div><strong>${row.buy+row.sell}건</strong></div>`).join('')}</div>
   <p>종가를 기준으로 다음 거래일에 쓸 주문표를 만들어요. 매수 ${countOrders('buy')}건과 매도 ${countOrders('sell')}건 중 조건이 맞는 주문만 체결돼요.</p></div></section>`
}
const niceMonth=x=>x.replace('-','.');
function slopeView(){
 const r=SIM.slope.recent;
 return `${fieldScene(teams[2])}<section class="box heroBook ledgerBlock">
  <div class="ledgerDate">2025년 6월부터 · 규칙 매매 누적 (최대 3배) ${highlight(r.ret,pct(r.ret,1))}</div>
  <div class="strategyVitals"><h3>거래가 있었던 달의 수익률</h3>
  <p id="barStatus" aria-live="polite"></p>
  <div class="barChart">${SIM.slope.months.map((m,i)=>`<button data-month="${i}" aria-label="${m.month} 수익률 ${pct(m.ret)}"><i class="${m.ret>=0?'higher':'lower'}" style="height:${Math.abs(m.ret)/Math.max(12,...SIM.slope.months.map(v=>Math.abs(v.ret)))*50}%"></i></button>`).join('')}</div>
  <div class="barDates"><small>2025.06</small><small>${SIM.slope.months.at(-1).month.replace('-','.')}</small></div>
  <p>막대를 누르면 그 달의 수익률과 거래 건수가 보여요. 거래가 없는 달은 건너뛰었어요.</p></div></section>`
}
function bindMonths(){
 const choose=i=>{
  const m=SIM.slope.months[i];
  $('#barStatus').innerHTML=`${niceMonth(m.month)}　${highlight(m.ret,pct(m.ret))}　${m.n}건 중 ${m.win}건 수익`;
  $$('[data-month]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 };
 $$('[data-month]').forEach((b,i)=>b.onclick=()=>choose(i));choose(SIM.slope.months.length-1)
}
function alphaView(){
 return fieldScene(teams[3])+'<p class="sideNote">절전과 절반을 눌러 출력을 바꿔 보세요. 모의 장부와 수익률은 그대로예요.</p>';
}
function accumView(){
 return `${fieldScene(teams[4])}<section class="box heroBook ledgerBlock">
  <div class="ledgerDate">${fmt(apr.d)} 모의 기록 · 적립 ${apr.n}회</div>
  <div class="strategyVitals"><div class="between"><h3>한도 사용률</h3><strong>${fnum(apr.principal/apr.cap*100)}</strong></div>
  <div class="capGauge"><i style="width:${apr.principal/apr.cap*100}%"></i></div>
  <table class="flowTable"><thead><tr><th>종목</th><th>매수 배분</th><th>계좌 내 비중</th></tr></thead><tbody>${apr.mix.map(x=>`<tr><td>${x.t}</td><td>${x.w}%</td><td>${fnum(x.v)}</td></tr>`).join('')}</tbody></table>
  <p>텃밭은 계좌에서 적립에 쓴 원금을 보여 줘요. 종목별 계좌 내 비중은 평가액을 기준으로 계산해요.</p></div></section>`;
}
