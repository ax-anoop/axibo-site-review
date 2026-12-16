// Head-to-head shared voting for the two AXIBO finalists: Original Clean vs Tactile Touch.
(() => {
  'use strict';
  const API = 'https://abacus.jasoncameron.dev';
  const POLL = 'axibo_f2_9d4e7a21';
  const KEY = 'axibo:' + POLL + ':pick';
  const NAMES = { clean: 'Original Clean', touch: 'Tactile Touch' };
  const COUNTERS = { clean: 'clean_vote', touch: 'touch_vote' };

  const toastEl = document.querySelector('#vote-toast');
  const totalEl = document.querySelector('#vote-total');
  const barClean = document.querySelector('#bar-clean');
  const barTouch = document.querySelector('#bar-touch');
  const pctClean = document.querySelector('#pct-clean');
  const pctTouch = document.querySelector('#pct-touch');
  const btns = [...document.querySelectorAll('[data-pick]')];

  let toastTimer;
  function notify(text) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = text;
    if (text) toastTimer = setTimeout(() => { toastEl.textContent = ''; }, 3600);
  }

  async function req(action, counter) {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(`${API}/${action}/${POLL}/${counter}`, {
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        keepalive: action === 'hit',
        signal: AbortSignal.timeout?.(12000)
      });
      if (res.status === 429) {
        if (attempt >= 2) throw new Error('Rate limited');
        if (action === 'hit') notify('Busy right now — still saving your vote…');
        await new Promise(r => setTimeout(r, 8500 + Math.random() * 1200));
        continue;
      }
      if (!res.ok) throw new Error('Counter unavailable');
      const { value } = await res.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid count');
      return value;
    }
  }

  const counts = { clean: null, touch: null, voters: null };
  let saving = false;

  function savedPick() {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'clean' || v === 'touch' ? v : '';
    } catch { return ''; }
  }

  function render() {
    const pick = savedPick();
    const c = Number.isSafeInteger(counts.clean) ? counts.clean : null;
    const t = Number.isSafeInteger(counts.touch) ? counts.touch : null;
    const sum = (c !== null && t !== null) ? (c + t) : null;

    btns.forEach(btn => {
      const id = btn.dataset.pick;
      const chosen = pick === id;
      btn.setAttribute('aria-pressed', String(chosen));
      btn.disabled = Boolean(pick || saving);
      const label = btn.querySelector('.v-label');
      if (label) {
        if (chosen) label.textContent = 'Voted · ' + NAMES[id];
        else if (pick) label.textContent = NAMES[id];
        else label.textContent = 'Vote for ' + NAMES[id];
      }
      const num = btn.querySelector('.v-num');
      if (num) num.textContent = Number.isSafeInteger(counts[id]) ? counts[id] : '–';
    });

    if (sum !== null) {
      const pc = sum > 0 ? Math.round((c / sum) * 100) : 50;
      const pt = sum > 0 ? (100 - pc) : 50;
      if (barClean) barClean.style.width = pc + '%';
      if (barTouch) barTouch.style.width = pt + '%';
      if (pctClean) pctClean.textContent = `Clean ${c}${sum > 0 ? ` (${pc}%)` : ''}`;
      if (pctTouch) pctTouch.textContent = `Tactile Touch ${t}${sum > 0 ? ` (${pt}%)` : ''}`;
      if (totalEl) {
        const vCount = Number.isSafeInteger(counts.voters) ? Math.max(counts.voters, sum) : sum;
        totalEl.textContent = vCount === 1 ? '1 vote' : `${vCount} votes`;
      }
    }
  }

  async function castVote(id, btn) {
    if (saving || savedPick()) return;
    saving = true;
    btn.setAttribute('aria-busy', 'true');
    render();
    notify('Saving your vote for ' + NAMES[id] + '…');

    const record = async () => {
      if (savedPick()) return;
      const val = await req('hit', COUNTERS[id]);
      try { localStorage.setItem(KEY, id); } catch {}
      counts[id] = Math.max(counts[id] || 0, val);
      try {
        const v = await req('hit', 'voters');
        counts.voters = Math.max(counts.voters || 0, v);
      } catch {}
      notify('Vote counted for ' + NAMES[id] + '.');
    };

    try {
      if (navigator.locks) await navigator.locks.request(KEY, record);
      else await record();
    } catch {
      notify('Could not save your vote — check your connection and try again.');
    } finally {
      saving = false;
      btn.removeAttribute('aria-busy');
      render();
    }
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => castVote(btn.dataset.pick, btn));
  });

  let refreshing = false;
  let lastRead = 0;

  async function refresh() {
    if (refreshing || document.hidden) return;
    refreshing = true;
    try {
      const [c, t, v] = await Promise.all([
        req('get', COUNTERS.clean),
        req('get', COUNTERS.touch),
        req('get', 'voters')
      ]);
      counts.clean = Math.max(counts.clean || 0, c);
      counts.touch = Math.max(counts.touch || 0, t);
      counts.voters = Math.max(counts.voters || 0, v);
      render();
      lastRead = Date.now();
    } catch {
      if (toastEl && !toastEl.textContent) notify('Live counts temporarily unavailable. Retrying…');
    } finally {
      refreshing = false;
    }
  }

  window.addEventListener('storage', e => {
    if (e.key === KEY) { render(); refresh(); }
  });
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastRead > 25000) refresh();
  });

  render();
  refresh();
  setInterval(refresh, 45000);
})();
