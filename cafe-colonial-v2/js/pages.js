/* ============================================================
   PAGES.JS — Café Colonial
   Lógica de las páginas internas (galeria / reservas / contacto):
     1. Scroll reveal genérico ([data-reveal] → .fade-in-up).
     2. Carrusel: flechas + dots sincronizados con scroll-snap.
     3. Lightbox de la galería.
     4. Formulario de reservas → mensaje pre-armado a WhatsApp.
   Se carga junto a main.js (que ya maneja navbar y WhatsApp).
   ============================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------
     1. SCROLL REVEAL — cualquier elemento con [data-reveal]
     reutiliza la animación .fade-in-up definida en main.css.
     ------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('[data-reveal]');

  if (revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el, index) {
      el.classList.add('fade-in-up');
      /* Stagger suave entre elementos hermanos */
      el.style.transitionDelay = ((index % 4) * 90) + 'ms';
      revealObserver.observe(el);
    });
  }


  /* ------------------------------------------------------------
     2. CARRUSEL — scroll-snap nativo; JS solo mueve el track y
     sincroniza los dots con la diapositiva visible.
     ------------------------------------------------------------ */
  var carousel = document.querySelector('.carousel');

  if (carousel) {
    var track  = carousel.querySelector('.carousel__track');
    var slides = track.querySelectorAll('.carousel__slide');
    var dotsEl = carousel.querySelector('.carousel__dots');
    var prev   = carousel.querySelector('.carousel__arrow--prev');
    var next   = carousel.querySelector('.carousel__arrow--next');

    /* Crear un dot por slide */
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'carousel__dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Ir a la diapositiva ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      dotsEl.appendChild(dot);
    });
    var dots = dotsEl.querySelectorAll('.carousel__dot');

    function slideWidth() {
      return slides[0].getBoundingClientRect().width + 20; /* + gap */
    }

    function currentIndex() {
      return Math.round(track.scrollLeft / slideWidth());
    }

    function goTo(i) {
      var max = slides.length - 1;
      i = Math.max(0, Math.min(i, max));
      track.scrollTo({ left: i * slideWidth(), behavior: 'smooth' });
    }

    prev.addEventListener('click', function () { goTo(currentIndex() - 1); });
    next.addEventListener('click', function () { goTo(currentIndex() + 1); });

    /* Actualizar dots al scrollear (throttle con rAF) */
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          var idx = currentIndex();
          dots.forEach(function (d, i) {
            d.classList.toggle('is-active', i === idx);
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }


  /* ------------------------------------------------------------
     2b. CARRUSEL VERTICAL (sección Espacios) — flechas arriba /
     abajo mueven el track con scroll-snap en Y.
     ------------------------------------------------------------ */
  var vcarousel = document.querySelector('.vcarousel');

  if (vcarousel) {
    var vTrack  = vcarousel.querySelector('.vcarousel__track');
    var vSlides = vTrack.querySelectorAll('.vcarousel__slide');
    var vUp     = vcarousel.querySelector('.vcarousel__arrow--up');
    var vDown   = vcarousel.querySelector('.vcarousel__arrow--down');

    function vSlideHeight() {
      return vSlides[0].getBoundingClientRect().height + 20; /* + gap */
    }

    function vGoTo(i) {
      var max = vSlides.length - 1;
      i = Math.max(0, Math.min(i, max));
      vTrack.scrollTo({ top: i * vSlideHeight(), behavior: 'smooth' });
    }

    function vCurrentIndex() {
      return Math.round(vTrack.scrollTop / vSlideHeight());
    }

    vUp.addEventListener('click',   function () { vGoTo(vCurrentIndex() - 1); });
    vDown.addEventListener('click', function () { vGoTo(vCurrentIndex() + 1); });
  }


  /* ------------------------------------------------------------
     3. LIGHTBOX — clic en una imagen de la galería la abre a
     pantalla completa. Cierra con la X, clic fuera o Escape.
     ------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');

  if (lightbox) {
    var lightboxImg = lightbox.querySelector('.lightbox__img');

    function openLightbox(src, alt) {
      lightboxImg.src = src;
      lightboxImg.alt = alt || '';
      lightbox.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    document.querySelectorAll('.masonry__item img, .carousel__slide img, .vcarousel__slide img')
      .forEach(function (img) {
        img.parentElement.addEventListener('click', function () {
          openLightbox(img.src, img.alt);
        });
      });

    lightbox.addEventListener('click', function (e) {
      if (e.target !== lightboxImg) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
  }


  /* ------------------------------------------------------------
     4. FORMULARIO DE RESERVAS — arma el mensaje y abre WhatsApp.
     Sin backend: el dueño recibe la solicitud directo a su chat.
     ------------------------------------------------------------ */
  var reservaForm = document.getElementById('reservaForm');

  if (reservaForm) {
    reservaForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var nombre   = document.getElementById('resNombre').value.trim();
      var fecha    = document.getElementById('resFecha').value;
      var hora     = document.getElementById('resHora').value;
      var personas = document.getElementById('resPersonas').value;
      var ocasion  = document.getElementById('resOcasion').value;
      var notas    = document.getElementById('resNotas').value.trim();

      var msg = 'Hola, quiero reservar una mesa en Café Colonial.\n' +
        '• Nombre: '   + nombre   + '\n' +
        '• Fecha: '    + fecha    + '\n' +
        '• Hora: '     + hora     + '\n' +
        '• Personas: ' + personas;

      if (ocasion) msg += '\n• Ocasión: ' + ocasion;
      if (notas)   msg += '\n• Notas: '   + notas;

      window.open(
        'https://wa.me/51901444336?text=' + encodeURIComponent(msg),
        '_blank',
        'noopener'
      );
    });
  }

})();
