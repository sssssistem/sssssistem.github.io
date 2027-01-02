'use strict';
// The short disclosure stays with the figure, even when the full guide is closed.
function riskNotice(title,body){
 return `<button class="riskNotice" type="button" data-do="risk" aria-haspopup="dialog">
  <span class="riskTitle">${ic('risk')}<b>${title}</b><span class="riskMore">위험 안내</span></span>
  <span class="riskCopy">${body}</span>
 </button>`;
}
function signalRisk(){
 return riskNotice('초록불은 매수 추천이 아니에요','신호가 켜진 뒤에도 가격은 더 떨어질 수 있어요.');
}
function investmentRisks(){
 show('투자 위험 안내',`<div class="guide riskGuide">
  <div class="riskIntro">${ic('risk')}<div><b>특정 종목의 매수나 매도를 추천하지 않아요.</b>
  <p>신호와 모의 주문표는 참고 자료예요. 실제 투자에서는 원금의 일부 또는 전부를 잃을 수 있어요.</p></div></div>
  <h3>초록불이 켜지면 오를까요?</h3>
  <p>초록불은 과거에 비해 가격이 깊게 눌렸다는 뜻이에요. 90점이 오를 확률 90%를 뜻하지 않아요. 하락이 이어지거나 회복에 오래 걸릴 수 있어요.</p>
  <h3>종목에 붙은 이름표는 어떻게 보나요?</h3>
  <p>시장·업종·종목의 움직임으로 하락 배경을 추정해요. 이름표만으로 실제 원인이나 반등 시점을 알 수 없어요.</p>
  <h3>과거 수익률과 실제 결과는 달라요</h3>
  <p>과거 수익률과 모의 성과는 미래 수익을 보장하지 않아요. 현재 추적하는 종목만 비교하거나 같은 자료로 전략을 여러 번 조정하면 성과가 높아 보일 수 있어요. 체결 가격, 수수료, 세금, 환율에 따라서도 실제 수익은 달라져요.</p>
  <h3>레버리지 상품은 왜 주의해야 할까요?</h3>
  <p>하루 수익률의 배수를 목표로 하는 ETF는 매일 기준을 다시 잡아요. 여러 날 보유하면 지수의 누적 수익률에 배수를 곱한 값과 달라질 수 있고, 하락할 때는 손실도 커질 수 있어요.</p>
  <h3>자료마다 기준일이 달라요</h3>
  <p>종가와 모의 장부는 항목마다 갱신 시점이 달라요. 주간 비교와 복기는 기준일까지의 과거 기록이에요.</p>
  <dl class="riskDates">${data.market.map(m=>`<div><dt>${m.ticker} 신호</dt><dd>${fmt(m.history.at(-1)[0])}</dd></div>`).join('')}
  <div><dt>주간 비교 · 매수일 복기</dt><dd>${fmt(today)}</dd></div>
  <div><dt>종목 점수 · 이름표</dt><dd>${fmt(stockClose.date)}</dd></div>
  <div><dt>모의 조합 성과</dt><dd>${fmt(book.asof)}</dd></div></dl>
 </div>`,'riskDialog');
}
