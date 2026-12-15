// Shared counts for the six one-screen designs only. Admin keys stay off the site.
(() => {
  'use strict';
  const api = 'https://abacus.jasoncameron.dev';
  const poll = 'rvf7e09bb9e7';
  const review = document.querySelector('#review');
  const status = document.querySelector('output');
  status.textContent = '';
  const buttons = [];
  let timeout;
  function notify(text) {
    clearTimeout(timeout);
    status.textContent = text;
    timeout = setTimeout(() => { status.textContent = ''; }, 3200);
  }

  // Only retry an explicit rate limit. A lost reply to a hit may already have counted.
  async function request(action, button) {
    const path = '/' + action + '/' + poll + '/' + button.dataset.counter;
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(api + path, {
        credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout?.(12000)
      });
      if (response.status === 429 && attempt < 2) {
        if (action === 'hit') notify('Busy right now. Still saving your vote…');
        await new Promise(resolve => setTimeout(resolve, 10500 + Math.random() * 1200));
        continue;
      }
      if (!response.ok) throw new Error('Counter unavailable');
      const { value } = await response.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid count');
      return value;
    }
  }

  function showCount(button, value) {
    // Counters only increase, so a late background read cannot hide a new vote.
    const count = button.querySelector('strong');
    if (value < Number(count.textContent)) return;
    count.textContent = value;
    button.setAttribute('aria-label', button.title + ', ' + value + ' votes');
  }

  for (const card of document.querySelectorAll('main article, #review')) {
    const id = review ? document.documentElement.dataset.view
      : new URL(card.querySelector('a').href).searchParams.get('view');
    const name = id[0].toUpperCase() + id.slice(1);
    if (review) review.querySelector('h2 span').textContent = name;
    const key = 'axibo:' + poll + ':' + id;
    let box = card.querySelector('.votes');
    // Previously cached versions of the comparison page used a template.
    if (!box) {
      box = document.querySelector('#ballot').content.firstElementChild.cloneNode(true);
      box.append(box.firstElementChild.cloneNode(true));
      card.append(box);
    }
    box.setAttribute('aria-label', 'Vote on ' + name);
    let saving = false;
    let vote;
    function render() {
      try { vote = localStorage.getItem(key) || vote; } catch { /* Storage is optional. */ }
      if (review && vote) {
        review.querySelector('p').textContent = vote === 'like' ? 'You liked this design.' : 'You disliked this design.';
      }
      for (const button of box.children) {
        const chosen = button.dataset.vote === vote;
        button.setAttribute('aria-pressed', String(chosen));
        button.disabled = Boolean(vote || saving);
      }
    }
    async function record(button) {
      render(); // Another tab may have finished voting while we waited.
      if (vote) return;
      const value = await request('hit', button);
      vote = button.dataset.vote;
      try { localStorage.setItem(key, vote); } catch { /* Keep this tab's vote. */ }
      showCount(button, value);
      notify('Vote recorded for ' + name + '.');
    }
    for (const [i, label] of ['Like', 'Dislike'].entries()) {
      const button = box.children[i];
      button.dataset.vote = label.toLowerCase();
      button.dataset.counter = id + '_' + button.dataset.vote;
      button.querySelector('span').textContent = label;
      button.title = label + ' ' + name;
      button.setAttribute('aria-label', button.title);
      button.addEventListener('click', async () => {
        if (saving || vote) return;
        saving = true;
        button.setAttribute('aria-busy', 'true');
        render();
        notify('Saving vote for ' + name + '…');
        try {
          if (navigator.locks) await navigator.locks.request(key, () => record(button));
          else await record(button);
        } catch {
          notify('Couldn’t confirm your vote for ' + name + '. Check your connection.');
        } finally {
          saving = false;
          button.removeAttribute('aria-busy');
          render();
        }
      });
      buttons.push(button);
    }
    render();
    window.addEventListener('storage', event => {
      if (event.key === key) { render(); refresh(); }
    });
    window.addEventListener('pageshow', event => {
      const previous = vote;
      render();
      if (event.persisted && previous !== vote) refresh();
    });
  }

  // Limit concurrent reads when multiple people open the review from the same office.
  let refreshing = false;
  let lastRead = 0;
  async function refresh() {
    if (refreshing || document.hidden || (review && !review.open)) return;
    refreshing = true;
    let failed = false;
    const queue = buttons.slice();
    async function worker() {
      while (queue.length) {
        const button = queue.shift();
        try { showCount(button, await request('get', button)); }
        catch { failed = true; }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    lastRead = Date.now();
    refreshing = false;
    if (failed && !status.textContent) notify('Some counts are unavailable. Retrying in a minute.');
  }
  if (review) {
    document.querySelector('#vote-open').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      review.showModal();
      document.querySelector('.playback video').pause();
      if (Date.now() - lastRead > 10000) refresh();
    });
  } else {
    refresh();
  }
  setInterval(refresh, 60000);
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastRead > 30000) refresh();
  });
})();
