(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  const menuBtn = document.querySelector('#menu');
  const nav = document.querySelector('#nav');
  const navBackdrop = document.querySelector('#navBackdrop');
  const closeMenu = () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (navBackdrop) navBackdrop.classList.remove('show');
  };
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      if (navBackdrop) navBackdrop.classList.toggle('show', open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    if (navBackdrop) navBackdrop.addEventListener('click', closeMenu);
  }

  /* Footer year */
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Intro video (HLS) — loads the ~600KB hls.js library only when the
     video scrolls near view, and only in browsers without native HLS. */
  const video = document.querySelector('#intro-video');
  if (video) {
    const src = 'assets/video/andrew-introduction.m3u8';
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    } else if ('IntersectionObserver' in window) {
      const loadHls = () => {
        const s = document.createElement('script');
        s.src = 'assets/vendor/hls-1.7.0.min.js';
        s.onload = () => {
          if (window.Hls && Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(src);
            hls.attachMedia(video);
          }
        };
        document.body.appendChild(s);
      };
      const vIo = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting)) { loadHls(); vIo.disconnect(); }
      }, { rootMargin: '600px 0px' });
      vIo.observe(video);
    } else if (window.Hls && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
    }
  }

  /* Header shrink on scroll + scroll progress bar + back-to-top */
  const header = document.querySelector('.header');
  const progress = document.querySelector('.progress');
  const totop = document.querySelector('.totop');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (totop) totop.classList.toggle('show', y > 600);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  if (totop) totop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* Scroll reveal */
  const revealTargets = document.querySelectorAll('[data-reveal], [data-reveal-group], .project');
  if (revealTargets.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach(el => el.classList.add('in', 'in-view'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add(entry.target.classList.contains('project') ? 'in-view' : 'in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      revealTargets.forEach(el => io.observe(el));
    }
  }

  /* Active nav link by section */
  const sections = Array.from(document.querySelectorAll('main > section[id], main > div[id]'));
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const byId = id => navLinks.find(a => a.getAttribute('href') === '#' + id);
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const link = byId(entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navIo.observe(s));
  }

  /* Count-up stats */
  const stats = document.querySelectorAll('.metric-grid strong[data-count]');
  if (stats.length) {
    const animateCount = (el) => {
      const raw = el.dataset.count;
      const match = raw.match(/^([^\d]*)([\d.,]+)(.*)$/);
      if (!match) return;
      const [, prefix, numStr, suffix] = match;
      const target = parseFloat(numStr.replace(/,/g, ''));
      const decimals = (numStr.split('.')[1] || '').length;
      const duration = 1100;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = prefix + val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      if (reduceMotion) el.textContent = raw;
      else requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const statIo = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { animateCount(entry.target); statIo.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      stats.forEach(el => statIo.observe(el));
    } else {
      stats.forEach(el => { el.textContent = el.dataset.count; });
    }
  }

  /* Subtle portrait tilt on mousemove (desktop only) */
  const portrait = document.querySelector('.portrait');
  if (portrait && !reduceMotion && window.matchMedia('(hover:hover)').matches) {
    const wrap = portrait.closest('.portrait-wrap') || portrait.parentElement;
    wrap.addEventListener('mousemove', (e) => {
      const r = portrait.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = `rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
    });
    wrap.addEventListener('mouseleave', () => { portrait.style.transform = 'rotateY(0) rotateX(0)'; });
  }

  /* Fraud card: illustrative trade-off slider, anchored to the one verified
     result (62.7% captured at 36.5% precision on a 10% review queue). The
     curve shape is a smooth monotonic fit through that point plus the two
     trivial endpoints (review 0% -> capture 0%, review 100% -> capture
     100%); it is not the model's literal output at every slider position. */
  const fraudSlider = document.querySelector('#fraudSlider');
  if (fraudSlider) {
    const captureEl = document.querySelector('#fraudCapture');
    const precisionEl = document.querySelector('#fraudPrecision');
    const queueEl = document.querySelector('#fraudQueue');
    const verifiedEl = document.querySelector('#fraudVerified');
    const CAPTURE_EXP = Math.log(0.627) / Math.log(0.10);
    const BASE_RATE = 0.365 / (0.627 / 0.10);
    const update = () => {
      const x = Math.max(1, Math.min(100, Number(fraudSlider.value))) / 100;
      const capture = Math.pow(x, CAPTURE_EXP);
      const precision = Math.min(0.97, (capture / x) * BASE_RATE);
      captureEl.textContent = Math.round(capture * 100) + '%';
      precisionEl.textContent = Math.round(precision * 100) + '%';
      queueEl.textContent = Math.round(x * 100) + '% of applications reviewed';
      verifiedEl.classList.toggle('show', Math.abs(x - 0.10) < 0.005);
    };
    fraudSlider.addEventListener('input', update);
    update();
  }
})();
