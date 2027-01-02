'use strict';
// Production adapter. Only the sanitized public feeds and the dated replay are read.
// Feed dates are independent. Never substitute a simulation for a missing close.
(()=>{
 const paths=['assets/st/desk.json','data/singularity.json','data/attract/index.json',
              'tide/public.json','five/orders.json','bitgak/public.json','data/news.json'];
 const date=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
 const ticker=t=>typeof t==='string'&&/^[A-Z0-9.-]{1,14}$/.test(t);
 const score=n=>Number.isFinite(n)&&n>=0&&n<=100;
 function market(indexes,key){
   const row=indexes.find(r=>r.key===key);
   if(!date(row?.date))throw Error(key);
   const byDay=new Map(row.history.filter(r=>date(r.date)&&r.date<=row.date&&score(r.score))
     .map(r=>[r.date,r.score]));
   // Exclude incomplete trading sessions.
   if(row.partial)byDay.delete(row.date);
   else if(score(row.score))byDay.set(row.date,row.score);
   const history=Array.from(byDay).sort((a,b)=>a[0].localeCompare(b[0]));
   if(!history.length)throw Error(key);
   return {ticker:key.toUpperCase(),history};
 }
 function signals(archive,indices,feed){
   if(!date(feed.date)||!feed.stocks.length)throw Error('stocks');
   const stocks=[],listings=new Map();
   for(const s of feed.stocks){
     if(!ticker(s.ticker)||!score(s.score))continue;
     const reason=s.score>=80&&['market','sector','stock','old'].includes(s.why?.t)?s.why:null;
     stocks.push([s.ticker,s.score,reason]);
     listings.set(s.ticker,[s.ticker,s.name_ko||s.name||s.ticker,s.name||'',s.score,s.sector||'',s.kind||'']);
   }
   if(!stocks.length)throw Error('close');
   return {deskData:{...archive,market:['qqq','soxx'].map(k=>market(indices.indexes,k))},
           stockClose:{date:feed.date,stocks,listings}};
 }
 // The public beta lists up to six short-term trades with exact dates.
 // Their closed rows also occur in the monthly history. Replace one matching
 // occurrence at a time, preserving separate trades with identical returns.
 function tideJournal(t){
   const records=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];
   const month=m=>typeof m==='string'&&/^\d{4}-\d{2}$/.test(m)?m:'';
   const day=d=>date(d)?d:'';
   function row(x,name,closed,short=false){
     const buy=day(x.buy),sell=day(x.sell)||month(x.month);
     return {name:name||(short?'단타':'종목 미공개'),slot:x.slot||'',buy,sell,closed,short,
       weight:!closed&&!short&&Number.isFinite(x.w)?x.w:null,
       ret:Number.isFinite(x.ret)?x.ret:null,when:closed?sell:buy};
   }
   const rows=records(t.beta?.hold).map(x=>row(x,x.name,false));
   const held=Array.isArray(t.beta?.hold);
   const closed=records(t.closed).map(x=>row(x,x.name,true));
   const monthly=records(t.tanta_closed).map(x=>row(x,'단타',true,true));
   for(const x of records(t.beta?.tanta)){
     const item=row(x,x.prod,!!x.sell,true);
     if(item.closed){
       const m=item.sell.slice(0,7);
       const i=monthly.findIndex(v=>m&&v.sell===m&&v.ret===item.ret);
       if(i>=0)monthly.splice(i,1);
       closed.push(item);
     }else rows.push(item);
   }
   const newest=(a,b)=>b.when.localeCompare(a.when);
   return {open:rows.sort(newest),closed:closed.concat(monthly).sort(newest),held,
     asof:day(t.weeks.at(-1)?.date),delay:Number.isFinite(t.delay_days)?t.delay_days:0};
 }
 function simulation(t,f,slope){
   const alpha=t.perf.rows.find(r=>r.name.includes('ALPHA')),combo=t.combo_live;
   if(!date(combo.asof)||!date(f.close_date)||!alpha||!slope.months.length||
     ![combo.now.curve,combo.spx,t.weeks].every(c=>c.length))throw Error('ledger');
   const orders={date:f.close_date,fee:f.fee_pct,usd:f.model_usd,updated:f.made,rows:f.items.filter(x=>ticker(x.ticker)).map(x=>({
     ticker:x.ticker,ratio:x.hold_pct,invested:Number.isFinite(x.value)&&Number.isFinite(x.cash)?x.value-x.cash:null,
     lines:x.orders.filter(o=>['buy','sell'].includes(o.side)).map(({side,kind,qty,price,cond})=>({side,kind,qty,price,cond})),
     note:x.note,buy:x.orders.filter(o=>o.side==='buy').length,
     sell:x.orders.filter(o=>o.side==='sell').length
   }))};
   return {asof:combo.asof,combo,weights:t.beta.layer,base:t.beta.base,tide:t.weeks,tideMdd:t.mdd,tideLog:tideJournal(t),
     universe:Array.isArray(t.names)?t.names:[],candidates:t.beta.cand||{},
     trades:(t.beta.tanta||[]).filter(x=>x.sell).map(x=>({label:x.slot,buy:x.buy,sell:x.sell,ret:x.ret})),
     alloc:[70,15,15],alpha:{pct:t.alpha.w,asof:t.alpha.d,avg:t.alpha.avg,est:t.alpha.est,recent:t.alpha.recent||[],next:t.alpha.next,
       history:t.alpha_hist||{},shadow:t.alpha_shadow||[],
       curve:t.perf.dates.map((d,i)=>[d,alpha.v[i]]),mdd:alpha.mdd},
     acc:t.accum,orders,slope,
     // Fixed backtest summaries for the periods stated on the strategy cards.
     hist:{tide:[27,-20,1.3],five:[42,-44,1.3],bitgak:[71,-47,1.2],alpha:[53,-35,1.2],combo:[36,-16,1.8]}};
 }
 async function read(url){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
   try{
     const r=await fetch(url,{cache:'no-cache',signal:controller.signal});
     if(!r.ok)throw Error(url);
     return await r.json();
   }finally{clearTimeout(timer)}
 }
 function fail(){
   const view=document.getElementById('view');
   view.innerHTML=`<section class="box empty"><h1>자료를 불러오지 못했어요</h1>
     <p>연결을 확인하고 다시 열어 주세요.</p><button class="soft" id="reload">다시 열기</button>
     <p><a href="market.html">시장</a> · <a href="stocks.html">종목</a> · <a href="overview.html">운용 장부</a></p></section>`;
   document.getElementById('reload').onclick=()=>location.reload();
 }
 async function boot(){
   const [archive,indices,stocks,tide,five,slope,news]=await Promise.all(paths.map(url=>
     read(url).catch(()=>url==='data/news.json'?{}:read(url))));
   Object.assign(window,signals(archive,indices,stocks),{
     SIM:simulation(tide,five,slope),pressSnapshot:news||{}
   });
   // Preloaded classic scripts must execute in document order after the feeds resolve.
   for(const asset of document.querySelectorAll('link[data-desk-script]')){
     const s=document.createElement('script');
     s.async=false;s.src=asset.href;s.onerror=fail;
     document.head.appendChild(s);
   }
 }
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 boot().catch(fail);
})();
