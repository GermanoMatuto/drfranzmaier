import {gsap} from 'gsap';
(() => {
  const carousel = document.querySelector('.treatment-showcase');
  if (!carousel) return;
  const cards = [...carousel.querySelectorAll('.treatment-card')];
  const dots = [...carousel.querySelectorAll('[data-treatment-dot]')];
  const pause = carousel.querySelector('.treatment-pause');
  const keys = ['ondas', 'magneto', 'ultrassom'];
  const player = document.querySelector('#study-player');
  const film = player.querySelector('video');
  const videoCard = carousel.querySelector('.study-film');
  const preview = film.cloneNode(false);
  preview.defaultMuted = preview.muted = true;
  preview.controls = false;
  preview.loop = true;
  preview.setAttribute('aria-hidden', 'true');
  videoCard.prepend(preview);
  function syncPreview() {
    const selected = cards[active] === videoCard;
    if (!selected || paused || !visible || document.hidden || player.open) {
      preview.pause();
      if (!selected && preview.currentTime) preview.currentTime = 0;
    } else if (preview.paused) {
      preview.play().catch(() => {}); // Manual playback remains available.
    }
  }
  player.querySelector('button').onclick = () => player.close();
  player.addEventListener('close', () => {film.pause();sync()});
  player.addEventListener('keydown',e=>e.stopPropagation());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let suppressClickUntil = 0;
  let active = 0, elapsed = 0, last = 0, frame = 0, visible = false;
  let paused = reduced.matches, hovered = false, focused = false, lock = 0;
  const duration = 6500;
  function show(index, announce = false, animate = true) {
    index = (index + cards.length) % cards.length;
    const before = cards.map(card => card.getBoundingClientRect());
    cards.forEach(card => gsap.set(card,{clearProps:"transform",overwrite:true}));
    active = index;
    elapsed = 0;
    lock = performance.now() + 650;
    cards.forEach((card, i) => {
      const pos = (i-active+cards.length+1)%cards.length;
      card.hidden = pos > 2;
      card.style.order = pos;
      card.classList.toggle('is-featured', i === active);
      card.querySelector('button').setAttribute('aria-pressed', String(i === active));
    });
    const after = cards.map(card => card.getBoundingClientRect());
    if (animate && !reduced.matches) cards.forEach((card, i) => {
      const b = after[i], a = before[i].width ? before[i] : b;
      if (!b.width) return;
      gsap.fromTo(card,{x:a.left-b.left,y:a.top-b.top,scaleX:a.width/b.width,scaleY:a.height/b.height},{x:0,y:0,scaleX:1,scaleY:1,duration:.55,ease:"power3.out",clearProps:"transform"});
    });
    dots.forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === active));
      dot.style.setProperty('--progress', '0');
    });
    const data = techs[keys[active]] || {title:'PRP - Plasma Rico em Plaquetas',description:'O PRP é a parte líquida do sangue do próprio paciente preparada para conter uma concentração maior de plaquetas. Após avaliação médica, pode ser aplicado na articulação do joelho para complementar o tratamento da artrose.'};
    carousel.querySelector('#treatment-title').textContent = data.title;
    carousel.querySelector('#treatment-description').textContent = data.description;
    const link = carousel.querySelector('#treatment-source');
    link.style.display = data.link ? '' : 'none';
    if (data.link) link.href = '/procedimentos/' + data.link + '.html';
    else link.removeAttribute('href');
    if (announce) carousel.querySelector('.treatment-status').textContent = data.title;
    syncPreview();
  }
  function canPlay() { return !player.open && visible && !paused && !hovered && !focused && !document.hidden; }
  function tick(time) {
    frame = 0;
    if (!canPlay()) { last = 0; return; }
    elapsed += last ? Math.min(time-last,100) : 0;
    last = time;
    if (elapsed >= duration) show(active+1);
    dots[active].style.setProperty('--progress', String(elapsed/duration));
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    syncPreview();
    if (!canPlay()) { cancelAnimationFrame(frame); frame = 0; last = 0; }
    else if (!frame) frame = requestAnimationFrame(tick);
  }
  function pauseLabel() {
    pause.setAttribute('aria-label', paused ? 'Iniciar apresentação automática' : 'Pausar apresentação automática');
    pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  }
  pause.addEventListener('click', () => { paused = !paused; pauseLabel(); sync(); });
  dots.forEach((dot,i) => dot.addEventListener('click', () => show(i,true)));
  cards.forEach((card,i) => {
    card.querySelector('button').addEventListener('click', () => { if(performance.now()<=suppressClickUntil)return;
      show(i,true);
      if(card.classList.contains('study-film')){player.showModal();sync();film.play().catch(()=>{});} });
    card.addEventListener('pointerenter',event => {
      if(event.pointerType === 'mouse' && i !== active && performance.now() > lock && !focused) show(i,true);
    });
  });
  carousel.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length-1 : active+(event.key==='ArrowRight'?1:-1);
    show(next,true); dots[(next+cards.length)%cards.length].focus();
  });
  carousel.addEventListener('pointerenter',event => { if(event.pointerType==='mouse'){hovered=true;sync();} });
  carousel.addEventListener('pointerleave',()=>{hovered=false;sync();});
  carousel.addEventListener('focusin',()=>{focused=true;sync();});
  carousel.addEventListener('focusout',event=>{focused=carousel.contains(event.relatedTarget);sync();});
  let start = null;
  const viewport = carousel.querySelector('.treatment-viewport');
  viewport.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')start={x:event.clientX,y:event.clientY};});
  viewport.addEventListener('pointerup',event=>{
    if(start){const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){suppressClickUntil=performance.now()+400;show(active+(dx<0?1:-1),true);}start=null;}
  });
  viewport.addEventListener('pointercancel',()=>start=null);
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio >= .25;sync();},{threshold:.25}).observe(viewport);
  reduced.addEventListener('change',()=>{if(reduced.matches){paused=true;cards.forEach(card=>gsap.set(card,{clearProps:"transform",overwrite:true}));}pauseLabel();sync();});
  show(0,false,false); pauseLabel();
})();
