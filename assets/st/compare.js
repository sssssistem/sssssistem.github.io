'use strict';
// Stored summaries from the project's score.html. Episode counts are distinct from day counts.
const marketStudy={
 QQQ:{period:'2000년 3월부터 26년',days:309,runs:27,up:74,normal:80,avg:18.4,base:12.8,fall:9.8},
 SOXX:{period:'2002년 7월부터 24년',days:155,runs:14,up:97,normal:72,avg:52.3,base:22.0,fall:11.2}
};
const pctRate=v=>v.toFixed(1)+'%';
function marketEvidence(t){
 const x=marketStudy[t],diff=x.up-x.normal;
 $('#marketStudy').innerHTML=`<div class="readHead"><h2>1년 뒤 상승 비율</h2><span>${t} · 과거 기록</span></div>
 <p class="marketCaption">초록불 때가 전체 거래일보다 <b>${Math.abs(diff)}%p ${diff>0?'높았어요':'낮았어요'}.</b></p>
 <div class="measurePair">
 ${[['초록불',x.up],['전체 거래일',x.normal]].map(([a,b])=>`<div><span>${a}</span><div aria-hidden="true"><i style="width:${b}%"></i></div><strong>${b}%</strong></div>`).join('')}
 </div>
 <div class="annualPair"><span>평균 등락률</span><div>초록불 <b>${percent(x.avg)}</b></div><div>전체 <b>${percent(x.base)}</b></div></div>
 <p class="eventCaption">초록불 ${x.days}일 · 가까운 신호를 묶으면 ${x.runs}번</p>
 <div class="learnMore"><span>6개월 내 추가 하락 중앙값 <b>−${x.fall}%</b></span><button id="marketMore">상세 비교</button></div>`;
 $('#marketMore').onclick=()=>show(t+' 초록불 이후 12개월',`<div class="guide">
 <p>초록불은 깊은 눌림을 뜻해요. 매수 추천이 아니에요. 과거 수익률이 미래 수익을 보장하지 않아요.</p>
 <table class="comparison"><thead><tr><th>시작일 기준</th><th>오른 비율</th><th>평균 등락률</th></tr></thead><tbody>
 <tr><th>${mark(95,'초록불')}</th><td>${x.up}%</td><td>${percent(x.avg)}</td></tr>
 <tr><th>전체 거래일</th><td>${x.normal}%</td><td>${percent(x.base)}</td></tr></tbody></table>
 <p>초록불이 켜진 뒤 6개월간 최대 추가 하락폭의 중앙값은 ${x.fall}%였어요.</p>
 <h3>집계 기준</h3><p>시스템 트레이딩의 ${t} 장기 기록입니다. ${x.period}간 90점 이상이었던 날과 전체 거래일을 비교했어요. 선택한 날짜와 관계없이 같은 장기 통계를 보여 줍니다.</p>
 <p>90점 이상이었던 날은 ${x.days}일이고 20거래일 안의 재돌파를 묶으면 ${x.runs}회예요. 날짜별 관찰 기간은 서로 겹쳐요. 원자료 요약에는 12개월 관찰을 마친 일수가 따로 표시돼 있지 않아요. 이 비율로 다음 신호의 상승 확률을 알 수는 없어요.</p></div>`);
}
let reviewData=null,reviewPromise=null,reviewHorizon=4,reviewWeek='',reviewMode='total';
// Keep the same date window when one of its rows is selected.
function weekStrip(rows,h,selected){
 return `<section class="cohorts" aria-label="주별 초록불 종목의 결과">
  <div class="cohortHead"><b>신호일</b><b>종목 수</b><span><i>상승</i><i>보합</i><i>하락</i></span><b>상승 비율</b></div>
  ${rows.map(w=>{
    const r=w.stats[h]?.green;
    const n=w.rows.length;
    const caption=r?`상승 ${r.up}, 보합 ${r.flat}, 하락 ${n-r.up-r.flat}`:'집계 전';
    return `<button class="cohort" data-week="${w.d}" aria-pressed="${selected.d===w.d}" aria-label="${fmt(w.d)} ${n}종목, ${h}주 뒤 ${caption}">
     <time datetime="${w.d}">${fmt(w.d).slice(2)}</time><b>${n}개</b>
     ${r?`<span class="division" aria-hidden="true"><i style="flex:${r.up}"></i><i style="flex:${r.flat}"></i><i style="flex:${n-r.up-r.flat}"></i></span><strong>${pctRate(r.up/n*100)}</strong>`:'<span class="division pending"></span><small>집계 전</small>'}
    </button>`;
  }).join('')}</section>`;
}
function groupOutcome(g,h){
 const dn=g.n-g.up-g.flat;
 return `<div class="groupOutcome"><div>초록불 <b>${g.n}종목</b>의 ${h}주 뒤</div><div><b class="gain">상승 ${g.up}개</b>${g.flat?`<b>보합 ${g.flat}개</b>`:''}<b class="loss">하락 ${dn}개</b></div></div>`;
}
function comparePanel(){
 return `<section class="box review" id="weekPanel">
 <div class="reviewTop"><div><p class="eyeline">미국 주식 · ${fmt(today)}까지 주간 종가 기준</p><h2>초록불이 켜진 종목들, 그 뒤엔?</h2></div>
 <div class="seg" role="group" aria-label="비교 범위"><button data-scope="total">전체 기간</button><button data-scope="week">날짜별 종목</button></div></div>
 <div class="reading-note"><p><strong>과거 통계는 매수 추천이 아니며 미래 수익을 보장하지 않아요.</strong>집계 당시 추적한 510종목만 집계해 성과가 높게 보일 수 있어요. 같은 종목을 주마다 다시 세고, 실제 체결가와 거래비용·세금·환율은 반영하지 않았어요.</p><a href="signals.html#record">기간별 수익률 비교</a></div>
 <div class="reviewControls"><div class="termBtns" role="group" aria-label="종목 비교 기간">${[4,13,26,52].map(h=>`<button type="button" data-term="${h}">${h}주 뒤</button>`).join('')}</div>
 <label class="weekPick" hidden>${ic('calendar')}<select aria-label="초록불 기준 주"></select></label></div>
 <div class="reviewBody"><p class="meta" role="status">주간 종가를 불러오고 있어요.</p></div></section>`;
}
function loadReview(){
 if(!reviewPromise)reviewPromise=fetch('assets/st/weekly.json').then(r=>{
   if(!r.ok)throw Error('weekly');
   return r.json();
 }).then(r=>reviewData=r).catch(e=>{reviewPromise=null;throw e});
 return reviewPromise;
}
async function bindReview(date='',term=4){
 const panel=$('#weekPanel');if(!panel)return;
 if(date){reviewMode='week';reviewWeek=date;reviewHorizon=term}
 try{await loadReview()}catch{
  if(!panel.isConnected)return;
  $('.reviewBody',panel).innerHTML='<p>주간 기록을 열지 못했어요. <button class="soft" id="tryWeeks">다시 열기</button></p>';
  $('#tryWeeks').onclick=()=>bindReview(date,term);return
 }
 if(!panel.isConnected)return;
 const {weeks,summary,horizons}=reviewData;
 if(!horizons.includes(reviewHorizon))reviewHorizon=4;
 const picker=$('select',panel);
 picker.innerHTML=weeks.slice().reverse().map(w=>`<option value="${w.d}">${fmt(w.d)} · ${w.rows.length}종목</option>`).join('');
 let windowRows=[];
 const redraw=()=>{
   const h=reviewHorizon,byWeek=reviewMode==='week',full=summary[h];
   const selected=weeks.find(w=>w.d===reviewWeek)||weeks.find(w=>w.d===full.last);
   if(byWeek){
    reviewWeek=selected.d;
    if(!windowRows.includes(selected)){
     const end=Math.max(4,weeks.indexOf(selected)+1);
     windowRows=weeks.slice(end-4,end).reverse();
    }
   }
   // An individual result can be opened and closed with the browser Back button.
   // Save the week in this history entry without adding one per period change.
   if(location.hash.startsWith('#signals/records')){
    const hash=byWeek?'#signals/records/'+selected.d+'/'+h:'#signals/records';
    if(location.hash!==hash)history.replaceState(history.state,'',hash);
   }
   picker.value=selected.d;$('.weekPick',panel).hidden=!byWeek;
   $$('[data-scope]',panel).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.scope===reviewMode)));
   $$('[data-term]',panel).forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.term===h)));
   const rec=byWeek?selected.stats[h]:full;
   const scope=byWeek?fmt(selected.d)+(rec?' 종가부터 '+fmt(rec.end)+' 종가까지':' 기준 · 초록불 '+selected.rows.length+'종목'):`${fmt(full.first)} ~ ${fmt(full.last)} <span class="counts">초록불이 나온 ${full.weeks}주 · ${clean(full.green.n)}건</span>`;
   let content=(byWeek?weekStrip(windowRows,h,selected):'')+`<p class="reviewScope" aria-live="polite">${scope}</p>`;
   if(rec){
    const g=rec.green,c=rec.other,rate=(z,key)=>byWeek?z[key]/z.n*100:z[key];
    const gu=rate(g,'up'),cu=rate(c,'up'),gd=rate(g,'drop'),cd=rate(c,'drop');
    const delta=gu-cu;
    const verdict=byWeek?groupOutcome(g,h):`<div class="verdict">${h}주 뒤 오른 비율은 ${pctRate(gu)===pctRate(cu)?'<b>두 그룹이 거의 같았어요.</b>':'초록불 쪽이 <b>'+(delta>0?'더 높았어요.':'더 낮았어요.')+'</b>'} 도중에 10% 이상 하락한 비율은 초록불 쪽이 ${gd>cd?'높았어요.':gd<cd?'낮았어요.':'같았어요.'}</div>`;
    content+=`${verdict}
    <table class="comparison"><thead><tr><th>${h}주간 기록</th><th>${mark(91,'초록불')}</th><th>90점 미만</th></tr></thead>
    <tbody><tr><th>오른 비율</th><td>${pctRate(gu)}</td><td>${pctRate(cu)}</td></tr>
    <tr><th>평균 등락률</th><td>${percent(g.avg)}</td><td>${percent(c.avg)}</td></tr>
    <tr><th>도중 10% 이상 하락</th><td>${pctRate(gd)}</td><td>${pctRate(cd)}</td></tr></tbody></table>
    <p class="reviewScope">${byWeek?'같은 주의 90점 미만 그룹은 '+c.n+'종목이에요.':'주간 종가 기준이에요. 같은 종목이 여러 주에 걸쳐 포함될 수 있어요.'}</p>`;
   }else{
    content+=`<div class="verdict">아직 ${h}주가 지나지 않아 결과를 집계하지 않았어요.</div><button class="soft" id="latestMature">${h}주 기록이 있는 최근 주 보기</button>`;
   }
   content+=`<details class="methodNotes"><summary>집계 기준과 한계</summary>
    <p>${fmt(today)} 현재 추적하는 ${data.stock.length}종목에서 주별로 점수와 종가가 있는 종목을 사용했어요. 미국 시장의 해당 주 마지막 거래일 종가부터 ${h}주 뒤 마지막 거래일 종가까지 비교해요. 날짜 목록은 초록불이 나온 주만 표시해요.</p>
    <p>시작 주의 점수가 90점 이상이면 초록불, 90점 미만이면 비교 그룹입니다. 한 주에 한 종목을 한 건으로 세며, 신호가 이어지면 매주 집계합니다. 같은 날 여러 종목이 함께 움직일 수 있고 관찰 기간도 겹쳐요. 각각이 독립된 매매 기회라는 뜻은 아닙니다.</p>
    <p>전체 기간에는 ${h}주를 모두 채운 ${clean(full.green.n)}건 중 ${clean(full.up)}건이 올랐고, ${clean(full.drop)}건은 도중에 주간 종가가 시작일 종가보다 10% 이상 하락했어요. 두 경우는 겹칠 수 있어요. 장중이나 주중에만 일어난 하락은 빠져요.</p>
    <p>비교 그룹 ${clean(full.other.n)}건은 먼저 주별로 비율과 평균을 냅니다. 초록불이 10개인 주는 1개인 주보다 10배의 가중치를 줘서 두 그룹의 날짜 구성을 맞췄어요. 당시 상장 종목 전체와 달라 생존 편향이 있고, 세금과 거래비용을 반영하지 않은 과거 통계예요.</p></details>`;
   if(byWeek){
    const ix=horizons.indexOf(h)+2;
    const sorted=selected.rows;
    content+=`<div class="weekResults"><div class="between"><h3>${day(selected.d)} 초록불 ${sorted.length}종목</h3><small>티커 순</small></div>
    <p class="meta">${rec?'종목을 누르면 같은 기간의 차트를 볼 수 있어요.':'기간을 채울 때까지 점수만 표시해요.'}</p>
    <div class="weekGrid" tabindex="0" role="region" aria-label="초록불 전체 종목">${sorted.map(row=>{
       const [t,score]=row,asset=stockMap.get(t),r=row[ix];
       const body=`<span class="weekName"><b>${esc(asset[1])}</b><small>${esc(t)}</small></span><span>${score.toFixed(1)}점</span><strong class="${pnl(r)}">${rec?percent(r):'집계 전'}</strong>`;
       return rec?`<a href="#signals/review/${t}/${selected.d}/${h}">${body}</a>`:`<div>${body}</div>`
    }).join('')}</div></div>`
   }else content+=`<button class="soft reviewLink" id="showWeeks">날짜별로 초록불 종목 보기</button>`;
   $('.reviewBody',panel).innerHTML=content;
   $$('[data-week]',panel).forEach(btn=>btn.onclick=()=>{
    reviewWeek=btn.dataset.week;redraw();
    $('[data-week="'+reviewWeek+'"]',panel)?.focus({preventScroll:true});
   });
   const latest=()=>{reviewMode='week';reviewWeek=full.last;windowRows=[];redraw();panel.scrollIntoView({block:'start'});picker.focus({preventScroll:true})};
   const jump=$('#latestMature',panel)||$('#showWeeks',panel);
   if(jump)jump.onclick=latest;
 };
 $$('[data-scope]',panel).forEach(btn=>btn.onclick=()=>{reviewMode=btn.dataset.scope;redraw()});
 $$('[data-term]',panel).forEach(btn=>btn.onclick=()=>{reviewHorizon=+btn.dataset.term;if(reviewMode==='total')reviewWeek='';redraw()});
 picker.onchange=()=>{reviewWeek=picker.value;windowRows=[];redraw()};
 redraw();
}

