'use strict';
// One clock for all visible parts of this page, including the briefing.
function sceneClock(toggle,{modal,save,paint}){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const jobs=new Map(),preference='st-room-motion';
 let frame=0,last=0,choice=null;
 try{choice=localStorage.getItem(preference)}catch{}
 const enabled=()=>choice===null?!motion.matches:choice==='play';
 const visible=()=>!document.hidden&&!modal?.open;
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   for(const e of entries){
     const job=jobs.get(e.target);
     if(job){job.active=e.isIntersecting;job.fresh=true}
   }
   wake();
 }):null;
 function update(){
   const active=enabled(),title=active?'동작 멈추기':'동작 재생';
   document.documentElement.toggleAttribute('data-still',!active);
   toggle.title=title;toggle.setAttribute('aria-label',title);
   paint(toggle,active);
   wake();
 }
 function wake(){
   if(!frame&&jobs.size&&visible())frame=requestAnimationFrame(tick);
 }
 function tick(stamp){
   frame=0;
   if(!visible()){last=0;return}
   if(last&&stamp-last<32){wake();return}
   const playing=enabled(),delta=last?Math.max(0,Math.min(.35,(stamp-last)/1000)):0;
   last=stamp;
   let active=false;
   for(const job of jobs.values()){
     if(!job.active)continue;
     active=true;
     const step=playing&&!job.fresh?delta:0;job.fresh=false;
     job.seconds+=step;
     job.draw(step,job.seconds,playing);
   }
   if(active&&playing)wake();else last=0;
 }
 function watch(el,draw,end){
   jobs.set(el,{active:!observer,seconds:0,fresh:true,draw,end});
   observer?.observe(el);wake();
 }
 function clear(){
   if(frame)cancelAnimationFrame(frame);frame=last=0;
   observer?.disconnect();
   for(const job of jobs.values())job.end?.();
   jobs.clear();
 }
 function setEnabled(on){
   choice=on?'play':'stop';
   save(preference,choice);
   update();
 }
 toggle.onclick=()=>setEnabled(!enabled());
 if(motion.addEventListener)motion.addEventListener('change',update);
 document.addEventListener('visibilitychange',()=>{last=0;wake()});
 modal?.addEventListener('close',wake);
 update();
 return {watch,wake,clear,enabled,setEnabled};
}
