// Hero: holds for one screen while the card shrinks into an inset frame (D3).
const media = document.querySelector('.hero video');
const card = document.querySelector('.hero-card');
const track = document.querySelector('.hero-track');
function update() {
  const q = Math.min(1, Math.max(0, scrollY / (track.offsetHeight - innerHeight)));
  card.style.setProperty('--inset-x', `${q * (innerWidth < 768 ? 16 : 48)}px`);
  card.style.setProperty('--inset-y', `${q * (innerWidth < 768 ? 24 : 64)}px`);
  card.style.setProperty('--radius', `${q * 16}px`);
}
if (media) {
  // start the hold-and-shrink once the player is ready (and keep it in step while the clip plays)
  const start = () => { addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update(); };
  if (media.readyState >= 1 || media.poster) start(); else media.addEventListener('loadedmetadata', start, { once: true });
}
