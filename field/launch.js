(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const variants = {
    gallery: ['Five humanoids in 18 months', 'One platform, many embodiments.'],
    press: ['How one humanoid became five', 'The first to ship will be Junior.'],
    split: ['One platform for many kinds of robots', 'Five humanoids built in Waterloo, Canada.'],
    cinema: ['Five humanoids, one platform', 'Designed and built in Waterloo, Canada.']
  };
  const text = variants[document.documentElement.className];
  if (text) {
    one('#headline').firstChild.nodeValue = text[0];
    one('.subtitle').textContent = text[1];
  }
  const introductions = {
    gallery: 'A robot’s shape should follow its job. In our Waterloo shop, we machine parts, design electronics and write the software that lets us build different robots on the same platform. Our goal is a dark factory where our robots build more robots.',
    press: 'We set out to build one humanoid in Waterloo, Canada. Eighteen months later, we had five. We machine parts, design the electronics and write the software they share. Now we want to turn our own shop into a dark factory where robots build robots.',
    split: 'Some robots need legs. Others need wheels. We built five humanoids in 18 months by sharing electronics, software and a machine shop in Waterloo. Next, we want our robots to run that shop after hours, the first step toward a dark factory.',
    cinema: 'We build different robots because different jobs demand different bodies. At AXIBO in Waterloo, Canada, we machine parts, design electronics and write control software under one roof. Our goal is a dark factory where the robots we make help build the next generation.'
  };
  if (text) {
    const closing = document.createElement('strong');
    closing.textContent = 'Junior is first. We plan to open orders and start shipping in January 2027.';
    one('.opening').replaceChildren(introductions[document.documentElement.className]+' ', closing);
  }
  if(layout==='cinema'){
    one('.screen').after(one('.opening'));
    one('#headline').firstChild.nodeValue='Five robots in 109 seconds';
    one('.subtitle').textContent='One platform, eighteen months in the making.';
    one('#film-heading').textContent='The AXIBO film';
  }
  if (layout === 'single') {
    one('#headline').firstChild.nodeValue = 'Five humanoids in 18 months';
    one('.opening').textContent = 'Different jobs call for different robots. In Waterloo, Canada, we machine parts, design electronics and write software for one shared platform. Our goal is a dark factory where robots build robots.';
    one('.first').textContent = 'Junior orders and shipping planned for January 2027';
    // Keep tab order in step with the lineup and its two actions.
    const lineup = one('#lineup');
    lineup.prepend(one('#headline'));
    lineup.append(one('.titles'));
  }
  const robots = all('.model'), studio = one('#studio'), timeline = one('.timeline');
  const hint = timeline.textContent;
  let index = 2;
  function show(i) {
    index = (i + robots.length) % robots.length;
    const model = robots[index], image = model.querySelector('img');
    one('#studio-img').src = image.src;
    one('#studio-img').alt = image.alt;
    one('#plate-index').textContent = 'Planned availability · ' + model.querySelector('small').textContent;
    one('#studio-name').textContent = model.querySelector('span').textContent;
    one('#studio-caption').textContent = model.dataset.description;
  }
  robots.forEach((model,i) => {
    const describe = () => {timeline.textContent = model.dataset.description};
    const reset = () => {timeline.textContent = hint};
    model.onmouseenter = model.onfocus = describe;
    model.onmouseleave = model.onblur = reset;
    model.onclick = () => {show(i);studio.showModal()};
  });
  one('#prev-robot').onclick = () => show(index-1);
  one('#next-robot').onclick = () => show(index+1);
  studio.onkeydown = e => {
    if(e.key==='ArrowRight') show(index+1);
    if(e.key==='ArrowLeft') show(index-1);
  };
  let start;
  studio.ontouchstart = e => {start=e.touches[0].clientX};
  studio.ontouchend = e => {
    const dx=e.changedTouches[0].clientX-start;
    if(Math.abs(dx)>55) show(index-Math.sign(dx));
  };
  const reserve = one('#reserve');
  if (reserve) {
    const copy = 'Join the interest list by email. Orders and shipments are planned for January 2027. No payment or order is taken here.';
    all('[data-enquiry="reserve"]').forEach(btn => btn.addEventListener('click',()=>{
      one('#reserve-intro').textContent=copy;
    }));
  }
  const preview=one('.playback video'), pause=one('#pause'), film=one('#film'), player=one('#film video');
  let visible=false, stopped=matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
  function update(){
    if(!visible || document.hidden || one('dialog[open]') || stopped) {
      preview.pause();
      return;
    }
    if(!preview.src) preview.src=preview.dataset.src || 'field/first-look.mp4';
    preview.muted=true;
    preview.play().catch(()=>{});
  }
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    update();
  },{threshold:0}).observe(preview);
  preview.onplaying=()=>{pause.hidden=false;pause.textContent='Pause preview'};
  preview.onpause=()=>{pause.textContent='Play preview'};
  pause.onclick=()=>{stopped=!preview.paused;update()};
  all('[data-film]').forEach(btn=>btn.onclick=()=>{
    preview.pause();
    film.showModal();
    if(!player.src)player.src='field/film.mp4';
    player.play().catch(()=>{});
  });
  for(const dlg of all('dialog')){
    const close=dlg.querySelector('[data-close]');
    if(close){
      close.onclick=()=>dlg.close();
      dlg.onclick=e=>{const r=dlg.getBoundingClientRect();if(e.target===dlg && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()};
    }
    dlg.addEventListener('close',()=>{
      if(dlg===film)player.pause();
      update();
    });
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) player.pause();
    update();
  });
  if(self!==top)for(const a of all('a[href*="careers"]')){a.target='_blank';a.rel='noopener'}
})();
