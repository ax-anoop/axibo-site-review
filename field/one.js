// All six front pages share the same roster, dates, dialogs and video controls.
(() => {
  const view = document.documentElement.dataset.view;
  const el = selector => document.querySelector(selector);
  const title = el('#headline'), copy = el('.opening'), lineup = el('.lineup');
  const purchase = el('.purchase'), film = el('.watch');
  // All six versions use the same introduction in website_one.html.
  const headlines = {
    gallery: 'Five humanoids in 18 months',
    drawing: 'One platform for many kinds of robots',
    cinema: 'Five robots in 109 seconds',
    junior: 'Junior ships first'
  };
  if (headlines[view]) title.firstChild.nodeValue = headlines[view];
  if (view === 'waterloo') {
    const italic = document.createElement('em');
    italic.textContent = 'five';
    title.firstChild.nodeValue = 'How one humanoid became ';
    title.querySelector('span').before(italic);
  }
  if (view === 'drawing') {
    el('.heading').after(copy);
  }
  if (view === 'cinema') {
    el('.heading').append(film);
    el('.heading').after(el('.playback'));
  }
  if (view === 'junior') {
    el('#main').prepend(lineup);
    el('.subtitle').textContent = 'Orders and shipping planned for January 2027';
  }
  if (view !== 'reference' && view !== 'drawing') el('#main').append(purchase);
})();

// Review shortcuts leave the robot viewer, forms and film controls alone.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.metaKey || event.ctrlKey ||
      document.querySelector('dialog[open]') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  const order = ['reference', 'gallery', 'waterloo', 'drawing', 'cinema', 'junior'];
  const next = order.indexOf(document.documentElement.dataset.view) + (event.key === 'ArrowRight' ? 1 : -1);
  const url = new URL(location.href);
  url.searchParams.set('view',order[(next + order.length) % order.length]);
  location.replace(url);
});
