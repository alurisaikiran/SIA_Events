/*
══════════════════════════════════════════════════════════════
  SIA EVENTS — Script v2
  • Video only in hero header
  • Scroll drives hero video parallax drift
  • CSS background-attachment:fixed handles section parallax
  • Reveal, counters, testimonials, form
══════════════════════════════════════════════════════════════
*/

"use strict";

/* ════════════════════════════════════════════════════════════
   STICKY NAV
════════════════════════════════════════════════════════════ */
(function () {
  const nav = document.getElementById('siteNav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();


/* ════════════════════════════════════════════════════════════
   HAMBURGER
════════════════════════════════════════════════════════════ */
(function () {
  const btn   = document.getElementById('burger');
  const links = document.getElementById('navCenter');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    btn.classList.remove('open');
    document.body.style.overflow = '';
  }));
})();


/* ════════════════════════════════════════════════════════════
   HERO VIDEO SLIDESHOW — per-clip durations, smooth crossfade
   Playlist:
     pd_hero       10 s  ← PD concert plays first (landscape-cropped)
     wedding_hero   8 s
     newyear_hero   8 s
     bts_hero       8 s
   Two slots (A/B) alternate; back slot always preloads next clip.
════════════════════════════════════════════════════════════ */
(function () {
  var PLAYLIST = [
    { src: 'assets/videos/pd_hero.mp4',       dur: 10000 },
    { src: 'assets/videos/wedding_hero.mp4',  dur: 8000  },
    { src: 'assets/videos/newyear_hero.mp4',  dur: 8000  },
    { src: 'assets/videos/bts_hero.mp4',      dur: 8000  },
  ];

  var vidA = document.getElementById('heroVidA');
  var vidB = document.getElementById('heroVidB');
  if (!vidA || !vidB) return;

  var slots   = [vidA, vidB];
  var front   = 0;   // which slot[] is currently visible
  var listIdx = 0;   // which PLAYLIST entry is playing

  // Preload second clip into back slot right away
  slots[1].src = PLAYLIST[1].src;
  slots[1].load();

  function crossfade() {
    var back = 1 - front;
    listIdx  = (listIdx + 1) % PLAYLIST.length;

    slots[back].play().catch(function () {});
    slots[back].classList.add('active');
    slots[front].classList.remove('active');

    front = back;

    // Preload the clip that comes after the one we just switched to
    var preloadIdx = (listIdx + 1) % PLAYLIST.length;
    slots[1 - front].src = PLAYLIST[preloadIdx].src;
    slots[1 - front].load();

    // Schedule next crossfade at current clip's own duration
    setTimeout(crossfade, PLAYLIST[listIdx].dur);
  }

  // First crossfade fires after the opening clip finishes
  setTimeout(crossfade, PLAYLIST[0].dur);
})();


/* ════════════════════════════════════════════════════════════
   HERO VIDEO — SCROLL PARALLAX DRIFT
   Both video elements drift together as the user scrolls.
   scale(1.05) gives ~2.5% buffer on each edge — cap drift to
   25px so we never expose a gap at any screen size.
════════════════════════════════════════════════════════════ */
(function () {
  const vids = document.querySelectorAll('.hero-vid');
  const hero = document.querySelector('.hero');
  if (!vids.length || !hero) return;

  function onScroll() {
    const scrollY = window.scrollY;
    const heroH   = hero.offsetHeight;
    if (scrollY > heroH) return;

    const drift = Math.min(scrollY * 0.10, 25);
    vids.forEach(function (v) {
      v.style.transform = 'scale(1.05) translateY(' + drift + 'px)';
    });

    const progress = scrollY / heroH;
    const body = hero.querySelector('.hero-body');
    if (body) {
      body.style.opacity   = Math.max(0, 1 - progress * 2.4).toString();
      body.style.transform = 'translateY(' + (scrollY * 0.12) + 'px)';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ════════════════════════════════════════════════════════════
   SECTION BACKGROUNDS — EXTRA JS PARALLAX
   CSS background-attachment:fixed already gives natural parallax.
   This JS layer adds an extra subtle transform for richer motion.
════════════════════════════════════════════════════════════ */
(function () {
  const bgs = document.querySelectorAll('.img-section-bg');
  if (!bgs.length) return;

  // Detect iOS where fixed attachment is broken
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    // On iOS: fall back to JS-only parallax (fixed bg already set to scroll in CSS media query)
    bgs.forEach(bg => { bg.style.backgroundAttachment = 'scroll'; });
  }

  function onScroll() {
    const sy = window.scrollY;
    const vh = window.innerHeight;

    bgs.forEach(bg => {
      const section = bg.closest('.img-section');
      if (!section) return;
      const rect = section.getBoundingClientRect();

      // Only process when section is near/in viewport
      if (rect.bottom < -100 || rect.top > vh + 100) return;

      if (isIOS) {
        // iOS: background-attachment:fixed is unsupported — simulate with backgroundPosition
        const progress = (vh - rect.top) / (vh + rect.height);
        const yPct = 20 + progress * 60; // shift from 20% to 80%
        bg.style.backgroundPosition = `center ${yPct}%`;
      }
      // Desktop: CSS fixed attachment handles parallax natively
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ════════════════════════════════════════════════════════════
   SCROLL REVEAL
════════════════════════════════════════════════════════════ */
(function () {
  const els = document.querySelectorAll('.js-reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const delay = parseInt(e.target.dataset.delay) || 0;
      setTimeout(() => e.target.classList.add('visible'), delay);
      observer.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
})();


/* ════════════════════════════════════════════════════════════
   COUNTER ANIMATION
════════════════════════════════════════════════════════════ */
(function () {
  const counts = document.querySelectorAll('.count[data-to]');
  if (!counts.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = +el.dataset.to;
      const dur    = 1600;
      const t0     = performance.now();

      function tick(now) {
        const progress = Math.min((now - t0) / dur, 1);
        const ease     = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(ease * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counts.forEach(c => observer.observe(c));
})();


/* ════════════════════════════════════════════════════════════
   TESTIMONIALS CAROUSEL
════════════════════════════════════════════════════════════ */
(function () {
  const cards = document.querySelectorAll('.tcard');
  const dots  = document.querySelectorAll('.td');
  const prev  = document.getElementById('tPrev');
  const next  = document.getElementById('tNext');
  if (!cards.length) return;

  let cur   = 0;
  let timer = null;

  function show(n) {
    cards[cur].classList.remove('active');
    dots[cur].classList.remove('active');
    cur = (n + cards.length) % cards.length;
    cards[cur].classList.add('active');
    dots[cur].classList.add('active');
  }

  function autoPlay() {
    timer = setInterval(() => show(cur + 1), 5000);
  }
  function resetTimer() {
    clearInterval(timer);
    autoPlay();
  }

  prev  && prev.addEventListener('click',  () => { show(cur - 1); resetTimer(); });
  next  && next.addEventListener('click',  () => { show(cur + 1); resetTimer(); });
  dots.forEach(d => d.addEventListener('click', () => { show(+d.dataset.i || [].indexOf.call(dots, d)); resetTimer(); }));

  // Fix dot index
  dots.forEach((d, i) => d.dataset.i = i);

  // Touch swipe
  let sx = 0;
  const wrap = document.querySelector('.testi-wrap');
  if (wrap) {
    wrap.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener('touchend',   e => {
      const dx = sx - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 50) { show(dx > 0 ? cur + 1 : cur - 1); resetTimer(); }
    }, { passive: true });
  }

  autoPlay();
})();


/* ════════════════════════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════════════════════════ */
(function () {
  const form    = document.getElementById('cForm');
  const btn     = document.getElementById('cSubmit');
  const success = document.getElementById('fSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }

    setTimeout(() => {
      if (btn) { btn.textContent = 'Send Message'; btn.disabled = false; }
      if (success) success.classList.add('show');
      form.reset();
      setTimeout(() => success && success.classList.remove('show'), 5000);
    }, 1200);
  });
})();


/* ════════════════════════════════════════════════════════════
   SMOOTH ANCHOR SCROLL
════════════════════════════════════════════════════════════ */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('siteNav')?.offsetHeight || 70;
      const y    = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
})();


/* ════════════════════════════════════════════════════════════
   NAV SCROLL-SPY — highlight active section in nav
════════════════════════════════════════════════════════════ */
(function () {
  const links    = document.querySelectorAll('.nav-center a[href^="#"]');
  const sections = Array.from(links).map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  function updateActive() {
    const y = window.scrollY + 120;
    let current = sections[0];
    sections.forEach(s => { if (s.offsetTop <= y) current = s; });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current.id);
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();


/* ════════════════════════════════════════════════════════════
   BACK TO TOP
════════════════════════════════════════════════════════════ */
(function () {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ════════════════════════════════════════════════════════════
   SERVICE ROW HOVER — underline effect already in CSS,
   but add a class for enhanced styling if needed
════════════════════════════════════════════════════════════ */
(function () {
  document.querySelectorAll('.svc-row').forEach(row => {
    row.addEventListener('mouseenter', () => row.classList.add('hovered'));
    row.addEventListener('mouseleave', () => row.classList.remove('hovered'));
  });
})();


/* ════════════════════════════════════════════════════════════
   PHOTO GALLERY — filter + lightbox
════════════════════════════════════════════════════════════ */
(function () {
  const btns    = document.querySelectorAll('.pg-btn');
  const items   = document.querySelectorAll('.pg-item');
  const lb      = document.getElementById('pgLightbox');
  const lbImg   = document.getElementById('pgLbImg');
  const lbCap   = document.getElementById('pgLbCap');
  const lbClose = document.getElementById('pgLbClose');
  const lbPrev  = document.getElementById('pgLbPrev');
  const lbNext  = document.getElementById('pgLbNext');

  if (!lb) return;

  let visible = [];
  let current = 0;

  /* ── FILTER ─────────────────────────────────────── */
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      items.forEach(item => {
        const show = cat === 'all' || item.dataset.cat === cat;
        item.style.display = show ? '' : 'none';
      });
      rebuildVisible();
    });
  });

  function rebuildVisible() {
    visible = Array.from(items).filter(el => el.style.display !== 'none');
  }
  rebuildVisible();

  /* ── OPEN LIGHTBOX ──────────────────────────────── */
  items.forEach((item, idx) => {
    item.addEventListener('click', () => {
      rebuildVisible();
      current = visible.indexOf(item);
      showLb(current);
    });
  });

  function showLb(idx) {
    if (!visible.length) return;
    current = (idx + visible.length) % visible.length;
    const item = visible[current];
    const img  = item.querySelector('img');
    const cap  = item.querySelector('.pg-cap');
    lbImg.src     = img.src;
    lbImg.alt     = img.alt;
    lbCap.textContent = cap ? cap.textContent.trim() : '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  lbPrev.addEventListener('click', e => { e.stopPropagation(); showLb(current - 1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); showLb(current + 1); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLb();
    if (e.key === 'ArrowLeft')   showLb(current - 1);
    if (e.key === 'ArrowRight')  showLb(current + 1);
  });
})();
