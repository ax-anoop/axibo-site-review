// Each design round has its own counters, storage keys and browser marker.
(() => {
  'use strict';
  const api = 'https://abacus.jasoncameron.dev';
  const cinema = document.currentScript.dataset.round === 'cinema';
  const poll = cinema ? 'rv3e068e219a' : 'rvf7e09bb9e7';
  const prefix = 'axibo:' + poll + ':';
  const designs = cinema ? ['panorama', 'marquee', 'draft', 'focus']
    : ['reference', 'gallery', 'waterloo', 'drawing', 'cinema', 'junior'];
  const browserCounter = 'voting_browsers';
  const marker = prefix + browserCounter;
  const browserTotal = document.querySelector('#browser-total');
  const voteTotal = document.querySelector('#vote-total');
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
  async function request(action, counter) {
    const path = '/' + action + '/' + poll + '/' + counter;
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(api + path, {
        credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        keepalive: action === 'hit',
        signal: AbortSignal.timeout?.(12000)
      });
      if (response.status === 429) {
        if (attempt >= 2) throw new Error('Rate limited');
        if (action === 'hit' && counter !== browserCounter) notify('Busy right now. Still saving your vote…');
        await new Promise(resolve => setTimeout(resolve, 10500 + Math.random() * 1200));
        continue;
      }
      if (!response.ok) throw new Error('Counter unavailable');
      const { value } = await response.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid count');
      return value;
    }
  }

  function showBrowsers(value) {
    if (!browserTotal || Number(browserTotal.textContent) > value) return;
    browserTotal.textContent = value;
    document.querySelector('#browser-label').textContent = value === 1 ? 'voting browser tracked' : 'voting browsers tracked';
  }

  if (browserTotal) {
    const info = browserTotal.closest('details');
    // The vote can land before the other tab finishes counting the browser.
    // Read that result as soon as the increment completes, even during a refresh.
    window.addEventListener('storage', async event => {
      if (event.key !== marker || event.newValue !== 'counted') return;
      try { showBrowsers(await request('get', browserCounter)); }
      catch { /* The regular refresh will retry this read. */ }
    });
    document.addEventListener('click', event => {
      if (!info.contains(event.target)) info.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && info.open) {
        info.open = false;
        info.querySelector('summary').focus();
      }
    });
  }

  // In the first round, the per-design keys predate the browser count. A returning voter can
  // contribute once without replaying any of those choices. No identifier leaves the device.
  async function countVotingBrowser() {
    if (navigator.onLine === false) return;
    const claim = async () => {
      if (localStorage.getItem(marker)) return;
      const voted = designs.some(id => ['like', 'dislike'].includes(localStorage.getItem(prefix + id)));
      if (!voted) return;
      // Reserve the increment before dispatch. Abacus has no idempotency key,
      // so we must not repeat a hit whose response was lost during navigation.
      localStorage.setItem(marker, 'pending');
      try {
        const value = await request('hit', browserCounter);
        localStorage.setItem(marker, 'counted');
        showBrowsers(value);
      } catch (error) {
        if (error.message === 'Rate limited') localStorage.removeItem(marker);
      }
    };
    try {
      if (navigator.locks) await navigator.locks.request(marker, claim);
      else await claim();
    } catch {
      // If persistent storage is blocked, keep the vote but skip browser counting.
    }
  }

  function showCount(button, value) {
    // Counters only increase, so a late background read cannot hide a new vote.
    const count = button.querySelector('strong');
    if (value < Number(count.textContent)) return;
    count.textContent = value;
    button.setAttribute('aria-label', button.title + ', ' + value + ' votes');
    if (voteTotal) {
      const sum = buttons.reduce((n, b) => n + Number(b.querySelector('strong').textContent), 0);
      if (Number.isSafeInteger(sum)) voteTotal.textContent = sum;
    }
  }

  for (const card of document.querySelectorAll('main article, #review')) {
    const id = review ? document.documentElement.dataset.view
      : new URL(card.querySelector('a').href).searchParams.get('view');
    const name = id[0].toUpperCase() + id.slice(1);
    if (review) review.querySelector('h2 span').textContent = name;
    const key = prefix + id;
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
      const value = await request('hit', button.dataset.counter);
      vote = button.dataset.vote;
      try { localStorage.setItem(key, vote); } catch { /* Keep this tab's vote. */ }
      showCount(button, value);
      notify('Vote recorded for ' + name + '.');
      void countVotingBrowser();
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
    if (refreshing || document.hidden) return;
    void countVotingBrowser();
    if (review && !review.open) return;
    refreshing = true;
    let failed = false;
    const queue = buttons.slice();
    if (browserTotal) queue.unshift(browserTotal);
    async function worker() {
      while (queue.length) {
        const item = queue.shift();
        try {
          if (item === browserTotal) showBrowsers(await request('get', browserCounter));
          else showCount(item, await request('get', item.dataset.counter));
        }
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
  }
  refresh();
  setInterval(refresh, 60000);
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastRead > 30000) refresh();
  });
})();
