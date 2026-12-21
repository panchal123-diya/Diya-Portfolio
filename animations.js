/**
 * DIYA PANCHAL — PORTFOLIO MOTION LAYER
 * Scroll reveals, word-split headings, spotlight cards, tilt, magnetic
 * buttons, counters, timeline progress, nav indicator and marquee loop.
 * Everything degrades gracefully: no JS / reduced motion => static page.
 */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------
     1. WORD SPLITTING (hero title + section headings)
     ------------------------------------------------------------------ */
  function splitWords(el) {
    let index = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.className = 'word-inner';
            inner.style.setProperty('--i', index++);
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
  }

  if (!reduceMotion) {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) splitWords(heroTitle);

    document.querySelectorAll('.section-heading, .cta-title').forEach((heading) => {
      splitWords(heading);
      heading.classList.add('split-heading');
    });
  }

  /* ------------------------------------------------------------------
     2. SCROLL REVEAL WITH SIBLING STAGGER
     ------------------------------------------------------------------ */
  const revealSelectors = [
    '.info-card', '.skill-category-card', '.timeline-content', '.project-card',
    '.service-card', '.career-cta-card', '.contact-item', '.contact-form'
  ];
  const fadeSelectors = [
    '.section-subheading', '.about-text-col > p', '.contact-sub-title', '.contact-lead'
  ];

  const revealEls = Array.from(document.querySelectorAll(revealSelectors.join(',')));
  const fadeEls = Array.from(document.querySelectorAll(fadeSelectors.join(',')));

  revealEls.forEach((el) => el.classList.add('reveal-zoom'));
  fadeEls.forEach((el) => el.classList.add('reveal-fade'));

  // Stagger siblings that share a parent
  [...revealEls, ...fadeEls].forEach((el) => {
    const siblings = Array.from(el.parentElement.children).filter(
      (s) => s.classList.contains('reveal-zoom') || s.classList.contains('reveal-fade')
    );
    const i = siblings.indexOf(el);
    if (i > 0) el.style.transitionDelay = `${Math.min(i, 6) * 90}ms`;
  });

  function settle(el) {
    // After the entrance finishes, hand transitions back to the card's own hover styles
    const delay = parseFloat(el.style.transitionDelay) || 0;
    setTimeout(() => {
      el.classList.remove('reveal-zoom', 'reveal-fade');
      el.style.transitionDelay = '';
    }, 1150 + delay);
  }

  const revealAll = () => {
    [...revealEls, ...fadeEls].forEach((el) => { el.classList.add('revealed'); settle(el); });
    document.querySelectorAll('.section-header-row, .split-heading').forEach((el) => el.classList.add('is-visible'));
  };

  if (!hasIO || reduceMotion) {
    revealAll();
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        settle(entry.target);
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    [...revealEls, ...fadeEls].forEach((el) => revealObserver.observe(el));

    const headingObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('.split-heading').forEach((h) => h.classList.add('is-visible'));
        headingObserver.unobserve(entry.target);
      });
    }, { threshold: 0.3 });

    document.querySelectorAll('.section-header-row, .cta-title').forEach((el) => headingObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     3. SPOTLIGHT HOVER (mouse-following glow on cards)
     ------------------------------------------------------------------ */
  if (finePointer) {
    document.querySelectorAll(revealSelectors.filter((s) => s !== '.career-cta-card').join(',')).forEach((card) => {
      card.classList.add('spotlight');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------
     4. 3D TILT (hero card + project previews)
     ------------------------------------------------------------------ */
  function addTilt(target, area, maxDeg) {
    if (!target || !area) return;
    let frame = null;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        target.style.transform = `perspective(1100px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translateZ(0)`;
      });
    });
    area.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      target.style.transform = '';
    });
  }

  if (finePointer && !reduceMotion) {
    addTilt(document.querySelector('.profile-showcase-card'), document.querySelector('.hero-visual'), 8);
    document.querySelectorAll('.project-preview-col').forEach((col) => {
      addTilt(col.querySelector('.mock-preview-frame'), col, 10);
    });
  }

  /* ------------------------------------------------------------------
     5. MAGNETIC BUTTONS
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.btn-lg, .nav-cta').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------
     6. NUMBER COUNTERS ("3+", "88%")
     ------------------------------------------------------------------ */
  const counters = Array.from(document.querySelectorAll('.stat-num, .metric-score'))
    .map((el) => {
      const m = el.textContent.trim().match(/^(\d+)(\D*)$/);
      return m ? { el, target: parseInt(m[1], 10), suffix: m[2] } : null;
    })
    .filter(Boolean);

  function runCounter({ el, target, suffix }) {
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (hasIO && !reduceMotion) {
    counters.forEach((c) => { c.el.textContent = `0${c.suffix}`; });
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const c = counters.find((x) => x.el === entry.target);
        if (c) setTimeout(() => runCounter(c), 300);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => counterObserver.observe(c.el));
  }

  /* ------------------------------------------------------------------
     7. SCROLL-LINKED: timeline line + back-to-top progress ring
     ------------------------------------------------------------------ */
  const timelineWrapper = document.querySelector('.timeline-wrapper');
  const timelineLine = document.querySelector('.timeline-line');
  let ticking = false;

  function onScroll() {
    const docHeight = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll', docHeight > 0 ? ((window.scrollY / docHeight) * 100).toFixed(1) : 0);

    if (timelineWrapper && timelineLine) {
      const r = timelineWrapper.getBoundingClientRect();
      const progress = Math.min(Math.max((window.innerHeight * 0.65 - r.top) / r.height, 0), 1);
      timelineLine.style.setProperty('--line-progress', `${(progress * 100).toFixed(1)}%`);
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     8. SLIDING NAV INDICATOR (desktop)
     ------------------------------------------------------------------ */
  const navList = document.querySelector('.nav-list');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const desktopNav = window.matchMedia('(min-width: 1141px)');

  if (navList && navLinks.length) {
    const indicator = document.createElement('span');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    navList.appendChild(indicator);

    const moveTo = (link) => {
      if (!link || !desktopNav.matches) return;
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translate(${link.offsetLeft}px, -50%)`;
      indicator.style.opacity = '1';
    };
    const moveToActive = () => moveTo(navLinks.find((l) => l.classList.contains('active')) || navLinks[0]);

    navLinks.forEach((link) => link.addEventListener('mouseenter', () => moveTo(link)));
    navList.addEventListener('mouseleave', moveToActive);

    const classWatcher = new MutationObserver(moveToActive);
    navLinks.forEach((link) => classWatcher.observe(link, { attributes: true, attributeFilter: ['class'] }));

    window.addEventListener('resize', moveToActive);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveToActive);
    moveToActive();
  }

  /* ------------------------------------------------------------------
     9. SEAMLESS MARQUEE LOOP
     ------------------------------------------------------------------ */
  const marqueeTrack = document.querySelector('.marquee-track');
  const marqueeGroup = marqueeTrack && marqueeTrack.querySelector('.marquee-group');
  if (marqueeGroup) {
    const clone = marqueeGroup.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    marqueeTrack.appendChild(clone);
  }
});
