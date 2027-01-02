'use strict';
/* Static view generation also runs in Node. The optional browser code adds chart
   exploration and the complete week archive without fetching raw price files. */
(function () {
 const e = str => String(str).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
 const num = value => value.toLocaleString('ko-KR');
 const sign = (n,digits=2) => (Math.abs(n)<.5*Math.pow(10,-digits)?'':n>0?'+':'−') + Math.abs(n).toFixed(digits) + '%';
 const color = n => n>0?'plus':n<0?'minus':'';
 const nice = date => date.replaceAll('-','.');
 const terms=[4,13,26,52];
 function plot(h,b) {
   const top={4:6,13:15,26:24,52:60}[h];
   const ys=[top,top*2/3,top/3,0];
   const ysText=ys.map((y,i)=>`<span style="top:${i*100/3}%">${y}%</span>`).join('');
   const xs={4:[0,1,2,3,4],13:[0,3,6,9,13],26:[0,6,13,19,26],52:[0,13,26,39,52]}[h];
   const trace=(key)=>b[key].curve.map((v,i)=>(i?'L':'M')+(1000*i/h).toFixed(2)+' '+(300*(1-v/top)).toFixed(2)).join(' ');
   const a=trace('green'), c=trace('other');
   return `<div class="history-chart" data-top="${top}" aria-label="두 그룹의 주별 평균 수익률">
     <div class="y-ticks" aria-hidden="true">${ysText}</div>
     <div class="paths">
      <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
       <defs><linearGradient id="area${h}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#50E3AE" stop-opacity=".23"/><stop offset="1" stop-color="#50E3AE" stop-opacity=".015"/></linearGradient></defs>
       <path d="M0 0H1000 M0 100H1000 M0 200H1000 M0 300H1000" stroke="#435677" stroke-width="1" vector-effect="non-scaling-stroke" fill="none" opacity=".64"/>
       <path fill="url(#area${h})" d="${a} L1000 300 H0 Z"/>
       <path class="strokeAlt" d="${c}" vector-effect="non-scaling-stroke"/>
       <path class="strokeGreen" d="${a}" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="guidePlot" style="left:100%"><i style="top:${100-b.other.curve[h]*100/top}%"></i><i style="top:${100-b.green.curve[h]*100/top}%"></i></div>
      <div class="plot-x" aria-hidden="true">${xs.map(t=>`<span style="left:${100*t/h}%">${t?t+'주':'시작'}</span>`).join('')}</div>
      <output class="plotBubble" hidden></output>
      <input class="probe" type="range" min="0" max="${h}" step="1" value="${h}" hidden aria-label="차트에서 주별 평균 수익률 보기">
     </div>
   </div>`;
 }
 function stats(h,all,profile){
   const s=all.summary[h],g=s.green,o=s.other,b=profile[h], gap=g.avg-o.avg;
   const delta=sign(gap)+'p';
   const row=(label,a,c)=>`<tr><th scope="row">${label}</th><td>${a}</td><td>${c}</td></tr>`;
   return `<div class="returns-view term${h}" data-period="${h}">
     <div class="chartCard">
      <div class="r-values">
       <div><span class="returnLegend mainLine">초록불 <small>90점 이상</small></span><strong>${sign(g.avg)}</strong></div>
       <div><span class="returnLegend altLine">90점 미만</span><strong>${sign(o.avg)}</strong></div>
      </div>
      ${plot(h,b)}
      <div class="r-gap"><span>${h}주 뒤 평균 수익률 차이</span><strong>${delta}</strong></div>
     </div>
     <div class="r-facts">
      <div class="r-period"><strong>초록불 ${num(g.n)}건</strong><span>${nice(s.first).slice(0,7)} ~ ${nice(s.last).slice(0,7)} 신호</span></div>
      <table>
       <thead><tr><th scope="col">${h}주간 기록</th><th scope="col">초록불</th><th scope="col">90점 미만</th></tr></thead>
       <tbody>
        ${row('수익률 중앙값',sign(b.green.median),sign(b.other.median))}
        ${row('오른 비율',g.up.toFixed(1)+'%',o.up.toFixed(1)+'%')}
        ${row('중간에 10% 이상 하락',g.drop.toFixed(1)+'%',o.drop.toFixed(1)+'%')}
       </tbody>
      </table>
      <div class="r-insight"><img src="assets/c_stock.webp" width="60" height="60" alt=""><div><strong>초록불이 앞선 주는 ${s.weeks}주 중 ${b.ahead}주</strong><p>초록불이 많이 켜진 주가 전체 평균에 더 큰 영향을 줘요.</p></div></div>
      <aside class="r-disclose"><strong>계좌 수익률과 어떻게 다른가요?</strong><p>현재 추적하는 510종목만 살펴봐 성과가 높게 보일 수 있어요. 같은 종목도 신호가 이어지면 매주 다시 세요. 실제 체결가와 거래비용·세금·환율을 반영하지 않아 계좌 수익률과 차이가 있어요.</p></aside>
      <details class="r-method"><summary>표본과 수익률 계산 방법<b></b></summary>
      <p>${nice(s.first)}부터 ${nice(s.last)}까지 미국 개별주 중 초록불이 있었고 ${h}주 뒤 종가도 확인할 수 있는 주를 모았어요. 시작 주 마지막 종가에서 ${h}주 뒤 종가까지의 가격 변화를 비교해요.</p>
      <p>한 종목을 한 주에 한 건으로 셌어요. 신호가 이어지면 같은 종목이 여러 번 들어가고 기간도 겹쳐요. 초록불이 많이 나온 몇 주가 전체 평균에 큰 영향을 줄 수 있어요.</p>
      <p>90점 미만 ${num(o.n)}건은 같은 주 초록불 종목 수에 맞춰 비중을 조정했어요. 예를 들어 초록불이 10개인 주는 1개인 주보다 10배 더 반영돼요. 중앙값은 그 비중을 반영해 수익률 순으로 세웠을 때 가운데 값이에요.</p>
      <p>초록불 ${num(g.n)}건 중 마지막 종가가 오른 경우는 ${num(s.up)}건, 기간 중 주간 종가가 시작보다 10% 이상 낮았던 경우는 ${num(s.drop)}건이에요. 두 경우가 겹칠 수 있고 주중에만 발생한 하락은 빠져요.</p>
      <p>각 기간을 채운 기록만 사용해 기간마다 표본이 달라요. 그래프는 선택한 표본을 그대로 두고 시작일부터 매주 수익률을 평균한 값이에요.</p>
      <p>상장폐지 등으로 목록에서 빠진 종목의 기록은 포함되지 않아요. 신호가 나온 주의 종가를 기준으로 삼아 실제 주문 가격과도 차이가 생겨요. 투자금과 보유 수량을 정해 운용한 계좌의 연간 수익률과 직접 비교하기 어려워요.</p><p>초록불은 과거에 비해 가격이 깊게 눌렸다는 표시예요. 매수를 권유하지 않으며, 신호 뒤에도 가격이 더 떨어질 수 있어요.</p>
      </details>
     </div></div>`;
 }
 function history(week,h,names) {
   const stat=week.stats[h],g=stat.green,o=stat.other,ix=2+terms.indexOf(h);
   const rows=week.rows.map(r=>`<li><span>${e(names[r[0]])}<small>${e(r[0])}</small></span><span>${r[1].toFixed(1)}점</span><b class="${color(r[ix])}">${sign(r[ix])}</b></li>`).join('');
   return `<details class="record weekEntry">
     <summary><time datetime="${week.d}">${nice(week.d).slice(2)}</time><span>${g.n}개</span><strong class="${color(g.avg)}">${sign(g.avg)}</strong><span class="${color(o.avg)}">${sign(o.avg)}</span><b></b></summary>
     <div class="excerpt"><h3>${nice(week.d)} ~ ${nice(stat.end)}</h3>
     <p>초록불 ${g.n}개 중 <b class="plus">상승 ${g.up}개</b>${g.flat?' · 보합 '+g.flat+'개':''} · <b class="minus">하락 ${g.n-g.flat-g.up}개</b></p>
     <div class="weekRatio" aria-hidden="true"><i style="flex:${g.up}"></i><i style="flex:${g.flat}"></i><i style="flex:${g.n-g.flat-g.up}"></i></div>
     <p>같은 주 90점 미만 ${o.n}종목과의 차이 <strong>${sign(g.avg-o.avg)}p</strong></p>
     <ol tabindex="0" aria-label="해당 주 초록불 전체 종목과 ${h}주 뒤 수익률">${rows}</ol></div></details>`;
 }
 function group(all,h,names,page=0) {
    const items=all.weeks.filter(w=>w.stats[h]).reverse();
    return items.slice(page*4,page*4+4).map(w=>history(w,h,names)).join('');
 }
 function ledger(h,all,names) {
   return `<section class="return-history term${h}" aria-label="${h}주 뒤 날짜별 기록">
   <div class="history-head"><div><h3>신호일별 평균 수익률</h3><p>날짜를 누르면 ${h}주 뒤 종목별 결과가 보여요.</p></div>
   <label class="date-jump" hidden><select aria-label="신호일 선택"></select></label></div>
   <div class="ledger-head"><span>신호일</span><span>종목 수</span><span>초록불</span><span>90점 미만</span></div>
   <div class="ledger-list">${group(all,h,names)}</div>
   <div class="page-switch" hidden><button type="button" data-move="1">이전 기록</button><span aria-live="polite"></span><button type="button" data-move="-1">다음 기록</button></div></section>`;
 }
 function render(all,profile,names) {
   return `<section id="record" aria-label="미국 개별주 초록불 이후 수익률">
     <div class="return-overview">
      <div class="r-head"><div><span>미국 개별주 · 주간 종가 기준 · 비용 차감 전</span><h2>초록불 이후 평균 수익률</h2><p class="r-context"><b>매수 추천이 아니에요.</b> 초록불 이후에도 더 떨어질 수 있어요.<br>과거 수익률은 미래 수익을 보장하지 않아요.</p></div>
       <div class="term-switch" role="group" aria-label="수익률 비교 기간">${terms.map(h=>`<label><input type="radio" name="horizon" id="weeks${h}" value="${h}" ${h===4?'checked':''}>${h}주 뒤</label>`).join('')}</div>
      </div>
      ${terms.map(h=>stats(h,all,profile)).join('')}
     </div>
     ${terms.map(h=>ledger(h,all,names)).join('')}
    </section>`;
 }
 if(typeof module!=='undefined' && module.exports){module.exports={render,history,group};return}
 const base=document.getElementById('record');
 if(!base)return;
 async function loaded(name){
    const tag=document.getElementById('payload-'+name);
    if(tag)return JSON.parse(tag.textContent);
    const response=await fetch('assets/st/'+name+'.json');
    if(!response.ok)throw Error(name);
    return response.json();
 }
 function enableChart(section,profile){
   const h=+section.dataset.period;
   const box=section.querySelector('.history-chart'),range=box.querySelector('.probe'),guide=box.querySelector('.guidePlot'),bulb=box.querySelector('output'),top=+box.dataset.top;
   const show=(i,live=true)=>{
     const a=profile[h].green.curve[i],b=profile[h].other.curve[i];
     guide.style.left=(100*i/h)+'%';
     guide.children[0].style.top=(100-100*b/top)+'%';
     guide.children[1].style.top=(100-100*a/top)+'%';
     bulb.hidden=!live;
     const mark=i?i+'주 뒤':'시작';
     range.setAttribute('aria-valuetext',mark+' 초록불 '+sign(a)+' 90점 미만 '+sign(b));
     if(live){
       bulb.innerHTML=`<strong>${mark}</strong><span>초록불 ${sign(a)}</span><span>90점 미만 ${sign(b)}</span>`;
       bulb.style.left=Math.min(Math.max(0,i/h*range.clientWidth-62),Math.max(0,range.clientWidth-132))+'px';
       bulb.style.top=i/h>.48?'40%':'-4%';
     }
   };
   let release;
   const reset=()=>{clearTimeout(release);range.value=h;show(h,false)};
   range.hidden=false;
   range.addEventListener('input',()=>show(+range.value));
   range.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'&&!ev.buttons){
     const rect=range.getBoundingClientRect();
     const v=Math.round(h*Math.max(0,Math.min(1,(ev.clientX-rect.left)/rect.width)));
     range.value=v;show(v);
   }});
   range.addEventListener('pointerdown',()=>clearTimeout(release));
   range.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')reset()});
   range.addEventListener('pointerup',ev=>{
     if(ev.pointerType!=='mouse'){show(+range.value);release=setTimeout(reset,2200)}
   });
   range.addEventListener('pointercancel',reset);
   range.addEventListener('blur',reset);
   range.addEventListener('keydown',ev=>{if(ev.key==='Escape')reset()});
   base.addEventListener('change',ev=>{if(ev.target.name==='horizon')reset()});
   reset();
 }
 function enableDates(h,all,names){
   const pane=base.querySelector('.return-history.term'+h);
   const picker=pane.querySelector('select'),pager=pane.querySelector('.page-switch'),list=pane.querySelector('.ledger-list');
   const items=all.weeks.filter(w=>w.stats[h]).reverse();
   const stop=Math.ceil(items.length/4)-1;
   let p=0;
   picker.add(new Option('날짜 선택',''));
   items.forEach((w,i)=>picker.add(new Option(nice(w.d),String(i))));
   const draw=(page,openAt=-1)=>{
     p=Math.max(0,Math.min(stop,page));
     list.innerHTML=group(all,h,names,p);
     picker.value=openAt>=0?String(openAt):'';
     if(openAt>=0)list.children[openAt%4].open=true;
     pager.querySelector('[data-move="1"]').disabled=p===stop;
     pager.querySelector('[data-move="-1"]').disabled=p===0;
     pager.querySelector('span').textContent=(p*4+1)+'–'+Math.min(p*4+4,items.length)+' / '+items.length+'주';
   };
   pager.querySelectorAll('button').forEach(btn=>btn.onclick=()=>draw(p+Number(btn.dataset.move)));
   picker.onchange=()=>{
     if(picker.value==='')draw(0);
     else {
       const choice=+picker.value;
       draw(Math.floor(choice/4),choice);
       const item=list.children[choice%4];
       const rect=item.getBoundingClientRect();
       if(rect.bottom>window.innerHeight||rect.top<0)item.scrollIntoView({block:'start'});
     }
   };
   list.addEventListener('toggle',ev=>{
      const item=ev.target;
      if(item.parentNode!==list)return;
      if(item.open){for(const n of list.children)if(n!==item)n.open=false;picker.value=String(p*4+[...list.children].indexOf(item))}
      else if(!list.querySelector('[open]'))picker.value='';
   },true);
   pager.hidden=false;picker.parentNode.hidden=false;draw(0);
 }
 loaded('return-profile').then(profile=>{
   base.querySelectorAll('.returns-view').forEach(s=>enableChart(s,profile))
 }).catch(()=>{ /* Static charts and the summary remain available. */ });
 Promise.all([loaded('weekly'),loaded('desk')]).then(([all,desk])=>{
   const names=Object.fromEntries(desk.stock.map(([t,n])=>[t,n]));
   for(const h of terms)enableDates(h,all,names);
 }).catch(()=>{
   base.querySelectorAll('.history-head p').forEach(n=>n.textContent='전체 기록을 불러오지 못해 최근 네 주만 표시해요.');
 });
})();
