'use strict';
const $ = selector => document.querySelector(selector);
const motion = $('#motion-video');
const launch = $('#film video');
const pricing = $('#pricing');

const indexToggle = $('#index-toggle');
if (indexToggle) {
  const setIndex = open => indexToggle.setAttribute('aria-expanded', String(open));
  indexToggle.onclick = () => setIndex(indexToggle.getAttribute('aria-expanded') !== 'true');
  $('#sections').addEventListener('click', event => {
    if (event.target.closest('a')) setIndex(false);
  });
  $('.masthead').addEventListener('keydown', event => {
    if (event.key === 'Escape' && indexToggle.getAttribute('aria-expanded') === 'true') {
      setIndex(false);
      indexToggle.focus();
    }
  });
}

function openDialog(dialog) {
  motion.pause();
  dialog.showModal();
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog &&
        (event.clientX < r.left || event.clientX > r.right ||
         event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
}

const models = [...document.querySelectorAll('.model')];
const captions = [
  'Clanker is the black biped in the lineup, with an exposed frame and visible joints.',
  'North wears a fabric suit over its frame.',
  'Our research humanoid. The studio prototype has hands. The research design uses swappable grippers.',
  'Axle carries a humanoid upper body on a wheeled base.',
  'Clad’s outer panels cover the torso, limbs and joints.'
];
const studio = $('#studio');
let active = 2;
function showRobot(index) {
  active = (index + models.length) % models.length;
  const model = models[active];
  $('#studio-img').src = model.querySelector('img').src;
  $('#studio-img').alt = model.querySelector('img').alt;
  $('#studio-name').textContent = model.querySelector('span').textContent;
  $('#studio-caption').textContent = captions[active];
  $('#plate-index').textContent = '0' + (active + 1) + ' / 05';
}
models.forEach((model, i) => {
  model.onclick = () => {
    showRobot(i);
    openDialog(studio);
  };
});
$('.inspect')?.addEventListener('click', () => {
  showRobot(2);
  openDialog(studio);
});
$('#prev-robot').onclick = () => showRobot(active - 1);
$('#next-robot').onclick = () => showRobot(active + 1);
studio.onkeydown = event => {
  if (event.key === 'ArrowRight') showRobot(active + 1);
  if (event.key === 'ArrowLeft') showRobot(active - 1);
};
let pointerX;
studio.addEventListener('touchstart', e => { pointerX = e.touches[0].clientX; }, {passive:true});
studio.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - pointerX;
  if (Math.abs(dx) > 60) showRobot(active - Math.sign(dx));
}, {passive:true});

for (const btn of document.querySelectorAll('[data-pricing]')) {
  btn.onclick = () => {
    $('#copy').textContent = 'Copy address';
    openDialog(pricing);
  };
}
$('#copy').onclick = async () => {
  const address = $('.address span');
  try {
    await navigator.clipboard.writeText(address.textContent);
    $('#copy').textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#copy').textContent = 'Address selected';
  }
};

// The local preview server does not handle byte ranges. A Blob allows random
// access on that server while retaining native video controls and timestamps.
async function mediaURL(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load ' + url);
  return URL.createObjectURL(await response.blob());
}
let filmSource;
$('[data-film]').onclick = async () => {
  openDialog($('#film'));
  if (!launch.src) {
    filmSource ||= mediaURL('field/film.mp4').catch(() => 'field/film.mp4');
    launch.src = await filmSource;
  }
  if ($('#film').open) {
    // On devices with stricter autoplay settings the native play button remains available.
    launch.play().catch(() => {});
  }
};
$('#film').onclose = () => launch.pause();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    launch.pause();
    motion.pause();
  }
});

const joint = $('#joint'), seek = $('#seek'), toggle = $('#toggle');
const rate = $('#rate'), graph = $('#chart'), errorBox = $('#replay-error');
let data, command, logged, yPos, requestId;
let untouched = true;
const width = graph.viewBox.baseVal.width, height = graph.viewBox.baseVal.height;
const roundTo = n => Math.round(n * 100) / 100;
const pointX = index => index * width / (logged.length - 1);

function setJoint() {
  const i = Number(joint.value);
  command = data.target[i];
  logged = data.logged[i];
  const min = Math.min(...command, ...logged), max = Math.max(...command, ...logged);
  // Include a little headroom. All three labels correspond to visible gridlines.
  const step = Math.ceil((max - min) / 20) * 10;
  const middle = Math.round((max + min) / 10) * 5;
  const high = middle + step;
  yPos = value => (high - value) / (2 * step) * height;
  const path = values => values.map((v, k) =>
    (k === 0 ? 'M' : 'L') + roundTo(pointX(k)) + ',' + roundTo(yPos(v))).join(' ');
  $('#logged-path').setAttribute('d', path(logged));
  $('#target-path').setAttribute('d', path(command));
  const labels = $('#y-labels');
  labels.replaceChildren();
  let grid = '';
  for (const value of [high, middle, middle - step]) {
    const label = document.createElement('span');
    label.style.top = (yPos(value) / height * 100) + '%';
    label.textContent = value + '°';
    labels.append(label);
    grid += 'M0 ' + yPos(value) + 'H' + width;
  }
  $('#rules').setAttribute('d', grid);
  update(untouched ? 6 : motion.currentTime);
}

function update(t) {
  const index = Math.min(logged.length - 1, Math.floor(t * data.fps + 1e-6));
  const x = pointX(index);
  $('#cursor').setAttribute('d', 'M' + x + ' 0V' + height);
  $('#marker').setAttribute('cx', x);
  $('#marker').setAttribute('cy', yPos(logged[index]));
  $('#commanded').textContent = command[index].toFixed(1) + '°';
  $('#recorded').textContent = logged[index].toFixed(1) + '°';
  $('#time').textContent = t.toFixed(1).padStart(4, '0');
  seek.value = t;
  seek.style.setProperty('--progress', (100 * t / data.length) + '%');
  seek.setAttribute('aria-valuetext', t.toFixed(1) + ' seconds');
}
function animate() {
  update(motion.currentTime);
  if (!motion.paused && !motion.ended) requestId = requestAnimationFrame(animate);
}
function updateButton() {
  const playing = !motion.paused && !motion.ended;
  toggle.title = playing ? 'Pause replay' : 'Play replay';
  toggle.setAttribute('aria-label', toggle.title);
  $('#toggle use').setAttribute('href', playing ? '#pause' : '#play');
  cancelAnimationFrame(requestId);
  animate();
}
toggle.onclick = () => {
  if (!motion.paused) return motion.pause();
  if (untouched || motion.ended || motion.currentTime >= data.length - .01) motion.currentTime = 0;
  untouched = false;
  motion.play().catch(e => { if (e.name !== 'AbortError') errorBox.hidden = false; });
};
seek.oninput = () => {
  const time = Number(seek.value);
  untouched = false;
  motion.pause();
  motion.currentTime = time;
  toggle.title = 'Play replay';
  toggle.setAttribute('aria-label', toggle.title);
  update(time);
};
rate.onclick = () => {
  const half = motion.playbackRate === 1;
  motion.playbackRate = half ? 0.5 : 1;
  rate.textContent = half ? '½×' : '1×';
  rate.setAttribute('aria-label', half ? 'Switch to normal speed' : 'Switch to half speed');
};
function failReplay() {
  errorBox.hidden = false;
  seek.disabled = toggle.disabled = true;
}
async function setupReplay() {
  try {
    const [positions, source] = await Promise.all([
      fetch('field/positions.json').then(response => response.json()),
      mediaURL('field/teleop.mp4')
    ]);
    data = positions;
    joint.onchange = setJoint;
    setJoint();
    motion.onloadedmetadata = () => {
      seek.max = data.length;
      motion.currentTime = 6;
      toggle.disabled = seek.disabled = false;
    };
    motion.onplay = motion.onpause = motion.onended = updateButton;
    motion.onseeked = () => update(motion.currentTime);
    motion.onerror = failReplay;
    motion.preload = 'auto';
    motion.src = source;
    motion.load();
  } catch { failReplay(); }
}
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) motion.pause();
}).observe($('#replay'));
setupReplay();
