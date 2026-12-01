(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-work-carousel]').forEach(root => {
    const view=root.querySelector('.work-viewport'), track=root.querySelector('.work-track'), controls=root.querySelector('.work-controls');
    const prev=controls.querySelector('[data-work-step="-1"]'), next=controls.querySelector('[data-work-step="1"]');
    root.classList.add('is-enhanced'); controls.hidden=false;
    let pointer=null,start=0,origin=0,dragging=false,lastDrag=-Infinity;
    const limit=()=>Math.max(0,view.scrollWidth-view.clientWidth);
    const update=()=>{prev.disabled=view.scrollLeft<=2;next.disabled=view.scrollLeft>=limit()-2;controls.hidden=limit()<=2;};
    const step=direction=>{
      const slides=track.children;
      if(slides.length<2)return;
      const distance=slides[1].offsetLeft-slides[0].offsetLeft;
      view.scrollBy({left:direction*distance,behavior:reduced.matches?'instant':'smooth'});
    };
    prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
    view.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
    view.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(view);update();
    view.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;pointer=e.pointerId;start=e.clientX;origin=view.scrollLeft;});
    view.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const delta=e.clientX-start;if(!dragging){if(Math.abs(delta)<6)return;dragging=true;root.classList.add('is-dragging');view.setPointerCapture(e.pointerId);}view.scrollLeft=origin-delta;});
    const finish=e=>{if(e.pointerId!==pointer)return;pointer=null;if(dragging){lastDrag=performance.now();root.classList.remove('is-dragging');dragging=false;}if(view.hasPointerCapture(e.pointerId))view.releasePointerCapture(e.pointerId);};
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>view.addEventListener(type,finish));
    view.addEventListener('pointerleave',()=>{if(!dragging)pointer=null;});
    view.addEventListener('click',e=>{if(performance.now()-lastDrag<350){e.preventDefault();e.stopPropagation();}},true);
    view.addEventListener('dragstart',e=>e.preventDefault());
  });
})();