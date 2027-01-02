'use strict';
// The returns archive has its own radio buttons and works as a static
// document, too. Replace only the still figures when JS is available.
(()=>{
 const hero=document.querySelector('#lights');
 const scene=hero.querySelector('.scene');
 const toggle=scene.querySelector('#signalMotion');
 const clock=sceneClock(toggle,{
   save(key,value){try{localStorage.setItem(key,value)}catch{}},
   paint(button,on){
     button.querySelector('path').setAttribute('d',on?'M5 3H10V21H5Z M14 3H19V21H14Z':'M6 3L21 12L6 21Z');
   }
 });
 const controls=Array.from(hero.querySelectorAll('input[name="signal"]'));
 function sync(){
   hero.dataset.lamp=['red','gold','green'][controls.findIndex(el=>el.checked)];
   clock.wake();
 }
 controls.forEach(radio=>radio.addEventListener('change',sync));
 window.addEventListener('pageshow',sync);
 sync();
 scene.querySelectorAll('.actor').forEach(el=>el.remove());
 scene.insertAdjacentHTML('beforeend',crosswalkCrew(false));
 mountCrosswalk(hero,clock);
 toggle.hidden=false;
})();
