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
   ============  SESIÓN 2 — ABOUT + MENÚ  ============
   IIFE independiente: no toca el código anterior.
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     5. TABS DEL MENÚ
     Al hacer click en un tab: ocultar todos los grids, mostrar el
     correspondiente y aplicar stagger (delay escalonado) a sus cards.
     ------------------------------------------------------------ */
  var tabs  = document.querySelectorAll('.menu__tab');
  var grids = document.querySelectorAll('.menu__grid');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      // Quitar estado activo de todos los tabs y ocultar todos los grids
      tabs.forEach(function (t) { t.classList.remove('menu__tab--active'); });
      grids.forEach(function (g) { g.style.display = 'none'; });

      // Activar el tab clickeado y mostrar su grid
      tab.classList.add('menu__tab--active');
      var targetGrid = document.querySelector(
        '.menu__grid[data-grid="' + tab.dataset.tab + '"]'
      );
      if (targetGrid) {
        targetGrid.style.display = 'grid';

        // Stagger: delay escalonado por card al mostrar el grid
        targetGrid.querySelectorAll('.menu__card').forEach(function (card, index) {
          card.style.transitionDelay = (index * 60) + 'ms';
        });
      }
    });
  });


  /* ------------------------------------------------------------
     6. SCROLL REVEAL — IntersectionObserver
     Anima (fade-in-up) los bloques de about y las cards del menú
     cuando entran en viewport. Se dispara una sola vez por elemento.
     ------------------------------------------------------------ */
  var observerOptions = {
    threshold: 0.15,   // dispara cuando el 15% del elemento es visible
    rootMargin: '0px'
  };

  var fadeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target); // solo una vez
      }
    });
  }, observerOptions);

  // Aplicar la clase base y observar los elementos de ambas secciones
  document.querySelectorAll(
    '#about .about__text, #about .about__image-wrapper, .menu__card'
  ).forEach(function (el) {
    el.classList.add('fade-in-up');
    fadeObserver.observe(el);
  });

  /* Stagger inicial del grid visible al cargar (Desayunos), para que
     sus cards aparezcan escalonadas igual que al cambiar de tab. */
  var initialGrid = document.querySelector('.menu__tab--active');
  if (initialGrid) {
    var activeGrid = document.querySelector(
      '.menu__grid[data-grid="' + initialGrid.dataset.tab + '"]'
    );
    if (activeGrid) {
      activeGrid.querySelectorAll('.menu__card').forEach(function (card, index) {
        card.style.transitionDelay = (index * 60) + 'ms';
      });
    }
  }

})();
