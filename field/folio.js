(() => {
  const BANNERS = ['classic', 'medium', 'tall'];
  const TONES = {
    white: '#ffffff',
    alabaster: '#f8f8f5',
    paper: '#f5f3ec',
    stone: '#f0efea'
  };
  const TONE_IDS = Object.keys(TONES);

  const JUNIOR_GALLERY = [
    { src: 'passd_review/after_1_front.jpg', label: 'Front view', alt: 'Junior humanoid front studio view' },
    { src: 'passd_review/after_2_threequarter.jpg', label: 'Three-quarter view', alt: 'Junior humanoid three-quarter studio view' },
    { src: 'passd_review/after_3_side_left.jpg', label: 'Left profile', alt: 'Junior humanoid left side profile' },
    { src: 'passd_review/after_4_side_right.jpg', label: 'Right profile', alt: 'Junior humanoid right side profile' },
    { src: 'passd_review/after_5_back.jpg', label: 'Rear & I/O panel', alt: 'Junior humanoid rear view with E-STOP and ports' },
    { src: 'passd_review/after_6_head.jpg', label: 'Head & optics', alt: 'Junior head camera array close-up' },
    { src: 'passd_review/after_7_hand.jpg', label: 'Hand & forearm', alt: 'Junior articulated hand and forearm close-up' }
  ];

  const JUNIOR_IMGS = {
    current: 'v3/junior_line.webp',
    a: 'v3/junior_opt_a.webp',
    a_orange: 'v3/junior_opt_a_orange.webp',
    a_orange2: 'v3/junior_opt_a_orange2.webp',
    b: 'v3/junior_opt_b.webp',
    c: 'v3/junior_opt_c.webp'
  };

  const ROBOTS = [
    {
      slug: 'junior', name: 'Junior', height: '4.6 ft', role: 'Research humanoid', date: 'Jan 2027', featured: true,
      img: 'v3/junior_opt_a_orange.webp', alt: 'Orange and white research humanoid',
      hover: 'First commercial humanoid for researchers and developers. Planned January 2027.',
      desc: 'Our first commercial humanoid, built for researchers and developers. Designed around custom AXIBO electronics and an open developer stack for teleoperation, reinforcement learning, and policy training. Orders and first shipments are planned for January 2027.'
    },
    {
      slug: 'axle', name: 'Axle', height: '5.2 ft', role: 'Mobile manipulator', date: 'Q1 2027',
      img: 'v3/axle.webp', alt: 'Black humanoid upper body on a wheeled base',
      hover: 'Junior’s upper body on a wheeled base built for multi-station industrial and lab work.',
      desc: 'Combines Junior’s bimanual upper body with an omnidirectional mobile base. Built for labs and factory floors where reach, payload stability, and long runtime across multiple workstations matter more than bipedal legs.'
    },
    {
      slug: 'clanker', name: 'Clanker', height: '5.2 ft', role: 'High-agility biped', date: 'Q4 2027', clanker: true,
      img: 'v3/clanker.webp', alt: 'All-black bipedal humanoid robot',
      hover: 'High-torque bipedal platform engineered for dynamic locomotion and agile control.',
      desc: 'A high-agility bipedal humanoid engineered for higher joint torque, speed, and dynamic locomotion. Built to push full-body balance and mobility across unstructured environments.'
    },
    {
      slug: 'north', name: 'North', height: '5.8 ft', role: 'Full-size humanoid', date: '2028',
      img: 'v3/north.webp', alt: 'Full-size bipedal robot in a fabric suit',
      hover: 'Full human-scale 5.8 ft humanoid with a soft fabric exterior for working around people.',
      desc: 'Our full human-scale humanoid wrapped in a soft, compliant fabric exterior. Designed for human-sized workspaces and safer physical interaction alongside people.'
    },
    {
      slug: 'clad', name: 'Clad', height: '5.2 ft', role: 'Protected biped', date: '2028',
      img: 'v3/clad.webp', alt: 'Tan humanoid with protective outer panels',
      hover: 'Armored, enclosed biped built to protect joints and hardware on harsh factory floors.',
      desc: 'A ruggedized biped enclosed in protective outer panels covering its torso, limbs, and joints. Built for harsh industrial environments where dust, debris, and physical contact break exposed hardware.'
    }
  ];

  const q = sel => document.querySelector(sel);
  const qa = sel => [...document.querySelectorAll(sel)];

  const params = new URLSearchParams(location.search);
  const initialTone = document.documentElement.dataset.tone || 'alabaster';
  const initialBanner = document.documentElement.dataset.banner || 'medium';
  let currentBanner = BANNERS.includes(params.get('banner')) ? params.get('banner') : initialBanner;
  let currentTone = TONE_IDS.includes(params.get('tone')) ? params.get('tone') : initialTone;
  const isClean = document.documentElement.dataset.clean === '1';
  const juniorVariant = params.get('junior');
  if (juniorVariant && JUNIOR_IMGS[juniorVariant]) {
    ROBOTS[0].img = JUNIOR_IMGS[juniorVariant];
    const jImg = q('#junior-img');
    if (jImg) jImg.src = JUNIOR_IMGS[juniorVariant];
  }

  function syncUrl() {
    if (isClean) return;
    const url = new URL(location.href);
    if (currentBanner !== initialBanner) url.searchParams.set('banner', currentBanner);
    else url.searchParams.delete('banner');
    if (currentTone !== initialTone) url.searchParams.set('tone', currentTone);
    else url.searchParams.delete('tone');
    history.replaceState(null, '', url);
  }

  function setBanner(b, push = false) {
    if (!BANNERS.includes(b)) return;
    currentBanner = b;
    document.documentElement.dataset.banner = b;
    qa('[data-set-banner]').forEach(btn => btn.classList.toggle('is-on', btn.dataset.setBanner === b));
    if (push) syncUrl();
  }

  function setTone(t, push = false) {
    if (!TONE_IDS.includes(t)) return;
    currentTone = t;
    document.documentElement.dataset.tone = t;
    qa('[data-set-tone]').forEach(btn => btn.classList.toggle('is-on', btn.dataset.setTone === t));
    const meta = q('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', TONES[t]);
    if (push) syncUrl();
  }

  qa('[data-set-banner]').forEach(btn => {
    btn.addEventListener('click', () => setBanner(btn.dataset.setBanner, true));
  });
  qa('[data-set-tone]').forEach(btn => {
    btn.addEventListener('click', () => setTone(btn.dataset.setTone, true));
  });

  const timeline = q('#timeline');
  const defaultHint = timeline.innerHTML;
  const dlgStudio = q('#dlg-studio');
  const thumbsWrap = q('#st-thumbs');
  const isGalleryModal = !!thumbsWrap;
  let activeRobot = 0;
  let activePhoto = 0;

  function renderGalleryPhoto(pIdx) {
    activePhoto = (pIdx + JUNIOR_GALLERY.length) % JUNIOR_GALLERY.length;
    const item = JUNIOR_GALLERY[activePhoto];
    const img = q('#st-img');
    img.src = item.src;
    img.alt = item.alt;
    img.classList.remove('is-clanker');
    const ctr = q('#st-counter');
    if (ctr) ctr.textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(JUNIOR_GALLERY.length).padStart(2, '0')}`;
    const cap = q('#st-caption');
    if (cap) cap.textContent = item.label;
    qa('.studio-thumb').forEach((t, i) => {
      t.classList.toggle('is-on', i === activePhoto);
      t.setAttribute('aria-selected', i === activePhoto ? 'true' : 'false');
    });
    if (document.activeElement?.classList.contains('studio-thumb')) {
      const cur = q(`.studio-thumb[data-photo="${activePhoto}"]`);
      if (cur) cur.focus({ preventScroll: true });
    }
  }

  if (isGalleryModal) {
    thumbsWrap.innerHTML = JUNIOR_GALLERY.map((g, i) =>
      `<button type="button" class="studio-thumb${i === 0 ? ' is-on' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="${g.label}" data-photo="${i}"><img src="${g.src}" alt="" loading="lazy"></button>`
    ).join('');
    qa('.studio-thumb').forEach(btn => {
      btn.addEventListener('click', () => renderGalleryPhoto(Number(btn.dataset.photo)));
    });
  }

  function renderStudio(idx) {
    activeRobot = (idx + ROBOTS.length) % ROBOTS.length;
    const r = ROBOTS[activeRobot];
    if (isGalleryModal && activeRobot === 0) {
      renderGalleryPhoto(0);
    } else {
      const img = q('#st-img');
      img.src = r.img;
      img.alt = r.alt;
      img.classList.toggle('is-clanker', !!r.clanker);
    }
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
    const onEnter = () => { timeline.innerHTML = `<strong>${r.name}</strong> · ${r.date} · ${r.height} · ${r.hover || r.desc}`; };
    const onLeave = () => { timeline.innerHTML = defaultHint; };
    btn.addEventListener('mouseenter', onEnter);
    btn.addEventListener('focus', onEnter);
    btn.addEventListener('mouseleave', onLeave);
    btn.addEventListener('blur', onLeave);
    if (!btn.classList.contains('is-passive')) {
      btn.addEventListener('click', () => { renderStudio(idx); dlgStudio.showModal(); });
    }
  });

  if (q('#st-prev')) q('#st-prev').onclick = () => isGalleryModal ? renderGalleryPhoto(activePhoto - 1) : renderStudio(activeRobot - 1);
  if (q('#st-next')) q('#st-next').onclick = () => isGalleryModal ? renderGalleryPhoto(activePhoto + 1) : renderStudio(activeRobot + 1);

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
      if (q('#st-next') && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) { e.preventDefault(); isGalleryModal ? renderGalleryPhoto(activePhoto + 1) : renderStudio(activeRobot + 1); }
      if (q('#st-prev') && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) { e.preventDefault(); isGalleryModal ? renderGalleryPhoto(activePhoto - 1) : renderStudio(activeRobot - 1); }
      return;
    }
    if (isClean || q('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (e.key >= '1' && e.key <= '4') setTone(TONE_IDS[Number(e.key) - 1], true);
    if (e.key === 'ArrowRight') setTone(TONE_IDS[(TONE_IDS.indexOf(currentTone) + 1) % TONE_IDS.length], true);
    if (e.key === 'ArrowLeft') setTone(TONE_IDS[(TONE_IDS.indexOf(currentTone) + TONE_IDS.length - 1) % TONE_IDS.length], true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dlgFilm.open) fullFilm.pause();
    syncPreview();
  });

  setBanner(currentBanner, false);
  setTone(currentTone, false);
  syncPreview();
})();
