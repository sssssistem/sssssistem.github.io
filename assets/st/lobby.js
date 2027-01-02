'use strict';
// The replay uses the last joint weekly observation. The operations ledger is independent.
function lastWeeklyGreen(m,breadth){
 const dates=new Set(breadth.map(r=>r[0]));
 return m.history.findLast(r=>r[1]>=90&&dates.has(r[0]))||m.history.findLast(r=>r[1]>=90);
}
const residents=[
 ['index','한지수 팀장'],['stock','나종목 대리'],['bitgak','강빗각 과장'],['alpha','알파 수석연구원'],
 ['tide','강물결 실장'],['accum','차곡곡 주임'],['news','김속보 기자'],['five','오분만 사원']
];
function briefingModel(m,breadth,replay,latest){
 const prior=lastWeeklyGreen(m,breadth);
 const current=(replay&&prior)||m.history.at(-1);
 const [date,score]=current,previous=m.history[m.history.indexOf(current)-1];
 const [week,red,yellow,green]=(!replay&&latest)||breadth.findLast(w=>w[0]<=date);
 const ticker=m.ticker,total=red+yellow+green,level=kind(score),past=date!==m.history.at(-1)[0];
 const difference=previous?+(score-previous[1]).toFixed(1):0;
 const change=difference?'직전보다 '+Math.abs(difference).toFixed(1)+'점 '+(difference>0?'높아졌어요.':'낮아졌어요.'):'직전과 같아요.';
 const signal='#signals/'+ticker+(past?'/'+date:'');
 const stock=past&&green?'#signals/records/'+week+'/4':'#signals/stocks';
 const scoreText=score.toFixed(1)+'점';
 const boardStatus=level===2?'깊은 눌림 구간':'초록불까지 '+(90-score).toFixed(1)+'점';
 const stockStatus=green?'초록불 '+green+'개':'초록불은 없어요';
 const thread=[
  [4,past?day(date)+' 시장을 다시 볼까요?':ticker+' 마감부터 볼까요?'],
  [0,ticker+' '+scoreText+'이에요. '+['빨간불이에요.','노란불로 표시돼요.','깊게 눌린 구간이에요.'][level]],
  [4,['그럼 종목들도 비슷한가요?','종목 중에 초록불도 있나요?','종목들도 같이 눌렸나요?'][level]],
  [1,green?total+'개 중 '+green+'개가 초록불이에요.':day(week)+'엔 노란불 '+yellow+'개, 초록불은 없어요.'],
  [7,['점수가 낮으면 무조건 비싼가요?','90점이 되면 오를까요?','초록불이면 이제 오를까요?'][level]],
  [3,level===0?'점수는 평소에 비해 얼마나 눌렸는지 보여 줘요.':'매수 추천은 아니에요. 더 떨어질 수 있어요.'],
  [2,'추세선을 넘었는지도 따로 봐야겠네요.'],
  [4,'좋아요. 지난 기록도 같이 살펴봐요.']
 ];
 return {date,week,ticker,score,scoreText,boardStatus,change,level,past,red,yellow,green,total,signal,stock,stockStatus,thread,canReplay:!!prior};
}
function dayBoards(m){
 const a=[
  {name:'바닥 신호등',date:m.ticker+' · '+cut(m.date),main:(m.past?'그날은 ':'지금은 ')+names[m.level],note:m.scoreText+' · '+m.boardStatus,link:m.signal,color:['#ff7971','#ffd16c','#65efb9'][m.level],signal:true},
  {name:'종목 신호등',date:cut(m.week)+(m.past?' 주간':' 종가'),main:'초록불 '+m.green+'개',note:'전체 '+m.total+'개 · 노란불 '+m.yellow+'개',link:m.stock,color:'#85edd5'}
 ];
 if(!m.past){
  a.splice(1,0,{name:'모의 운용',date:cut(book.start)+' ~ '+cut(book.asof),main:pct(totalReturn),note:'S&P 500 '+pct(spReturn)+' · 낙폭 '+pct(book.now.mdd),link:'#office/performance',color:'#ffdb89'});
  a.push({name:'퇴근 후 5분',date:cut(SIM.orders.date)+' 종가',main:'주문표 '+nOrder+'건',note:'매수 '+countOrders('buy')+'건 · 매도 '+countOrders('sell')+'건',link:'#strategy/five',color:'#ffb991'});
 }
 return a;
}
function staffMemo(m){
 const weekly='종목 '+m.total+'개 중 초록불 '+m.green+'개';
 const sea=portCount(portsToday);
 return [
  [m.ticker+' '+m.scoreText+' · '+names[m.level],m.signal,'지수 신호등'],
  [weekly,m.stock,m.past?'당시 종목':'종목 신호등'],
  ['4시간마다 선을 살펴봐요.','#strategy/bitgak','빗각 파이널'],
  [m.past?'TQQQ 투자 비중을 조절해요.':'출력 '+fnum(al.pct)+'로 가동 중!','#strategy/alpha','ALPHA'],
  [m.past?'네 시장의 물때를 따로 봐요.':sea?tideTitle(sea):'네 항구 모두 썰물이에요.','#strategy/tide','TIDE'],
  [m.past?'시장에 눌림이 오면 나눠 모아요.':'한도 '+apr.cap+'% 중 '+fnum(apr.principal)+' 모았어요.','#strategy/accum','적립식'],
  [m.green?'초록불 이후 성적을 볼까요?':'내가 산 날은 무슨 불이었을까요?',m.green?m.stock:'#signals/lookup',m.green?'초록불 이후 수익률':'매수일 복기'],
  [m.past?'퇴근길에 주문표를 확인해요.':nOrder?'주문 '+nOrder+'건, 한 정거장이면 돼요!':'주문이 없으니 오늘은 영화 한 편!','#strategy/five','퇴근 후 5분']
 ];
}
function lobbyHelp(){
 show('투자전략실 이용 안내',`<div class="guide">
  <h3>전광판과 직원</h3><p>전광판을 옆으로 넘기면 다른 소식을 볼 수 있어요. 전광판이나 직원의 말풍선을 누르면 해당 화면이 열려요.</p>
  <h3>오늘의 브리핑</h3><p>휴대폰에서는 브리핑을 위로 밀어 펼치고, 손잡이를 아래로 당겨 접을 수 있어요. 뉴스 제목을 누르면 날짜와 요약, 자료 출처를 볼 수 있어요.</p>
  <h3>전략 회의</h3><p>QQQ와 SOXX를 바꾸거나 지난 초록불을 선택해 보세요. 브리핑은 지수와 개별주에 각각 표시된 종가를 사용해요. 지난 초록불에서는 그날까지 나온 주간 자료만 살펴봐요. 회의 중 전광판을 누르면 다음 대사로 넘어가요.</p>
  <h3>신호와 운용 기록의 기준일</h3><p>지수는 ${indexDates()}, 종목과 이름표는 ${fmt(stockClose.date)}, 모의 조합은 ${fmt(book.asof)} 기준이에요. 지난 초록불을 볼 때도 실제 모의 장부는 해당 장부의 날짜를 유지해요. 뉴스는 홈을 열 때 운영 홈페이지에서 불러와요. 연결되지 않으면 저장된 날짜의 뉴스를 보여 줘요. 신호와 모의 운용은 표시된 날짜의 기록이에요.</p>
  <p>초록불은 과거보다 깊게 눌렸다는 뜻이에요. 매수 추천이 아니며 이후에도 가격은 더 떨어질 수 있어요.</p>
  <button type="button" data-do="ledger" class="soft wide">모의 성과 계산 기준</button></div>`);
}
function lobbyLedger(){
 return `<section class="quickFund" aria-label="모의 운용 요약">
 <div class="fundLabel"><span>모의 운용</span><small>${cut(book.start)} ~ ${cut(book.asof)}</small><button data-do="ledger">계산 기준 ${ic('info')}</button></div>
 <a href="#office/performance" class="fundNumbers"><span>누적 수익률<b>${pct(totalReturn)}</b></span>
 <span>S&amp;P 500<b>${pct(spReturn)}</b></span><span>최대 낙폭<b>${pct(book.now.mdd)}</b></span></a>
 <a href="#office/performance" class="fundMore"><span>S&amp;P 500 대비 ${pct(totalReturn-spReturn)}p</span><span>${ic('graph')} 성과 비교</span></a></section>`;
}
function lobbyLineup(){
 return `<section class="lobbyRoster"><div class="briefTop"><h2>최근 근무 소식</h2><a href="#office">근무표 보기</a></div>
 <div class="snaps">${teams.map(t=>{
    const c=shiftBook[t.key],s=c.scenes[c.index];
    const tag={tide:'현금 대기',five:'주문 '+nOrder+'건',bitgak:'추세선 측량',alpha:'출력 '+fnum(al.pct),accum:'원금 '+fnum(apr.principal)};
    return `<a class="snap" href="${navTeam(t.key)}"><span class="snapArt">${shiftImage(s,'loading="lazy"')}</span><span><strong>${c.person}</strong><small>${tag[t.key]}</small></span></a>`
 }).join('')}</div></section>`;
}
function lobby(){
 view.innerHTML=`<div class="foyer">
  <div class="roomWindow"><section class="roomVista" aria-label="시스템 트레이딩 투자전략실">
   <img class="lobbyWall" src="assets/office-b.webp" alt="" fetchpriority="high" draggable="false">
   <canvas class="roomCast" width="880" height="1223" aria-hidden="true"></canvas>
   <div class="roomBoard" aria-label="사내 전광판">
    <div class="dispatch" aria-live="polite" aria-atomic="true"></div>
    <div class="bulletins" role="group" aria-label="전광판 소식 선택"></div>
   </div>
   <div class="castSeats">${residents.map(([k,n],i)=>`<button type="button" data-resident="${i}" aria-label="${n}의 업무 듣기"></button>`).join('')}</div>
   <div id="roomTalk" aria-live="polite" aria-atomic="true"></div>
  </section></div>
  <button class="briefShade" type="button" aria-label="사무실로 돌아가기" tabindex="-1" hidden></button>
  <section class="briefPane" aria-labelledby="briefHeading">
   <div class="briefBar">
    <button id="briefGrip" type="button" aria-controls="briefScroll" aria-label="브리핑 펼치기" aria-expanded="false"><span></span></button>
    <div class="briefTop"><h1><button id="briefHeading" type="button" aria-controls="briefScroll" aria-expanded="false">오늘의 브리핑</button></h1>
     <button id="convene" type="button" aria-pressed="false">${ic('play')} 회의 시작</button>
     <button id="expandBrief" type="button" aria-controls="briefScroll" aria-expanded="false">전체 보기</button></div>
   </div>
   <div id="briefScroll">
   <div id="roundTable" hidden><div id="boardWords"></div><div class="meetButtons"><button type="button" id="previousTalk">이전 대사</button><span id="turnNo"></span><button type="button" id="nextTalk">다음 대사</button></div></div>
   <section id="headlines" aria-label="주요 뉴스">
    <div class="pressFilters" role="group" aria-label="뉴스 분류" hidden></div>
    <div id="storyList"></div><div id="pressDates" hidden></div>
   </section>
   <section class="briefMarkets" aria-label="브리핑 시장 선택">
    <div class="briefControls"><div class="briefSwitch" role="group" aria-label="시장">${data.market.map((v,i)=>`<button type="button" data-bmarket="${i}">${v.ticker}</button>`).join('')}</div>
    <button id="briefReplay" type="button"></button></div>
    <div id="newsLines"></div>
   </section>
   ${lobbyLedger()}
   ${lobbyLineup()}
   <div class="briefFoot"><p>${BOOK_NOTICE}</p><button type="button" data-do="help">자료와 계산 기준</button></div>
   </div>
  </section></div>`;
 const room=$('.roomVista'),goMeet=$('#convene'),banner=$('.roomBoard'),strip=$('.bulletins');
 const koreaHour=(new Date().getUTCHours()+9)%24;
 room.classList.toggle('evening',koreaHour<6||koreaHour>=18);
 let market=openingMarket(data.market),replay=false,q,slides,slide=0,turn=-1,asked=false,elapsed=0,swipeStart=null,blocked=0;
 const talk=$('#roomTalk'),meeting=$('#roundTable');
 const troupe=makeCompany(room,talk),drawer=mountBriefing(room);
 function showSlide(index){
   slide=(index+slides.length)%slides.length;
   const v=slides[slide];
   $('.dispatch').innerHTML=`<a href="${v.link}" style="--display-color:${v.color}" aria-label="${v.name} 상세 보기 · ${v.main} · ${v.note} · 매수 추천 아님 · 원금 손실 가능">
     <span class="tickerTop"><b>${v.name}</b><span>${v.date}</span></span>
     <span class="broadcastMain">${v.main}${v.signal?`<i class="miniLamps" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i===q.level?'lit':''}"></i>`).join('')}</i>`:''}</span>
     <span class="broadcastNote">${v.note}</span>
     <span class="broadcastRisk">${ic('risk')}매수 추천 아님 · 원금 손실 가능</span>
   </a>`;
   $$('[data-board]',banner).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===slide)));
 }
 function resetSpeech(){
   troupe.rest();
   delete talk.dataset.speaker;
   delete talk.dataset.side;
   const period=koreaHour<6?'늦은 밤에도 반가워요!':koreaHour<12?'좋은 아침이에요!':koreaHour<18?'오후 브리핑, 시작할까요?':'오늘도 고생하셨어요!';
   talk.innerHTML=`<button type="button" id="hello">${q.past?day(q.date)+'로 돌아가 볼까요?':period}</button>`;
   $('#hello').onclick=()=>runMeeting(0);
 }
 function briefing(){
   q=briefingModel(data.market[market],data.breadth,replay,[stockClose.date,...closeCounts]);slides=dayBoards(q);
   strip.innerHTML=slides.map((v,i)=>`<button type="button" data-board="${i}" aria-label="${v.name} 전광판"></button>`).join('');
   $$('[data-board]').forEach((b,i)=>b.onclick=()=>showSlide(i));
   $$('[data-bmarket]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===market)));
   $('#briefReplay').hidden=!q.canReplay;
   $('#briefReplay').setAttribute('aria-pressed',String(q.past));
   $('#briefReplay').innerHTML=ic('clock')+(q.past?'최근 종가로 복귀':'지난 주간 초록불');
   $('#briefHeading').textContent=q.past?day(q.date)+' 브리핑':'오늘의 브리핑';
   drawer.replay(q.past);
   $('#newsLines').innerHTML=`<a class="briefEntry" href="${q.signal}">${mascot('index')}<span><strong>${q.ticker} ${q.scoreText} ${mark(q.score,names[q.level])}</strong><small>${cut(q.date)} 종가 · ${q.change}</small></span>${ic('light')}</a>
   <a class="briefEntry" href="${q.past?q.stock:'#signals/stocks/labels'}">${mascot('stock')}<span><strong>${q.total}개 종목 중 초록불 ${q.green}개</strong><small>${cut(q.week)} ${q.past?'주간':'종가'} · 노란불 ${q.yellow}개${q.past?'':' · 이름표 보기'}</small></span>${ic('block')}</a>
   ${signalRisk()}`;
   if(turn>-1)runMeeting(0);else{resetSpeech();showSlide(0)}
 }
 function finish(){
   turn=-1;asked=false;elapsed=0;troupe.gather(false);room.classList.remove('inSession');
   goMeet.setAttribute('aria-pressed','false');goMeet.innerHTML=ic('play')+'회의 시작';
   meeting.hidden=true;strip.hidden=false;talk.hidden=false;drawer.meeting(false);
   showSlide(0);resetSpeech();
 }
 function runMeeting(i){
   if(i>=q.thread.length){finish();return}
   turn=Math.max(0,i);asked=false;elapsed=0;const [who,line]=q.thread[turn];
   if(!room.classList.contains('inSession')){
    room.classList.add('inSession');troupe.gather(true);strip.hidden=true;talk.hidden=true;meeting.hidden=false;drawer.meeting(true);
    goMeet.setAttribute('aria-pressed','true');goMeet.innerHTML=ic('close')+'회의 종료';
   }
   present(who,line);
 }
 function resume(){
   runMeeting(asked?turn:turn+1);
 }
 function present(who,line){
   const [key,name]=residents[who];
   const count=asked?'개별 질문':(turn+1)+' / '+q.thread.length;
   const next=asked?'회의 계속':turn===q.thread.length-1?'회의 종료':'다음 대사';
   $('#previousTalk').disabled=turn===0;
   $('#nextTalk').textContent=next;
   $('#turnNo').textContent=count;
   $('#boardWords').innerHTML=`${mascot(key)}<div><b>${name}</b><p>${esc(line)}</p></div>`;
   $('.dispatch').innerHTML=`<button type="button" id="advanceBoard" aria-label="${name} · ${esc(line)} · ${next}"><span class="tickerTop"><b>${name}</b><span>${count}</span></span><span class="discussion">${esc(line)}</span><i class="turnProgress" style="width:${100*(turn+1)/q.thread.length}%"></i></button>`;
   $('#advanceBoard').onclick=resume;
   troupe.react(who);
 }
 function speak(i){
   const [sentence,url,dest]=staffMemo(q)[i];
   // A question pauses the script. The next action resumes the interrupted line.
   if(turn!==-1){asked=true;present(i,sentence);return}
   const [key,name]=residents[i];
   talk.dataset.speaker=key;
   talk.innerHTML=`<a href="${url}" aria-label="${name} · ${esc(sentence)} · ${dest} 보기"><b>${name.split(' ')[0]}</b><span>${esc(sentence)}</span>${ic('link')}</a>`;
   troupe.react(i);
   if(!q.past)showSlide([0,2,1,1,1,1,2,3][i]);else showSlide([1,6].includes(i)?1:0);
 }
 $$('[data-resident]',room).forEach(b=>b.onclick=()=>speak(Number(b.dataset.resident)));
 $$('[data-bmarket]').forEach((b,i)=>b.onclick=()=>{market=i;briefing()});
 $('#briefReplay').onclick=()=>{replay=!q.past;briefing()};
 goMeet.onclick=()=>turn<0?runMeeting(0):finish();
 $('#previousTalk').onclick=()=>runMeeting(turn-1);
 $('#nextTalk').onclick=resume;
 banner.addEventListener('touchstart',e=>{swipeStart=e.touches.length===1?e.touches[0]:null},{passive:true});
 banner.addEventListener('touchcancel',()=>{swipeStart=null});
 banner.addEventListener('touchend',e=>{
   if(!swipeStart||!e.changedTouches.length)return;
   const touch=e.changedTouches[0],dx=touch.clientX-swipeStart.clientX,dy=touch.clientY-swipeStart.clientY;
   swipeStart=null;
   if(Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.5)return;
   blocked=performance.now()+360;const step=dx<0?1:-1;
   if(turn>-1)runMeeting(asked?turn:turn+step);else showSlide(slide+step);
 },{passive:true});
 banner.addEventListener('click',e=>{if(performance.now()<blocked){e.preventDefault();e.stopPropagation()}},true);
 banner.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     const dir=e.key==='ArrowRight'?1:-1;e.preventDefault();
     if(turn>-1)runMeeting(asked?turn:turn+dir);else showSlide(slide+dir);
     $('.dispatch > *').focus({preventScroll:true});
   }
 };
 briefing();
 Living.watch(room,(dt,t,enabled)=>{
   if(enabled&&turn>=0&&!asked&&document.activeElement?.id!=='advanceBoard'){
    elapsed+=dt;
    if(elapsed>=(turn===0?3.75:3.35))runMeeting(turn+1);
   }
   troupe.draw(dt,t,enabled);
 },drawer.dispose);
}


// The original office art and waypoints use a 400 by 556 stage.
// Keep the accessible hit targets aligned with the moving characters.
function makeCompany(room,talk){
 const layer=$('.roomCast',room),c=layer.getContext('2d'),seats=$$('[data-resident]',room);
 const faces=residents.map(([code])=>{
    const img=new Image();img.src='assets/c_'+code+'.webp';
    img.addEventListener('load',()=>{if(room.isConnected)Living.wake()},{once:true});
    return img;
 });
 const bounds=[];
 let anchor='';
 let progress=0,target=0,pulse=0,gesture=0,who=-1;
 const route=[
[2.64,[56,341,61],[139,341,54],[205,338,46],[205,375,46],[135,390,46],[131,427,48]],
[.4,[135,341,64],[205,338,46],[205,375,46],[72,390,46],[72,417,49]],
[1.85,[282,341,65],[205,338,46],[205,375,46],[340,395,46],[340,426,49]],
[3.88,[358,341,68],[205,338,46],[205,375,46],[284,390,46],[281,426,48]],
[0,[209,460,80]],
[1.65,[355,436,57],[282,433,49],[286,469,50],[295,517,53]],
[.1,[91,510,66],[128,510,57]],
[0,[336,510,65],[211,520,57]]
]
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
function position(i,time){
const [start,...pts]=route[i],n=i,desk=i<4
const ds=pts.map(([x,y],k)=>k?Math.hypot(x-pts[k-1][0],y-pts[k-1][1]):0)
const len=ds.reduce((a,b)=>a+b),speed=desk?115:i===5?88:82,dur=len/speed
let u=clamp((Math.min(time,17-time)-start)/(dur||1)),distance=len*u
let k=1,rem=distance;while(k<ds.length-1&&rem>ds[k])rem-=ds[k++]
let [x,y,w]=pts.length===1?pts[0]:pts[k-1].map((v,j)=>v+(pts[k][j]-v)*rem/ds[k])
let leg=desk?smooth((y-338)/12)*smooth((distance-12)/18):i===5?smooth((334-x)/30):i===4?0:1
let move=len?smooth(distance/12)*smooth((len-distance)/12):0
let step=Math.sin(distance*Math.PI/18)*move,cut=[3,4,0,0,4,10,0,0][i]*(1-leg)
return {x,y,w,step,cut,leg,i,n,desk,move}
}

 // The arrow's tip follows the same stage position as the sprite and its hit target.
 function placeTalk({i,x,y,w,desk}){
   if(talk.hidden)return;
   const side=desk&&y<=350?'below':i===6?'right':i===7?'left':'above';
   const sx=side==='right'?x+w/2+10:side==='left'?x-w/2-10:x;
   const sy=side==='below'?y+8:side==='above'?Math.min(378,y-58):y-16;
   const next=side+':'+sx+':'+sy;
   if(anchor===next)return;
   anchor=next;
   talk.dataset.side=side;
   talk.style.setProperty('--speaker-x',(sx/4)+'cqw');
   talk.style.setProperty('--speaker-y',(sy/5.56)+'%');
 }
 function draw(dt,t,enabled){
   const speed=dt*1.65;
   if(!enabled){progress=target;pulse=0}
   else if(progress<target)progress=Math.min(target,progress+speed);
   else if(progress>target)progress=Math.max(target,progress-speed);
   pulse=Math.max(0,pulse-dt*1.45);
   const positions=route.map((_,i)=>position(i,progress));
   const back=positions.filter(a=>a.desk||a.i===4||a.i===5&&a.leg<1).sort((a,b)=>a.y-b.y);
   const front=positions.filter(a=>a.i>=6||a.i===5&&a.leg===1);
   if(who>=0)placeTalk(positions[who]);
   [...back,...front].forEach(({x,y,w,leg,i},z)=>{
     let a=faces[i],h=a.naturalWidth?w*a.naturalHeight/a.naturalWidth:w;
     const hitW=Math.max(w,49),hitH=Math.max(h+12*leg,49);
     const pos='left:'+(x-hitW/2)/4+'%;top:'+(y+leg*12-hitH)/5.56+'%;width:'+hitW/4+'%;height:'+hitH/5.56+'%;z-index:'+z;
     if(pos!==bounds[i]){seats[i].style.cssText=pos;bounds[i]=pos}
   });
   if(!c)return;
   c.setTransform(layer.width/400,0,0,layer.height/556,0,0);
   c.clearRect(0,0,400,556);
   function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
   function grad(x,y,X,Y,...cs){const g=c.createLinearGradient(x,y,X,Y);cs.forEach((v,j)=>g.addColorStop(j/(cs.length-1),v));return g}
   function actor({x,y,w,step,leg,cut,n,i,desk}){
 const a=faces[n];if(!a.complete||!a.naturalWidth)return;
 const h=w*a.height/a.width;
 c.save()
 if(desk&&y<354){c.beginPath();c.rect(0,0,400,341+leg*33);c.clip()}
 if(i===5&&leg<1){c.beginPath();c.rect(0,0,400,436+leg*28);c.clip()}
 const shadow=(x,y,w,h,ink)=>{c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 const size=w/66
 shadow(x,y+leg*14*size,w*.37,3,'#30170159')
 if(leg>0){
 c.save();c.translate(x+(n===6?4:n===7?1:0),y-1);c.scale(size,size)
 for(const k of [-1,1]){
 const dx=k*8.7,px=dx+step*k*3.3,py=10-4.4*Math.max(0,k*step)
 c.strokeStyle='#513539';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(dx,-11);c.lineTo(px,py);c.stroke()
 shadow(px,py,7.8,5.8,grad(0,py-6,0,py+6,'#ae7963','#784837','#382332'))
 shadow(px-2,py-3,2,.7,'#ffe8c4a1')
 }
 c.restore()}
 c.beginPath();if(cut>0){c.rect(x-w/2-12,y-h-18,w+24,h+18);c.clip()}
 const speaking=i===who&&pulse>0;
 const b=speaking?Math.sin(Math.PI*pulse):0;
 const bob=enabled ? .62*Math.sin(t*2.2+i*1.8):0;
 if(i===who){c.shadowColor='#fff09b';c.shadowBlur=12+10*b}
 if(speaking){
  c.translate(x,y);c.rotate(((i+gesture)%2?1:-1)*(gesture%3===1 ? .12:.07)*b);c.translate(-x,-y);
 }
 c.drawImage(a,x-w/2,y-h+cut-1.3*step*step-b*(gesture%3===0?8:4)-bob,w,h);c.restore()
}
back.forEach(actor)
function equipment(){
const rect=box,grad=(y,h,a,b)=>{let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function dot(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
function line(x,y,X,Y,f,w){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function workstation(x,y,scale,tilt){
 c.save();c.translate(x,y);c.scale(scale,scale);
 dot(0,0,16,1.8,'#24150766');
 rect(-8,-2,16,2,'#29333c',1);rect(-2,-9,4,8,'#172030');
 c.transform(1,tilt,0,1,0,0);
 rect(-19,-28,38,23,grad(-28,23,'#536171','#161e28'),1.5);
 rect(-18,-27,36,20,'#102237',1);
 for(let j=-24;j<-8;j+=5)line(-17,j,17,j,'#243951',.45);
 for(let j=0;j<13;j++){
  let a=-15+j*2.5,b=-14-j*.48+2*Math.cos(j*1.3+(enabled?t*1.2:0));
  let color=j%4<2?'#ff9587':'#62dbbf';
  line(a,b-3,a,b+3,color,.55);rect(a-.8,b-1.6,1.6,3.2,color);
  rect(a-.65,-8-j%3,1.3,1+j%3,'#488aa2')
 }
 c.restore()
}
for(let x of [79,112,305,337])workstation(x,345,.72,x===79||x===305?.08:-.08)
workstation(254,466,.88,-.06);workstation(164,466,.7,.06);workstation(321,441,.72,.04);workstation(386,441,.7,-.05)
}
equipment()
front.forEach(actor)

 }
 return {draw,
   gather(on){target=on?7:0;Living.wake()},
   rest(){who=-1;pulse=0;anchor='';Living.wake()},
   react(i){who=i;pulse=1;gesture++;placeTalk(position(i,progress));Living.wake()}
 };
}
