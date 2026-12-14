// Shared scroll helpers (also used by the header shrink on other pages).
(function () {
  const HOLD = 0.34;

  // How far the reader is through a pinned section's track, 0..1.
  function progress(el) {
    const r = el.getBoundingClientRect();
    const span = Math.max(1, el.offsetHeight - innerHeight);
    const raw = Math.min(1, Math.max(0, -r.top / span));
    return Math.min(1, Math.max(0, (raw - HOLD) / (1 - 2 * HOLD)));
  }

  function onScroll(fn) {
    let queued = false;
    const run = () => { queued = false; fn(); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run);
    run();
  }

  window.TideScroll = { progress, onScroll };
})();
