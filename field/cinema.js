// The four designs share the same silent reel, each starting on a different shot.
(() => {
  const entry = {panorama: 0.8, marquee: 4.65, draft: 7.15, focus: 9.05};
  const preview = document.querySelector('.playback video');
  preview.poster = edition === 'panorama' ? 'v3/hero_poster.jpg' : 'field/cinema-' + edition + '-poster.jpg';
  preview.dataset.src = 'field/cinema-reel.mp4#t=' + entry[edition];
  const pause = document.querySelector('#pause');
  function showState() {
    pause.dataset.paused = String(preview.paused);
    pause.setAttribute('aria-label', preview.paused ? 'Play preview' : 'Pause preview');
  }
  preview.addEventListener('playing', showState);
  preview.addEventListener('pause', showState);
  const story = document.querySelector('#story');
  document.querySelector('#story-open').onclick = () => {
    preview.pause();
    story.showModal();
    story.scrollTop = 0;
  };
  document.querySelectorAll('.model').forEach(model => {
    model.addEventListener('click', () => preview.pause());
  });
  // Let the robot dialog keep its own arrows and the film keep its seek controls.
  document.addEventListener('keydown', event => {
    if (event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        document.querySelector('dialog[open]') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const url = new URL(location.href);
    url.searchParams.set('view', editions[(editions.indexOf(edition) + offset + editions.length) % editions.length]);
    location.replace(url);
  });
})();
