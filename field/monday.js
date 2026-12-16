(() => {
  const VIEWS = ['studio', 'manifesto', 'widescreen', 'edition'];
  const ROBOTS = [
    {
      name: 'Clanker',
      height: '5.2 ft',
      role: 'High-agility biped',
      date: 'Q4 2027',
      img: 'v3/clanker.webp',
      alt: 'All-black bipedal humanoid robot',
      clanker: true,
      desc: 'A high-agility biped designed for higher torque and dynamic locomotion.'
    },
    {
      name: 'North',
      height: '5.8 ft',
      role: 'Full-size humanoid',
      date: '2028',
      img: 'v3/north.webp',
      alt: 'Full-size bipedal robot in a fabric suit',
      desc: 'Our full-size humanoid with a soft fabric outer layer.'
    },
    {
      name: 'Junior',
      height: '4.6 ft',
      role: 'Research humanoid',
      date: 'Jan 2027',
      featured: true,
      img: 'v3/junior_line.webp',
      alt: 'Orange and white research humanoid',
      desc: 'Our first humanoid for researchers and developers. Orders and shipping are planned for January 2027.'
    },
    {
      name: 'Axle',
      height: '5.2 ft',
      role: 'Mobile manipulator',
      date: 'Q1 2027',
      img: 'v3/axle.webp',
      alt: 'Black humanoid upper body on a wheeled base',
      desc: 'Junior’s upper body on a mobile base for operating across multiple work stations.'
    },
    {
      name: 'Clad',
      height: '5.2 ft',
      role: 'Protected biped',
      date: '2028',
      img: 'v3/clad.webp',
      alt: 'Tan humanoid with protective outer panels',
      desc: 'A biped with protective outer panels covering its torso, limbs and joints.'
    }
  ];

  const q = sel => document.querySelector(sel);
  const qa = sel => [...document.querySelectorAll(sel)];

  const params = new URLSearchParams(location.search);
  let currentView = VIEWS.includes(params.get('view')) ? params.get('view') : 'studio';

  function setView(v, push = false) {
    if (!VIEWS.includes(v)) return;
    currentView = v;
    document.documentElement.dataset.view = v;
    const labels = { studio: 'Studio', manifesto: 'Manifesto', widescreen: 'Widescreen', edition: 'Edition' };
    document.title = `AXIBO · ${labels[v]}`;
    if (push) {
      const url = new URL(location.href);
      url.searchParams.set('view', v);
      history.replaceState(null, '', url);
    }
    syncPreviews();
  }

  // Robot hover telemetry + Studio Lightbox
  const dlgStudio = q('#dlg-studio');
  let activeRobot = 2;

  function renderStudioModal(idx) {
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

  function bindLineup(container, readoutEl, defaultHtml) {
    if (!container) return;
    const buttons = [...container.querySelectorAll('.robot-btn')];
    buttons.forEach(btn => {
      const idx = Number(btn.dataset.model);
      const r = ROBOTS[idx];
      const onEnter = () => {
        if (!readoutEl) return;
        readoutEl.innerHTML = `<strong>${r.name}</strong> · ${r.height} · ${r.role} · Planned ${r.date} — ${r.desc}`;
      };
      const onLeave = () => {
        if (readoutEl) readoutEl.innerHTML = defaultHtml;
      };
      btn.addEventListener('mouseenter', onEnter);
      btn.addEventListener('focus', onEnter);
      btn.addEventListener('mouseleave', onLeave);
      btn.addEventListener('blur', onLeave);
      btn.addEventListener('click', () => {
        renderStudioModal(idx);
        dlgStudio.showModal();
      });
    });
  }

  bindLineup(
    q('.view-studio .lineup-grid'),
    q('#studio-readout'),
    '<strong>5 humanoids in 18 months</strong> · True relative standing scale · Select any robot to inspect'
  );
  bindLineup(
    q('.view-manifesto .lineup-grid'),
    q('#manifesto-readout'),
    '<strong>Planned availability</strong> · Select a robot to inspect'
  );
  bindLineup(
    q('.view-widescreen .lineup-grid'),
    q('#ws-readout'),
    '<strong>5 prototypes · True relative scale</strong> · Planned availability · Select a robot to inspect'
  );
  bindLineup(
    q('.view-edition .lineup-grid'),
    q('#ed-readout'),
    '<strong>Planned availability</strong> · Select a robot to inspect'
  );

  q('#st-prev').onclick = () => renderStudioModal(activeRobot - 1);
  q('#st-next').onclick = () => renderStudioModal(activeRobot + 1);

  // Master Plan modal
  const dlgMP = q('#dlg-masterplan');
  const mpItems = qa('.mp-modal-item');
  function openMasterPlan(step = null) {
    mpItems.forEach(item => {
      item.classList.toggle('is-active', step !== null && item.dataset.step === String(step));
    });
    dlgMP.showModal();
  }
  qa('[data-open="masterplan"]').forEach(el => {
    el.addEventListener('click', () => openMasterPlan(el.dataset.step ?? null));
  });

  // Story modal
  const dlgStory = q('#dlg-story');
  qa('[data-open="story"]').forEach(el => {
    el.addEventListener('click', () => dlgStory.showModal());
  });

  // Reserve & Contact modals
  const dlgReserve = q('#dlg-reserve');
  const dlgContact = q('#dlg-contact');
  qa('[data-open="reserve"]').forEach(el => {
    el.addEventListener('click', () => {
      if (dlgStudio.open) dlgStudio.close();
      if (dlgMP.open) dlgMP.close();
      if (dlgStory.open) dlgStory.close();
      q('#reserve-status').classList.remove('show');
      dlgReserve.showModal();
    });
  });
  qa('[data-open="contact"]').forEach(el => {
    el.addEventListener('click', () => dlgContact.showModal());
  });
  q('#reserve-form').addEventListener('submit', e => {
    e.preventDefault();
    const email = q('#res-email').value.trim();
    const org = q('#res-org').value.trim();
    const st = q('#reserve-status');
    st.textContent = `Noted for ${email}${org ? ` (${org})` : ''}. This review prototype does not transmit forms — live launch reservations will confirm by email for January 2027.`;
    st.classList.add('show');
  });

  // Film playback & modal
  const dlgFilm = q('#dlg-film');
  const fullVideo = q('#full-film');
  const previews = qa('video[data-preview]');
  let userPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pauseBtn = q('#ws-pause');
  const edPauseBtn = q('#ed-pause');

  function syncPreviews() {
    const anyModal = !!q('dialog[open]');
    previews.forEach(v => {
      const inActiveView = !!v.closest(`.view-${currentView}`);
      if (!inActiveView || anyModal || userPaused || document.hidden) {
        v.pause();
      } else {
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        v.muted = true;
        v.play().catch(() => {});
      }
    });
    if (pauseBtn) pauseBtn.textContent = userPaused ? 'Play preview' : 'Pause preview';
    if (edPauseBtn) edPauseBtn.textContent = userPaused ? 'Play film' : 'Pause film';
  }

  if (pauseBtn) {
    pauseBtn.onclick = () => {
      userPaused = !userPaused;
      syncPreviews();
    };
  }
  if (edPauseBtn) {
    edPauseBtn.onclick = e => {
      e.stopPropagation();
      userPaused = !userPaused;
      syncPreviews();
    };
  }

  qa('[data-open="film"]').forEach(el => {
    el.addEventListener('click', () => {
      if (!fullVideo.getAttribute('src')) fullVideo.src = 'field/film.mp4';
      dlgFilm.showModal();
      syncPreviews();
      fullVideo.play().catch(() => {});
    });
  });

  // Close dialogs on backdrop click or close button
  qa('dialog').forEach(dlg => {
    const close = dlg.querySelector('[data-close]');
    if (close) close.onclick = () => dlg.close();
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => {
      if (dlg === dlgFilm) fullVideo.pause();
      syncPreviews();
    });
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (dlgStudio.open) {
      if (e.key === 'ArrowRight') renderStudioModal(activeRobot + 1);
      if (e.key === 'ArrowLeft') renderStudioModal(activeRobot - 1);
      return;
    }
    if (q('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (e.key === '1') setView('studio', true);
    if (e.key === '2') setView('manifesto', true);
    if (e.key === '3') setView('widescreen', true);
    if (e.key === '4') setView('edition', true);
    if (e.key === 'ArrowRight') setView(VIEWS[(VIEWS.indexOf(currentView) + 1) % VIEWS.length], true);
    if (e.key === 'ArrowLeft') setView(VIEWS[(VIEWS.indexOf(currentView) + VIEWS.length - 1) % VIEWS.length], true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dlgFilm.open) fullVideo.pause();
    syncPreviews();
  });

  setView(currentView, false);
})();
