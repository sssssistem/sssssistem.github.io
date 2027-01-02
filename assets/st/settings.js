'use strict';
// Keep the header shortcuts and settings page on the same preferences.
const homeMarketKey='st-home-market';
let homeTicker='QQQ',settingsSaved=true;
try{
 const stored=localStorage.getItem(homeMarketKey);
 if(stored==='SOXX')homeTicker=stored;
}catch{settingsSaved=false}
function savePreference(key,value){
 try{localStorage.setItem(key,value)}catch{settingsSaved=false}
}
function openingMarket(markets){
 return Math.max(0,markets.findIndex(m=>m.ticker===homeTicker));
}
function chooseHomeMarket(ticker){
 if(!['QQQ','SOXX'].includes(ticker))return;
 homeTicker=ticker;
 savePreference(homeMarketKey,ticker);
 syncPreferences();
}
function chooseTheme(tone){
 const root=document.documentElement;
 if(tone==='night')root.dataset.night='1';else root.removeAttribute('data-night');
 savePreference('walk-theme',tone);
 setTheme();
 syncPreferences();
}
function syncPreferences(){
 if(nowPage!=='settings')return;
 const active=document.documentElement.hasAttribute('data-night')?'night':'day';
 for(const control of $$('input[name="appearance"]',view))control.checked=control.value===active;
 for(const control of $$('input[name="firstMarket"]',view))control.checked=control.value===homeTicker;
 const moving=Living.enabled();
 $('#prefMotion').checked=moving;
 $('#prefMotionHint').textContent=moving?'직원이 움직이고 회의가 자동으로 진행돼요.':'회의 대사는 직접 넘길 수 있어요.';
 $('#prefStorage').textContent=settingsSaved?'이 브라우저에 자동으로 저장돼요.':'저장이 제한되어 이 탭에서만 적용돼요.';
}
function settingsPage(){
 const looks=[['day','밝은 화면','accum'],['night','어두운 화면','alpha']];
 const markets=[['QQQ','나스닥 100'],['SOXX','미국 반도체']];
 const count=new Set(saved.filter(t=>stockMap.has(t))).size;
 view.innerHTML=`<div class="prefHeading"><h1>설정</h1><p id="prefStorage" role="status"></p></div>
 <div class="prefLayout">
  <section class="box prefDisplay" aria-labelledby="displayTitle">
   <h2 id="displayTitle">화면 모드</h2>
   <div class="prefLooks" role="radiogroup" aria-labelledby="displayTitle">
   ${looks.map(([mode,title,character])=>`<label class="prefLook">
    <input type="radio" name="appearance" value="${mode}">
    <span class="lookTile ${mode}">
     <span class="lookArt" aria-hidden="true">${mascot(character)}</span>
     <span class="lookName">${title}<span class="lookCheck">${ic('check')}</span></span>
    </span>
   </label>`).join('')}
   </div>
   <label class="prefMotion">
    <span><b id="prefMotionName">애니메이션</b><span id="prefMotionHint"></span></span>
    <input type="checkbox" role="switch" aria-labelledby="prefMotionName" aria-describedby="prefMotionHint" id="prefMotion">
    <span class="motionTrack" aria-hidden="true"></span>
   </label>
  </section>
  <section class="box prefMarket">
   <h2 id="marketPrefTitle">홈에서 먼저 볼 지수</h2>
   <div class="marketChoices" role="radiogroup" aria-labelledby="marketPrefTitle">
    ${markets.map(([ticker,name])=>`<label>
     <input type="radio" name="firstMarket" value="${ticker}">
     <span class="indexPick"><span><b>${ticker}</b><small>${name}</small></span>${ic('check')}</span>
    </label>`).join('')}
   </div>
  </section>
  <section class="box prefLinks" aria-label="관심 종목과 이용 안내">
   <a href="#signals/stocks/stars">${ic('star')}<span>관심 종목</span><small>${count}개</small>${ic('right')}</a>
   <button type="button" data-do="help">${ic('light')}<span>신호등 읽는 법</span>${ic('right')}</button>
   <button type="button" data-do="risk" aria-haspopup="dialog">${ic('risk')}<span>투자 위험 안내</span>${ic('right')}</button>
   <button type="button" data-do="ledger">${ic('office')}<span>모의 운용 계산 기준</span>${ic('right')}</button>
  </section>
  <section class="box prefLinks" aria-label="앱과 전체 기록">
   <a href="app.html">${ic('settings')}<span>앱 설치와 푸시 알림</span>${ic('right')}</a>
   <a href="classic.html">${ic('house')}<span>기존 투자전략실</span>${ic('right')}</a>
   <a href="score.html">${ic('light')}<span>지수별 신호 기록</span>${ic('right')}</a>
   <a href="market.html">${ic('list')}<span>시장 브리핑</span>${ic('right')}</a>
   <a href="overview.html">${ic('office')}<span>운용 장부 전체 보기</span>${ic('right')}</a>
   <a href="records.html">${ic('calendar')}<span>신호 기록</span>${ic('right')}</a>
   <a href="stocks.html">${ic('star')}<span>종목 상세 기록</span>${ic('right')}</a>
   <a href="#strategy/five/trades">${ic('clock')}<span>퇴근 후 5분 주문표</span>${ic('right')}</a>
  </section>
 </div>`;
 for(const input of $$('input[name="appearance"]',view))input.onchange=()=>chooseTheme(input.value);
 for(const input of $$('input[name="firstMarket"]',view))input.onchange=()=>chooseHomeMarket(input.value);
 $('#prefMotion').onchange=e=>Living.setEnabled(e.target.checked);
 syncPreferences();
}
