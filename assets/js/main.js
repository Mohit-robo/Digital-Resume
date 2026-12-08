/* ============================================================
   MOHIT GAIKWAD — Portfolio JS
   Shared utilities across all pages
   ============================================================ */

/* ---- Active nav link ---- */
(function markActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a, .nav__mobile a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html') ||
        (page === 'index.html' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

/* ---- Mobile nav toggle ---- */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');
const mobileClose = document.getElementById('mobile-nav-close');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    mobileNav.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (mobileClose) mobileClose.focus();
  });
}
if (mobileClose && mobileNav) {
  mobileClose.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); hamburger.focus(); }
    document.body.style.overflow = '';
  });
}
if (mobileNav) {
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open') && mobileClose) mobileClose.click();
  });
}

/* ---- Scroll Reveal ---- */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const pref = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (pref || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ---- Timeline accordion (home page) ---- */
document.querySelectorAll('.timeline__header').forEach(header => {
  const node = header.closest('.timeline__node');
  header.setAttribute('role', 'button');
  header.setAttribute('tabindex', '0');
  header.setAttribute('aria-expanded', node.classList.contains('open') ? 'true' : 'false');

  const toggle = () => {
    const isOpen = node.classList.contains('open');

    // close all
    document.querySelectorAll('.timeline__node.open').forEach(n => {
      n.classList.remove('open');
      n.querySelector('.timeline__header').setAttribute('aria-expanded', 'false');
    });

    // toggle clicked
    if (!isOpen) {
      node.classList.add('open');
      header.setAttribute('aria-expanded', 'true');
    }
  };

  header.addEventListener('click', toggle);
  header.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

/* ---- Case study TOC highlight ---- */
(function initTocHighlight() {
  const tocLinks = document.querySelectorAll('.cs-toc__link');
  if (!tocLinks.length) return;

  const ids = Array.from(tocLinks).map(l => l.getAttribute('href').replace('#', ''));
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        tocLinks.forEach(l => l.classList.remove('active'));
        const activeLink = document.querySelector(`.cs-toc__link[href="#${e.target.id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sections.forEach(s => io.observe(s));
})();


/* ---- Count-up for hero metrics (one authored motion moment) ---- */
(function initMetricCounters() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const values = document.querySelectorAll('.metric__value');
  if (reduce || !values.length || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);

      // The number is the first text node; the "+" or "/min" suffix lives in a span.
      const node = Array.from(entry.target.childNodes).find(n => n.nodeType === 3);
      if (!node) return;
      const final = node.textContent.trim();
      const target = parseFloat(final);
      if (Number.isNaN(target)) return;

      const decimals = (final.split('.')[1] || '').length;
      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        node.textContent = (target * eased).toFixed(decimals);
        if (t < 1) requestAnimationFrame(tick);
        else node.textContent = final;
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });

  values.forEach(v => io.observe(v));
})();
