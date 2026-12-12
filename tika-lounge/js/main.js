/* =========================================================
   T'ika Café Lounge — interactions
   Lenis smooth scroll + GSAP ScrollTrigger
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 761;
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (reduced) document.documentElement.classList.add('reduced');
  if (!hasGSAP) { document.documentElement.classList.add('no-js'); $('.loader')?.remove(); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (!reduced && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, ...opts });
    else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: 'smooth' }) : document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' }));
  };

  /* ---------- Live status (Lima, UTC-5) ---------- */
  const OPEN = 11 * 60, CLOSE = 24 * 60;
  function limaMinutes() {
    const now = new Date();
    const utc = now.getUTCHours() * 60 + now.getUTCMinutes();
    return (utc - 5 * 60 + 1440) % 1440;
  }
  function updateStatus() {
    const m = limaMinutes();
    const open = m >= OPEN && m < CLOSE;
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-closed', !open);
      el.querySelector('span').textContent = open ? 'Abierto · cierra 00:00' : 'Cerrado · abre 11:00';
    });
    $$('[data-status-mini]').forEach((el) => (el.textContent = open ? '· ABIERTO' : '· CERRADO'));
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Loader + intro ---------- */
  const loader = $('.loader');
  const heroWords = $$('.hero__word[data-hw="day"] > span');
  gsap.set(heroWords, { yPercent: 105 });
  gsap.set('.hero__word[data-hw="night"] > span', { y: 0, yPercent: 130, autoAlpha: 0 });
  gsap.set('[data-hero-blob]', { scale: 0.6, rotate: -14, opacity: 0 });
  document.body.classList.add('is-loading');
  lenis?.stop();

  function intro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to(heroWords, { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0)
      .to('[data-hero-blob]', { scale: 1, rotate: 0, opacity: 1, duration: 1.6 }, 0.1)
      .from('.nav > *', { y: -80, opacity: 0, duration: 1, stagger: 0.08 }, 0.3);
    if (reduced) gsap.set('.hero__info', { opacity: 1, y: 0 });
    else if (isMobile()) tl.to('.hero__info', { opacity: 1, y: 0, duration: 1.1 }, 0.6);
  }
  const counter = { v: 0 };
  const countEl = $('[data-count]');
  const loaderTl = gsap.timeline({
    onComplete: () => { loader.remove(); document.body.classList.remove('is-loading'); lenis?.start(); ScrollTrigger.refresh(); }
  });
  loaderTl
    .from('.loader__lotus', { scale: 0.5, opacity: 0, rotate: -30, duration: 0.8, ease: 'back.out(2)' })
    .to(counter, { v: 11, duration: reduced ? 0.1 : 1.1, ease: 'power2.inOut', onUpdate: () => (countEl.textContent = pad(Math.round(counter.v))) }, 0.1)
    .to('.loader__inner', { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.15')
    .to(loader, { yPercent: -112, duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
    .add(intro, '-=0.65');

  /* ---------- Nav hide on scroll ---------- */
  const nav = $('[data-nav]');
  let lastY = 0;
  const onScrollNav = (y) => {
    if (document.body.classList.contains('menu-open')) return;
    nav.classList.toggle('is-hidden', y > lastY && y > window.innerHeight * 2.4);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScrollNav(scroll));
  else window.addEventListener('scroll', () => onScrollNav(window.scrollY), { passive: true });

  // nav contrast over dark sections
  $$('.barra, .footer').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 40px', end: 'bottom 40px',
    onToggle: (st) => document.body.classList.toggle('nav-dark', st.isActive)
  }));

  /* ---------- Menu overlay ---------- */
  const menu = $('#menu'), menuBtn = $('[data-menu-btn]'), menuLabel = $('[data-menu-label]');
  let menuOpen = false;
  const menuTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut' } })
    .set(menu, { visibility: 'visible' })
    .to('.menu__blob', { scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, 0)
    .to('.menu__panel', { clipPath: 'circle(150% at calc(100% - 60px) 36px)', duration: 0.9 }, 0.15)
    .from('.menu__links a', { yPercent: 100, opacity: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out' }, 0.5)
    .from('.menu__panel .btn, .menu__foot, .menu__top', { y: 20, opacity: 0, stagger: 0.05, duration: 0.6, ease: 'expo.out' }, 0.7);
  function toggleMenu(force) {
    menuOpen = typeof force === 'boolean' ? force : !menuOpen;
    document.body.classList.toggle('menu-open', menuOpen);
    menu.classList.toggle('is-open', menuOpen);
    menu.setAttribute('aria-hidden', String(!menuOpen));
    menuBtn.setAttribute('aria-expanded', String(menuOpen));
    menuLabel.textContent = menuOpen ? 'CERRAR' : 'MENÚ';
    nav.classList.remove('is-hidden');
    if (menuOpen) { menuTl.timeScale(1).play(); lenis?.stop(); }
    else { menuTl.timeScale(1.6).reverse(); lenis?.start(); }
  }
  menuBtn.addEventListener('click', () => toggleMenu());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) toggleMenu(false); });

  /* ---------- Anchor links ---------- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 && id !== '#') return;
    const target = id === '#top' ? 0 : id;
    if (typeof target === 'string' && !document.querySelector(target)) return;
    e.preventDefault();
    if (menuOpen) { toggleMenu(false); setTimeout(() => scrollTo(target), 450); }
    else scrollTo(target);
  }));
  $('[data-top]')?.addEventListener('click', () => scrollTo(0, { duration: 2.2 }));

  /* =========================================================
     HERO — day → night scroll story
     ========================================================= */
  const hero = $('[data-hero]');
  const nightTint = document.createElement('div');
  nightTint.className = 'hero__tint';
  nightTint.style.cssText = 'background:linear-gradient(180deg,rgba(28,17,11,.55),rgba(28,17,11,.25) 50%,rgba(28,17,11,.85));opacity:0';
  $('.hero__bg').appendChild(nightTint);

  const ticket = { name: $('[data-ticket-name]'), price: $('[data-ticket-price]'), note: $('[data-ticket-note]'), meta: $('[data-ticket-meta]') };
  let night = false;
  function setNight(v) {
    if (v === night) return;
    night = v;
    document.body.classList.toggle('is-night', v);
    gsap.to('[data-ticket]', { rotate: v ? 1.5 : -1.5, duration: 0.6, ease: 'back.out(2)' });
    ticket.name.textContent = v ? 'T’ika berry' : 'Cappuccino';
    ticket.price.textContent = v ? 'S/ 26' : 'S/ 10';
    ticket.note.textContent = v ? 'cóctel de la casa · 18:00' : 'de la barra de café · 11:00';
    ticket.meta.textContent = v ? '20:30 · MÚSICA EN VIVO · HASTA LAS 00:00' : '11:00 · 1 TAZA · HASTA MEDIANOCHE';
  }

  const blobShapes = [
    '47% 53% 44% 56% / 52% 44% 56% 48%',
    '58% 42% 55% 45% / 40% 58% 42% 60%',
    '40% 60% 38% 62% / 60% 40% 62% 38%',
    '50% 50% 50% 50% / 50% 50% 50% 50%'
  ];
  if (!reduced) {
    const htl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.8,
        onUpdate: (st) => { setNight(st.progress > 0.47); document.body.classList.toggle('nav-night', st.progress > 0.47 && st.progress < 0.96); },
        onLeave: () => document.body.classList.remove('nav-night') }
    });
    const lift = () => isMobile() ? 0 : -(document.querySelector('.hero__info').offsetHeight + 24);
    htl.to('[data-hero-blob]', { borderRadius: blobShapes[1], rotate: -8, scale: 1.06, duration: 0.35 }, 0)
      .to('.hero__bg-img', { scale: 1.16, duration: 1 }, 0)
      .to('.hero__row--bottom, .hero__center', { y: lift, duration: 0.16, ease: 'power1.out' }, 0)
      .to('.hero__row--top', { y: () => lift() * 0.25, duration: 0.16, ease: 'power1.out' }, 0)
      .to('.hero__info', { opacity: 1, y: 0, duration: 0.12, ease: 'power1.out' }, 0.05)
      .to('.hero__word[data-hw="day"] > span', { yPercent: -130, autoAlpha: 0, duration: 0.14, stagger: 0.03, ease: 'power2.in' }, 0.36)
      .to('.hero__word[data-hw="night"] > span', { yPercent: 0, autoAlpha: 1, duration: 0.16, stagger: 0.03, ease: 'power2.out' }, 0.47)
      .to('.hero__img-night', { clipPath: 'circle(75% at 50% 50%)', duration: 0.22, ease: 'power2.inOut' }, 0.36)
      .to('.hero__img-day', { scale: 1.2, duration: 0.22 }, 0.36)
      .to('[data-hero-blob]', { borderRadius: blobShapes[2], rotate: 6, scale: 1.1, duration: 0.3 }, 0.36)
      .to('.hero__bg-night', { opacity: 1, duration: 0.22 }, 0.36)
      .to(nightTint, { opacity: 1, duration: 0.22 }, 0.36)
      .to('.hero__title', { color: '#FFFDF8', duration: 0.12 }, 0.42)
      .to('[data-hero-blob]', { borderRadius: blobShapes[0], rotate: 0, scale: 0.92, yPercent: -6, duration: 0.3 }, 0.7);
  }

  /* =========================================================
     Generic reveals
     ========================================================= */
  $$('.h2').forEach((h) => {
    const lines = $$('.line > span', h);
    const marks = $$('.mark', h).filter((m) => !m.hasAttribute('data-when-line'));
    if (reduced) { marks.forEach((m) => m.classList.add('is-on')); return; }
    gsap.from(lines, {
      yPercent: 110, rotate: 2, duration: 1.2, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: h, start: 'top 85%', once: true },
      onComplete: () => marks.forEach((m) => m.classList.add('is-on'))
    });
  });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, onStart() { els.forEach((e) => e.classList.add('is-in')); } })
  });
  if (reduced) $$('[data-reveal]').forEach((e) => e.classList.add('is-in'));

  // parallax images
  if (!reduced) {
    $$('.barra__img img, .shop__img img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.item__img').forEach((el, i) => {
      gsap.from(el, { scale: 0.6, rotate: i % 2 ? 12 : -12, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }

  /* =========================================================
     WHEN — drag the time line
     ========================================================= */
  const track = $('[data-track]'), knob = $('[data-track-knob]'), fill = $('[data-track-fill]'), tip = $('[data-track-tip]');
  const whenTime = $('[data-when-time]'), whenLine = $('[data-when-line]'), whenEyebrow = $('[data-when-eyebrow]');
  const items = $$('[data-items] .item');
  const MIN = 660, MAX = 1440;
  let current = 1170, lastLine = '';
  const lineFor = (m) => m < 780 ? 'El café ya está listo.' : m < 1020 ? 'Hay almuerzo servido.' : m < 1080 ? 'Café y algo dulce.' : m < 1230 ? 'Abre la barra.' : m < 1440 ? 'Suena música en vivo.' : 'Ya cerramos.';
  function setWhen(m) {
    current = Math.max(MIN, Math.min(MAX, m));
    const snapped = Math.round(current / 15) * 15;
    const p = (snapped - MIN) / (MAX - MIN);
    const w = track.querySelector('.track__line').offsetWidth;
    const x = p * w;
    knob.style.left = x + 'px';
    fill.style.width = x + 'px';
    const tipW = tip.offsetWidth / 2;
    tip.style.left = Math.max(tipW, Math.min(w - tipW, x)) + 'px';
    const t = snapped >= 1440 ? '00:00' : fmt(snapped);
    tip.textContent = `Llegas a las ${t} · arrastra`;
    whenTime.textContent = t;
    whenEyebrow.textContent = `${t} — Hoy en T'ika`;
    knob.setAttribute('aria-valuenow', String(snapped - MIN));
    knob.setAttribute('aria-valuetext', t);
    const line = lineFor(snapped);
    if (line !== lastLine) {
      lastLine = line;
      whenLine.classList.remove('is-on');
      whenLine.textContent = line;
      requestAnimationFrame(() => requestAnimationFrame(() => whenLine.classList.add('is-on')));
    }
    items.forEach((it) => {
      const from = +it.dataset.from, to = +it.dataset.to;
      const on = snapped >= from && snapped < to;
      it.classList.toggle('is-off', !on);
      const st = it.querySelector('.item__state');
      if (!st.dataset.orig) st.dataset.orig = st.textContent;
      st.textContent = on ? st.dataset.orig : (snapped < from ? `desde ${fmt(from)}` : `terminó ${fmt(to)}`);
    });
  }
  let dragging = false;
  const posToMin = (clientX) => {
    const r = track.querySelector('.track__line').getBoundingClientRect();
    return MIN + ((clientX - r.left) / r.width) * (MAX - MIN);
  };
  knob.addEventListener('pointerdown', (e) => { dragging = true; knob.setPointerCapture(e.pointerId); });
  knob.addEventListener('pointermove', (e) => { if (dragging) setWhen(posToMin(e.clientX)); });
  knob.addEventListener('pointerup', () => (dragging = false));
  track.querySelector('.track__line').addEventListener('click', (e) => setWhen(posToMin(e.clientX)));
  knob.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setWhen(current + 15); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setWhen(current - 15); e.preventDefault(); }
  });
  // start at the real current time if open, else 19:30
  const nowM = limaMinutes();
  setWhen(nowM >= OPEN ? nowM : 1170);
  window.addEventListener('resize', () => setWhen(current));
  // little nudge animation when entering
  if (!reduced) {
    ScrollTrigger.create({
      trigger: track, start: 'top 80%', once: true,
      onEnter: () => { const end = current; const o = { v: MIN }; gsap.to(o, { v: end, duration: 1.6, ease: 'expo.out', onUpdate: () => setWhen(o.v) }); }
    });
  }

  /* =========================================================
     DAY — pinned clock story
     ========================================================= */
  const stepTimes = [660, 780, 1080, 1230, 1440];
  const notes = ['Primer espresso a las 11:02', 'Sale el menú del día', 'Se prende la calefacción', 'Canción a pedido de la mesa 4'];
  const steps = $$('[data-steps] .step'), media = $$('.day__media img'), texts = $$('.day__text article');
  const clockH = $('[data-clock-h]'), clockM = $('[data-clock-m]'), clockD = $('[data-clock-digital]');
  const stepEl = $('[data-day-step]'), noteText = $('[data-note-text]'), dayEyebrow = $('[data-day-eyebrow]');
  let activeStep = -1;
  function renderDay(p) {
    const seg = Math.min(3.999, p * 4);
    const idx = Math.floor(seg), frac = seg - idx;
    const t = stepTimes[idx] + (stepTimes[idx + 1] - stepTimes[idx]) * frac;
    const mins = t % 60, hours = (t / 60) % 12;
    clockM.style.transform = `rotate(${mins * 6}deg)`;
    clockH.style.transform = `rotate(${hours * 30}deg)`;
    clockD.textContent = t >= 1439.5 ? '00:00' : fmt(t);
    steps.forEach((s, i) => {
      s.classList.toggle('is-active', i === idx);
      s.classList.toggle('is-done', i < idx);
      s.querySelector('.step__bar i').style.width = (i < idx ? 100 : i === idx ? frac * 100 : 0) + '%';
    });
    if (idx !== activeStep) {
      activeStep = idx;
      media.forEach((m, i) => m.classList.toggle('is-active', i === idx));
      texts.forEach((a, i) => a.classList.toggle('is-active', i === idx));
      stepEl.textContent = pad(idx + 1);
      noteText.textContent = notes[idx];
      dayEyebrow.textContent = `${fmt(stepTimes[idx])} — Un día en T'ika`;
      gsap.fromTo('[data-note]', { rotate: -6, scale: 0.9 }, { rotate: 2, scale: 1, duration: 0.6, ease: 'back.out(2)' });
    }
  }
  renderDay(0);
  ScrollTrigger.create({
    trigger: '[data-day]', start: 'top top', end: () => '+=' + window.innerHeight * 3,
    pin: '.day__pin', scrub: true, anticipatePin: 1,
    onUpdate: (st) => renderDay(st.progress)
  });

  /* =========================================================
     CARTA
     ========================================================= */
  const IMG = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${w}&fit=crop&q=75`;
  const CARTA = {
    'Desayunos': [
      { n: 'Desayuno T’ika', p: 22, d: 'Huevos al gusto, pan tostado, palta, jugo natural y café', tag: 'Favorito', img: '1525351484163-7529414344d8', t: ['Mañanas', 'Para uno'] },
      { n: 'Pan con chicharrón', p: 16, d: 'Chicharrón crocante, camote frito y sarza criolla', img: '1525351484163-7529414344d8', t: ['Clásico', 'Mañanas'] },
      { n: 'Tostadas francesas', p: 18, d: 'Pan brioche, frutos rojos, miel y crema', tag: 'Dulce', img: '1525351484163-7529414344d8', t: ['Para compartir'] },
      { n: 'Bowl de frutas', p: 15, d: 'Yogur, granola de la casa y fruta de estación', tag: 'Ligero', img: '1525351484163-7529414344d8', t: ['Ligero', 'Vegetariano'] }
    ],
    'Fondos': [
      { n: 'Hamburguesa parrillera', p: 32, d: 'Carne a la parrilla, chorizo, queso, papas nativas', tag: 'Favorito', img: '1568901346375-23c9450c58cd', t: ['Almuerzo', 'Contundente'] },
      { n: 'Osobuco', p: 42, d: 'Cocción lenta, puré cremoso y jugo de la casa', tag: 'Nuevo', img: '1504674900247-0877df9cc836', t: ['Almuerzo', 'Cena'] },
      { n: 'Fettuccine Alfredo', p: 30, d: 'Salsa cremosa de parmesano; versión para niños', img: '1414235077428-338989a2e8c0', t: ['Niños', 'Familia'] },
      { n: 'Lomo saltado', p: 38, d: 'Al wok, con papas fritas y arroz', img: '1504674900247-0877df9cc836', t: ['Clásico peruano'] }
    ],
    'Piqueos': [
      { n: 'Alitas T’ika', p: 34, d: 'Tres salsas a elección: BBQ, acevichada o picante', tag: 'Favorito', img: '1527477396000-e27163b481c2', t: ['Para compartir', 'Noche'] },
      { n: 'Tabla T’ika', p: 55, d: 'Chorizos, quesos, yuquitas, tequeños y cremas', tag: 'Para 4', img: '1414235077428-338989a2e8c0', t: ['Grupos', 'Con cócteles'] },
      { n: 'Chorizo parrillero', p: 28, d: 'Chorizo artesanal, papas doradas y chimichurri', img: '1527477396000-e27163b481c2', t: ['Noche'] },
      { n: 'Club sándwich', p: 26, d: 'Pollo, tocino, huevo, lechuga y papas al hilo', img: '1568901346375-23c9450c58cd', t: ['Tarde', 'Para uno'] }
    ],
    'Cócteles': [
      { n: 'Pisco sour', p: 22, d: 'Pisco quebranta, limón, jarabe y espuma', tag: 'Clásico', img: '1514362545857-3bc16c4c7d1b', t: ['Noche', 'Brindis'] },
      { n: 'Daiquiri de fresa', p: 24, d: 'Ron blanco, fresa natural y lima', img: '1551024709-8f23befc6f87', t: ['Frutal', 'Suave'] },
      { n: 'T’ika berry', p: 26, d: 'Coctel de la casa con frutos rojos y romero', tag: 'De la casa', img: '1536935338788-846bb9981813', t: ['Firma T’ika'] },
      { n: 'Chilcano', p: 20, d: 'Pisco, ginger ale, limón y amargo', img: '1470337458703-46ad1756a187', t: ['Refrescante'] }
    ],
    'Café': [
      { n: 'Espresso', p: 7, d: 'Café peruano de altura, tueste medio', img: '1509042239860-f550ce710b93', t: ['Todo el día'] },
      { n: 'Cappuccino', p: 10, d: 'Doble espresso y leche texturizada', tag: 'Favorito', img: '1541167760496-1628856ab772', t: ['Mañanas', 'Con postre'] },
      { n: 'Café helado', p: 13, d: 'Cold brew, leche y un toque de caramelo', tag: 'Nuevo', img: '1461023058943-07fcbe16d735', t: ['Tarde'] },
      { n: 'Latte', p: 11, d: 'Espresso, mucha leche y arte en la taza', img: '1509042239860-f550ce710b93', t: ['Todo el día'] }
    ]
  };
  const tabsEl = $('[data-tabs]'), listEl = $('[data-menu-list]');
  const plateImg = $('[data-plate-img]');
  const det = { name: $('[data-detail-name]'), price: $('[data-detail-price]'), desc: $('[data-detail-desc]'), tags: $('[data-detail-tags]') };
  let curCat = 'Desayunos', curItem = null;
  function showItem(it, li) {
    if (curItem === it) return;
    curItem = it;
    $$('li', listEl).forEach((x) => x.classList.toggle('is-on', x === li));
    det.name.textContent = it.n; det.price.textContent = `S/ ${it.p}`; det.desc.textContent = it.d;
    det.tags.innerHTML = it.t.map((t) => `<i>${t}</i>`).join('');
    const src = IMG(it.img);
    if (plateImg.getAttribute('src') !== src) {
      gsap.timeline()
        .to(plateImg, { rotate: 90, scale: 0.6, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => plateImg.setAttribute('src', src) })
        .to(plateImg, { rotate: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' });
    } else gsap.fromTo(plateImg, { rotate: -10 }, { rotate: 0, duration: 0.6, ease: 'back.out(2)' });
    plateImg.alt = it.n;
  }
  function renderCat(cat) {
    curCat = cat; curItem = null;
    $$('button', tabsEl).forEach((b) => { b.classList.toggle('is-on', b.dataset.cat === cat); b.setAttribute('aria-selected', String(b.dataset.cat === cat)); });
    listEl.innerHTML = '';
    CARTA[cat].forEach((it, i) => {
      const li = document.createElement('li');
      li.className = 'mi-enter'; li.style.animationDelay = i * 0.05 + 's'; li.tabIndex = 0;
      li.innerHTML = `<span class="mi-name">${it.n}</span><span class="mi-price">S/ ${it.p}</span><span class="mi-desc">${it.d}${it.tag ? ` <span class="mi-tag">${it.tag}</span>` : ''}</span>`;
      li.addEventListener('mouseenter', () => showItem(it, li));
      li.addEventListener('click', () => showItem(it, li));
      li.addEventListener('focus', () => showItem(it, li));
      listEl.appendChild(li);
      if (i === 0) showItem(it, li);
    });
  }
  Object.keys(CARTA).forEach((cat) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.cat = cat; b.setAttribute('role', 'tab');
    b.innerHTML = `${cat} <sup>${pad(CARTA[cat].length)}</sup>`;
    b.addEventListener('click', () => renderCat(cat));
    tabsEl.appendChild(b);
  });
  renderCat(curCat);

  /* =========================================================
     BARRA — table calculator
     ========================================================= */
  const calc = $('[data-calc]'), icons = $('[data-calc-icons]');
  for (let i = 2; i <= 12; i++) icons.appendChild(document.createElement('span'));
  function updateCalc() {
    const n = +calc.value;
    calc.style.setProperty('--p', ((n - 2) / 10) * 100 + '%');
    $('[data-calc-n]').textContent = n;
    $('[data-calc-a]').textContent = Math.max(1, Math.ceil(n / 2.5));
    $('[data-calc-b]').textContent = n * 2;
    $('[data-calc-c]').textContent = `S/ ${n * 40}–${n * 60}`;
    $$('span', icons).forEach((s, i) => s.classList.toggle('on', i + 2 <= n));
  }
  calc.addEventListener('input', updateCalc);
  updateCalc();

  /* =========================================================
     CELEBRA — reservation builder → WhatsApp
     ========================================================= */
  const builder = $('[data-builder]');
  const state = { ocasion: 'Cumpleaños', personas: '3 – 6', ambiente: 'Sala' };
  $$('[data-seg]', builder).forEach((seg) => {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach((x) => x.classList.toggle('is-on', x === b));
      state[seg.dataset.seg] = b.textContent.trim();
      gsap.fromTo(b, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      updateSummary();
    });
  });
  const nameIn = $('[data-b-name]'), dateIn = $('[data-b-date]'), timeIn = $('[data-b-time]');
  const today = new Date(); dateIn.min = today.toISOString().slice(0, 10); dateIn.value = dateIn.min;
  nameIn.addEventListener('input', () => { $('[data-b-left]').textContent = `${30 - nameIn.value.length} letras`; });
  function updateSummary() { $('[data-b-summary]').textContent = `${state.ocasion} · ${state.personas}`; }
  builder.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = dateIn.value ? dateIn.value.split('-').reverse().join('/') : 'por definir';
    const msg = `Hola T'ika 👋 Quiero reservar:\n• Ocasión: ${state.ocasion}\n• Personas: ${state.personas}\n• Ambiente: ${state.ambiente}\n• Fecha: ${d} a las ${timeIn.value || '20:00'}\n• A nombre de: ${nameIn.value || '—'}`;
    window.open(`https://wa.me/51999997950?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  /* =========================================================
     NUMBERS
     ========================================================= */
  $$('[data-count-to]').forEach((el) => {
    const to = +el.dataset.countTo, dec = +(el.dataset.dec || 0);
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: reduced ? 0 : 2, ease: 'expo.out', onUpdate: () => (el.textContent = o.v.toFixed(dec)) })
    });
  });
  if (!reduced) {
    $$('.float').forEach((f, i) => {
      gsap.fromTo(f, { y: 60, rotate: i % 2 ? -20 : 20 }, { y: -30, rotate: 0, ease: 'none', scrollTrigger: { trigger: '[data-numbers]', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.to('.map__road', { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.map', start: 'top 80%', once: true } });
  } else gsap.set('.map__road', { strokeDashoffset: 0 });

  /* =========================================================
     REVIEWS — draggable infinite marquee
     ========================================================= */
  const notesEl = $('[data-notes]'), notesTrack = $('[data-notes-track]');
  notesTrack.innerHTML += notesTrack.innerHTML; // duplicate for loop
  let nx = 0, vel = reduced ? 0 : -0.45, drag = false, startX = 0, startNx = 0, lastPX = 0, fling = 0;
  const half = () => notesTrack.scrollWidth / 2;
  notesEl.addEventListener('pointerdown', (e) => { drag = true; startX = lastPX = e.clientX; startNx = nx; fling = 0; notesEl.setPointerCapture(e.pointerId); });
  notesEl.addEventListener('pointermove', (e) => { if (!drag) return; fling = e.clientX - lastPX; lastPX = e.clientX; nx = startNx + (e.clientX - startX); });
  const endDrag = () => (drag = false);
  notesEl.addEventListener('pointerup', endDrag); notesEl.addEventListener('pointercancel', endDrag);
  let notesVisible = false;
  ScrollTrigger.create({ trigger: notesEl, start: 'top bottom', end: 'bottom top', onToggle: (st) => (notesVisible = st.isActive) });
  gsap.ticker.add(() => {
    if (!notesVisible) return;
    if (!drag) { nx += vel + fling; fling *= 0.94; }
    const h = half();
    if (nx <= -h) { nx += h; startNx += h; }
    if (nx > 0) { nx -= h; startNx -= h; }
    notesTrack.style.transform = `translate3d(${nx}px,0,0)`;
  });

  /* =========================================================
     FAQ
     ========================================================= */
  const accItems = $$('[data-acc] details');
  accItems.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) accItems.forEach((o) => { if (o !== d) o.open = false; });
    ScrollTrigger.refresh();
  }));
  $('[data-faq-tabs]').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('[data-faq-tabs] button').forEach((x) => x.classList.toggle('is-on', x === b));
    const f = b.dataset.f;
    accItems.forEach((d) => d.classList.toggle('is-hidden', f !== 'all' && d.dataset.cat !== f));
    ScrollTrigger.refresh();
  });

  /* =========================================================
     FOOTER — bite the wordmark
     ========================================================= */
  const wm = $('[data-wordmark]'), wmSvg = $('svg', wm), wmText = $('.wordmark__text', wm), bites = $('[data-bites]', wm);
  const NS = 'http://www.w3.org/2000/svg';
  function fitWordmark() {
    try {
      const b = wmText.getBBox();
      wmSvg.setAttribute('viewBox', `${b.x - 4} ${b.y} ${b.width + 8} ${b.height}`);
      const m = wmSvg.querySelector('mask rect');
      m.setAttribute('x', b.x - 50); m.setAttribute('y', b.y - 50); m.setAttribute('width', b.width + 100); m.setAttribute('height', b.height + 100);
    } catch (_) { /* not rendered yet */ }
  }
  function bite(x, y, r = 34) {
    const g = document.createElementNS(NS, 'g');
    [[0, 0, 1], [r * 0.95, r * 0.35, 0.7], [-r * 0.85, r * 0.45, 0.75], [r * 0.2, -r * 0.9, 0.6]].forEach(([dx, dy, s]) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x + dx); c.setAttribute('cy', y + dy); c.setAttribute('r', 0); c.setAttribute('fill', '#000');
      g.appendChild(c);
      gsap.to(c, { attr: { r: r * s }, duration: 0.45, ease: 'back.out(2.4)' });
    });
    bites.appendChild(g);
    gsap.fromTo(wmSvg, { scale: 0.985 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
  }
  wm.addEventListener('click', (e) => {
    const pt = wmSvg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(wmSvg.getScreenCTM().inverse());
    bite(p.x, p.y, 30 + Math.random() * 14);
  });
  document.fonts.ready.then(() => {
    fitWordmark();
    const b = wmText.getBBox();
    ScrollTrigger.create({
      trigger: wm, start: 'top 75%', once: true,
      onEnter: () => {
        gsap.from(wmSvg, { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out' });
        setTimeout(() => bite(b.x + b.width - 30, b.y + b.height * 0.32, 40), 900);
      }
    });
    ScrollTrigger.refresh();
  });
  window.addEventListener('resize', fitWordmark);
})();
