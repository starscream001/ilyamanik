(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-work-carousel]').forEach(root => {
    const viewport=root.querySelector('.work-viewport'), track=root.querySelector('.work-track'), controls=root.querySelector('.work-controls'), pause=root.querySelector('[data-work-pause]');
    const originals=Array.from(track.children);
    if(originals.length<2) return;
    const appendCopies=()=>originals.map(el=>{const clone=el.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;track.append(clone);return clone;});
    const copies=appendCopies();
    root.classList.add('is-enhanced');controls.hidden=false;
    let period=0, x=0, velocity=0, lastFrame=0, dragging=false, pointer=null, sx=0, sy=0, previousX=0, previousT=0, draggedAt=-Infinity, userPaused=false, hovering=false, focused=false, visible=true, holdUntil=0;
    const normalize=()=>{if(period>0)x=((x%period)+period)%period;};
    const render=()=>{normalize();viewport.scrollLeft=x;};
    const measure=()=>{const old=period;period=copies[0].offsetLeft-originals[0].offsetLeft;if(old>0&&period>0)x=x/old*period;if(period>0){while(track.scrollWidth<period+viewport.clientWidth+2)appendCopies();}render();};
    // Measure actual distance between original and clone, including the gap.
    new ResizeObserver(measure).observe(viewport);measure();
    const step=direction=>{velocity=0;x+=direction*(originals[1].offsetLeft-originals[0].offsetLeft);holdUntil=performance.now()+3500;render();};
    controls.querySelectorAll('[data-work-step]').forEach(b=>b.addEventListener('click',()=>step(Number(b.dataset.workStep))));
    pause.addEventListener('click',()=>{userPaused=!userPaused;pause.setAttribute('aria-pressed',String(userPaused));pause.textContent=userPaused?'Продолжить':'Пауза';velocity=0;});
    const motion=()=>{pause.disabled=reduced.matches;velocity=0;};reduced.addEventListener('change',motion);motion();
    root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovering=true;});
    root.addEventListener('pointerleave',()=>{hovering=false;});
    root.addEventListener('focusin',e=>{focused=true;const i=originals.indexOf(e.target);if(i>=0){const start=originals[i].offsetLeft-originals[0].offsetLeft; if(start<x||start+originals[i].offsetWidth>x+viewport.clientWidth){x=start;render();}}});
    root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))focused=false;});
    viewport.addEventListener('scroll',()=>{if(Math.abs(viewport.scrollLeft-x)>1&&!dragging){x=viewport.scrollLeft;holdUntil=performance.now()+3500;}},{passive:true});
    viewport.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
    viewport.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;pointer=e.pointerId;sx=previousX=e.clientX;sy=e.clientY;previousT=e.timeStamp;velocity=0;holdUntil=performance.now()+3500;});
    viewport.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!dragging){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){pointer=null;return;}if(Math.abs(dx)<6)return;dragging=true;root.classList.add('is-dragging');viewport.setPointerCapture(e.pointerId);}
      const delta=previousX-e.clientX,dt=Math.max(8,e.timeStamp-previousT);x+=delta;velocity=Math.max(-35,Math.min(35,delta/dt*16.67));previousX=e.clientX;previousT=e.timeStamp;render();});
    const finish=e=>{if(e.pointerId!==pointer)return;if(dragging){draggedAt=performance.now();if(e.type==='pointercancel'||e.timeStamp-previousT>100||reduced.matches)velocity=0;root.classList.remove('is-dragging');}dragging=false;pointer=null;if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);};
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>viewport.addEventListener(type,finish));
    viewport.addEventListener('pointerleave',()=>{if(!dragging)pointer=null;});
    viewport.addEventListener('click',e=>{if(performance.now()-draggedAt<350){e.preventDefault();e.stopPropagation();}},true);
    viewport.addEventListener('dragstart',e=>e.preventDefault());
    viewport.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();x+=e.deltaX;holdUntil=performance.now()+3500;render();}},{passive:false});
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.05}).observe(root);
    const frame=t=>{const dt=lastFrame?Math.min(2.5,(t-lastFrame)/16.67):1;lastFrame=t;if(visible&&!document.hidden&&!dragging&&pointer===null&&period>0){if(Math.abs(velocity)>.1&&!reduced.matches&&!userPaused){x+=velocity*dt;velocity*=Math.pow(.95,dt);render();}else if(!reduced.matches&&!userPaused&&!hovering&&!focused&&t>holdUntil){velocity=0;x+=.8*dt;render();}}requestAnimationFrame(frame);};requestAnimationFrame(frame);
  });
})();