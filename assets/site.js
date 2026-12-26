/* 시스템 트레이딩 공용 스크립트: 머리글(탭), 링크, 숫자 표시 */
(function () {
  // 화면 밝기: auto(휴대폰 설정 따라) · light · dark. 이 기기에 기억 (2026-12-02)
  var TKEY = "theme";
  function getTheme() { try { return localStorage.getItem(TKEY) || "auto"; } catch (e) { return "auto"; } }
  function applyTheme(t) { if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
  applyTheme(getTheme());
  var TICON = {
    auto: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"></path></svg>',
    light: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>',
    dark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>'
  };
  var TNAME = { auto: "자동(휴대폰 설정)", light: "밝게", dark: "어둡게" };
  function themeButton() {
    var t = getTheme();
    return '<button type="button" class="theme-btn" data-theme-btn aria-label="화면 밝기: ' + TNAME[t] + ' (누르면 바뀜)" title="화면 밝기: ' + TNAME[t] + '">' + TICON[t] + "</button>";
  }
  function wireTheme() {
    document.querySelectorAll("[data-theme-slot]").forEach(function (el) { el.innerHTML = themeButton(); });
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-theme-btn]"); if (!b) return;
      var order = ["auto", "light", "dark"], t = order[(order.indexOf(getTheme()) + 1) % 3];
      try { localStorage.setItem(TKEY, t); } catch (e) {}
      applyTheme(t);
      document.querySelectorAll("[data-theme-btn]").forEach(function (x) { x.outerHTML = themeButton(); });
    });
  }
  // 텔레그램·구글 시트 주소. 비어 있으면 버튼이 '준비 중'으로 보여요.
  var LINKS = { telegram: "https://t.me/ssistemd", sheet: "", member: "" };

  var PAGE = location.pathname.split("/").pop().toLowerCase() || "home.html";
  // 첫 항목은 각 메뉴의 기본 진입점입니다.
  var menus = [
    ["홈", [["home.html","홈"]], "M3 10 12 3l9 7v11h-6v-7H9v7H3Z"],
    ["시장", [["market.html","시장 요약"],["score.html","시장 신호등"],["stocks.html","종목 신호등"]], "M3 4v16h18M6 14l5-5 4 3 6-7"],
    ["운용", [["overview.html","운용"]], "M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8a9 9 0 0 0-8-8Z"],
    ["전략", [["tide.html","TIDE"],["five.html","퇴근 후 5분"],["bitgak.html","빗각 파이널"],["alpha.html","ALPHA"],["accum.html","적립식"]], "M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4"],
    ["더보기", [["app.html","앱·알림"]], "M4 12h1m6 0h1m6 0h1"]
  ];
  var personal = ["내 화면", [["my_tide.html","TIDE 전체"],["my_deungdae.html","등대"],["my_bitgak.html","빗각 지금"]]];
  function header() {
    var active = menus.concat([personal]).find(function (group) {
      return group[1].some(function (tab) { return tab[0] === PAGE; });
    });
    var mine = active === personal;
    try { mine = mine || !!localStorage.getItem("vault_pass"); } catch (e) {}
    function link(group, mobile) {
      var target = group[1][0][0];
      if (group === menus[3] && active === group) target = PAGE;
      else if (group === menus[3]) {
        try {
          var last = localStorage.getItem("lastStrategy");
          if (group[1].some(t => t[0] === last)) target = last;
        } catch (_) {}
      }
      var selected = group === active || (mobile && group === menus[4] && active === personal);
      var icon = mobile ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + group[2] + '"/></svg>' : "";
      return '<a href="' + target + '"' + (selected ? ' aria-current="location"' : '') + '>' + icon + group[0] + '</a>';
    }
    var mast = document.createElement("header");
    mast.className = "hn";
    mast.innerHTML = '<div class="in"><a class="b" href="home.html">시스템 트레이딩</a>' +
      '<nav class="desktop-links" aria-label="주 메뉴">' +
      menus.slice(1).map(function (g) { return link(g, false); }).join("") + '</nav>' +
      (mine ? link(personal, false) : "") + themeButton() + '</div>';
    var old = document.querySelector("header.hn");
    if (old) old.replaceWith(mast);
    else document.body.prepend(mast);
    var bar = document.createElement("nav");
    bar.className = "site-dock";
    bar.setAttribute("aria-label","주 메뉴");
    bar.innerHTML = menus.map(function (g) { return link(g, true); }).join("");
    document.body.appendChild(bar);
    if (active === menus[3] || !active || active[1].length < 2) return;
    var nav = document.createElement("nav");
    nav.className = "pagetabs";
    nav.setAttribute("aria-label",active[0]);
    nav.innerHTML = active[1].map(function (tab) {
      return '<a href="' + tab[0] + '"' + (tab[0] === PAGE ? ' aria-current="page"' : '') + '>' + tab[1] + '</a>';
    }).join("");
    var main = document.querySelector("main.page") || document.querySelector("main");
    if (main) main.prepend(nav);
    else {
      var wrap = document.createElement("div");
      wrap.className = "pagetabs-wrap";
      wrap.appendChild(nav);
      mast.after(wrap);
    }
    var current = nav.querySelector("[aria-current]");
    if (current) nav.scrollLeft = current.offsetLeft - nav.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }

  function links() {
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var url = LINKS[a.getAttribute("data-link")];
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
      else { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); a.title = "준비 중"; }
    });
  }

  // The same public response drives the original tables and the summary panel.
  const responses = new Map();
  const byId = id => document.getElementById(id);
  function strategyMenu(main) {
    const group = menus[3][1], i = group.findIndex(t => t[0] === PAGE);
    if (i < 0) return;
    try { localStorage.setItem("lastStrategy", PAGE); } catch (_) {}
    const [weight,section,caption]={
      'tide.html':['배정 70%','종목 검색','종목 검색'],
      'five.html':['배정 15%','오늘 주문표','주문표'],
      'bitgak.html':['배정 15%','최근 매매','최근 매매'],
      'alpha.html':['기록 중','매매 기록','매매 기록'],
      'accum.html':['기록 중','모은 기록','모은 기록']
    }[PAGE];
    const speaker=main.querySelector('.hero2 .say img');
    const briefing=main.querySelector('.hero2 .say > div');
    if(speaker?.alt && briefing){
      const name=document.createElement('span');
      name.className='desk-owner';
      name.textContent=speaker.alt+'  ·  '+weight;
      briefing.prepend(name);
      speaker.alt='';
    }
    const target=main.querySelector('section[aria-label="'+section+'"]');
    if(target && briefing){
      if(!target.id)target.id='strategy-detail';
      const shortcut=document.createElement('a');
      shortcut.className='desk-link';
      shortcut.href='#'+target.id;
      shortcut.textContent=caption+'  ›';
      briefing.appendChild(shortcut);
    }
    const label=document.createElement('button');
    label.type='button';
    label.className='strategy-choice';
    label.setAttribute('aria-haspopup','dialog');
    label.setAttribute('aria-expanded','false');
    label.innerHTML='<span>전략 선택</span><strong>'+group[i][1]+'　⌄</strong>';
    const sheet=document.createElement('dialog');
    sheet.className='strategy-sheet';
    sheet.id='strategy-switch';
    sheet.setAttribute('aria-labelledby','switch-title');
    label.setAttribute('aria-controls',sheet.id);
    const people=['강물결 실장','오분만 사원','강빗각 과장','알파 수석연구원','차곡곡 주임'];
    sheet.innerHTML='<div class="grip"></div><header><h2 id="switch-title">전략 선택</h2><button type="button" aria-label="닫기">×</button></header>'+
      group.map(([url,name],k)=>'<a href="'+url+'" data-view="'+url.split('.')[0]+'" '+(k===i?'aria-current="page"':'')+'><img alt="" width="46" height="46" src="assets/c_'+url.split('.')[0]+'.webp"><span><b>'+name+'</b><small>'+people[k]+' · '+['70%','15%','15%','기록 중','기록 중'][k]+'</small></span><em>'+(k===i?'✓':'›')+'</em></a>').join('');
    const close=()=>sheet.close();
    sheet.querySelector('button').onclick=close;
    sheet.querySelector('[aria-current]').onclick=e=>{e.preventDefault();close()};
    sheet.addEventListener('click',e=>{
      if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)close()
    });
    let startY=null;
    sheet.addEventListener('touchstart',e=>{startY=sheet.scrollTop===0&&e.touches.length===1?e.touches[0].clientY:null},{passive:true});
    sheet.addEventListener('touchend',e=>{if(startY!==null&&e.changedTouches[0].clientY-startY>75&&sheet.scrollTop===0)close();startY=null});
    sheet.addEventListener('close',()=>{label.setAttribute('aria-expanded','false');label.focus({preventScroll:true})});
    label.onclick=()=>{sheet.showModal();label.setAttribute('aria-expanded','true')};
    window.addEventListener('pagehide',()=>{if(sheet.open)close()});
    document.body.appendChild(sheet);
    main.prepend(label);
  }
  function periodStats(rows,days) {
    const valid = rows.filter(r=>Array.isArray(r)&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&Number.isFinite(Date.parse(r[0]))&&Number.isFinite(r[1])&&r[1]>=0)
      .sort((a,b)=>a[0].localeCompare(b[0]));
    if(valid.length<2)return null;
    const end=Date.parse(valid.at(-1)[0]);
    const data=days?valid.filter(r=>Date.parse(r[0])>=end-days*86400000):valid;
    if(data.length<2||!data[0][1]||data[0][0]===data.at(-1)[0])return null;
    const relative=k=>data.map(r=>100*(r[k]/data[0][k]-1));
    let high=0,dd=0;
    for(const [,v] of data){high=Math.max(high,v);dd=Math.min(dd,100*(v/high-1))}
    return {a:relative(1),b:data.every(r=>Number.isFinite(r[2])&&r[2]>0)?relative(2):null,
      start:data[0][0],end:data.at(-1)[0],dd};
  }
  function plot(a,b,label,mini=false) {
    if(a.length<2||!a.every(Number.isFinite))return '';
    const all=a.concat(b||[]), low=Math.min(...all), high=Math.max(...all);
    const w=mini?112:330,h=mini?42:122,p=mini?3:9;
    const points=values=>values.map((v,i)=>[(p+i*(w-2*p)/(values.length-1)).toFixed(1),
      (high===low?h/2:h-p-(h-2*p)*(v-low)/(high-low)).toFixed(1)].join(',')).join(' ');
    return '<svg class="trend" role="img" aria-label="'+MD.esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+
      (mini?'':[.15,.5,.85].map(t=>'<path d="M0 '+h*t+'h330" stroke="currentColor" opacity=".16" stroke-dasharray="3 4"/>').join(''))+
      '<polygon fill="currentColor" opacity=".09" points="'+p+','+h+' '+points(a)+' '+(w-p)+','+h+'"/>'+
      (b?'<polyline points="'+points(b)+'" stroke="#aebdd2" stroke-dasharray="5 4" stroke-width="2" fill="none"/>':'')+
      '<polyline points="'+points(a)+'" stroke="currentColor" stroke-linejoin="round" stroke-width="2.5" fill="none"/></svg>';
  }
  function report(el,title,rows,frequency='일별') {
    function paint(days){
      const r=periodStats(rows,days);
      if(!r){el.textContent=title+' · 추이를 그릴 기록이 부족해요.';return}
      const ret=MD.pct(r.a.at(-1),2);
      el.innerHTML='<div class="fin-row">'+title+'<small>'+frequency+' 최대 낙폭 '+MD.pct(r.dd,2)+'</small></div>'+
        '<strong>'+ret+'</strong>'+(r.b?'<span>　┄ QQQ '+MD.pct(r.b.at(-1),2)+'</span>':'')+
        plot(r.a,r.b,title+' 기간 수익률 '+ret)+
        '<div class="fin-row"><small>'+r.start+'</small><small>'+r.end+'</small></div><div class="ranges"></div>';
      for(const [n,name] of [[7,'7일'],[30,'30일'],[90,'90일'],[365,'1년'],[0,'전체']]){
        const btn=document.createElement('button');
        btn.type='button';btn.textContent=name;
        btn.disabled=n>0&&(!periodStats(rows,n)||Date.parse(r.end)-Date.parse(rowsStart)<n*86400000);
        btn.setAttribute('aria-pressed',String(n===days));
        btn.onclick=()=>{paint(n);el.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
        el.querySelector('.ranges').appendChild(btn)
      }
    }
    const rowsStart=periodStats(rows,0)?.start;
    paint(0)
  }
  function holdings(items){
    if(!Array.isArray(items)||!items.every(x=>Number.isFinite(x.shares)&&x.shares>=0))return null;
    const held=items.filter(x=>x.shares>0);
    if(!held.length||!held.every(x=>[x.avg,x.value,x.cash].every(Number.isFinite)&&x.avg>0&&x.value>=x.cash))return null;
    const cost=held.reduce((s,x)=>s+x.avg*x.shares,0);
    return 100*(held.reduce((s,x)=>s+x.value-x.cash,0)/cost-1);
  }
  function enhance(main){
    if(PAGE==='stocks.html'){
      const q=byId('q'),detail=byId('detail');
      if(q)q.placeholder='종목명 또는 티커 검색';
      if(detail){
        function refreshStock(){
          const head=detail.querySelector('.head'),score=head?.querySelector('.gauge .big');
          if(!score)return;
          const value=parseFloat(score.textContent);
          head.dataset.signal=value>=90?'green':value>=80?'amber':'red';
          const chips=head.querySelector('.chips');
          if(chips)head.appendChild(chips);
        }
        new MutationObserver(refreshStock).observe(detail,{childList:true});
        refreshStock();
      }
    }
    if(!main)return;
    const page=PAGE.split('.')[0];
    main.setAttribute('data-view',page);
    strategyMenu(main);
    // Data requests are started by each page's existing inline script.
    function on(url,fn,missing=()=>{}){
      const request=responses.get(url);
      if(!request){missing();return}
      request.then(fn).catch(missing);
    }
    if(page==='score'){
      on('data/singularity.json',sg=>{
        const indexes=sg.indexes||[];
        function spark(ix){
          const values=(ix.history||[]).map(p=>p.score).filter(Number.isFinite).slice(-30);
          return values.length<2?'':'<div class="signal-trend"><small>최근 '+values.length+'개 점수</small>'+plot(values,null,'점수 추이',true)+'</div>'
        }
        const box=document.createElement('div');
        box.className='signal-box';
        byId('now').parentElement.appendChild(box);
        function refresh(){
          const key=document.querySelector('.seg [aria-pressed=true]')?.dataset.k;
          const ix=indexes.find(x=>x.key===key);
          box.replaceChildren();
          if(!Number.isFinite(ix?.score)){
            byId('now').textContent='—';byId('nowLabel').textContent='점수 확인 불가';byId('nowBand').textContent='';
            MD.say('점수 확인 불가','다음 갱신을 기다려 주세요.');return
          }
          box.innerHTML='<div class="signal-track"><i style="left:'+Math.max(0,Math.min(100,ix.score))+'%"></i></div>'+spark(ix);
        }
        refresh();document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',refresh));
      });
      return
    }
    if(page==='app'){
      const install=main.querySelector('[aria-label="설치"]'),advanced=main.querySelector('.operator');
      install.id='install-guide';advanced.id='operator-tools';
      install.insertAdjacentHTML('beforebegin','<nav class="tools-nav" aria-label="설정 바로가기"><a href="#install-guide">앱 설치 ↘</a><a href="#operator-tools">알림 · 내 화면 ↘</a></nav>');
      main.querySelector('[href="#operator-tools"]').addEventListener('click',()=>advanced.open=true);
      return
    }
    if(!['overview','five','tide','bitgak','alpha','accum'].includes(page))return;
    const hero=document.createElement('section');
    hero.className='finance-panel';hero.setAttribute('aria-label','성과 요약');
    hero.textContent='기록을 불러오는 중…';
    const heading=main.querySelector('.today,.hero,.hero2');
    if(heading)heading.after(hero);else main.appendChild(hero);
    const unavailable=()=>{
      hero.textContent='성과 기록을 확인할 수 없어요.';
      if(byId('sayB'))MD.say('공개 기록을 불러오지 못했어요.','잠시 후 다시 확인해 주세요.');
    };
    if(page==='overview'){
      byId('day').insertAdjacentHTML('beforebegin','<div class="fin-row"><b>운용</b><a href="#trade-log">거래내역 ↘</a></div>');
      byId('feed').closest('section').id='trade-log';
      const jump=document.createElement('a');
      jump.className='orders-link';jump.href='five.html#orders';
      jump.innerHTML='<span>퇴근 후 5분</span><b>주문표 확인 ›</b>';
      hero.after(jump);
      function orderLabel(){
        const state=byId('fState').textContent;
        jump.querySelector('b').textContent=state==='갱신 전'?'갱신 대기 ›':/^\d+건$/.test(state)?'주문 '+state+' 확인 ›':'주문표 확인 ›'
      }
      new MutationObserver(orderLabel).observe(byId('fState'),{childList:true,subtree:true});orderLabel();
      on('tide/public.json',x=>{
        report(hero,'조합 모의 수익률',x.combo_live?.now?.curve||[]);
        const values=(x.weeks||[]).map(w=>w.value).filter(Number.isFinite);
        if(!Number.isFinite(x.weeks?.at(-1)?.value))byId('tRet').textContent='—';
        else byId('tRet').dataset.sign=values.at(-1)>100?'up':values.at(-1)<100?'down':'';
        byId('tRet').insertAdjacentHTML('beforebegin',plot(values,null,'TIDE 주간 평가액',true));
      },unavailable);
      on('bitgak/public.json',d=>{
        const r=d.recent?.ret;
        byId('bState').dataset.sign=r>0?'up':r<0?'down':'';
      });
      on('five/orders.json',d=>{
        const r=holdings(d.items);
        if(r!==null)byId('fState').insertAdjacentHTML('afterend','<div class="k">모의 보유분 평가 '+MD.pct(r,2)+' · 추정</div>');
      });
      on('data/live/summary.json',x=>{if(Number.isFinite(x.total?.ret))jump.after(byId('total'))});
    }else if(page==='five'){
      on('five/orders.json',d=>{
        const r=holdings(d.items);
        hero.innerHTML='<div class="fin-row">모의 보유분 평가수익률 <small>'+MD.esc(d.close_date)+'</small></div><strong>'+MD.pct(r,2)+'</strong><small>'+(r===null?'평가 가능한 보유 내역이 없어요.':'평균 매수가 기준 추정 · 현금과 청산 거래 제외')+'</small>';
        if(location.hash==='#orders')byId('orders').scrollIntoView()
      },unavailable);
    }else if(page==='bitgak'){
      on('bitgak/public.json',d=>{
        const m=(d.months||[]).filter(x=>Number.isFinite(x.ret)).slice(-12);
        hero.innerHTML='모의 누적 수익률<strong>'+MD.pct(d.recent?.ret,2)+'</strong><small>최대 낙폭 '+MD.pct(d.recent?.mdd,2)+'</small>'+
          '<div class="trade-stats"><span>거래 횟수 <b>'+MD.esc(d.recent?.n)+'회</b></span><span>승률 <b>'+MD.esc(d.recent?.win)+'%</b></span></div>'+(m.length>1?'<h3>월별 가격 변화 합 (%)</h3>'+plot(m.map(x=>x.ret),null,'월별 가격 변화 합')+'<small>'+MD.esc(m[0].month)+' ~ '+MD.esc(m.at(-1).month)+'</small>':'');
      },unavailable)
    }else on('tide/public.json',d=>{
      if(page==='tide'){
        const weeks=d.weeks||[];
        if(!Object.keys(d.beta?.layer||{}).length){
          const latest=weeks.at(-1);
          MD.say(Number.isFinite(latest?.value)?'모의 누적 '+MD.pct(latest.value-100,2):'주간 기록을 기다리고 있어요.',
            latest?.date?latest.date+' 기준':'시장별 비중은 집계 중이에요.');
        }
        report(hero,'TIDE 모의 수익률',weeks.map(w=>[w.date,w.value]),'주간');
      }
      if(page==='alpha')report(hero,'ALPHA 과거 시험',d.alpha_hist?.curve||[],'주간');
      if(page==='accum'){
        const a=d.accum;
        if(!a)return unavailable();
        hero.innerHTML='모은 돈 대비 수익률<strong>'+MD.pct(a.ret,2)+'</strong><small>모의 기록 · '+MD.esc(a.d)+' 기준</small>';
      }
    },unavailable)
  }

  function refreshPages(){
    const main=document.querySelector('main.page')
    const q=s=>document.querySelector(s),el=(tag,cls,html)=>{
      const x=document.createElement(tag);x.className=cls;x.innerHTML=html;return x
    }
    const donut=(center,css,html)=>'<div class="allocation"><div class="disc" style="background:conic-gradient('+css+')"><b>'+center+'</b></div><div>'+html+'</div></div>'
    const item=(tag,name,value,color)=>'<'+tag+' class="alloc-row"><span><i style="background:'+color+'"></i>'+name+'</span><b>'+value+'</b></'+tag+'>'
    if(PAGE==='market.html'&&main){
      const title=q('main .h1')
      const strip=el('section','quick-quotes','')
      title.after(strip)
      MD.json('office/close.json').then(d=>{
        const a=d.us, keys=['GSPC','IXIC','DJI']
        const html=keys.map((k,i)=>{
          const v=a.series[k].slice(-30)
          if(v.length<2||!v.every(Number.isFinite)||v.at(-2)<=0)throw Error()
          const change=(v.at(-1)/v.at(-2)-1)*100
          return '<div><b>'+['S&amp;P 500','나스닥','다우'][i]+'</b><div class="'+(change>=0?'up':'dn')+'"><strong>'+MD.pct(change,2)+'</strong>'+plot(v,null,'종가 추이',true)+'</div></div>'
        }).join('')
        title.textContent='미국장 마감'
        title.append(el('small','stamp',MD.esc(a.date)+' 종가'))
        strip.innerHTML=html
      }).catch(()=>strip.remove())
      const summary=q('.stock-summary>div')
      responses.get('data/attract/index.json')?.then(a=>{
        const list=a.stocks.filter(r=>Number.isFinite(r.score))
        const g=list.filter(x=>x.score>=(a.entry||90)).length
        const y=list.filter(x=>x.score>=(a.watch||80)&&x.score<(a.entry||90)).length,n=list.length
        if(!n)return
        const chart=el('div','stock-counts',donut(n,'#15987f 0 '+100*g/n+'%,#eeb440 0 '+100*(g+y)/n+'%,#d6dee5 0',item('div','초록불',g,'#15987f')+item('div','노란불',y,'#eeb440')+item('div','80점 미만',n-g-y,'#c4ced9')))
        const h=summary.querySelector('h2')
        h.textContent='종목 신호등'
        h.after(chart)
        ;['nStrong','nWatch'].forEach(id=>byId(id).parentElement.style.display='none')
        byId('ratio').style.display='none'
        byId('universe').prepend(a.date+' · ')
      }).catch(()=>{})
    }
    if(PAGE==='score.html'&&main){
      const grid=q('[aria-label="현재 위치"]')
      const dial=el('section','signalDial','')
      const comp=el('section','comparison','')
      grid.before(dial,comp)
      const say=q('.hero .say')
      dial.after(say)
      function repaint(){
        const v=parseFloat(byId('now').textContent)
        if(Number.isFinite(v)){
          const a=Math.PI*Math.min(100,Math.max(0,v))/100
          dial.innerHTML='<svg viewBox="0 0 260 140" role="img" aria-label="'+v+'점"><path d="M15 130 A115 115 0 0 1 245 130" pathLength="100" stroke="#ed6968" stroke-width="12" fill="none"/><path d="M15 130 A115 115 0 0 1 245 130" pathLength="100" stroke="#f7bd43" stroke-dasharray="0 80 10 10" stroke-width="12" fill="none"/><path d="M15 130 A115 115 0 0 1 245 130" pathLength="100" stroke="#23b58b" stroke-dasharray="0 90 10 0" stroke-width="12" fill="none"/><circle cx="'+(130-115*Math.cos(a))+'" cy="'+(130-115*Math.sin(a))+'" r="9" fill="#12263c" stroke="white" stroke-width="3"/></svg><div><small>'+MD.esc(byId('nowLabel').textContent)+'</small><strong>'+v.toFixed(1)+'<small>점</small></strong>'+MD.lamp(v)+' '+MD.lampName(v)+'</div>'
          grid.children[0].classList.add('compact-current')
        }else dial.replaceChildren()
        const vals=['base','top'].map(k=>byId(k).textContent)
        const max=Math.max(...vals.map(x=>Math.abs(parseFloat(x))),1)
        if(!Number.isFinite(max))return
        comp.innerHTML='<h2>매수 후 12개월 성과</h2><div><span>매수 기준</span><span>평균 수익률</span><span>승률</span></div>'+vals.map((v,i)=>'<div><b>'+['아무 날','90점 이상'][i]+'</b><strong>'+MD.esc(v)+'<i style="width:'+100*Math.abs(parseFloat(v))/max+'%"></i></strong><b>'+MD.esc(byId(i?'topWin':'baseWin').textContent.split('승률 ').pop())+'</b></div>').join('')
        grid.children[2].hidden=grid.children[3].hidden=true
        grid.classList.add('paired')
      }
      const mo=new MutationObserver(repaint)
      ;['now','base','top','topWin'].forEach(id=>mo.observe(byId(id),{childList:true,subtree:true}))
      repaint()
    }
    if(PAGE==='stocks.html'){
      const head=q('header.top h1')
      if(head)head.textContent='종목 신호등'
      document.title='종목 신호등 · 시스템 트레이딩'
      const detail=byId('detail')
      const spotlight=el('section','shortlist','')
      detail.before(spotlight)
      async function rank(){
        if(typeof LIST==='undefined'||!LIST.length)return
        const best=LIST.filter(s=>Number.isFinite(s.score)).sort((x,y)=>y.score-x.score).slice(0,3)
        spotlight.innerHTML='<h2>점수 순위</h2>'
        best.forEach((s,i)=>{
          const row=el('button','', '<small>'+(i+1)+'</small><b>'+MD.esc(s.ticker)+'</b><span></span><strong>'+s.score.toFixed(1)+'</strong>')
          row.type='button';row.style.setProperty('--lamp',s.score>=90?'#149777':s.score>=80?'#d69a22':'#d55858')
          row.onclick=()=>{pick(s.ticker);detail.scrollIntoView({block:'start'})}
          spotlight.appendChild(row)
          MD.json('data/attract/stocks/'+encodeURIComponent(s.ticker)+'.json').then(d=>{
            const points=(d.chart?.s||[]).slice(-30)
            if(points.length>1)row.querySelector('span').innerHTML=plot(points,null,'최근 점수',true)
          }).catch(()=>{})
        })
      }
      function selected(){
        const big=detail.querySelector('.gauge .big')
        if(!big)return
        const score=parseFloat(big.textContent)
        if(Number.isFinite(score))big.style.setProperty('--part',Math.min(100,Math.max(0,score))+'%')
        if(!spotlight.children.length)rank()
      }
      new MutationObserver(selected).observe(detail,{childList:true});selected()
    }
    if(PAGE==='overview.html'&&main){
      const jump=q('.orders-link')
      const allocation=el('section','alloc-panel','<h2>전략별 목표 배분</h2>'+donut('목표',' #0e9685 0 70%,#ecb64d 0 85%,#5c82ba 0',item('div','TIDE','70%','#0e9685')+item('div','퇴근 후 5분','15%','#ecb64d')+item('div','빗각 파이널','15%','#5c82ba')))
      jump?.before(allocation)
      const heading=q('.today .fin-row b')
      if(heading)heading.textContent='모의투자 현황'
      const total=byId('total')
      if(total.textContent.includes('연결하면'))total.textContent='ALPHA와 적립식은 별도로 기록합니다.'
      if(jump)jump.querySelector('span').innerHTML='<img src="assets/c_five.webp" width="36" height="36" alt=""> 모의 주문'
    }
  }

  window.MD = {
    json: function (url) {
      const request = fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
      responses.set(url,request); return request;
    },
    // 신호등 (2026-12-24): 90점 이상 초록 · 80점대 노랑 · 그 아래 빨강
    lampName: function (s) { return s >= 90 ? "초록불" : s >= 80 ? "노란불" : "빨간불"; },
    lamp: function (s) { var k = s >= 90 ? "g" : s >= 80 ? "y" : "r"; return '<span class="lamp ' + k + '" role="img" aria-label="' + (k === "g" ? "초록불" : k === "y" ? "노란불" : "빨간불") + '"><i></i><i></i><i></i></span>'; },
    // 탭 위쪽 캐릭터 말풍선 (2026-12-24)
    say: function (b, t) { var x = document.getElementById("sayB"), y = document.getElementById("sayS"); if (x) x.textContent = b; if (y) y.textContent = t || ""; },
    pct: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      d = d === undefined ? 1 : d;
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d) + "%";
    },
    signed: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return "—";
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d === undefined ? 1 : d);
    },
    esc: function (s) {
      return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    md: function (iso) { // "2026-11-18" → "11.18"
      if (!iso) return "";
      var p = String(iso).slice(0, 10).split("-");
      return p.length === 3 ? p[1] + "." + p[2] : iso;
    }
  };

  // 앱(홈 화면에 추가)과 푸시 알림용 서비스 워커
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (e) { console.log("[앱] 서비스 워커 등록 실패", e); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () { header(); links(); wireTheme(); enhance(document.querySelector("main.page")); refreshPages(); });
})();
