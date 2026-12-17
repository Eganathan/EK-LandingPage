// The "Built by me" filter. Without JavaScript the page simply shows everything. #built-by-me opens it filtered.
(() => {
  const bar = document.querySelector('.uses-filter');
  const buttons = [...bar.querySelectorAll('button')];
  const show = mine => {
    buttons.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.show === 'mine') === mine)));
    document.querySelectorAll('.uses-list li').forEach(item => { item.hidden = mine && !('mine' in item.dataset); });
  };
  const follow = () => { if (location.hash === '#built-by-me') show(true); };
  buttons.forEach(button => button.addEventListener('click', () => {
    const mine = button.dataset.show === 'mine';
    show(mine);
    history.replaceState(null, '', mine ? '#built-by-me' : location.pathname);
  }));
  addEventListener('hashchange', follow);
  bar.hidden = false;
  follow();
})();
