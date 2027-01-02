'use strict';
let formStock='',formDay='';
function stockReviewForm(t,date){
 return `<form id="stockReview" autocomplete="off" novalidate>
  <div class="stockReviewTitle"><label for="stockDay">매수일 복기</label><small>선택한 날의 종가부터 비교해요</small></div>
  <div class="stockReviewEntry">
   <label class="inputLine calendar">${ic('calendar')}<input type="date" id="stockDay" aria-label="매수일" value="${date}" min="${data.calendar[stockMap.get(t)[7]]}" max="${today}" required></label>
   <button class="primary" id="fromStock" type="submit">${ic('ticket')}딱지 보기</button>
  </div>
  <div id="stockDateMsg" role="status" hidden></div>
 </form>`;
}
function issueBox(t=formStock,date=formDay){
 return `<section class="issue">
 <div class="who">${mascot('stock')}<div><h2>내가 산 날, 얼마나 눌렸을까?</h2><p>매수일부터 ${fmt(today)} 종가까지 비교해요.</p></div></div>
 <form id="issueForm" novalidate autocomplete="off">
 <div class="entry"><div class="searchShell"><label class="inputLine">${ic('search')}<input id="sym" type="search" aria-controls="suggestions" aria-expanded="false" aria-autocomplete="list" role="combobox" aria-label="종목명 또는 티커" placeholder="종목 검색" value="${esc(labelOf(t))}"></label><div class="suggest box" id="suggestions" role="listbox" hidden></div></div>
 <label class="inputLine calendar">${ic('calendar')}<input type="date" aria-label="매수일" id="buydate" required value="${date}" min="${data.calendar[stockMap.get(t)?.[7]??0]}" max="${today}"></label>
 <button class="primary issueBtn" type="submit">${ic('ticket')} 기록 보기</button></div>
 <div id="issueMsg" role="status" hidden></div></form></section>`;
}
function labelOf(t){
 if(!t)return '';
 const s=stockMap.get(t);
 if(matchMedia('(max-width:440px), (min-width:761px) and (max-width:960px)').matches)return /^[가-힣]{1,5}$/.test(s[1])?s[1]:t;
 return s[1]===t||s[1].length>13?t:s[1]+' · '+t;
}
// The quick lookup and stock detail use the same trading calendar and suggestions.
function bindIssue(fixedStock=''){
 const form=$(fixedStock?'#stockReview':'#issueForm');
 const q=$('#sym',form),date=$('input[type=date]',form),list=$('#suggestions',form),msg=$('[role=status]',form);
 let hot=0,hits=[],sel=fixedStock||formStock,loadN=0;
 function syncResult(){
  loadN++;msg.hidden=true;
 }
 function hide(){if(!list)return;list.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
 function choose(t){
  const s=stockMap.get(t);if(!s)return;
  sel=t;q.value=labelOf(t);date.min=data.calendar[s[7]];hide();syncResult();
  if(date.value)datesHint(t);else if(s[6]==='w'){msg.hidden=false;msg.textContent='이 종목은 주간 종가가 있는 날만 선택할 수 있어요.'}
 }
 function listHits(all=false){
  hot=0;
  hits=all?[...new Set([sel,...saved,'AAPL','MSFT','NVDA','TSLA','AMZN','GOOGL'])].map(t=>stockMap.get(t)).filter(Boolean).slice(0,7):match(q.value).slice(0,7);
  list.innerHTML=hits.map(([t,n],i)=>`<button id="hit${i}" role="option" aria-selected="${i===hot}" type="button" data-item="${t}"><b>${t}</b>${esc(n)}</button>`).join('')||'<p class="meta">일치하는 종목이 없어요.</p>';
  list.hidden=false;q.setAttribute('aria-expanded','true');if(hits.length)q.setAttribute('aria-activedescendant','hit0')
 }
 function identified(){
  if(sel)return sel;
  const txt=normalize(q.value);if(!txt)return null;
  const found=match(q.value);
  return found.find(s=>s.slice(0,3).some(n=>normalize(n)===txt))?.[0]||(found.length===1?found[0][0]:null);
 }
 async function datesHint(t){
  const id=++loadN;const s=stockMap.get(t);msg.hidden=true;
  if(!s||!date.value)return false;
  if(date.value>today||date.value<data.calendar[s[7]]){
   msg.hidden=false;msg.innerHTML=fmt(data.calendar[s[7]])+'~'+fmt(today)+' 사이의 날짜를 골라 주세요. <button type="button" data-pick="'+today+'">최근일 선택</button>';return false
  }
  let quotes;
  try{quotes=await detail(t)}catch(e){msg.hidden=false;msg.textContent=e.message;return false}
  if(id!==loadN||!msg.isConnected)return false;
  const all=available(quotes);
  const pos=at(all,date.value);
  if(all[pos]!==date.value){
   msg.hidden=false;
   msg.innerHTML=(s[6]==='w'?'주간 종가만 있는 종목입니다. ':'이날의 종가가 없습니다. ')+[all[pos],all[pos+1]].filter(Boolean).map(d=>`<button type="button" data-pick="${d}">${fmt(d)} 선택</button>`).join(' ');
   return false
  }
  return true;
 }
 if(q){
  q.onfocus=()=>{q.select();listHits(!!sel||!q.value)};q.oninput=()=>{sel=null;syncResult();listHits(!q.value)};
  q.onclick=()=>{if(list.hidden)listHits(sel!=null)};
  q.addEventListener('blur',()=>setTimeout(hide,155));
  list.onpointerdown=e=>{if(e.target.closest('[data-item]')&&e.pointerType==='mouse')e.preventDefault()};
  list.onclick=e=>{let el=e.target.closest('[data-item]');if(el)choose(el.dataset.item)};
  q.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){hide();return}
   if(!list.hidden&&hits.length){
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();hot=(hot+(e.key==='ArrowUp'?-1:1)+hits.length)%hits.length;
     $$('button',list).forEach((b,i)=>b.setAttribute('aria-selected',String(i===hot)));q.setAttribute('aria-activedescendant','hit'+hot);$('#hit'+hot).scrollIntoView({block:'nearest'})}
    if(e.key==='Enter'){e.preventDefault();choose(hits[hot][0]);date.focus()}
   }
  };
 }
 date.oninput=syncResult;
 date.onchange=()=>{syncResult();datesHint(identified())};
 msg.onclick=e=>{if(e.target.dataset.pick){date.value=e.target.dataset.pick;msg.hidden=true;date.focus();syncResult()}};
 form.onsubmit=async e=>{
  e.preventDefault();hide();const t=identified();
  if(!t||!date.value){msg.hidden=false;msg.textContent=t?'매수일을 선택해 주세요.':'목록에 있는 종목명 또는 티커를 확인해 주세요.';return}
  if(!await datesHint(t)||!form.isConnected||(fixedStock&&!modal.open))return;
  formStock=t;formDay=date.value;
  if(fixedStock)modal.close();
  go('#signals/review/'+t+'/'+date.value);
 };
}
function available(q){
 if(q.wp)return q.w.map(i=>data.calendar[i]);
 const dates=[];q.p.forEach((p,i)=>{if(p!=null)dates.push(data.calendar[q.i+i])});return dates
}
function measure(t,d,q,term=0,weeklyData=null){
 const i=data.calendar.indexOf(d),j=at(q.w,i);
 if(i<0||j<0)return null;
 const price=q.wp?q.wp[j]:q.p[i-q.i];if(!price||q.wp&&i!==q.w[j])return null;
 const finish=term?q.w[j+term]:data.calendar.length-1;
 if(finish==null||(term&&i!==q.w[j]))return null;
 const score=q.s[j],days=q.wp?q.w.slice(j,term?j+term+1:undefined):q.p.slice(i-q.i,finish-q.i+1).map((p,k)=>p==null?null:k+i).filter(x=>x!==null);
 const values=days.map((k,z)=>((q.wp?q.wp[j+z]:q.p[k-q.i])/price-1)*100);
 // The fixed-week table and chart share a single full-precision return.
 // The existing normalized daily series is used for intermediate chart points.
 if(term&&weeklyData){
  const record=weeklyData.weeks.find(w=>w.d===d);
  const pos=weeklyData.horizons.indexOf(term);
  const row=record?.rows.find(item=>item[0]===t);
  if(pos>=0&&row&&record.stats[term]?.end===data.calendar[finish]&&Number.isFinite(row[pos+2])){
   values[values.length-1]=row[pos+2];
  }
 }
 const bench=days.map(k=>(data.spy[k]/data.spy[i]-1)*100);
 const ret=values.at(-1),b=bench.at(-1),low=Math.min(...values);
 return {t,d,name:stockMap.get(t)[1],score,k:kind(score),sdate:data.calendar[q.w[j]],weekly:!!q.wp,days,values,bench,ret,b,low,lowDate:data.calendar[days[values.indexOf(low)]],term,end:data.calendar[finish],n:finish-i}
}
function linesFor(r){
 const first=['80점 미만의 눌림 구간이에요.','눌림이 큰 편이었어요.','평소보다 많이 눌렸던 날이에요.'][r.k];
 if(!r.n)return [first,'아직 다음 거래일 기록이 없어요.'];
 const fall=r.low<0?'도중에 시작 종가보다 '+percent(Math.abs(r.low)).replace(/^\+/,'')+' 더 빠졌어요.':'시작 종가 아래로 내려가지 않았어요.';
 return [first,fall];
}
function chartMarkup(r){
 if(!r.n)return '<div class="empty">이후 거래일이 아직 없어요.</div>';
 const high=Math.max(...r.values,...r.bench,1),low=Math.min(...r.values,...r.bench,-1),w=568,h=192,y=n=>(high-n)/(high-low)*h;
 const lines=[high,0,low].filter((n,i)=>i!==1||(y(0)>20&&y(0)<h-20)).map(n=>`<path d="M0 ${y(n)}H${w}" stroke="currentColor" opacity=".16" stroke-dasharray="5 5"/><text x="${w+10}" y="${y(n)+5}" fill="currentColor" font-size="15">${percent(n,0)}</text>`).join('');
 return `<div class="trace" tabindex="0" role="slider" aria-label="거래일별 등락률" aria-valuemin="0" aria-valuemax="${r.days.length-1}" aria-valuenow="${r.days.length-1}">
 <div class="chartStats" id="trendLabel"></div>
 <svg viewBox="-5 -14 652 225" aria-hidden="true">${lines}
 <path d="${pathOf(r.bench,w,h,high,low)}" class="peer" stroke-width="3" stroke-dasharray="7 5" fill="none"/>
 <path d="${pathOf(r.values,w,h,high,low)}" stroke-width="4" fill="none" stroke="var(--accent)" stroke-linejoin="round"/>
 <g id="probeLine"><path d="M0 -4v202" stroke="currentColor" opacity=".3"/><circle r="6" fill="var(--accent)"/></g></svg>
 <div class="between meta"><span>${fmt(r.d)}</span><span>${fmt(r.end)}</span></div></div>`
}
function attachTrace(r){
 if(!r.n)return;
 const root=$('.trace'),n=r.values.length-1,hi=Math.max(...r.values,...r.bench,1),lo=Math.min(...r.values,...r.bench,-1);
 let index=n;
 function probe(i){
  index=Math.max(0,Math.min(n,i));
  $('#probeLine').setAttribute('transform','translate('+(568*index/n)+' 0)');
  $('#probeLine circle').setAttribute('cy',192*(hi-r.values[index])/(hi-lo));
  $('#trendLabel').innerHTML=`<small>${fmt(data.calendar[r.days[index]])}</small><b>${r.t} ${percent(r.values[index])}</b><span>SPY ${percent(r.bench[index])}</span>`;
  root.setAttribute('aria-valuenow',index);root.setAttribute('aria-valuetext',$('#trendLabel').innerText)
 }
 const svg=$('svg',root);
 svg.onpointermove=svg.onpointerdown=e=>{const rect=svg.getBoundingClientRect();probe(Math.round((((e.clientX-rect.left)/rect.width)*652-5)/568*n))};
 svg.onpointerleave=e=>{if(e.pointerType==='mouse')probe(n)};
 root.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();probe(index+(e.key==='ArrowRight'?1:-1))}};
 probe(n)
}
async function drawTicket(r,canvas){
 const masc=new Image();masc.src='assets/c_'+['news','accum','stock'][r.k]+'.webp';
 await Promise.all([document.fonts.ready,masc.decode().catch(()=>null)]);
 canvas.width=1600;canvas.height=1860;
 const g=canvas.getContext('2d');g.scale(2,2);
 const navy='#162a45', gray='#5b6980',yellow='#ffda56',bg='#fffdf6',tint=['#e54a43','#ad7000','#008761'][r.k];
 function rect(x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()}
 function text(s,x,y,z=30,c=navy,weight=700,align='left',max=720){
  g.font=weight+' '+z+'px Pretendard, sans-serif';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y,max)
 }
 function line(y){g.beginPath();g.setLineDash([8,7]);g.moveTo(78,y);g.lineTo(722,y);g.strokeStyle='#c9c6b7';g.lineWidth=2;g.stroke();g.setLineDash([])}
 rect(0,0,800,930,0,yellow);
 text('바닥 신호등',49,65,33,navy,840);
 text('시스템 트레이딩',747,64,24,navy,740,'right');
 rect(43,107,714,757,28,'#efb935');rect(43,97,714,757,28,bg);
 for(let i=0;i<22;i++){for(let y of [96,854]){g.beginPath();g.arc(76+i*31,y,7,0,2*Math.PI);g.fillStyle=yellow;g.fill()}}
 rect(82,151,129,54,27,navy);
 for(let i=0;i<3;i++){g.beginPath();g.arc(109+i*37,178,13,0,2*Math.PI);g.fillStyle=i===r.k?['#ff574e','#ffca23','#16df9a'][i]:'#41526a';g.fill()}
 text(r.term?r.term+'주 복기 기록':'매수일 복기 기록',233,197,45,navy,845);
 line(234);
 text('종목',84,294,29,gray,550);text(r.name,268,295,34,navy,820,'left',280);
 text(r.term?'기준일':'매수일',84,367,29,gray,550);text(fmt(r.d),268,367,33,navy,760);
 text('눌림 점수',84,440,29,gray,550);text(r.score.toFixed(1)+'점',268,440,38,tint,850);
 text(fmt(r.sdate)+' 종가 기준',84,488,24,gray,540);
 g.save();g.translate(626,362);g.rotate(-.23);g.strokeStyle=tint;g.lineWidth=6;
 for(let a of [96,88]){g.beginPath();g.arc(0,0,a,0,2*Math.PI);g.stroke();g.lineWidth=1.6}
 text(names[r.k],0,-4,42,tint,875,'center');text(['80점 미만','80점대','90점 이상'][r.k],0,37,27,tint,780,'center');g.restore();
 line(521);
 text(r.term?r.term+'주 뒤 등락률':'그 뒤의 등락률',84,588,31,navy,770);text(fmt(r.end)+'까지',84,629,25,gray,540);
 text(r.n?percent(r.ret):'관찰 전',714,610,63,r.ret>0?'#dd463f':r.ret<0?'#2865c6':navy,870,'right',380);
 rect(79,667,642,142,24,'#fff0bd');
 if(masc.naturalWidth)g.drawImage(masc,95,679,123,123*masc.naturalHeight/masc.naturalWidth);
 const [a,b]=linesFor(r);text(a,236,730,29,navy,800,'left',463);text(b,236,772,27,navy,600,'left',463);
 text('과거 기록 · 매수 추천 아님 · 원금 손실 가능',400,906,28,'#493812',730,'center');
}
function statBox(title,value,sub='',tone=''){return `<div><small>${title}</small><strong class="${tone}">${value}</strong><small>${sub}</small></div>`}
function buildResult(r,id){
 const badge=names[r.k],s=r.n>0;
 $('#issued').innerHTML=`<div class="resultGrid"><div class="passSide">
 <canvas id="ticketArt" aria-label="${esc(r.name)} ${fmt(r.d)} 기준, ${fmt(r.sdate)} 주간 점수 ${r.score}, ${badge}, ${fmt(r.end)}까지 ${s?percent(r.ret):'관찰 전'}. 매수 추천이 아니며 원금 손실이 발생할 수 있습니다."></canvas>
 <div class="actions"><button id="saveImg" class="primary" disabled>${ic('download')}그림 저장</button><button id="sharePic" class="soft" hidden>${ic('share')}공유</button><button class="soft" id="copyLink">${ic('link')}링크 복사</button></div>
 <div class="caption">링크에는 선택한 종목과 날짜가 포함돼요. 공유 전에 확인해 주세요.</div>
 </div><div class="box resultInfo">
 <div class="between"><h2>${esc(r.name)} <small>${r.t}</small></h2>${star(r.t)}</div>
 <p class="meta">${fmt(r.d)}부터 ${fmt(r.end)}까지 · ${r.term?r.term+'주간':r.n+'거래일 경과'}</p>
 <div class="metrics">${statBox(r.term?r.term+'주 뒤 등락률':'그 뒤의 등락률',s?percent(r.ret):'—','선택일 종가 대비',pnl(r.ret))}${statBox('최대 추가 하락',s?percent(r.low):'—',s&&r.low<0?fmt(r.lowDate):r.weekly?'주간 종가 기준':'일별 종가 기준',pnl(r.low))}${statBox('SPY와 차이',s?percent(r.ret-r.b)+'p':'—',s?'SPY '+percent(r.b):'관찰 전',pnl(r.ret-r.b))}</div>
 ${chartMarkup(r)}
 ${riskNotice('이 기록은 매수 추천이 아니에요','과거 종가로 계산했어요. 실제 수익이나 손실은 체결 가격과 비용에 따라 달라져요.')}
 <p class="note">${ic('info')}<span>${r.sdate!==r.d?`매수일인 ${day(r.d)}까지 확인할 수 있던 주간 신호는 <b>${day(r.sdate)} 종가 기준 ${r.score.toFixed(1)}점</b>입니다. 수익률은 ${day(r.d)} 종가부터 계산했습니다.`:'선택한 거래일 종가로 확정된 주간 신호를 썼습니다. 장중 매수 시점의 점수와 다를 수 있습니다.'} ${r.weekly?'주간 종가만 있어 주중 하락은 포함되지 않습니다.':r.term?'이 차트와 최대 추가 하락에는 주중의 일별 종가까지 포함합니다.':''}</span></p>
 <div class="actions"><button class="soft" data-stock="${r.t}">일간 초록불 기록</button>${r.term?`<a class="soft" href="#signals/records/${r.d}/${r.term}">같은 주 종목 보기</a><a class="soft" href="#signals/review/${r.t}/${r.d}">최근 종가까지 보기</a>`:'<a class="soft" href="#signals/records">초록불 이후 수익률</a>'}</div></div></div>`;
 attachTrace(r);
 const canvas=$('#ticketArt'),name='SSISTEM_'+r.t+'_'+r.d+(r.term?'_'+r.term+'w':'')+'.png';
 drawTicket(r,canvas).then(()=>{if(id!==visitId)return;canvas.toBlob(blob=>{
  if(!blob||id!==visitId)return;
  // Use a native image so mobile browsers can also save it with a long press.
  const reader=new FileReader();
  reader.onload=()=>{
   if(id!==visitId)return;
   const card=new Image();card.id='ticketArt';card.alt=canvas.getAttribute('aria-label');
   card.onload=()=>{if(id===visitId&&canvas.isConnected)canvas.replaceWith(card)};
   card.src=reader.result;
  };
  reader.readAsDataURL(blob);
  let b=$('#saveImg');b.disabled=false;
  b.onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)};
  const f=new File([blob],name,{type:'image/png'});
  if(navigator.canShare?.({files:[f]})){$('#sharePic').hidden=false;$('#sharePic').onclick=()=>navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')toast('그림을 저장한 뒤 공유해 주세요.')})}
 },'image/png')}).catch(()=>toast('그림을 만들지 못했습니다. 다시 시도해 주세요.'));
 $('#copyLink').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);toast('복기 링크를 복사했어요.')}catch{show('복기 링크','<input class="copy" readonly value="'+esc(location.href)+'">');$('.copy').select()}}
}
async function ticket(t,d,id,term=0){
 const selected=stockMap.has(t)&&data.calendar.includes(d);
 if(selected){formStock=t;formDay=d}
 const parent=term&&selected?'#signals/records/'+d+'/'+term:stockTabHref;
 view.innerHTML=`<div class="recordNav between">
  <a href="${parent}" ${term&&selected?'':'data-signal-tab="stocks"'}>${ic('left')}${term&&selected?'날짜별 종목':'종목 신호등'}</a>
  ${selected?`<button data-stock="${esc(t)}" data-change-date>${ic('calendar')} 매수일 변경</button>`:''}</div>
  <h1 class="recordTitle">${term?'신호 이후 '+term+'주 수익률':'매수일 복기'}</h1>
  <div id="issued" aria-live="polite">${selected?'<div class="loader">기록을 불러오고 있어요.</div>':'<p class="empty">종목이나 날짜가 기록에 없어요. 종목 신호등에서 다시 선택해 주세요.</p>'}</div>`;
 if(!selected)return;
 try{
  let q=await detail(t);
  if(term)await loadReview();
  if(id!==visitId)return;
  if(term&&!reviewData)throw Error('주간 비교 자료를 불러오지 못했어요. 다시 열어 주세요.');
  const r=measure(t,d,q,term,reviewData);
  if(!r)throw Error(term?'이 기간의 주간 기록을 확인할 수 없어요. 다른 기간을 선택해 주세요.':'이 날짜에는 사용할 수 있는 종가가 없어요. 다른 날짜를 선택해 주세요.');
  buildResult(r,id);
 }catch(e){if(id===visitId)$('#issued').innerHTML='<p class="empty">'+esc(e.message)+'</p>'}
}

