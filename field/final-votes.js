// Shared voting for the four Final variations (Pill, Strip, Inline, Theater).
(() => {
  'use strict';
  const API = 'https://abacus.jasoncameron.dev';
  const POLL = 'rv5baf83ba14';
  const PREFIX = 'axibo:' + POLL + ':';
  const DESIGNS = ['pill', 'strip', 'inline', 'theater'];
  const NAMES = { pill: 'Pill', strip: 'Strip', inline: 'Inline', theater: 'Theater' };
  const BROWSER_COUNTER = 'voting_browsers';
  const BROWSER_MARKER = PREFIX + BROWSER_COUNTER;

  const browserTotal = document.querySelector('#browser-total');
  const browserLabel = document.querySelector('#browser-label');
  const voteTotal = document.querySelector('#vote-total');
  const reviewDlg = document.querySelector('#dlg-vote');
  const statusEl = document.querySelector('#vote-toast');
  const voteOpenBtn = document.querySelector('#vote-open');

  let toastTimer;
  function notify(text) {
    if (!statusEl) return;
    clearTimeout(toastTimer);
    statusEl.textContent = text;
    if (text) toastTimer = setTimeout(() => { statusEl.textContent = ''; }, 3400);
  }

  async function request(action, counter) {
    const path = '/' + action + '/' + POLL + '/' + counter;
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(API + path, {
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        keepalive: action === 'hit',
        signal: AbortSignal.timeout?.(12000)
      });
      if (res.status === 429) {
        if (attempt >= 2) throw new Error('Rate limited');
        if (action === 'hit' && counter !== BROWSER_COUNTER) notify('Busy right now — still saving your vote…');
        await new Promise(r => setTimeout(r, 10500 + Math.random() * 1200));
        continue;
      }
      if (!res.ok) throw new Error('Counter unavailable');
      const { value } = await res.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid count');
      return value;
    }
  }

  function showBrowsers(value) {
    if (!browserTotal) return;
    const prev = Number(browserTotal.textContent);
    if (Number.isFinite(prev) && prev > value) return;
    browserTotal.textContent = value;
    if (browserLabel) browserLabel.textContent = value === 1 ? 'voting browser tracked' : 'voting browsers tracked';
  }

  if (browserTotal) {
    const details = browserTotal.closest('details');
    window.addEventListener('storage', async e => {
      if (e.key !== BROWSER_MARKER || e.newValue !== 'counted') return;
      try { showBrowsers(await request('get', BROWSER_COUNTER)); } catch {}
    });
    if (details) {
      document.addEventListener('click', e => { if (!details.contains(e.target)) details.open = false; });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && details.open) {
          details.open = false;
          details.querySelector('summary')?.focus();
        }
      });
    }
  }

  async function countVotingBrowser() {
    if (navigator.onLine === false) return;
    const claim = async () => {
      if (localStorage.getItem(BROWSER_MARKER)) return;
      const voted = DESIGNS.some(id => ['like', 'dislike'].includes(localStorage.getItem(PREFIX + id)));
      if (!voted) return;
      localStorage.setItem(BROWSER_MARKER, 'pending');
      try {
        const val = await request('hit', BROWSER_COUNTER);
        localStorage.setItem(BROWSER_MARKER, 'counted');
        showBrowsers(val);
      } catch (err) {
        if (err.message === 'Rate limited') localStorage.removeItem(BROWSER_MARKER);
      }
    };
    try {
      if (navigator.locks) await navigator.locks.request(BROWSER_MARKER, claim);
      else await claim();
    } catch {}
  }

  // Local cache of counts per counter so switching views in website_final.html is instant
  const counts = {};
  const allCompareButtons = [];

  function updateTotalDisplay() {
    if (!voteTotal) return;
    const vals = DESIGNS.flatMap(id => [counts[id + '_like'], counts[id + '_dislike']]);
    if (vals.every(v => Number.isSafeInteger(v))) {
      voteTotal.textContent = vals.reduce((a, b) => a + b, 0);
    }
  }

  function applyCount(button, counter, value) {
    if (Number.isSafeInteger(counts[counter]) && value < counts[counter]) return;
    counts[counter] = value;
    const strong = button.querySelector('strong');
    if (strong) strong.textContent = value;
    button.setAttribute('aria-label', button.title + ', ' + value + ' votes');
    updateTotalDisplay();
  }

  function getSavedVote(id) {
    try { return localStorage.getItem(PREFIX + id) || ''; } catch { return ''; }
  }

  // ── MODE A: COMPARE PAGE (4 cards) ──
  const cards = [...document.querySelectorAll('article[data-design]')];
  cards.forEach(card => {
    const id = card.dataset.design;
    const name = NAMES[id] || id;
    const key = PREFIX + id;
    const box = card.querySelector('.votes');
    if (!box) return;
    box.setAttribute('aria-label', 'Vote on ' + name);

    let saving = false;
    let vote = getSavedVote(id);

    function render() {
      vote = getSavedVote(id) || vote;
      [...box.children].forEach(btn => {
        const chosen = btn.dataset.vote === vote;
        btn.setAttribute('aria-pressed', String(chosen));
        btn.disabled = Boolean(vote || saving);
      });
    }

    async function record(btn) {
      render();
      if (vote) return;
      const val = await request('hit', btn.dataset.counter);
      vote = btn.dataset.vote;
      try { localStorage.setItem(key, vote); } catch {}
      applyCount(btn, btn.dataset.counter, val);
      notify('Vote recorded for ' + name + '.');
      void countVotingBrowser();
    }

    ['Like', 'Dislike'].forEach((label, i) => {
      const btn = box.children[i];
      if (!btn) return;
      btn.dataset.vote = label.toLowerCase();
      btn.dataset.counter = id + '_' + btn.dataset.vote;
      btn.title = label + ' ' + name;
      btn.setAttribute('aria-label', btn.title);
      btn.addEventListener('click', async () => {
        if (saving || vote) return;
        saving = true;
        btn.setAttribute('aria-busy', 'true');
        render();
        notify('Saving vote for ' + name + '…');
        try {
          if (navigator.locks) await navigator.locks.request(key, () => record(btn));
          else await record(btn);
        } catch {
          notify('Couldn’t save your vote for ' + name + '. Check your connection.');
        } finally {
          saving = false;
          btn.removeAttribute('aria-busy');
          render();
        }
      });
      allCompareButtons.push(btn);
    });

    render();
    window.addEventListener('storage', e => { if (e.key === key) { render(); refresh(); } });
    window.addEventListener('pageshow', e => {
      const prev = vote;
      render();
      if (e.persisted && prev !== vote) refresh();
    });
  });

  // ── MODE B: FULL-SIZE DESIGN PAGE (#dlg-vote modal) ──
  let modalSaving = false;
  function currentViewId() {
    const v = document.documentElement.dataset.view;
    return DESIGNS.includes(v) ? v : 'pill';
  }

  function renderModal() {
    if (!reviewDlg) return;
    const id = currentViewId();
    const name = NAMES[id];
    const vote = getSavedVote(id);
    const span = reviewDlg.querySelector('#vote-design-name');
    if (span) span.textContent = name;
    const msg = reviewDlg.querySelector('#vote-msg');
    if (msg) {
      msg.textContent = vote
        ? (vote === 'like' ? `You liked ${name}.` : `You disliked ${name}.`)
        : 'One vote per design. Votes are final.';
    }
    const btns = [...reviewDlg.querySelectorAll('.votes button')];
    ['like', 'dislike'].forEach((kind, i) => {
      const btn = btns[i];
      if (!btn) return;
      const counter = id + '_' + kind;
      btn.dataset.vote = kind;
      btn.dataset.counter = counter;
      btn.title = (kind === 'like' ? 'Like ' : 'Dislike ') + name;
      btn.setAttribute('aria-pressed', String(vote === kind));
      btn.disabled = Boolean(vote || modalSaving);
      const strong = btn.querySelector('strong');
      if (strong) strong.textContent = Number.isSafeInteger(counts[counter]) ? counts[counter] : '–';
    });
  }

  if (reviewDlg) {
    const btns = [...reviewDlg.querySelectorAll('.votes button')];
    btns.forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = currentViewId();
        const name = NAMES[id];
        const key = PREFIX + id;
        if (modalSaving || getSavedVote(id)) return;
        modalSaving = true;
        btn.setAttribute('aria-busy', 'true');
        renderModal();
        notify('Saving vote for ' + name + '…');
        const doVote = async () => {
          if (getSavedVote(id)) return;
          const counter = btn.dataset.counter;
          const val = await request('hit', counter);
          try { localStorage.setItem(key, btn.dataset.vote); } catch {}
          counts[counter] = val;
          notify('Vote recorded for ' + name + '.');
          void countVotingBrowser();
        };
        try {
          if (navigator.locks) await navigator.locks.request(key, doVote);
          else await doVote();
        } catch {
          notify('Couldn’t save your vote for ' + name + '. Check your connection.');
        } finally {
          modalSaving = false;
          btn.removeAttribute('aria-busy');
          renderModal();
        }
      });
    });

    if (voteOpenBtn) {
      voteOpenBtn.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        renderModal();
        reviewDlg.showModal();
        refresh();
      });
    }

    // Re-render modal if user switches views with 1/2/3/4 or arrows
    new MutationObserver(() => { renderModal(); }).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-view']
    });
    window.addEventListener('storage', e => {
      if (e.key && e.key.startsWith(PREFIX)) { renderModal(); refresh(); }
    });
  }

  // ── SHARED REFRESH ──
  let refreshing = false;
  let lastRead = 0;

  async function refresh() {
    if (refreshing || document.hidden) return;
    void countVotingBrowser();
    if (reviewDlg && !reviewDlg.open) return;
    refreshing = true;
    let failed = false;

    const queue = [];
    if (browserTotal) queue.push({ type: 'browser', counter: BROWSER_COUNTER });
    if (cards.length) {
      allCompareButtons.forEach(btn => queue.push({ type: 'btn', btn, counter: btn.dataset.counter }));
    } else if (reviewDlg) {
      const id = currentViewId();
      queue.push({ type: 'modal', counter: id + '_like' });
      queue.push({ type: 'modal', counter: id + '_dislike' });
    }

    async function worker() {
      while (queue.length) {
        const item = queue.shift();
        try {
          const val = await request('get', item.counter);
          if (item.type === 'browser') showBrowsers(val);
          else if (item.type === 'btn') applyCount(item.btn, item.counter, val);
          else { counts[item.counter] = val; renderModal(); }
        } catch {
          failed = true;
        }
      }
    }

    await Promise.all([worker(), worker(), worker()]);
    lastRead = Date.now();
    refreshing = false;
    if (failed && statusEl && !statusEl.textContent) notify('Some counts are unavailable. Retrying shortly.');
  }

  if (cards.length) refresh();
  setInterval(refresh, 60000);
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastRead > 30000) refresh();
  });
})();
