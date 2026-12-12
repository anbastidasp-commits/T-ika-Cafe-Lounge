/* ============================================================
   MAIN.JS — Café Colonial
   Lógica vanilla (sin librerías) para:
     1. Navbar: cambio de fondo al scrollear + menú hamburguesa.
     2. Hero: fade-in-up al cargar + ocultar indicador de scroll.
     3. (El botón flotante de WhatsApp es 100% CSS/HTML; no necesita JS.)

   Notas de rendimiento:
   - El listener de scroll usa requestAnimationFrame para evitar
     ejecutar trabajo en cada evento (throttle a 1 frame).
   - Solo togglamos clases; nunca tocamos estilos de layout
     directamente, para mantener animaciones a 60fps.
   ============================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------
     Referencias al DOM (cacheadas una sola vez)
     ------------------------------------------------------------ */
  var navbar      = document.getElementById('navbar');
  var navMenu     = document.getElementById('navMenu');
  var heroContent = document.getElementById('heroContent');
  var heroScroll  = document.getElementById('heroScroll');
  var heroVideo   = document.getElementById('heroVideo');

  /* Umbrales de scroll (px) */
  var NAV_SCROLL_THRESHOLD    = 80;   // navbar cambia de fondo
  var SCROLL_HINT_THRESHOLD   = 100;  // indicador de scroll se oculta


  /* ============================================================
     1. NAVBAR
     ============================================================ */

  /* --- 1a. Fondo de la navbar según posición de scroll --- */
  function updateNavbarBackground() {
    if (!navbar) return;
    if (window.scrollY > NAV_SCROLL_THRESHOLD) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  }

  /* --- 1b. Scrollspy del menú tubelight ---
     Marca .is-active en el link cuya sección está en pantalla.
     Reemplaza al antiguo menú hamburguesa (la píldora es visible
     siempre: íconos en móvil, texto en desktop). */
  var navLinks = navMenu ? navMenu.querySelectorAll('.navbar__link[data-section]') : [];

  function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.dataset.section === sectionId);
    });
  }

  function updateActiveSection() {
    /* Sección activa = la última cuyo inicio ya pasó el centro del viewport */
    var current = 'hero';
    var marker = window.scrollY + window.innerHeight * 0.5;

    navLinks.forEach(function (link) {
      var section = document.getElementById(link.dataset.section);
      if (section && section.offsetTop <= marker) {
        current = link.dataset.section;
      }
    });

    setActiveLink(current);
  }

  /* Respuesta inmediata al click (el scroll suave luego confirma) */
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setActiveLink(link.dataset.section);
    });
  });


  /* ============================================================
     2. HERO
     ============================================================ */

  /* --- 2a. Fade-in-up al cargar el DOM ---
     Añadimos .is-visible al contenedor; el CSS escalona los hijos
     (título, subtítulo, CTA) con sus transition-delay. */
  function revealHero() {
    if (heroContent) {
      heroContent.classList.add('is-visible');
    }
  }

  /* --- 2b. Arranque del video de fondo ---
     Algunos navegadores (modo eficiencia de Edge, autoplay limitado,
     ahorro de batería) ignoran el atributo `autoplay` y dejan el
     video en blanco (solo se ve el color de fallback de .hero).
     Forzamos play() y, si la política lo bloquea, reintentamos en
     la primera interacción del usuario. */
  function startHeroVideo() {
    if (!heroVideo) return;
    heroVideo.muted = true; // refuerzo: requisito de toda política de autoplay

    var attempt = heroVideo.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(function () {
        var retry = function () { heroVideo.play(); };
        window.addEventListener('click',      retry, { once: true });
        window.addEventListener('touchstart', retry, { once: true, passive: true });
        window.addEventListener('scroll',     retry, { once: true, passive: true });
      });
    }
  }

  /* --- 2c. Ocultar el indicador de scroll tras 100px --- */
  function updateScrollHint() {
    if (!heroScroll) return;
    if (window.scrollY > SCROLL_HINT_THRESHOLD) {
      heroScroll.classList.add('is-hidden');
    } else {
      heroScroll.classList.remove('is-hidden');
    }
  }


  /* ============================================================
     3. LISTENER DE SCROLL UNIFICADO (throttle con rAF)
     ============================================================ */
  var ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateNavbarBackground();
        updateScrollHint();
        updateActiveSection();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });


  /* ============================================================
     4. INICIALIZACIÓN
     El script se carga con `defer`, por lo que el DOM ya está
     parseado al ejecutarse. Disparamos el estado inicial.
     ============================================================ */
  function init() {
    updateNavbarBackground(); // por si la página carga ya scrolleada
    updateScrollHint();
    updateActiveSection();    // lámpara del tubelight en la sección actual
    revealHero();             // fade-in-up del hero al cargar
    startHeroVideo();         // forzar reproducción del video de fondo
  }

  init();

})();


/* ============================================================
   ============  SESIÓN 2 — ABOUT + MENÚ (scroll progresivo)  ============
   IIFE independiente: no toca el código anterior. Maneja:
     5. Galería sticky del menú que CAMBIA de fotos por categoría.
     6. Índice sticky que resalta la categoría visible (scrollspy).
     7. Reveal al scroll de bloques de #about y de los ítems del menú.
   Reutiliza el sistema .fade-in-up / .visible ya existente.
   ============================================================ */
(function () {
  'use strict';

  var menu = document.getElementById('menu');

  /* ------------------------------------------------------------
     5-6. SCROLL PROGRESIVO DEL MENÚ
     measureSticky() publica --menu-sticky-top (navbar + índice) para
     posicionar la galería sticky y el scroll-margin de los paneles.
     updateActiveCategory() detecta qué panel ocupa la franja superior
     del viewport y activa su galería (crossfade CSS) + su enlace.
     ------------------------------------------------------------ */
  if (menu) {
    var navbar    = document.getElementById('navbar');
    var index     = document.getElementById('menuIndex');
    var panels    = Array.prototype.slice.call(menu.querySelectorAll('.menu__panel'));
    var galleries = menu.querySelectorAll('.menu__gallery-panel');
    var links     = menu.querySelectorAll('.menu__index-link');
    var stickyOffset = 150;
    var activeCat = null;

    function measureSticky() {
      var navH = navbar ? navbar.offsetHeight : 72;
      var idxH = index  ? index.offsetHeight  : 0;
      stickyOffset = navH + idxH + 24;
      menu.style.setProperty('--menu-sticky-top', (navH + idxH + 16) + 'px');
    }

    function setActiveCat(cat) {
      if (!cat || cat === activeCat) return;
      activeCat = cat;
      galleries.forEach(function (g) {
        g.classList.toggle('is-active', g.dataset.gallery === cat);
      });
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.dataset.cat === cat);
      });
    }

    /* El panel activo es el último cuyo borde superior ya cruzó la
       línea de disparo (debajo del navbar + índice). Los rects van en
       orden de documento, así que paramos al primero que aún no cruza. */
    function updateActiveCategory() {
      var current = panels[0];
      for (var i = 0; i < panels.length; i++) {
        if (panels[i].getBoundingClientRect().top <= stickyOffset + 8) {
          current = panels[i];
        } else {
          break;
        }
      }
      if (current) setActiveCat(current.dataset.cat);
    }

    /* Click en el índice: feedback inmediato (el salto lo hace el
       ancla + scroll-margin-top). */
    links.forEach(function (a) {
      a.addEventListener('click', function () { setActiveCat(a.dataset.cat); });
    });

    /* Scroll throttled con requestAnimationFrame */
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateActiveCategory();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    /* Recalcular medidas al redimensionar (debounce con rAF) */
    var rzTick = false;
    window.addEventListener('resize', function () {
      if (!rzTick) {
        window.requestAnimationFrame(function () {
          measureSticky();
          updateActiveCategory();
          rzTick = false;
        });
        rzTick = true;
      }
    });

    measureSticky();
    updateActiveCategory();
  }

  /* ------------------------------------------------------------
     7. SCROLL REVEAL — IntersectionObserver
     Anima (fade-in-up) los bloques de #about y los ítems del menú
     cuando entran en viewport. Se dispara una sola vez por elemento.
     ------------------------------------------------------------ */
  var fadeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target); // solo una vez
      }
    });
  }, { threshold: 0.15, rootMargin: '0px' });

  document.querySelectorAll(
    '#about .about__text, #about .about__image-wrapper, .menu__item, .menu__day'
  ).forEach(function (el) {
    el.classList.add('fade-in-up');
    fadeObserver.observe(el);
  });

})();


/* ============================================================
   ============  SESIÓN 3 — ESTRUCTURA IRISH CAFÉ  ============
   IIFE independiente: no toca el código anterior.
   Maneja:
     7. Reveal al scroll de las secciones nuevas ([data-reveal]).
     8. Stagger de los grids ([data-reveal-group]).
     9. Contadores animados de las métricas ([data-count]).
   Reutiliza el sistema .fade-in-up / .visible ya existente.
   ============================================================ */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     8. STAGGER — asigna transition-delay escalonado a los hijos
     [data-reveal] dentro de cada contenedor [data-reveal-group].
     ------------------------------------------------------------ */
  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    var items = group.querySelectorAll('[data-reveal]');
    items.forEach(function (item, index) {
      item.style.transitionDelay = (index * 80) + 'ms';
    });
  });

  /* ------------------------------------------------------------
     7. REVEAL AL SCROLL — añade .fade-in-up (estado oculto) a cada
     [data-reveal] y lo revela (.visible) al entrar en viewport.
     Progressive enhancement: sin JS, el contenido se ve normal.
     ------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    // Sin animación: mostrar todo de inmediato.
    revealEls.forEach(function (el) { el.classList.add('fade-in-up', 'visible'); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('fade-in-up'); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------
     9. CONTADORES — anima de 0 al valor data-count cuando la
     métrica entra en pantalla. Soporta data-prefix, data-suffix
     y data-decimals (para "4.9").
     ------------------------------------------------------------ */
  function animateCount(el) {
    var target   = parseFloat(el.dataset.count) || 0;
    var decimals = parseInt(el.dataset.decimals, 10) || 0;
    var prefix   = el.dataset.prefix || '';
    var suffix   = el.dataset.suffix || '';
    var duration = 1600; // ms

    if (prefersReducedMotion) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }

    var start = null;
    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // easeOutCubic para que desacelere al final
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = (target * eased).toFixed(decimals);
      el.textContent = prefix + value + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll('[data-count]');

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCount);
    } else {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

})();


/* ============================================================
   ============  SESIÓN 4 — GALERÍA CIRCULAR 3D  ============
   Port a vanilla del componente React "CircularGallery".
   - Gira con el scroll mientras la sección está fijada (sticky).
   - Auto-rota lentamente cuando el usuario no scrollea.
   - Cada tarjeta atenúa su opacidad según su profundidad (ángulo).
   Las tarjetas ya se reparten en círculo vía CSS (rotateY+translateZ);
   aquí solo rotamos el anillo y ajustamos opacidades.
   ============================================================ */
(function () {
  'use strict';

  var section = document.querySelector('.gallery3d');
  var ring    = document.getElementById('gallery3dRing');
  if (!section || !ring) return;

  var cards = ring.querySelectorAll('.gallery3d__card');
  var n = cards.length;
  if (!n) return;

  var anglePerItem = 360 / n;
  var AUTO_ROTATE_SPEED = 0.02; // grados por frame (~1.2°/s)

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var rotation = 0;
  var isScrolling = false;
  var scrollTimeout = null;

  /* Aplica la rotación al anillo y la opacidad por profundidad a cada
     tarjeta (misma fórmula que el componente original). */
  function render() {
    ring.style.transform = 'rotateY(' + rotation + 'deg)';

    var total = ((rotation % 360) + 360) % 360;
    for (var i = 0; i < n; i++) {
      var itemAngle = i * anglePerItem;
      var relative = (itemAngle + total) % 360;
      var normalized = Math.abs(relative > 180 ? 360 - relative : relative);
      var opacity = Math.max(0.3, 1 - normalized / 180);
      cards[i].style.opacity = opacity.toFixed(3);
    }
  }

  /* Rotación según el progreso de scroll dentro de la sección fijada:
     0 al entrar (tope arriba) → 360° al salir (una vuelta completa). */
  function onScroll() {
    var rect = section.getBoundingClientRect();
    var scrollable = section.offsetHeight - window.innerHeight;
    var progress = scrollable > 0 ? (-rect.top) / scrollable : 0;
    progress = Math.min(Math.max(progress, 0), 1);

    rotation = progress * 360;
    isScrolling = true;
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(function () { isScrolling = false; }, 150);
  }

  if (prefersReducedMotion) {
    /* Sin movimiento: no fijamos un alto enorme ni rotamos. */
    section.style.height = '100vh';
    render();
    return;
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* Bucle de animación: auto-rota cuando no se está scrolleando. */
  function loop() {
    if (!isScrolling) {
      rotation += AUTO_ROTATE_SPEED;
    }
    render();
    window.requestAnimationFrame(loop);
  }

  onScroll();                       // estado inicial según posición
  window.requestAnimationFrame(loop);

})();
