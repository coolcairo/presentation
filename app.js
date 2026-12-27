/* ==========================================================================
   NASEEM (CoolCairo AI · T2-07) — Dynamic Presentation Engine & Interactive Labs
   ========================================================================== */

(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  let current = 0;

  // DOM References
  const chapterLabel = document.getElementById('chapter-label');
  const thermalFill = document.getElementById('thermal-fill');
  const chapterPips = document.getElementById('chapter-pips');
  const slideCounter = document.getElementById('slide-counter');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesText = document.getElementById('notes-text');
  const notesSlideNum = document.getElementById('notes-slide-num');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  const naseemLiveLogo = document.getElementById('naseem-live-logo');

  let gustTimer = null;
  function triggerLogoGust() {
    if (!naseemLiveLogo) return;
    naseemLiveLogo.classList.remove('gust');
    void naseemLiveLogo.offsetWidth;
    naseemLiveLogo.classList.add('gust');
    clearTimeout(gustTimer);
    gustTimer = setTimeout(() => naseemLiveLogo.classList.remove('gust'), 950);
  }
  naseemLiveLogo?.addEventListener('click', triggerLogoGust);

  // Slide metadata for Overview Grid
  const slideSummaries = [
    { num: '01', title: 'Hero & Team T2-07', tag: 'Spectrum', accent: '#00f0a8' },
    { num: '02', title: 'Urban Heat Crisis', tag: '19.35M · 9.8°C', accent: '#ff2e54' },
    { num: '03', title: 'Interactive Cairo Map', tag: '242 Landsat Scenes', accent: '#ff5e3a' },
    { num: '04', title: '5-Stage Agent Pipeline', tag: 'Separation of Powers', accent: '#00f0a8' },
    { num: '05', title: 'System Architecture', tag: 'FastAPI SSE · SHA256', accent: '#00d8ff' },
    { num: '06', title: '9 Public Data Sources', tag: '63,375 Built Pixels', accent: '#00d8ff' },
    { num: '07', title: 'Piecewise Cooling Curve', tag: '-2.07°C at 10%', accent: '#ffd447' },
    { num: '08', title: 'Greedy Chunk Allocator', tag: '50 + 1 Simulation', accent: '#00f0a8' },
    { num: '09', title: 'Trust & 59/59 Receipt', tag: 'Zero Self-Grading', accent: '#ffb800' },
    { num: '10', title: 'Live Product Tour', tag: '5-Step Walkthrough', accent: '#00d8ff' },
    { num: '11', title: 'Impact & 100M Trees', tag: '2,529 Trees · 2.86M', accent: '#ffd447' },
    { num: '12', title: 'Grand Finale & Q&A', tag: 'NASEEM · نسيم', accent: '#00f0a8' },
  ];

  // Build Header Pips & Overview Tiles
  slideSummaries.forEach((meta, i) => {
    const pip = document.createElement('button');
    pip.className = 'pip-btn';
    pip.title = `${meta.num} · ${meta.title}`;
    pip.addEventListener('click', () => goToSlide(i));
    chapterPips.appendChild(pip);

    const tile = document.createElement('div');
    tile.className = 'overview-tile';
    tile.style.borderTop = `3.5px solid ${meta.accent}`;
    tile.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="mono" style="font-size:1.1rem; font-weight:800; color:${meta.accent};">${meta.num}</span>
        <span class="badge badge-mint" style="font-size:0.62rem; padding:3px 8px;">${meta.tag}</span>
      </div>
      <div style="margin-top:14px;">
        <div style="font-family:var(--font-display); font-size:1.05rem; font-weight:800; color:#fff;">${meta.title}</div>
        <div style="font-size:0.72rem; color:var(--text-muted); margin-top:4px;">Click to jump to slide</div>
      </div>
    `;
    tile.addEventListener('click', () => {
      goToSlide(i);
      toggleOverview(false);
    });
    overviewGrid.appendChild(tile);
  });

  // Navigate to Slide
  function goToSlide(nextIdx) {
    const target = Math.max(0, Math.min(totalSlides - 1, nextIdx));
    const goingBack = target < current;

    slides.forEach((s, idx) => {
      s.classList.remove('active', 'prev-out');
      if (idx === target) {
        s.classList.add('active');
      } else if (idx < target || (!goingBack && idx === current)) {
        s.classList.add('prev-out');
      }
    });

    current = target;
    const activeSlide = slides[current];
    const mood = activeSlide.dataset.mood || 'spectrum';
    document.body.dataset.mood = mood;

    // Header & Footer Sync
    chapterLabel.textContent = activeSlide.dataset.chapter || `SLIDE ${current + 1}`;
    const numStr = String(current + 1).padStart(2, '0');
    slideCounter.textContent = `${numStr} / ${String(totalSlides).padStart(2, '0')}`;
    thermalFill.style.width = `${((current + 1) / totalSlides) * 100}%`;

    Array.from(chapterPips.children).forEach((pip, idx) => {
      pip.classList.toggle('active', idx === current);
      pip.classList.toggle('passed', idx < current);
    });

    Array.from(overviewGrid.children).forEach((tile, idx) => {
      tile.classList.toggle('current', idx === current);
    });

    // Speaker Notes
    notesSlideNum.textContent = `SLIDE ${numStr}`;
    notesText.textContent = activeSlide.dataset.notes || '';

    // URL Hash
    history.replaceState(null, '', `#slide-${current + 1}`);

    // Trigger slide-specific dynamic animations
    triggerLogoGust();
    if (current === 1) animateCounters(activeSlide);
    if (current === 7) runChunkReplay();
    if (current === 8) runAuditAnimation();
  }

  // Animated KPI Count-up (Slide 2)
  function animateCounters(slideEl) {
    const nums = slideEl.querySelectorAll('[data-count]');
    nums.forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = `${val.toFixed(decimals)}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // =========================================================================
  // INTERACTIVE WIDGET 1: Bilingual Prompt Toggles (Slides 1 & 12)
  // =========================================================================
  const heroPrompts = [
    { ar: true, text: '« يا نسيم، معايا 5,000 شجرة و60,000 م³ ميه — نزرع فين الأول في القاهرة والجيزة؟ »' },
    { ar: false, text: '“Hey Naseem, I have 5,000 trees & 60,000 m³/yr of water — where should Cairo plant first?”' }
  ];
  let heroPromptIdx = 0;
  document.getElementById('hero-prompt-toggle')?.addEventListener('click', () => {
    heroPromptIdx = (heroPromptIdx + 1) % heroPrompts.length;
    const el = document.getElementById('hero-prompt-text');
    const p = heroPrompts[heroPromptIdx];
    el.textContent = p.text;
    el.className = p.ar ? 'arabic-text' : '';
  });

  const finalePrompts = [
    { ar: true, text: '« يا نسيم، نزرع فين الأول في المعادي؟ »' },
    { ar: false, text: '“Hey Naseem, where should we plant first in Maadi?”' }
  ];
  let finalePromptIdx = 0;
  document.getElementById('finale-prompt-toggle')?.addEventListener('click', () => {
    finalePromptIdx = (finalePromptIdx + 1) % finalePrompts.length;
    const el = document.getElementById('finale-prompt-text');
    const p = finalePrompts[finalePromptIdx];
    el.textContent = p.text;
    el.className = p.ar ? 'arabic-text' : '';
  });

  // =========================================================================
  // INTERACTIVE WIDGET 2: Cairo Thermal Map & District Inspector (Slide 3)
  // =========================================================================
  const districtData = {
    matariyya: {
      tag: 'PRIORITY #1 · SELECTED',
      trees: '800 TREES',
      name: 'Al Matariyya',
      desc: 'Dense northeastern Cairo district with extreme summer surface heat, minimal existing canopy, and high child & senior vulnerability — hits the 800-tree municipal cap first.',
      pop: '571,596',
      cool: '-0.054°C',
      water: '18,832 m³'
    },
    imbaba: {
      tag: 'PRIORITY #2 · SELECTED',
      trees: '800 TREES',
      name: 'Imbaba (Giza)',
      desc: 'Over 1 million residents living under severe canopy scarcity along Giza’s urban core. High child & elderly share yields top population-weighted cooling impact.',
      pop: '1,004,823',
      cool: '-0.040°C',
      water: '19,066 m³'
    },
    bulaq: {
      tag: 'PRIORITY #3 · SELECTED',
      trees: '800 TREES',
      name: 'Bulaq Al-Dakrur',
      desc: 'Nearly 950k residents in high-density built blocks with under 1% shade. Reaches the 800-tree cap with strong 95% CI cooling uplift.',
      pop: '948,764',
      cool: '-0.040°C',
      water: '19,066 m³'
    },
    hadaiq: {
      tag: 'PRIORITY #4 · TOP-UP',
      trees: '129 TREES',
      name: 'Hadaiq Al-Qubba',
      desc: 'Receives the final 2 full 50-tree chunks plus a 29-tree top-up before Greater Cairo’s 60,000 m³/yr irrigation water limit is reached at 59,986 m³.',
      pop: '330,145',
      cool: '-0.014°C',
      water: '3,021 m³'
    },
    maadi: {
      tag: 'CANOPY BASELINE · COOLER',
      trees: 'HIGH CANOPY',
      name: 'Maadi / Nile Corridor',
      desc: 'Existing mature street canopy and Nile breeze keep summer LST significantly cooler — demonstrating the diminishing-returns curve beyond 10% canopy.',
      pop: 'Baseline',
      cool: '~42–44°C',
      water: 'Lower Priority'
    },
    tibbin: {
      tag: 'EXTREME PEAK · 50.8°C',
      trees: 'HEAT PEAK',
      name: 'Al Tibbin (South Cairo)',
      desc: 'Hottest summer land-surface temperature recorded across all 63 districts (50.8°C) — a 9.8°C gap compared to Ayat (41.0°C).',
      pop: 'Industrial',
      cool: '50.8°C LST',
      water: 'High ET₀'
    }
  };

  document.querySelectorAll('.map-hotspot').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.map-hotspot').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      const d = districtData[btn.dataset.district];
      if (!d) return;
      document.getElementById('di-tag').textContent = d.tag;
      document.getElementById('di-trees').textContent = d.trees;
      document.getElementById('di-name').textContent = d.name;
      document.getElementById('di-desc').textContent = d.desc;
      document.getElementById('di-pop').textContent = d.pop;
      document.getElementById('di-cool').textContent = d.cool;
      document.getElementById('di-water').textContent = d.water;
    });
  });

  document.querySelectorAll('.layer-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.layer-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('cairo-map-frame').dataset.layer = tab.dataset.layer;
    });
  });

  // =========================================================================
  // INTERACTIVE WIDGET 3: 5-Stage Pipeline Highlighter (Slide 4)
  // =========================================================================
  document.querySelectorAll('.stage-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.stage-card').forEach((c) => c.classList.remove('active-stage'));
      card.classList.add('active-stage');
    });
  });

  // =========================================================================
  // INTERACTIVE WIDGET 4: Piecewise Cooling Curve Slider (Slide 7)
  // =========================================================================
  const canopySlider = document.getElementById('canopy-slider');
  const sliderPct = document.getElementById('slider-pct');
  const sliderDelta = document.getElementById('slider-delta');
  const probeVline = document.getElementById('probe-vline');
  const probeDot = document.getElementById('probe-dot');

  function piecewiseDelta(pct) {
    if (pct <= 10) return -0.207 * pct;
    if (pct <= 25) return -2.07 - 0.0133 * (pct - 10);
    return -2.27 - 0.053 * (pct - 25);
  }

  function updateCoolingProbe(pct) {
    const delta = piecewiseDelta(pct);
    const x = 65 + pct * 11.6;
    const y = 35 + Math.abs(delta) * 55;
    sliderPct.textContent = `${pct}%`;
    sliderDelta.textContent = `${delta.toFixed(2)}°C`;
    probeVline.setAttribute('x1', x);
    probeVline.setAttribute('x2', x);
    probeDot.setAttribute('cx', x);
    probeDot.setAttribute('cy', y);
  }

  canopySlider?.addEventListener('input', (e) => {
    updateCoolingProbe(parseFloat(e.target.value));
  });

  // =========================================================================
  // INTERACTIVE WIDGET 5: 50+1 Greedy Chunk Allocator Replay (Slide 8)
  // =========================================================================
  const chunkTracks = Array.from(document.querySelectorAll('.chunk-track'));
  chunkTracks.forEach((track) => {
    for (let i = 0; i < 16; i++) {
      const b = document.createElement('div');
      b.className = 'chunk-block';
      track.appendChild(b);
    }
  });

  let replayTimers = [];
  function runChunkReplay() {
    replayTimers.forEach(clearTimeout);
    replayTimers = [];

    const simChunksEl = document.getElementById('sim-chunks');
    const simWaterBar = document.getElementById('sim-water-bar');
    const simWaterText = document.getElementById('sim-water-text');

    chunkTracks.forEach((track) => {
      Array.from(track.children).forEach((b) => b.classList.remove('filled', 'topup'));
    });

    // Build ordered sequence of 51 steps across 4 districts (16 + 16 + 16 + 3)
    const steps = [];
    for (let i = 0; i < 16; i++) steps.push({ d: 0, idx: i, topup: false });
    for (let i = 0; i < 16; i++) steps.push({ d: 1, idx: i, topup: false });
    for (let i = 0; i < 16; i++) steps.push({ d: 2, idx: i, topup: false });
    steps.push({ d: 3, idx: 0, topup: false });
    steps.push({ d: 3, idx: 1, topup: false });
    steps.push({ d: 3, idx: 2, topup: true });

    steps.forEach((st, stepNum) => {
      const t = setTimeout(() => {
        const block = chunkTracks[st.d].children[st.idx];
        block.classList.add(st.topup ? 'topup' : 'filled');
        const filledFull = Math.min(50, stepNum + 1);
        const water = Math.round(((stepNum + 1) / steps.length) * 59986);
        simChunksEl.textContent = String(filledFull);
        simWaterText.textContent = `${water.toLocaleString()} / 60,000 m³`;
        simWaterBar.style.width = `${(water / 60000) * 100}%`;
      }, 45 * stepNum);
      replayTimers.push(t);
    });
  }

  document.getElementById('replay-alloc-btn')?.addEventListener('click', runChunkReplay);

  // =========================================================================
  // INTERACTIVE WIDGET 6: 59/59 Audit Receipt Stagger (Slide 9)
  // =========================================================================
  let auditTimers = [];
  function runAuditAnimation() {
    auditTimers.forEach(clearTimeout);
    auditTimers = [];
    const countEl = document.getElementById('audit-count');
    const rows = Array.from(document.querySelectorAll('.audit-item'));
    rows.forEach((r) => {
      r.style.opacity = '0.18';
      r.style.transform = 'translateX(-8px)';
      r.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
    });

    rows.forEach((r, idx) => {
      const t = setTimeout(() => {
        r.style.opacity = '1';
        r.style.transform = 'translateX(0)';
        const num = idx === rows.length - 1 ? 59 : Math.round(((idx + 1) / rows.length) * 59);
        countEl.textContent = String(num);
      }, 95 * (idx + 1));
      auditTimers.push(t);
    });
  }

  document.getElementById('rerun-audit-btn')?.addEventListener('click', runAuditAnimation);

  // =========================================================================
  // INTERACTIVE WIDGET 7: Live Product 5-Step Tour (Slide 10)
  // =========================================================================
  function setTourStep(step) {
    document.querySelectorAll('.ui-pin').forEach((p) => p.classList.toggle('active', p.dataset.tour === step));
    document.querySelectorAll('.tour-item').forEach((item) => item.classList.toggle('active', item.dataset.tour === step));
  }

  document.querySelectorAll('.ui-pin, .tour-item').forEach((el) => {
    el.addEventListener('click', () => setTourStep(el.dataset.tour));
  });

  // =========================================================================
  // CONTROLS: Buttons, Keyboard, Touch Swipe, Fullscreen, Notes, Grid
  // =========================================================================
  function toggleOverview(force) {
    const show = typeof force === 'boolean' ? force : !overviewModal.classList.contains('open');
    overviewModal.classList.toggle('open', show);
    overviewModal.setAttribute('aria-hidden', String(!show));
  }

  function toggleNotes(force) {
    const show = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('open');
    notesDrawer.classList.toggle('open', show);
    notesDrawer.setAttribute('aria-hidden', String(!show));
    document.getElementById('btn-notes')?.classList.toggle('active-toggle', show);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.getElementById('btn-prev')?.addEventListener('click', () => goToSlide(current - 1));
  document.getElementById('btn-next')?.addEventListener('click', () => goToSlide(current + 1));
  document.getElementById('btn-grid')?.addEventListener('click', () => toggleOverview());
  document.getElementById('close-overview')?.addEventListener('click', () => toggleOverview(false));
  document.getElementById('btn-notes')?.addEventListener('click', () => toggleNotes());
  document.getElementById('close-notes')?.addEventListener('click', () => toggleNotes(false));
  document.getElementById('btn-fs')?.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      goToSlide(current + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(current - 1);
    } else if (e.key === 'Home') {
      goToSlide(0);
    } else if (e.key === 'End') {
      goToSlide(totalSlides - 1);
    } else if (e.key.toLowerCase() === 'g') {
      toggleOverview();
    } else if (e.key.toLowerCase() === 'n') {
      toggleNotes();
    } else if (e.key.toLowerCase() === 'f') {
      toggleFullscreen();
    } else if (e.key === '+' || e.key === '=') {
      adjustScale(0.05);
    } else if (e.key === '-' || e.key === '_') {
      adjustScale(-0.05);
    } else if (e.key === '0') {
      setScale(1);
    } else if (e.key === 'Escape') {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      toggleOverview(false);
      toggleNotes(false);
    }
  });

  // Live Presenter UI Scale Fine-Tuning (+ / - / 0) on top of Auto Fluid Viewport Scaling
  let uiScale = 1;
  const scaleToast = document.createElement('div');
  scaleToast.className = 'scale-toast';
  document.body.appendChild(scaleToast);
  let toastTimer = null;

  function setScale(val) {
    uiScale = Math.max(0.75, Math.min(1.4, Math.round(val * 100) / 100));
    document.documentElement.style.setProperty('--ui-scale', String(uiScale));
    scaleToast.textContent = `SCALE · ${Math.round(uiScale * 100)}% (0 to reset)`;
    scaleToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => scaleToast.classList.remove('show'), 1400);
  }

  function adjustScale(delta) {
    setScale(uiScale + delta);
  }

  // Touch swipe support
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) goToSlide(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // =========================================================================
  // LIVING AMBIENT PARTICLE CANVAS (Shifts Mood: Heat -> Data -> Cool Breeze)
  // =========================================================================
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  const particles = [];
  const PARTICLE_COUNT = 54;

  const moodPalettes = {
    heat: ['#ff2e54', '#ff5e3a', '#ffb800', '#ffd447'],
    data: ['#00d8ff', '#00f0a8', '#8b5cf6', '#38bdf8'],
    canopy: ['#00f0a8', '#10b981', '#00d8ff', '#ffd447'],
    trust: ['#00f0a8', '#ffd447', '#00d8ff', '#ffffff'],
    spectrum: ['#00f0a8', '#00d8ff', '#ffd447', '#ff5e3a', '#ff2e54']
  };

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: 1.5 + Math.random() * 2.6,
      colorIdx: i % 5
    });
  }

  function renderParticles() {
    ctx.clearRect(0, 0, W, H);
    const mood = document.body.dataset.mood || 'spectrum';
    const colors = moodPalettes[mood] || moodPalettes.spectrum;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      // Physics subtly reflect mission mood: heat rises, canopy breezes right, data floats
      if (mood === 'heat') {
        p.y -= 0.45 + p.r * 0.12;
        p.x += Math.sin(p.y * 0.015) * 0.35;
      } else if (mood === 'canopy') {
        p.x += 0.55 + p.r * 0.12;
        p.y += Math.sin(p.x * 0.012) * 0.3;
      } else {
        p.x += p.vx;
        p.y += p.vy;
      }

      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      const col = colors[p.colorIdx % colors.length];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.fill();

      // Connect close geospatial nodes on data/spectrum slides
      if (mood === 'data' || mood === 'spectrum') {
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = col;
            ctx.globalAlpha = (1 - dist / 115) * 0.16;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(renderParticles);
  }
  renderParticles();

  // Initialize from URL hash if present
  const hashMatch = location.hash.match(/#slide-(\d+)/);
  const startSlide = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
  goToSlide(startSlide);
})();
