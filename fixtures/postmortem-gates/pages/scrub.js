// a pinned stage whose frame follows the scroll; mode 'stepped' sets the frame straight from the scroll
// position on each scroll event (one wheel notch skips many frames), mode 'smooth' eases toward it every frame
const FRAMES = 96;
const stage = document.querySelector('.stage');
const box = document.querySelector('.frame');
const track = document.querySelector('.track');
let target = 0;
let shown = 0;
const progress = () => Math.min(1, Math.max(0, scrollY / (track.offsetHeight - innerHeight)));
function draw(f) { box.style.transform = `translateX(${(f / (FRAMES - 1)) * (innerWidth - 160)}px)`; box.dataset.frame = String(Math.round(f)); }
if (document.body.dataset.mode === 'stepped') {
  addEventListener('scroll', () => { draw(Math.round(progress() * (FRAMES - 1))); }, { passive: true });
} else {
  addEventListener('scroll', () => { target = progress() * (FRAMES - 1); }, { passive: true });
  const tick = () => { shown += (target - shown) * 0.12; if (Math.abs(target - shown) < 0.01) shown = target; draw(shown); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
draw(0);
void stage;
