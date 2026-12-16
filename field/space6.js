(() => {
  const VARIATIONS = [
    { id: 'band',     num: '01', name: 'Band Lock (2-Row Swiss Grid)' },
    { id: 'gallery',  num: '02', name: 'Museum Frame (1240px Tight)' },
    { id: 'topdatum', num: '03', name: 'High Anchor (Top Datum)' },
    { id: 'bookends', num: '04', name: 'Breathing Room (Generous Air)' },
    { id: 'folio',    num: '05', name: 'Hairline Folio (1px Divider)' },
    { id: 'stage',    num: '06', name: 'Wide Stage (Compact Left Rail)' }
  ];

  const BANNERS = ['classic', 'medium', 'tall'];

  const ROBOTS = [
    { slug: 'junior',  name: 'Junior',  height: '4.6 ft', role: 'Research humanoid',  date: 'Jan 2027', featured: true, img: 'v3/junior_line.webp', alt: 'Orange and white research humanoid', desc: 'Our first humanoid for researchers and developers. Orders and shipping are planned for January 2027.' },
    { slug: 'axle',    name: 'Axle',    height: '5.2 ft', role: 'Mobile manipulator', date: 'Q1 2027', img: 'v3/axle.webp',    alt: 'Black humanoid upper body on a wheeled base', desc: 'Junior’s upper body on a mobile base for operating across multiple work stations.' },
    { slug: 'clanker', name: 'Clanker', height: '5.2 ft', role: 'High-agility biped', date: 'Q4 2027', clanker: true, img: 'v3/clanker.webp', alt: 'All-black bipedal humanoid robot', desc: 'A high-agility biped designed for higher torque and dynamic locomotion.' },
    { slug: 'north',   name: 'North',   height: '5.8 ft', role: 'Full-size humanoid', date: '2028',    img: 'v3/north.webp',   alt: 'Full-size bipedal robot in a fabric suit', desc: 'Our full-size humanoid with a soft fabric outer layer.' },
    { slug: 'clad',    name: 'Clad',    height: '5.2 ft', role: 'Protected biped',    date: '2028',    img: 'v3/clad.webp',    alt: 'Tan humanoid with protective outer panels', desc: 'A biped with protective outer panels covering its torso, limbs and joints.' }
  ];

  const q = sel => document.querySelector(sel);
  const qa = sel => [...document.querySelectorAll(sel)];
  const ids = VARIATIONS.map(v => v.id);

  const params = new URLSearchParams(location.search);
  let currentId = ids.includes(params.get('view')) ? params.get('view') : 'band';
  let currentBanner = BANNERS.includes(params.get('banner')) ? params.get('banner') : 'medium';

  function syncUrl() {
    const url = new URL(location.href);
    url.searchParams.set('view', currentId);
    if (currentBanner !== 'medium') url.searchParams.set('banner', currentBanner);
    else url.searchParams.delete('banner');
    history.replaceState(null, '', url);
  }

  function setView(id, push = false) {
    if (!ids.includes(id)) return;
    currentId = id;
    document.documentElement.dataset.view = id;
    const v = VARIATIONS.find(x => x.id === id);
    document.title = `AXIBO · ${v.num} ${v.name}`;
    if (q('#var-num')) q('#var-num').textContent = `${v.num}/06`;
    if (q('#var-name')) q('#var-name').textContent = v.name;
    if (push) syncUrl();
  }

  function setBanner(b, push = false) {
    if (!BANNERS.includes(b)) return;
    currentBanner = b;
    document.documentElement.dataset.banner = b;
    qa('[data-set-banner]').forEach(btn => btn.classList.toggle('is-on', btn.dataset.setBanner === b));
    if (push) syncUrl();
  }

  function stepView(delta) {
    const i = ids.indexOf(currentId);
    setView(ids[(i + delta + ids.length) % ids.length], true);
  }

  q('#var-prev').onclick = () => stepView(-1);
  q('#var-next').onclick = () => stepView(1);
  qa('[data-set-banner]').forEach(btn => {
    btn.addEventListener('click', () => setBanner(btn.dataset.setBanner, true));
  });

  const timeline = q('#timeline');
  const defaultHint = timeline.innerHTML;
  const dlgStudio = q('#dlg-studio');
  let activeRobot = 0;

  function renderStudio(idx) {
    activeRobot = (idx + ROBOTS.length) % ROBOTS.length;
    const r = ROBOTS[activeRobot];
    const img = q('#st-img');
    img.src = r.img;
    img.alt = r.alt;
    img.classList.toggle('is-clanker', !!r.clanker);
    q('#st-name').textContent = r.name;
    q('#st-height').textContent = r.height;
    q('#st-role').textContent = r.role;
    const dateEl = q('#st-date');
    dateEl.textContent = r.date;
    dateEl.classList.toggle('is-red', !!r.featured);
    q('#st-desc').textContent = r.desc;
    q('#st-cta').hidden = !r.featured;
  }

  qa('.robot-btn').forEach(btn => {
    const idx = Number(btn.dataset.model);
    const r = ROBOTS[idx];
    const onEnter = () => { timeline.innerHTML = `<strong>${r.name}</strong> · ${r.date} · ${r.height} · ${r.desc}`; };
    const onLeave = () => { timeline.innerHTML = defaultHint; };
    btn.addEventListener('mouseenter', onEnter);
    btn.addEventListener('focus', onEnter);
    btn.addEventListener('mouseleave', onLeave);
    btn.addEventListener('blur', onLeave);
    btn.addEventListener('click', () => { renderStudio(idx); dlgStudio.showModal(); });
  });

  q('#st-prev').onclick = () => renderStudio(activeRobot - 1);
  q('#st-next').onclick = () => renderStudio(activeRobot + 1);

  const dlgMP = q('#dlg-masterplan');
  const mpItems = qa('.mp-modal-item');
  qa('[data-open="masterplan"]').forEach(el => {
    el.addEventListener('click', () => {
      const step = el.dataset.step;
      mpItems.forEach(item => item.classList.toggle('is-active', step !== undefined && item.dataset.step === step));
      if (q('#dlg-story').open) q('#dlg-story').close();
      dlgMP.showModal();
    });
  });

  const dlgStory = q('#dlg-story');
  qa('[data-open="story"]').forEach(el => el.addEventListener('click', () => dlgStory.showModal()));

  const dlgReserve = q('#dlg-reserve');
  const dlgContact = q('#dlg-contact');
  qa('[data-open="reserve"]').forEach(el => {
    el.addEventListener('click', () => {
      [dlgStudio, dlgMP, dlgStory].forEach(d => { if (d.open) d.close(); });
      q('#reserve-status').classList.remove('show');
      dlgReserve.showModal();
    });
  });
  qa('[data-open="contact"]').forEach(el => el.addEventListener('click', () => dlgContact.showModal()));
  q('#reserve-form').addEventListener('submit', e => {
    e.preventDefault();
    const email = q('#res-email').value.trim();
    const org = q('#res-org').value.trim();
    const st = q('#reserve-status');
    st.textContent = `Noted for ${email}${org ? ` (${org})` : ''}. Live launch reservations will confirm by email for January 2027.`;
    st.classList.add('show');
  });

  const preview = q('#strip-preview');
  const dlgFilm = q('#dlg-film');
  const fullFilm = q('#full-film');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncPreview() {
    if (!preview) return;
    if (reduced || document.hidden || q('dialog[open]')) {
      preview.pause();
    } else {
      if (!preview.getAttribute('src')) preview.src = preview.dataset.src;
      preview.muted = true;
      preview.play().catch(() => {});
    }
  }

  qa('[data-open="film"]').forEach(el => {
    el.addEventListener('click', () => {
      if (!fullFilm.getAttribute('src')) fullFilm.src = 'field/film.mp4';
      dlgFilm.showModal();
      syncPreview();
      fullFilm.play().catch(() => {});
    });
  });

  qa('dialog').forEach(dlg => {
    const close = dlg.querySelector('[data-close]');
    if (close) close.onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => {
      if (dlg === dlgFilm) fullFilm.pause();
      syncPreview();
    });
  });

  document.addEventListener('keydown', e => {
    if (dlgStudio.open) {
      if (e.key === 'ArrowRight') renderStudio(activeRobot + 1);
      if (e.key === 'ArrowLeft') renderStudio(activeRobot - 1);
      return;
    }
    if (q('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (e.key >= '1' && e.key <= '6') setView(ids[Number(e.key) - 1], true);
    if (e.key === 'ArrowRight') stepView(1);
    if (e.key === 'ArrowLeft') stepView(-1);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dlgFilm.open) fullFilm.pause();
    syncPreview();
  });

  setView(currentId, false);
  setBanner(currentBanner, false);
  syncPreview();
})();
