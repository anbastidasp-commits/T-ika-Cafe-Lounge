/* ============================================================
   EFFECTS.JS — Café Colonial (capa de efectos cinematográficos)
   ------------------------------------------------------------
   Se carga SOLO en index.html (página con <body class="page-home">).
   IIFE independiente: no toca main.js. Maneja:
     1. Reveal direccional de [data-fx] (IntersectionObserver).
     2. Parallax del video del hero (scroll, throttle rAF).
     3. Tilt 3D + spotlight dorado en tarjetas (solo puntero fino).

   Progressive enhancement + accesibilidad:
     · Si no hay .page-home, no hace nada.
     · Respeta prefers-reduced-motion (revela sin animar, sin parallax
       ni tilt).
     · Throttle de scroll/pointer con requestAnimationFrame (igual
       patrón que main.js) para mantener 60fps.
   ============================================================ */
(function () {
  'use strict';

  /* Solo actuamos en la landing */
  if (!document.body.classList.contains('page-home')) return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hasIO = 'IntersectionObserver' in window;


  /* ============================================================
     1. REVEAL DIRECCIONAL [data-fx]
     Stagger opcional: los [data-fx] dentro de un [data-fx-group]
     heredan un transition-delay escalonado.
     ============================================================ */
  document.querySelectorAll('[data-fx-group]').forEach(function (group) {
    group.querySelectorAll('[data-fx]').forEach(function (el, i) {
      el.style.transitionDelay = (i * 90) + 'ms';
    });
  });

  var fxEls = document.querySelectorAll('[data-fx]');

  if (reduceMotion || !hasIO) {
    /* Sin animación: mostrar de inmediato */
    fxEls.forEach(function (el) { el.classList.add('fx-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('fx-in');
          revealObserver.unobserve(entry.target); // una sola vez
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

    fxEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* A partir de aquí, todo es movimiento: si el usuario lo reduce,
     no enganchamos nada más. */
  if (reduceMotion) return;


  /* ============================================================
     2. PARALLAX DEL VIDEO DEL HERO
     Publica --hero-sy (px) en el <video>; el CSS lo aplica como
     translateY sobre el overscan (scale 1.22), sin revelar bordes.
     ============================================================ */
  var hero = document.querySelector('.hero');
  var heroVideo = document.querySelector('.hero__video');

  if (hero && heroVideo) {
    var ticking = false;

    function updateParallax() {
      var y = window.scrollY || window.pageYOffset || 0;
      var h = hero.offsetHeight || 1;
      var progress = Math.min(Math.max(y / h, 0), 1); // 0→1 dentro del hero
      var shift = (progress * 120).toFixed(1);        // máx 120px (seguro)
      heroVideo.style.setProperty('--hero-sy', shift + 'px');
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    updateParallax(); // estado inicial
  }


  /* ============================================================
     3. TILT 3D + SPOTLIGHT EN TARJETAS
     Solo en dispositivos con puntero fino (desktop): en táctil las
     tarjetas quedan estáticas para no interferir con el scroll.
     - [data-tilt]: rotación + spotlight.
     - [data-glow]: solo spotlight (la imagen ya hace zoom propio).
     ============================================================ */
  var finePointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer) {
    var cards = document.querySelectorAll('[data-tilt], [data-glow]');
    var MAX_DEG = 7;

    cards.forEach(function (card) {
      var canTilt = card.hasAttribute('data-tilt');
      var rect = null;
      var raf = null;

      function cacheRect() { rect = card.getBoundingClientRect(); }

      function onMove(e) {
        if (!rect) cacheRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        if (raf) return; // throttle a 1 frame
        raf = window.requestAnimationFrame(function () {
          raf = null;
          var px = x / rect.width;   // 0→1
          var py = y / rect.height;  // 0→1
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          if (canTilt) {
            var rx = (0.5 - py) * MAX_DEG;
            var ry = (px - 0.5) * MAX_DEG;
            card.style.transform =
              'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) ' +
              'rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
          }
        });
      }

      function onLeave() {
        rect = null;
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
        if (canTilt) card.style.transform = '';
      }

      card.addEventListener('pointerenter', cacheRect);
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
    });
  }

})();
