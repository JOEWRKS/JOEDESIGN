(function () {
  const { progress, onScroll } = window.TideScroll;
  const ride = document.querySelector('.ride');
  const card = document.querySelector('.ride-card');

  onScroll(() => {
    const p = progress(ride);
    card.style.opacity = String(p);
  });
})();
