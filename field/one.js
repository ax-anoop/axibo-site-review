// All six front pages share the same roster, dates, dialogs and video controls.
(() => {
  const view = document.documentElement.dataset.view;
  const el = selector => document.querySelector(selector);
  const title = el('#headline'), copy = el('.opening'), lineup = el('.lineup');
  const purchase = el('.purchase'), film = el('.watch');
  const editions = {
    gallery: [
      'Five humanoids in 18 months',
      'Different jobs call for different robots. In Waterloo, Canada, we machine parts, design electronics and write software for one shared platform. Our goal is a dark factory where robots build robots.'
    ],
    waterloo: [
      'How one humanoid became five',
      'We set out to build one humanoid in Waterloo. Eighteen months later, five share our electronics and control software. We machine their parts here, too. Our next ambition is a dark factory where our robots build the next generation.'
    ],
    drawing: [
      'One platform for many kinds of robots',
      'Some jobs call for legs. Others call for wheels. In 18 months we built five humanoids in Waterloo, Canada. We design their electronics, write their software and machine parts in our shop. Our goal is for robots to run that shop after hours.'
    ],
    cinema: [
      'Five robots in 109 seconds',
      'One platform, five humanoids in 18 months. In Waterloo, Canada, we machine parts, design electronics and write the software our robots share. Our goal is a dark factory where robots build robots.'
    ],
    junior: [
      'Junior ships first',
      'Five humanoids in 18 months, all on one platform. We build our own electronics, software and mechanical parts in Waterloo, Canada. Our goal is a dark factory where robots build robots. Junior brings that platform to research labs.'
    ]
  };
  if (editions[view]) {
    const [heading, paragraph] = editions[view];
    title.firstChild.nodeValue = heading;
    copy.textContent = paragraph;
  }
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
