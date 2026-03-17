/* ═══════════════════════════════════════════════════════════════
   SÉRÉNÉ WELLNESS — JAVASCRIPT
   Interactions: Nav · Slider · Scroll animations · Forms · Dark mode
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────
   1. UTILITY HELPERS
───────────────────────────────────────────────────────────── */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─────────────────────────────────────────────────────────────
   2. STICKY NAVBAR
───────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* ─────────────────────────────────────────────────────────────
   3. MOBILE HAMBURGER MENU
───────────────────────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = $('#hamburger');
  const navLinks   = $('#navLinks');
  const navOverlay = $('#navOverlay');
  if (!hamburger || !navLinks) return;

  const open  = () => {
    hamburger.classList.add('active');
    navLinks.classList.add('open');
    navOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  };

  const close = () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    navOverlay.classList.remove('active');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('active') ? close() : open();
  });

  navOverlay.addEventListener('click', close);

  // Close on nav link click
  $$('.nav-link, .nav-cta', navLinks).forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
})();

/* ─────────────────────────────────────────────────────────────
   4. DARK / LIGHT MODE TOGGLE
───────────────────────────────────────────────────────────── */
(function initThemeToggle() {
  const btn  = $('#themeToggle');
  const html = document.documentElement;
  if (!btn) return;

  // Restore saved preference
  const saved = localStorage.getItem('serene-theme');
  if (saved) html.setAttribute('data-theme', saved);

  // Respect OS preference if no saved choice
  if (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    html.setAttribute('data-theme', 'dark');
  }

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('serene-theme', next);
  });
})();

/* ─────────────────────────────────────────────────────────────
   5. SCROLL REVEAL ANIMATIONS
───────────────────────────────────────────────────────────── */
(function initScrollReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  // Stagger cards inside grids
  $$('.services-grid .service-card, .benefits-grid .benefit-item, .treatments-grid .treatment-card, .gallery-grid .gallery-item').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.07}s`;
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ─────────────────────────────────────────────────────────────
   6. HERO PARALLAX BOTANICALS
───────────────────────────────────────────────────────────── */
(function initParallax() {
  const botanicals = $$('.botanical');
  if (!botanicals.length) return;

  // Skip on mobile/reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const factor  = scrollY * 0.18;
      botanicals.forEach(b => {
        b.style.transform = `translateY(${factor}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();

/* ─────────────────────────────────────────────────────────────
   7. TESTIMONIALS SLIDER
───────────────────────────────────────────────────────────── */
(function initSlider() {
  const track    = $('#sliderTrack');
  const prevBtn  = $('#prevBtn');
  const nextBtn  = $('#nextBtn');
  const dotsWrap = $('#sliderDots');
  if (!track) return;

  const slides = $$('.testimonial-slide', track);
  let current  = 0;
  let autoplayId;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = $$('.slider-dot', dotsWrap);

  function goTo(index) {
    const prev = slides[current];
    prev.classList.remove('active');
    prev.classList.add('exit-left');
    setTimeout(() => prev.classList.remove('exit-left'), 500);

    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');

    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAutoplay(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAutoplay(); });

  // Autoplay
  function startAutoplay() {
    autoplayId = setInterval(() => goTo(current + 1), 5200);
  }

  function resetAutoplay() {
    clearInterval(autoplayId);
    startAutoplay();
  }

  startAutoplay();

  // Touch/swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) {
      goTo(dx < 0 ? current + 1 : current - 1);
      resetAutoplay();
    }
  });
})();

/* ─────────────────────────────────────────────────────────────
   8. SMOOTH SCROLLING (anchors)
───────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;

  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const id = anchor.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : document.body;
    if (!target) return;

    e.preventDefault();
    const top = target === document.body ? 0 : target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ─────────────────────────────────────────────────────────────
   9. BOOKING FORM VALIDATION
───────────────────────────────────────────────────────────── */
(function initBookingForm() {
  const form = $('#bookingForm');
  if (!form) return;

  const fields = {
    bookName:    { el: $('#bookName'),    err: $('#bookNameErr'),    validate: v => v.trim().length >= 2 },
    bookEmail:   { el: $('#bookEmail'),   err: $('#bookEmailErr'),   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    bookService: { el: $('#bookService'), err: $('#bookServiceErr'), validate: v => v !== '' },
    bookDate:    { el: $('#bookDate'),    err: $('#bookDateErr'),    validate: v => { if (!v) return false; return new Date(v) >= new Date(new Date().toDateString()); } },
  };

  // Set min date to today
  const dateInput = $('#bookDate');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  // Live validation on blur
  Object.values(fields).forEach(({ el, err, validate }) => {
    if (!el) return;
    el.addEventListener('blur', () => {
      const ok = validate(el.value);
      el.classList.toggle('error', !ok);
      err?.classList.toggle('visible', !ok);
    });
    el.addEventListener('input', () => {
      if (el.classList.contains('error')) {
        const ok = validate(el.value);
        if (ok) {
          el.classList.remove('error');
          err?.classList.remove('visible');
        }
      }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    let allValid = true;
    Object.values(fields).forEach(({ el, err, validate }) => {
      if (!el) return;
      const ok = validate(el.value);
      el.classList.toggle('error', !ok);
      err?.classList.toggle('visible', !ok);
      if (!ok) allValid = false;
    });

    if (!allValid) return;

    // Simulate submission
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Reserve My Appointment →';

      const success = $('#formSuccess');
      if (success) {
        success.classList.add('visible');
        setTimeout(() => success.classList.remove('visible'), 5000);
      }
    }, 1200);
  });
})();

/* ─────────────────────────────────────────────────────────────
   10. CONTACT FORM
───────────────────────────────────────────────────────────── */
(function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.textContent = 'Send Message →';

      const success = $('#contactSuccess');
      if (success) {
        success.classList.add('visible');
        setTimeout(() => success.classList.remove('visible'), 5000);
      }
    }, 1000);
  });
})();

/* ─────────────────────────────────────────────────────────────
   11. BACK-TO-TOP BUTTON
───────────────────────────────────────────────────────────── */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ─────────────────────────────────────────────────────────────
   12. LAZY LOADING IMAGES (native)
───────────────────────────────────────────────────────────── */
(function initLazyLoad() {
  // Polyfill for browsers that don't support loading="lazy" on SVG/inline
  // For real images, the browser handles loading="lazy" natively.
  // Here we add a simple intersection-based fade-in for gallery placeholders.
  const items = $$('.gallery-item');
  if (!items.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  items.forEach(item => {
    item.style.opacity = '0';
    item.style.transition = 'opacity 0.6s ease';
    observer.observe(item);
  });
})();

/* ─────────────────────────────────────────────────────────────
   13. ACTIVE NAV LINK ON SCROLL (Highlight current section)
───────────────────────────────────────────────────────────── */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active-section', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
})();
