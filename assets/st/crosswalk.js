'use strict';
// Stage coordinates match the 1536 x 1024 street. Each pair shares one route
// from the opposite pavement, but arrives half a walking cycle apart.
const sidewalk=[
 // image, name, waiting x/y, size, lane, start in cycle
 ['index','지수 담당',252,924,185,-1,.23],
 ['tide','강물결',455,947,219,-1,.73],
 ['stock','나종목',687,968,234,0,.88],
 ['alpha','알파',912,942,213,0,.38],
 ['five','오분만',1119,931,190,1,.07],
 ['accum','차곡곡',1328,937,179,1,.57]
];
function crosswalkCrew(interactive=true){
 const tag=interactive?'button':'span';
 return sidewalk.map(([id,label,,,w],i)=>`<${tag} class="staff" data-actor="${i}" ${interactive?`type="button" aria-label="${label}의 신호 설명 보기"`:'aria-hidden="true"'} style="--size:${w/15.36}%">
  <i aria-hidden="true" class="shoe"></i><i aria-hidden="true" class="shoe"></i><span class="stepBody"><img alt="" src="assets/c_${id}.webp" draggable="false"></span>
 </${tag}>`).join('');
}
function crossingPose(index,seconds,go){
 const [,,waitX,waitY,width,lane,offset]=sidewalk[index];
 if(!go)return {x:waitX,y:waitY,width,scale:1,step:0,opacity:1};
 const u=(seconds/6.8+offset)%1;
 const distance=411*(.81*u+.19*u*u);
 const y=554+distance;
 const spread=160+distance*.5;
 const x=789+lane*spread-distance*.032;
 const scale=(122+distance*.192)/width*(.77+.23*width/201);
 const step=Math.sin((u*6.6+offset*.6)*2*Math.PI);
 // Stagger the handoff on the two pavements, never in a traffic lane.
 const fade=Math.min(1,u/.055,(1-u)/.064);
 return {x,y,width,scale,step,opacity:fade*fade*(3-2*fade)};
}
function placeWalker(actor,pose){
 const {x,y,scale,width,step,opacity}=pose;
 const {button,body,feet}=actor;
 // Translate in units of the stable hit box. The sole is the depth anchor.
 button.style.transform=`translate(${100*(x/width-.5)}%,${100*(y/(1.1*width)-1)}%) scale(${scale})`;
 button.style.opacity=opacity;
 button.style.zIndex=String(Math.min(22,Math.floor(y/60)));
 button.style.pointerEvents=opacity<.3?'none':'';
 body.style.transform=`translate(${step*1.25}%,${-2*step*step}%) rotate(${step*2.3}deg)`;
 feet.forEach((foot,i)=>{
   const swing=step*(2*i-1),lift=Math.max(0,swing);
   foot.style.transform=`translate(${swing*9}%,${-lift*23}%) rotate(${swing*6}deg)`;
 });
}
// Toy cars travel on separate lanes. The gold and green scenes hold the
// lead cars behind the crossing. Only a red pedestrian light admits traffic.
const streetFleet=[
 // model, direction, width, road y, initial x, speed
 ['lagoon',-1,336,652,1300,332],
 ['coral',-1,336,652,56,332],
 ['taxi',1,393,737,512,396],
 ['mint',1,393,737,-797,396]
];
function roadPosition(car,seconds,red){
 const [id,dir,width,y,start,speed]=car;
 if(!red)return id==='taxi'?139:id==='lagoon'?1490:null;
 const cycle=dir>0?2618:2488;
 const phase=(start+dir*speed*seconds+420)%cycle;
 return (phase+cycle)%cycle-420;
}
function streetTraffic(canvas,hero,clock){
 const c=canvas.getContext('2d');
 if(!c)return ()=>{};
 c.translate(0,-432);
 const models=streetFleet.map(([id])=>{
  const car=new Image();
  car.addEventListener('load',()=>{if(hero.isConnected)clock.wake()},{once:true});
  car.src='assets/st/art/auto-'+id+'.webp';
  return car;
 });
 // Mask the foreground with a single clip, so even the light cast by a
 // passing car stays behind the pole, signal box and four curb posts.
 const road=new Path2D();
 road.rect(0,354,1536,410);
 road.moveTo(1178,354);
 road.lineTo(1178,510);road.quadraticCurveTo(1178,550,1217,550);
 road.lineTo(1244,550);road.lineTo(1240,709);
 road.quadraticCurveTo(1218,710,1218,723);road.lineTo(1218,764);
 road.lineTo(1311,764);road.lineTo(1309,723);road.quadraticCurveTo(1308,709,1287,709);
 road.lineTo(1281,550);road.lineTo(1303,550);road.quadraticCurveTo(1345,549,1345,509);
 road.lineTo(1345,354);road.closePath();
 for(const x of [201,360,1365,1487]){
  road.moveTo(x-15,764);road.lineTo(x-15,705);
  road.bezierCurveTo(x-15,686,x+15,686,x+15,705);
  road.lineTo(x+15,764);road.closePath();
 }
 function glow(x,y,rx,ry,ink){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,.04,0,0,1);
  g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function wheel(x,y,angle){
  c.save();c.translate(x,y);c.scale(.965,1);c.rotate(angle);
  c.fillStyle='#7c4b2ea6';
  for(let j=0;j<5;j++){
   c.rotate(2*Math.PI/5);
   c.beginPath();c.arc(0,9.35,1.53,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 function paint(car,model,x,stopped){
  const [,dir,width,y]=car;
  c.save();c.translate(x,y);c.scale(dir*width/414,width/414);
  glow(0,-7,230,24,'#180f27d9');glow(-10,-6,194,13,'#17111ca6');
  glow(236,-10,111,19,stopped?'#ffcc7033':'#ffe58d9a');
  glow(-181,-10,45,11,'#ff442551');
  c.translate(-207,-241);
  c.drawImage(model,0,0,414,250);
  const angle=x*dir/(33.6*width/414);
  wheel(86.25,199.4,angle);wheel(290,207.9,angle);
  glow(372,153,43,37,'#ffcd6375');glow(396,136,25,32,'#fff3ad70');
  glow(24,144,stopped?31:22,22,stopped?'#ff3128d9':'#ff382974');
  c.restore();
 }
 let parked=false,loaded=0;
 return (seconds,red)=>{
  const available=models.filter(model=>model.complete&&model.naturalWidth).length;
  if(!red&&parked&&available===loaded)return;
  parked=!red;loaded=available;
  c.clearRect(0,432,1536,336);
  c.save();c.clip(road,'evenodd');
  streetFleet.forEach((car,i)=>{
    const x=roadPosition(car,seconds,red),model=models[i];
    if(x===null||x< -320||x>1856||!model.complete||!model.naturalWidth)return;
    paint(car,model,x,!red);
  });
  c.restore();
 };
}
function mountCrosswalk(hero,clock){
 const scene=hero.querySelector('.diorama');
 const traffic=streetTraffic(scene.querySelector('.traffic'),hero,clock);
 const cast=Array.from(scene.querySelectorAll('.staff'),button=>({
   button,body:button.querySelector('.stepBody'),feet:button.querySelectorAll('.shoe')
 }));
 let phase,elapsed=0,held=0,keyboard=false;
 for(const {button} of cast){
   if(button.tagName!=='BUTTON')continue;
   // Keep the same person under a finger during a tap. Keyboard navigation
   // uses a complete tableau even if one person had just left the frame.
   button.addEventListener('pointerdown',()=>{held=.46});
   button.addEventListener('focus',()=>{
     if(button.matches(':focus-visible')){keyboard=true;elapsed=0;clock.wake()}
   });
   button.addEventListener('blur',()=>{keyboard=false});
 }
 function draw(dt){
   const lamp=hero.dataset.lamp;
   const changed=lamp!==phase;
   if(changed){phase=lamp;elapsed=0;held=0}
   else if(held>0)held-=dt;
   else if(!keyboard||lamp!=='green')elapsed+=dt;
   traffic(elapsed,lamp==='red');
   if(changed||lamp==='green')cast.forEach((actor,i)=>placeWalker(actor,crossingPose(i,elapsed,lamp==='green')));
 }
 draw(0);
 clock.watch(scene,draw);
}
