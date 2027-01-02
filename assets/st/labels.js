'use strict';
// This close is independent of the weekly calendar used for replay and tickets.
const closeMap=new Map(stockClose.stocks.map(([ticker,score,why])=>[ticker,{score,why}]));
const closeCounts=[0,1,2].map(i=>stockClose.stocks.filter(([,n])=>kind(n)===i).length);
const byCause={
 market:{title:'시장 탓',short:'시장 전체가 약세',art:'why_market',line:'하락폭의 절반 이상을 나스닥 움직임으로 설명할 수 있어요.'},
 sector:{title:'업종 탓',short:'비슷한 종목도 하락',art:'why_sector',line:'시장만으로는 부족하지만, 비슷한 10종목의 흐름까지 합치면 하락폭의 절반 이상이 설명돼요.'},
 stock:{title:'종목 탓',short:'개별 종목의 약세',art:'why_stock',line:'시장과 업종의 영향을 빼도 하락폭의 절반 넘게 남아요.'},
 old:{title:'오래 눌림',short:'최근 하락폭 5% 미만',art:'c_stock',line:'눌림 점수는 높지만 최근 60거래일 하락폭이 5% 미만이라 원인을 나누지 않았어요.'}
};
const causeIds=Object.keys(byCause);
const causeCount=k=>stockClose.stocks.filter(([,n,w])=>n>=80&&w&&(!k||w.t===k)).length;
const badgeHtml=w=>w&&byCause[w.t]?`<span class="causeTag" data-reason="${w.t}">${byCause[w.t].title}</span>`:'';
const reasonArt=k=>`<img class="reasonArt" src="assets/${byCause[k].art}.webp" alt="" draggable="false">`;
function reasonsPanel(compact=false){
 const head=compact?`<div class="whyHead"><h3>왜 눌렸을까요?</h3><a href="#signals/stocks/labels">이름표 ${causeCount()}개 보기</a></div>`:'';
 return `<section class="whyPanel ${compact?'whyMini':''}" aria-label="이름표별 종목 수">${head}
 <div class="whyGrid">${causeIds.map(k=>{
  const x=byCause[k],n=causeCount(k);
  const inner=`${compact?'':reasonArt(k)}<span><span class="whyName">${x.title}</span><b>${n}<small>개</small></b></span>`;
  return compact?`<a href="#signals/stocks/${k}" data-reason="${k}">${inner}</a>`:
   `<button type="button" data-reason="${k}" data-cause="${k}" aria-pressed="false">${inner}<small class="whyHint">${x.short}</small></button>`;
 }).join('')}</div></section>`;
}
function reasonGuide(){
 show('이름표를 읽는 법',`<div class="guide reasonGuide">
 <p>${fmt(stockClose.date)} 종가 기준 80점 이상인 종목의 하락을 살펴봤어요. 신호등의 색은 눌림의 정도를, 이름표는 하락을 설명하는 요인을 보여 줘요.</p>
 ${causeIds.map(k=>`<div class="guideReason" data-reason="${k}">${reasonArt(k)}<div><b>${byCause[k].title}</b><p>${byCause[k].line}</p></div></div>`).join('')}
 <h3>막대의 가운데가 기준이에요</h3><p>최근 60거래일 하락폭을 시장, 업종, 종목 순으로 쌓아요. 50% 지점에 먼저 닿는 부분의 이름을 붙여요. 업종은 지난 1년간 주가가 비슷하게 움직인 10종목의 평균을 이용해요. 실제 산업 분류와 다를 수 있어요.</p>
 <p>이름표는 하락 원인을 추정한 결과예요. 점수나 초록불 기준인 90점은 그대로이며, 앞으로 오를 가능성을 뜻하지 않아요.</p></div>`);
}
function reasonCard(ticker,w){
 if(!w||!byCause[w.t])return '';
 const old=w.t==='old',spec=byCause[w.t];
 const portions=[['market','시장',w.m],['sector','업종',w.s],['stock','종목',w.o]];
 const keys=old?'':`<div class="shareLegend">${portions.map(([k,title,n])=>`<span data-reason="${k}"><i></i>${title} <b>${n}%</b></span>`).join('')}</div>`;
 const bar=old?'':`<div class="reasonBar" aria-hidden="true">${portions.map(([k,_,v])=>`<i data-reason="${k}" style="width:${v}%"></i>`).join('')}</div>${keys}`;
 const nums=[[ticker,w.r],...(old?[]:[['나스닥',w.n],['유사 10종목',w.pr]])];
 const peers=w.p?.length?`<p>비슷한 종목 중 ${w.p.map(esc).join(', ')}도 이 종목 하락폭의 절반 이상 내렸어요.</p>`:'';
 return `<section class="reasonCard" data-reason="${w.t}">
 <div class="whyStory">${reasonArt(w.t)}<div><h3>${old?'왜 오래 눌림일까요?':'왜 '+spec.title+'일까요?'}</h3><p>${spec.line}</p></div></div>
 ${bar}<div class="priceContext"><b>60거래일 등락률</b>${nums.map(([name,n])=>`<span>${esc(name)} <strong>${percent(n)}</strong></span>`).join('')}</div>
 ${old?'':`<details class="whyRead"><summary>이름표는 어떻게 정하나요?</summary><p>막대를 왼쪽부터 채워 가운데 50% 선에 닿는 요인으로 정해요. 나스닥에 대한 주가 민감도로 시장 몫을 구하고, 움직임이 비슷한 10종목의 평균에서 시장 몫을 빼 업종 몫을 추정해요. 나머지는 종목 몫이에요.</p>${peers}</details>`}
 <p class="reasonNote">이름표는 최근 하락의 배경을 추정한 결과예요.</p>
 </section>`;
}
function stockSummary(t,score,sector,type,why){
 const floor=floorMap[floorOf(score)][0];
 const now=kind(score)===1?'초록불까지 '+(90-score).toFixed(1)+'점 남았어요.':kind(score)===2?'평소보다 깊게 눌렸어요.':'80점 미만 · 이름표는 80점부터 붙어요.';
 return `<div class="between stockMeta"><span class="meta">${esc(t)} · ${esc(sector)} · ${esc(type)}</span>${star(t)}</div>
 <div class="stockHero ${lamps[kind(score)]}"><div><div class="pairTags">${mark(score)}${badgeHtml(why)}</div>
 <b>${score.toFixed(1)}점 · ${floor}</b><p>${now}</p><small>${fmt(stockClose.date)} 종가</small></div>${mascot('stock')}</div>
 <p class="stockRisk">${ic('risk')}<span><b>매수 추천이 아니에요.</b> 점수가 높아도 주가는 더 떨어질 수 있어요.</span></p>
 ${reasonCard(t,why)}`;
}

