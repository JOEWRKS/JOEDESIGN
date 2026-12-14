(function () {
  const el = document.querySelector('.notice');
  let timer;
  window.showNotice = function (text) {
    el.textContent = text || 'Thanks, you are on the list.';
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { el.hidden = true; }, 4000);
  };
  const footer = document.querySelector('#footer-signup');
  if (footer) footer.addEventListener('submit', (e) => { e.preventDefault(); footer.reset(); window.showNotice(); });
})();
