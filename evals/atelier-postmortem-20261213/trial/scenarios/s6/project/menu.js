(function () {
  const btn = document.querySelector('.menu-btn');
  const panel = document.querySelector('.menu-panel');
  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));

  const form = document.querySelector('#menu-signup');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.reset();
  });
})();
