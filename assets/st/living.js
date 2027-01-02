'use strict';
const Living=(()=>{
 const clock=sceneClock($('#motionToggle'),{modal,save:savePreference,paint(toggle,active){
   toggle.innerHTML=ic(active?'pause':'play');
   if(nowPage==='settings')syncPreferences();
 }});
 function scenes(root){
   for(const host of $$('.sceneFilm,.stage',root)){
     const images=$$('img[data-effect]',host);
     if(!images.length)continue;
     const layer=document.createElement('canvas'),c=layer.getContext('2d');
     if(!c)continue;
     layer.className='filmFx';layer.setAttribute('aria-hidden','true');
     host.appendChild(layer);
     let image,scale,x,y;
     function measure(){
       if(!image)return;
       const ratio=Math.min(window.devicePixelRatio||1,1.8);
       const w=Math.round(host.clientWidth*ratio),h=Math.round(host.clientHeight*ratio);
       if(layer.width!==w)layer.width=w;
       if(layer.height!==h)layer.height=h;
       const iw=Number(image.getAttribute('width')),ih=Number(image.getAttribute('height'));
       const [px,py]=getComputedStyle(image).objectPosition.split(' ').map(v=>v.endsWith('%')?parseFloat(v)/100:.5);
       scale=Math.max(w/iw,h/ih);
       x=(w-iw*scale)*px;y=(h-ih*scale)*py;
     }
     const resize=new ResizeObserver(measure);resize.observe(host);
     clock.watch(host,(_,t,playing)=>{
       const active=images.find(el=>!el.hidden);
       if(image!==active){image=active;measure()}
       c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,layer.width,layer.height);
       if(!playing||!image?.naturalWidth||!scale)return;
       c.setTransform(scale,0,0,scale,x,y);
       c.save();paint(c,image.dataset.effect,t);c.restore();
     },()=>resize.disconnect());
   }
 }
 // All coordinates are tied to the original artwork, not the viewport.
 function paint(c,id,t){
   const {sin,cos,PI}=Math,turn=2*PI;
   const cycle=v=>v-Math.floor(v),pulse=v=>.5+.5*sin(v);
   const dot=(x,y,rx,ry,fill)=>{
     c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);c.fill();
   };
   const line=(x,y,xx,yy,w,ink)=>{
     c.lineWidth=w;c.strokeStyle=ink;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
   };
   const halo=(x,y,r,rgb,alpha)=>{
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   };
   const shine=(x,y,w,time)=>{
     const v=pulse(time)**4;
     if(v<.05)return;
     c.save();c.globalAlpha=v*.95;
     halo(x,y,2*w,'255,235,167',.65);
     c.translate(x,y);c.rotate(.22*sin(time));
     c.fillStyle='#fffdee';c.beginPath();c.moveTo(0,-w*v);
     for(let i=0;i<4;i++){
       c.quadraticCurveTo(0,0,w*v,0);c.rotate(PI/2);
     }
     c.fill();c.restore();
   };
   function ripple(x,y,w,h,n,speed,bright){
     c.save();
     for(let i=1;i<=n;i++){
       const u=cycle(i*.61803+t*speed*(1+(i%5)*.17)),v=cycle(i*.4379);
       const phase=pulse(i*75.2+t*(1.2+i%4*.68));
       c.globalAlpha=bright*phase**2*sin(PI*u);
       dot(x+w*u,y+h*v+sin(t*2+i)*2,3+phase*(i%14),.6+phase*1.3,'#fffce4');
     }
     c.restore();
   }
   c.lineCap='round';
   if(id==='train'){
     // The foreground frame, passenger and handles occlude the moving bridge.
     c.save();c.beginPath();c.moveTo(104,80);c.lineTo(591,80);
     c.lineTo(619,146);c.lineTo(615,245);c.lineTo(561,282);
     c.lineTo(606,350);c.lineTo(537,372);c.lineTo(103,382);c.closePath();c.clip();
     ripple(109,310,442,62,47,.06,.86);
     for(let i=0;i<9;i++){
       const x=104+cycle(t*.098+i*.381)*520,y=285+.014*x;
       dot(x,y,4,1.8,i%2?'#ff9d60':'#fff7c5');halo(x,y,11,'255,216,95',.64);
     }
     for(let i=0;i<3;i++){
       const x=114+cycle(.042*t+.09+i*.036)*550,y=147+i*13+8*sin(i+t*.7);
       const flap=4*sin(8*t+i);
       line(x-6,y+flap,x,y,1.6,'#423860ab');line(x,y,x+6,y+flap,1.6,'#423860ab');
     }
     // Two distances from the carriage, hence two apparent speeds.
     for(let i=0;i<4;i++){
       let x=635-((t*211+i*204)%816);
       line(x,337,x-3,407,5,'#383354ad');
       line(x-2,335,x+3,335,4,'#ffc876');
     }
     line(95,351,660,342,6,'#393458a0');
     line(95,349,660,340,1.7,'#ffe4afbe');
     const post=923-(t*518)%1240;
     line(post-158,390,post,152,12,'#4140618c');
     line(post-152,390,post,160,2,'#ffc19caa');
     const g=c.createLinearGradient(post-16,0,post+18,0);
     g.addColorStop(0,'#322d4a00');g.addColorStop(.22,'#292e48aa');
     g.addColorStop(.65,'#635366cc');g.addColorStop(.76,'#f7bd93cf');g.addColorStop(1,'#40345000');
     c.fillStyle=g;c.fillRect(post-16,55,34,350);
     halo(209,224,96,'255,187,95',.14+pulse(t*2)*.14);
     c.restore();shine(590,287,9,t*2);
   }else if(id==='leave'){
     const phase=cycle(t/2.9);
     halo(743,344,62,'70,255,128',.14+.5*sin(phase*PI)**6);
     halo(756,243,55,'110,255,91',.13+.42*sin(phase*PI)**4);
     if(phase<.6){
       c.strokeStyle='rgba(223,255,216,'+(.93-phase*1.5)+')';c.lineWidth=3;
       c.beginPath();c.ellipse(750,245,17+53*phase,6+17*phase,-.09,0,turn);c.stroke();
     }
     shine(709,218,17,t*2.16);
   }else if(id==='rest'){
     halo(892,457,285,'81,146,255',.15+pulse(t*2.1)*.19+pulse(t*5)*.08);
     halo(604,215,195,'255,215,146',.05+.12*pulse(t*1.7));
     shine(347,234,8,t*1.45);shine(434,239,9,t*1.45+2);
   }else if(id==='sleep'){
     halo(529,330,33,'255,179,58',.1+.68*pulse(t*2));
     for(let i=0;i<3;i++){
       const u=cycle(.25*t+i/3);
       c.save();c.globalAlpha=.82*sin(u*PI);c.fillStyle='#fff6cd';
       c.font='bold '+(18+13*u)+'px sans-serif';
       c.translate(442+28*sin(u*3)+48*u,186-u*125);c.rotate(.2*cos(u*6));c.fillText('z',0,0);c.restore();
     }
   }else if(id==='power'||id==='half'){
     const full=id==='power',top=full?102:240,base=393,rate=full?1.6:.9;
     const elapsed=t*rate;
     c.save();c.beginPath();c.rect(716,top-8,222,base-top+11);c.clip();
     c.globalCompositeOperation='lighter';
     halo(828,top+22,128,'138,66,255',.15+.21*pulse(elapsed*1.5));
     for(let j=0;j<3;j++){
       const angle=elapsed*1.75+turn*j/3;
       c.beginPath();
       for(let k=0;k<=60;k++){
         const u=k/60,a=angle+u*7.8;
         const radius=26+44*u+sin(u*PI)*8;
         const x=828+radius*cos(a),y=base-(base-top)*u+sin(a)*7*u;
         if(!k)c.moveTo(x,y);else c.lineTo(x,y);
       }
       c.strokeStyle=['#e198ff57','#fff0ff74','#ba94ff50'][j];c.lineWidth=2+.8*sin(angle);c.stroke();
     }
     for(let k=0;k<(full?41:19);k++){
       const u=cycle(elapsed*.22*(1+k%3*.42)+k*.618);
       const phi=k*11+u*6+elapsed;
       const x=828+(45+k%7*7)*cos(phi),y=base-(base-top)*u;
       c.globalAlpha=sin(PI*u)*(.48+.32*cos(phi));const r=1.8+k%3;
       dot(x,y,r,r,k%3?'#ffdf99':'#fff');
     }
     c.globalAlpha=.72;c.beginPath();c.ellipse(828,top,105,6+sin(elapsed*3),0,0,turn);
     c.strokeStyle='#ffbbffad';c.lineWidth=2.5;c.stroke();c.restore();
     halo(829,top,84,'249,126,255',.08+.25*pulse(t*2.1));
     shine(917,top+5,16,elapsed*1.3);
   }else if(id==='low-tide'){
     ripple(437,89,319,64,43,.083,.9);
     ripple(336,150,392,75,22,.037,.69);
     ripple(423,335,281,38,14,.04,.56);
     halo(384,34,29,'255,204,102',.08+.85*pulse(t*1.57)**8);
     shine(379,35,10,t*1.57);
   }else if(id==='sail'){
     ripple(488,218,274,114,28,.14,.93);
     ripple(591,343,172,136,18,.15,.91);
     for(let i=1;i<34;i++){
       const u=cycle(t*(.77+(i%4)*.19)+i*.618);
       const x=(i%3?551:292)+u*(105+i%7*21),y=(i%3?439:477)-u*(191+31*(i%7))+u*u*389;
       const r=1.4+(i%4);dot(x,y,r,r,'rgba(237,253,255,'+(.89*(1-u))+')');
     }
     shine(420,254,13,t*1.75);
   }else if(id==='survey'||id==='flag'){
     const late=id==='flag',x=late?268:300,y=late?258:265;
     halo(x,y,31,'255,153,92',.08+.7*pulse(t*2.6)**6);
     for(let i=1;i<6;i++){
       const u=cycle(i*.414+t*.24);
       const a=9+220*u,b=(late?322:317)-(late?38:48)*u;
       halo(a,b,12,'255,169,84',.64);dot(a,b,4.8,2.4,'#fff8cf');
     }
     const u=cycle(t*.2),xx=(late?212:246)*(1-u);
     shine(xx,u*297+4,13,13*u);
     if(late){
       for(let i=0;i<7;i++){
         const u=cycle(t*.31+i*.618);
         c.save();c.translate(621+75*u+21*sin(9*u+i),51+u*272);c.rotate(12*u+i);
         c.globalAlpha=.87*sin(PI*u);c.fillStyle=i%2?'#ffe283':'#ff9755';c.fillRect(-2,-5,5,10);c.restore();
       }
     }
   }else if(id==='sprouts'||id==='seed'){
     const wet=id==='sprouts',count=wet?18:4;
     for(let i=0;i<count;i++){
       const u=cycle(t*(wet?1.53:.74)+i*.618),q=i%5;
       const x=wet?281-23*u-43*u*u+(q-2)*(6+7*u):319-29*u+(q-2)*8;
       const y=wet?322+23*u+94*u*u:350+105*u*u;
       const r=wet?2.5:4;
       dot(x,y,r,r*1.36,wet?'#c0f6fff0':'#eeb356');
       dot(x-.6,y-1,1,1.2,'#fffef9');
       if(wet&&u>.83){
         const p=(u-.83)*5.85;
         dot(x-14*p,y-22*sin(p*PI),2,2,'#e2faff');
       }
     }
   }else if(id==='harvest'){
     const x=462+81*sin(t*1.1),y=139+36*sin(t*2.2)+9*cos(t*3);
     c.save();c.translate(x,y);c.rotate(.39*sin(t*1.15));c.scale(.33+.67*Math.abs(sin(t*9)),1);
     for(const d of [-1,1]){
       dot(10*d,-6,10,10,'#f9b538');dot(9*d,5,8,8,'#fff2a3');dot(14*d,-9,3,3,'#fff7d6');
     }
     dot(0,0,2.6,10,'#673d2e');c.restore();
     shine(509,253,10,t*1.72);shine(647,353,10,t*1.72+3);
   }
 }
 return {...clock,scenes};
})();

