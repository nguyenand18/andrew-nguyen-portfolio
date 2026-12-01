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
        ecgTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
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
        toyotaPhases.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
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
        allegacyTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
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

  /* SQL explorer: switch between three independently written queries and
     synthetic sample output. Schema and data are a portfolio reconstruction
     (see docs/sql-data-management.md), not the original Linden Bank exam. */
  const sqlQuestions = {
    regional: {
      q: 'Which districts show the highest lending activity, by loan count and total amount?',
      sql: 'SELECT d.region,\n       COUNT(l.loan_id)  AS loan_count,\n       SUM(l.amount)     AS total_amount\nFROM district d\nJOIN account a ON a.district_id = d.district_id\nJOIN loan l    ON l.account_id  = a.account_id\nGROUP BY d.region\nORDER BY total_amount DESC;',
      rows: [['Cedar Ridge', '42', '$3,180,000'], ['Harbor View', '37', '$2,860,000'], ['Maple Grove', '29', '$2,105,000']],
      cols: ['region', 'loan_count', 'total_amount'],
    },
    segment: {
      q: 'How do loan amounts break down into business-relevant bands?',
      sql: "SELECT CASE\n         WHEN amount < 100000 THEN 'Under $100K'\n         WHEN amount < 250000 THEN '$100K–$250K'\n         ELSE '$250K+'\n       END AS loan_band,\n       COUNT(*) AS loan_count\nFROM loan\nGROUP BY loan_band\nORDER BY MIN(amount);",
      rows: [['Under $100K', '58'], ['$100K–$250K', '31'], ['$250K+', '12']],
      cols: ['loan_band', 'loan_count'],
    },
    yoy: {
      q: 'How did product-category revenue change year over year, and which category led each year?',
      sql: 'WITH yearly AS (\n  SELECT category, year, SUM(revenue) AS revenue\n  FROM sales\n  GROUP BY category, year\n)\nSELECT category, year, revenue,\n       revenue - LAG(revenue) OVER (PARTITION BY category ORDER BY year) AS yoy_change,\n       DENSE_RANK() OVER (PARTITION BY year ORDER BY revenue DESC) AS rank_in_year\nFROM yearly\nORDER BY category, year;',
      rows: [['Outdoor', '2025', '$412,000', '—', '2'], ['Outdoor', '2026', '$478,000', '+$66,000', '1'], ['Home', '2025', '$390,000', '—', '3'], ['Home', '2026', '$402,000', '+$12,000', '2']],
      cols: ['category', 'year', 'revenue', 'yoy_change', 'rank_in_year'],
    },
  };
  const sqlTabs = document.querySelectorAll('.sql-explorer .lab-tab');
  if (sqlTabs.length) {
    const sqlQEl = document.querySelector('#sqlQuestion');
    const sqlCodeEl = document.querySelector('#sqlCode');
    const sqlOutEl = document.querySelector('#sqlOutput');
    sqlTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        sqlTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const d = sqlQuestions[tab.getAttribute('data-q')];
        if (!d) return;
        sqlQEl.textContent = d.q;
        sqlCodeEl.textContent = d.sql;
        sqlOutEl.innerHTML = '';
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        d.cols.forEach(c => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = c; headRow.appendChild(th); });
        thead.appendChild(headRow);
        const tbody = document.createElement('tbody');
        d.rows.forEach(r => {
          const tr = document.createElement('tr');
          r.forEach(cell => { const td = document.createElement('td'); td.textContent = cell; tr.appendChild(td); });
          tbody.appendChild(tr);
        });
        sqlOutEl.append(thead, tbody);
      });
    });
  }

  /* Decision-modeling sandbox: live production-mix calculator against the
     documented Deacon Furniture Co. classroom model (see
     docs/decision-modeling.md). Never presents an infeasible mix as a
     valid recommendation. */
  const slvS = document.querySelector('#slvS');
  if (slvS) {
    const slvN = document.querySelector('#slvN');
    const slvW = document.querySelector('#slvW');
    const slvSVal = document.querySelector('#slvSVal');
    const slvNVal = document.querySelector('#slvNVal');
    const slvWVal = document.querySelector('#slvWVal');
    const slvProfit = document.querySelector('#slvProfit');
    const slvDiff = document.querySelector('#slvDiff');
    const bars = {
      trim: { cap: 150, fill: document.querySelector('#slvTrimFill'), val: document.querySelector('#slvTrimVal'), bar: document.querySelector('#slvTrimBar') },
      shape: { cap: 150, fill: document.querySelector('#slvShapeFill'), val: document.querySelector('#slvShapeVal'), bar: document.querySelector('#slvShapeBar') },
      assembly: { cap: 600, fill: document.querySelector('#slvAssemblyFill'), val: document.querySelector('#slvAssemblyVal'), bar: document.querySelector('#slvAssemblyBar') },
    };
    const resetBtn = document.querySelector('.solver-reset');
    const update = () => {
      const S = Number(slvS.value), N = Number(slvN.value), W = Number(slvW.value);
      slvSVal.textContent = S; slvNVal.textContent = N; slvWVal.textContent = W;
      const usage = { trim: 0.2 * S + 0.4 * N + 0.6 * W, shape: 0.6 * S + 0.2 * N + 0.5 * W, assembly: 0.4 * S + 0.4 * N + 0.4 * W };
      const profit = 8 * S + 6 * N + 10 * W;
      let feasible = true;
      Object.keys(bars).forEach(key => {
        const b = bars[key];
        const used = usage[key];
        const pct = Math.min(100, (used / b.cap) * 100);
        b.fill.style.width = pct + '%';
        b.val.textContent = (Math.round(used * 10) / 10) + ' / ' + b.cap + ' hrs';
        const violated = used > b.cap + 0.001;
        b.bar.classList.toggle('violated', violated);
        if (violated) feasible = false;
      });
      slvProfit.textContent = '$' + Math.round(profit).toLocaleString();
      if (!feasible) {
        slvDiff.textContent = 'infeasible — exceeds capacity, not a valid mix';
      } else {
        const diff = Math.round(profit) - 3000;
        slvDiff.textContent = diff === 0 ? 'matches the documented optimal' : (diff > 0 ? ('+$' + diff.toLocaleString() + ' vs. documented optimal') : ('−$' + Math.abs(diff).toLocaleString() + ' vs. documented optimal'));
      }
    };
    [slvS, slvN, slvW].forEach(el => el.addEventListener('input', update));
    if (resetBtn) resetBtn.addEventListener('click', () => { slvS.value = 150; slvN.value = 300; slvW.value = 0; update(); });
    update();
  }

  /* Statistical-thinking explorer: toggle between the two documented
     coursework findings (see docs/statistical-thinking.md). */
  const statsTabs = document.querySelectorAll('.stats-explorer .lab-tab');
  if (statsTabs.length) {
    const panels = { insurance: document.querySelector('#statsInsurance'), nfl: document.querySelector('#statsNfl') };
    statsTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        statsTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const key = tab.getAttribute('data-stat');
        Object.keys(panels).forEach(k => { if (panels[k]) panels[k].hidden = k !== key; });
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
