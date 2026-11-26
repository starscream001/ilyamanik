(() => {
 const track=document.getElementById('portfolio-track');
 if(!track)return;
 const controls=[...document.querySelectorAll('.portfolio-controls button')];
 const update=()=>{
  controls[0].disabled=track.scrollLeft<=2;
  controls[1].disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2;
 };
 controls.forEach(button=>button.addEventListener('click',()=>{
  const card=track.querySelector('.portfolio-shot');
  const gap=parseFloat(getComputedStyle(track).columnGap)||0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollBy({left:Number(button.dataset.slide)*(card.getBoundingClientRect().width+gap),behavior:reduced?'instant':'smooth'});
 }));
 track.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update,{passive:true});
 update();
})();