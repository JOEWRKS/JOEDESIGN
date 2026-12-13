// Story sequence: four shots across the pinned stage, one per quarter of the scroll.
const shots = [...document.querySelectorAll('.shot')];
const story = document.querySelector('.story');
function show() {
  const r = story.getBoundingClientRect();
  const q = Math.min(0.999, Math.max(0, -r.top / (story.offsetHeight - innerHeight)));
  const i = Math.floor(q * shots.length);
  shots.forEach((s, k) => s.classList.toggle('on', k === i));
}
addEventListener('scroll', show, { passive: true }); show();
