const track = document.getElementById('portfolio-track');
const controls = document.querySelector('.portfolio-controls');
const previous = controls.querySelector('[data-slide="-1"]');
const next = controls.querySelector('[data-slide="1"]');

function updateControls() {
  const limit = Math.max(0, track.scrollWidth - track.clientWidth);
  controls.hidden = limit <= 2;
  previous.disabled = track.scrollLeft <= 2;
  next.disabled = track.scrollLeft >= limit - 2;
}

function moveByCard(direction) {
  const card = track.querySelector('.portfolio-shot');
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollBy({
    left: direction * (card.getBoundingClientRect().width + gap),
    behavior: reducedMotion ? 'instant' : 'smooth'
  });
}

previous.addEventListener('click', () => moveByCard(-1));
next.addEventListener('click', () => moveByCard(1));
track.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
updateControls();
