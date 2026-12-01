(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  const menuBtn = document.querySelector('#menu');
  const nav = document.querySelector('#nav');
  const navBackdrop = document.querySelector('#navBackdrop');
  const mainContent = document.querySelector('#main');
  const closeMenu = () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    if (navBackdrop) navBackdrop.classList.remove('show');
    if (mainContent) mainContent.inert = false;
  };
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (navBackdrop) navBackdrop.classList.toggle('show', open);
      if (mainContent) mainContent.inert = open;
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
      }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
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

  /* Citation tooltips: hover or focus any cited stat to see where the
     number comes from, with a link to the full evidence. One shared
     tooltip element, positioned per-trigger, keyboard- and touch-usable. */
  const citeTriggers = document.querySelectorAll('.cite-trigger');
  if (citeTriggers.length) {
    const tip = document.createElement('div');
    tip.className = 'cite-tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    let activeTrigger = null;
    const positionTip = (trigger) => {
      const r = trigger.getBoundingClientRect();
      tip.style.left = '0px';
      tip.style.top = '0px';
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let left = r.left + r.width / 2 - tw / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - tw - 12));
      let top = r.top - th - 10;
      if (top < 8) top = r.bottom + 10;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    };
    const openTip = (trigger) => {
      const text = trigger.getAttribute('data-cite') || '';
      const link = trigger.getAttribute('data-cite-link');
      tip.innerHTML = '';
      tip.appendChild(document.createTextNode(text));
      if (link) {
        const a = document.createElement('a');
        a.href = link;
        a.textContent = 'See the evidence ↗';
        tip.appendChild(document.createElement('br'));
        tip.appendChild(a);
      }
      activeTrigger = trigger;
      positionTip(trigger);
      tip.classList.add('show');
    };
    const closeTip = () => { tip.classList.remove('show'); activeTrigger = null; };
    let closeTimer = null;
    const scheduleClose = () => { closeTimer = setTimeout(closeTip, 180); };
    const cancelClose = () => { if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; } };
    citeTriggers.forEach(trigger => {
      trigger.addEventListener('mouseenter', () => { cancelClose(); openTip(trigger); });
      trigger.addEventListener('mouseleave', scheduleClose);
      trigger.addEventListener('focus', () => { cancelClose(); openTip(trigger); });
      trigger.addEventListener('blur', scheduleClose);
      trigger.addEventListener('click', (e) => {
        if (activeTrigger === trigger) { closeTip(); } else { e.preventDefault(); openTip(trigger); }
      });
    });
    tip.addEventListener('mouseenter', cancelClose);
    tip.addEventListener('mouseleave', scheduleClose);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTip(); });
    window.addEventListener('scroll', () => { if (activeTrigger) positionTip(activeTrigger); }, { passive: true });
  }

  /* ECG card: switch between the three real reported evaluation scores
     (official combined, clinical-to-watch holdout, clinical-to-clinical
     holdout) -- all taken directly from docs/ecg-ai-buildathon.md. */
  const ecgTabs = document.querySelectorAll('.ecg-tab');
  if (ecgTabs.length) {
    const scoreEl = document.querySelector('#ecgScore');
    const descEl = document.querySelector('#ecgDesc');
    ecgTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        ecgTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        scoreEl.textContent = tab.getAttribute('data-score');
        descEl.textContent = tab.getAttribute('data-desc');
      });
    });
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

  /* Toyota card: step through the six-stage analytical methodology and see
     each phase's real status/description, taken directly from the case
     study page (docs/toyota-battery-quality.md). */
  const toyotaPhases = document.querySelectorAll('.toyota-phase');
  if (toyotaPhases.length) {
    const toyotaNameEl = document.querySelector('#toyotaPhaseName');
    const toyotaStatusEl = document.querySelector('#toyotaPhaseStatus');
    const toyotaDescEl = document.querySelector('#toyotaPhaseDesc');
    toyotaPhases.forEach(btn => {
      btn.addEventListener('click', () => {
        toyotaPhases.forEach(b => { b.classList.remove('selected'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('selected');
        btn.setAttribute('aria-selected', 'true');
        toyotaNameEl.textContent = btn.getAttribute('data-name');
        toyotaStatusEl.textContent = btn.getAttribute('data-status');
        toyotaDescEl.textContent = btn.getAttribute('data-desc');
      });
    });
  }

  /* Allegacy card: browse the proposed KPI scorecard's five categories.
     Metric names match the illustrative scorecard on the case study page
     exactly -- every value is a placeholder ("--"), never a real number. */
  const allegacyCats = {
    awareness: ['Campaign reach', 'Sponsorship visibility', 'Social impressions'],
    engagement: ['Event attendance', 'Activation participation', 'Survey response rate'],
    growth: ['New member referrals', 'Onboarding completions', 'Repeat engagement'],
    satisfaction: ['Stakeholder sentiment', 'Net promoter signal', 'Complaint rate'],
    health: ['Renewal confidence', 'Leadership alignment', 'Partnership longevity'],
  };
  const allegacyTabs = document.querySelectorAll('.allegacy-cat-tabs .ecg-tab');
  const allegacyList = document.querySelector('#allegacyCatList');
  if (allegacyTabs.length && allegacyList) {
    allegacyTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        allegacyTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        allegacyList.innerHTML = '';
        (allegacyCats[tab.getAttribute('data-cat')] || []).forEach(label => {
          const li = document.createElement('li');
          const span = document.createElement('span');
          span.textContent = '—';
          li.append(label, span);
          allegacyList.appendChild(li);
        });
      });
    });
  }

  /* Skill chips: click a tool/skill to highlight which project cards and
     in-progress teasers actually use it. Mapping is hand-picked from each
     card's real tags/copy, not a fuzzy text match, so it stays accurate. */
  const skillMap = {
    'Python': [['01', 'ECG AI']],
    'SQL': [['05', 'Lending insights']],
    'R': [],
    'Excel': [['06', 'Decision modeling']],
    'Regression': [['07', 'Statistical thinking']],
    'Classification': [['03', 'Fraud analytics']],
    'Model Validation': [['01', 'ECG AI']],
    'Feature Engineering': [['03', 'Fraud analytics']],
    'scikit-learn': [],
    'XGBoost': [['03', 'Fraud analytics']],
    'Deep Learning Evaluation': [['01', 'ECG AI']],
    'Cross-Validation': [],
    'Ensembles': [['01', 'ECG AI']],
    'Git/GitHub': [['01', 'ECG AI']],
    'KPIs': [['04', 'Allegacy strategy']],
    'Decision Modeling': [['03', 'Fraud analytics'], ['06', 'Decision modeling']],
    'Optimization': [['06', 'Decision modeling']],
    'Stakeholder Discovery': [['02', 'Toyota practicum'], ['04', 'Allegacy strategy']],
    'Data Storytelling': [['04', 'Allegacy strategy'], ['07', 'Statistical thinking']],
    'Presentation': [],
  };
  const skillChips = document.querySelectorAll('.skill-chip');
  const statusEl = document.querySelector('#skillFilterStatus');
  const allTargets = document.querySelectorAll('.project[data-num], .more-grid article[data-num]');
  if (skillChips.length && statusEl && allTargets.length) {
    const defaultStatus = statusEl.textContent;
    let activeChip = null;
    const clearFilter = () => {
      allTargets.forEach(el => el.classList.remove('skill-highlight', 'skill-dim'));
      skillChips.forEach(c => c.classList.remove('active'));
      statusEl.innerHTML = defaultStatus;
      activeChip = null;
    };
    skillChips.forEach(chip => {
      chip.addEventListener('click', () => {
        if (activeChip === chip) { clearFilter(); return; }
        skillChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeChip = chip;
        const matches = skillMap[chip.textContent.trim()] || [];
        const matchNums = new Set(matches.map(m => m[0]));
        allTargets.forEach(el => {
          const num = el.getAttribute('data-num');
          el.classList.toggle('skill-highlight', matchNums.has(num));
          el.classList.toggle('skill-dim', !matchNums.has(num));
        });
        if (matches.length) {
          const names = matches.map(m => m[1]).join(' · ');
          statusEl.innerHTML = `Used in: <strong>${names}</strong> — <a href="#work">view in work ↓</a>`;
        } else {
          statusEl.innerHTML = '<span class="skill-none">Not yet tied to a specific project below.</span>';
        }
      });
    });
  }
})();
