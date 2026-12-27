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

  // Slide metadata for Overview Grid (8-Slide Visual Demo-First Master Deck)
  const slideSummaries = [
    { num: '01', title: 'NASEEM · Make Cairo Cooler', tag: '15M / yr Plan', accent: '#00f0a8' },
    { num: '02', title: 'Meet Our Team', tag: '5 Builders · T2-07', accent: '#ff5e3a' },
    { num: '03', title: 'Crisis & National Mandate', tag: '0.74 m² · 500 m³', accent: '#ff2e54' },
    { num: '04', title: 'Data & PostGIS + H3 Engine', tag: '8 Yrs · Zero Drift', accent: '#00d8ff' },
    { num: '05', title: 'AI, Optimizer & 6/6 Trust', tag: 'Zero Hallucinated Math', accent: '#ffd447' },
    { num: '06', title: 'Live Production Demo', tag: 'Main Event', accent: '#00f0a8' },
    { num: '07', title: 'All-Egypt National Grid', tag: '15M → 100M Trees', accent: '#00f0a8' },
    { num: '08', title: 'Q&A & Closing Vision', tag: 'NASEEM · نسيم', accent: '#00f0a8' },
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
    if (current === 0) onHeroSlideEnter();
    if (current === 2) animateCounters(activeSlide);
    if (current === 4) runAuditAnimation();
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
  // INTERACTIVE WIDGET 0: Slide 01 Actual Greater Cairo Map + Real Egyptian Trees
  // (Grounded in context/public-trees-list.json & context/soil-type.json)
  // =========================================================================
  const s1Canvas = document.getElementById('s1-cairo-canvas');
  const s1ThermalCanvas = document.getElementById('s1-thermal-canvas');
  const s1BasemapEl = document.getElementById('s1-basemap-img');
  const s1Slider = document.getElementById('s1-thermal-slider');
  const s1ScrubberFill = document.getElementById('s1-scrubber-fill');
  const s1LiveTemp = document.getElementById('s1-live-temp');
  const s1LiveTrees = document.getElementById('s1-live-trees');
  const s1HudState = document.getElementById('s1-hud-state');
  const s1HudDelta = document.getElementById('s1-hud-delta');
  const s1HudBadge = document.getElementById('s1-hud-badge');
  const s1HudPulse = document.getElementById('s1-hud-pulse');
  const s1ThermalDot = document.getElementById('s1-thermal-dot');
  const s1AutoBtn = document.getElementById('s1-auto-btn');
  const s1ReplayBtn = document.getElementById('s1-replay-btn');
  const s1HeroLogo = document.getElementById('s1-hero-logo');
  const s1MapShell = document.querySelector('.s1-map-shell');
  const s1FeedText = document.getElementById('s1-feed-text');
  const s1MonthLabel = document.getElementById('s1-month-label');
  const s1HudMonth = document.getElementById('s1-hud-month');
  const s1MonthsChart = document.getElementById('s1-months-chart');
  const s1TargetDec = document.getElementById('s1-target-dec');
  const s1TargetInc = document.getElementById('s1-target-inc');

  // Fallback Image object only used if #s1-basemap-img is absent from DOM
  const s1BasemapImg = s1BasemapEl || new Image();
  let s1BasemapReady = Boolean(s1BasemapEl && s1BasemapEl.complete && s1BasemapEl.naturalWidth > 0);
  if (s1BasemapEl) {
    s1BasemapEl.addEventListener('load', () => {
      s1BasemapReady = true;
      resizeS1Canvas();
    });
  } else {
    s1BasemapImg.onload = () => { s1BasemapReady = true; };
    s1BasemapImg.src = 'assets/cairo-dark-basemap.jpg';
  }

  // Minimal-zoom widescreen crop on 1024x1024 cairo-dark-basemap.jpg (keeps ~1:1 native pixel sharpness)
  const MAP_CROP = { sx: 0.02, sy: 0.12, sw: 0.98, sh: 0.85 };
  let s1MapRect = { x: 0, y: 0, w: 1, h: 1 };
  let s1LastDpr = 1;

  // Seasonal 12-Month Cairo Planting Distribution (sum = 150 units -> at 150K: Jan=5K, Feb=15K, Mar=18K, ..., Nov=22K, Dec=15K)
  // Models real Cairo seasonality: strong cool-season planting (Feb-Apr, Oct-Dec), reduced summer heat stress (Jun-Aug)
  const S1_MONTHS = [
    { key: 'JAN', short: 'J', weight: 5 },
    { key: 'FEB', short: 'F', weight: 15 },
    { key: 'MAR', short: 'M', weight: 18 },
    { key: 'APR', short: 'A', weight: 16 },
    { key: 'MAY', short: 'M', weight: 10 },
    { key: 'JUN', short: 'J', weight: 6 },
    { key: 'JUL', short: 'J', weight: 5 },
    { key: 'AUG', short: 'A', weight: 6 },
    { key: 'SEP', short: 'S', weight: 12 },
    { key: 'OCT', short: 'O', weight: 20 },
    { key: 'NOV', short: 'N', weight: 22 },
    { key: 'DEC', short: 'D', weight: 15 }
  ];
  const S1_TOTAL_WEIGHT = S1_MONTHS.reduce((acc, m) => acc + m.weight, 0); // 150
  const S1_MAX_WEIGHT = Math.max(...S1_MONTHS.map((m) => m.weight));
  const S1_CUMULATIVE = [];
  let runningW = 0;
  S1_MONTHS.forEach((m) => {
    runningW += m.weight;
    S1_CUMULATIVE.push(runningW / S1_TOTAL_WEIGHT);
  });

  const S1_TARGET_STEPS = [50000, 150000, 300000, 500000, 1000000, 2500000, 5000000, 10000000, 15000000];
  let s1AnnualTarget = 15000000;

  function formatTreesShort(n) {
    if (n >= 1000000) {
      const v = n / 1000000;
      return `${v >= 10 || Number.isInteger(v) ? v.toFixed(v % 1 === 0 ? 0 : 1) : v.toFixed(2).replace(/0$/, '')}M`;
    }
    if (n >= 1000) {
      const v = n / 1000;
      return `${v >= 100 || v % 1 === 0 ? Math.round(v) : v.toFixed(1)}K`;
    }
    return String(Math.round(n));
  }

  // Build interactive 12-month bar chart buttons
  const s1MonthCols = [];
  if (s1MonthsChart) {
    S1_MONTHS.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 's1-month-col';
      const pct = Math.round((m.weight / S1_MAX_WEIGHT) * 100);
      const col = getThermalRGB(idx / 11);
      btn.style.setProperty('--m-col', `rgb(${col[0]}, ${col[1]}, ${col[2]})`);
      btn.innerHTML = `
        <span class="s1-month-bar-wrap"><span class="s1-month-bar" style="height:${pct}%"></span></span>
        <span class="s1-month-tag">${m.short}</span>
      `;
      btn.addEventListener('click', () => {
        s1AutoPlay = false;
        s1AutoBtn?.classList.remove('active');
        s1Progress = (idx + 1) / 12;
        s1PlannedTrees.forEach((tr) => {
          tr.triggered = s1Progress >= tr.threshold;
        });
      });
      s1MonthsChart.appendChild(btn);
      s1MonthCols.push(btn);
    });
  }

  function refreshMonthTitles() {
    s1MonthCols.forEach((btn, idx) => {
      const m = S1_MONTHS[idx];
      const mCount = Math.round((m.weight / S1_TOTAL_WEIGHT) * s1AnnualTarget);
      btn.title = `${m.key}: +${mCount.toLocaleString()} trees (${Math.round((m.weight / S1_TOTAL_WEIGHT) * 100)}% of yearly plan)`;
    });
  }

  function setAnnualTarget(newTarget) {
    s1AnnualTarget = Math.max(15000, Math.min(30000000, newTarget));
    document.querySelectorAll('.s1-target-chip').forEach((chip) => {
      chip.classList.toggle('active', parseInt(chip.dataset.target, 10) === s1AnnualTarget);
    });
    refreshMonthTitles();
  }

  document.querySelectorAll('.s1-target-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      setAnnualTarget(parseInt(chip.dataset.target, 10));
    });
  });

  s1TargetDec?.addEventListener('click', () => {
    const prev = [...S1_TARGET_STEPS].reverse().find((v) => v < s1AnnualTarget);
    setAnnualTarget(prev || Math.max(15000, Math.round(s1AnnualTarget / 2)));
  });

  s1TargetInc?.addEventListener('click', () => {
    const next = S1_TARGET_STEPS.find((v) => v > s1AnnualTarget);
    setAnnualTarget(next || Math.min(30000000, Math.round(s1AnnualTarget * 1.5)));
  });

  refreshMonthTitles();

  // Real Egyptian Urban Tree Species (from context/public-trees-list.json)
  const REAL_SPECIES = {
    jacaranda: {
      id: 'jacaranda',
      en: 'Jacaranda',
      ar: 'جاكرندا',
      sci: 'J. mimosifolia',
      eff: 23.7,
      canopy: '18.3m',
      water: '15–24 m³/yr',
      style: 'jacaranda',
      trunk: '#94a3b8',
      dark: '#0c8e6b',
      mid: '#00e69d',
      accent: '#c4b5fd',
      canopyScale: 1.24
    },
    neem: {
      id: 'neem',
      en: 'Neem',
      ar: 'نيم',
      sci: 'Azadirachta indica',
      eff: 22.7,
      canopy: '12.0m',
      water: '8–14 m³/yr',
      style: 'dome',
      trunk: '#a7f3d0',
      dark: '#087f5b',
      mid: '#12d88f',
      accent: '#99f6e4',
      canopyScale: 1.06
    },
    tecoma: {
      id: 'tecoma',
      en: 'Tecoma',
      ar: 'تيكوما',
      sci: 'Tecoma stans',
      eff: 22.5,
      canopy: '9.1m',
      water: '7–12 m³/yr',
      style: 'tecoma',
      trunk: '#cbd5e1',
      dark: '#0b9365',
      mid: '#16e595',
      accent: '#ffd447',
      canopyScale: 0.95
    },
    poinciana: {
      id: 'poinciana',
      en: 'Royal Poinciana',
      ar: 'بونسيانا',
      sci: 'Delonix regia',
      eff: 20.8,
      canopy: '18.3m',
      water: '16–26 m³/yr',
      style: 'umbrella',
      trunk: '#cbd5e1',
      dark: '#0a8a62',
      mid: '#00ec9e',
      accent: '#ff7b54',
      canopyScale: 1.28
    },
    lebbek: {
      id: 'lebbek',
      en: 'Lebbek',
      ar: 'لبخ',
      sci: 'Albizia lebbeck',
      eff: 20.9,
      canopy: '15.0m',
      water: '12–20 m³/yr',
      style: 'umbrella',
      trunk: '#a7f3d0',
      dark: '#0d9468',
      mid: '#22f0a8',
      accent: '#d9f99d',
      canopyScale: 1.16
    },
    acacia: {
      id: 'acacia',
      en: 'Acacia',
      ar: 'سنط',
      sci: 'Acacia nilotica',
      eff: 13.6,
      canopy: '10.0m',
      water: '7–14 m³/yr',
      style: 'acacia',
      trunk: '#cbd5e1',
      dark: '#0c7c59',
      mid: '#19cf8b',
      accent: '#fde68a',
      canopyScale: 1.02
    },
    sycamore: {
      id: 'sycamore',
      en: 'Sycamore Fig',
      ar: 'جميز مصري',
      sci: 'Ficus sycomorus',
      eff: 13.6,
      canopy: '20.0m',
      water: '22–38 m³/yr',
      style: 'dome',
      trunk: '#a7f3d0',
      dark: '#06704e',
      mid: '#0ee096',
      accent: '#a7f3d0',
      canopyScale: 1.32
    }
  };

  let s1SelectedSpecies = 'auto';
  let s1Progress = 0; // 0 = red urban heat, 1 = cooled green canopy
  let s1AutoPlay = true;
  let s1Phase = 'hold_hot'; // hold_hot -> planting -> hold_cool -> reset_glide
  let s1PhaseElapsed = 0;
  let s1GustBoost = 0;
  let s1HeroGustTimer = null;
  let s1LastFrameTime = performance.now();
  let s1CanvasW = 0;
  let s1CanvasH = 0;
  let s1LastFeedKey = '';

  // Coordinates registered directly to assets/cairo-dark-basemap.jpg (0..1 on full 1024x1024 image)
  // Paired with REAL soil profiles (context/soil-type.json) & REAL matched trees (context/public-trees-list.json)
  const s1Districts = [
    { name: 'Al Matariyya', imgX: 0.895, imgY: 0.345, r: 0.088, baseTemp: 50.2, priority: 0.03, soil: 'Alluvial Silty Clay', species: 'jacaranda', label: true, lx: -0.02, ly: -0.048 },
    { name: 'Ain Shams', imgX: 0.945, imgY: 0.375, r: 0.075, baseTemp: 49.5, priority: 0.19, soil: 'Silty Sand & Alluvium', species: 'lebbek' },
    { name: 'Shubra', imgX: 0.785, imgY: 0.395, r: 0.078, baseTemp: 49.2, priority: 0.16, soil: 'Nile Floodplain Clay', species: 'poinciana' },
    { name: 'Hadaiq Al-Qubba', imgX: 0.845, imgY: 0.43, r: 0.078, baseTemp: 49.5, priority: 0.12, soil: 'Alluvial Terrace Sand', species: 'lebbek' },
    { name: 'Heliopolis', imgX: 0.915, imgY: 0.455, r: 0.075, baseTemp: 48.2, priority: 0.36, soil: 'Pleistocene Gravelly Sand', species: 'neem' },
    { name: 'Nasr City', imgX: 0.935, imgY: 0.545, r: 0.095, baseTemp: 49.4, priority: 0.25, soil: 'Calcareous Sandy Clay', species: 'neem', label: true, lx: -0.055, ly: -0.05 },
    { name: 'Downtown Cairo', imgX: 0.77, imgY: 0.495, r: 0.068, baseTemp: 47.6, priority: 0.38, soil: 'Holocene Nile Alluvium', species: 'sycamore' },
    { name: 'Manshiyat Nasser', imgX: 0.855, imgY: 0.565, r: 0.078, baseTemp: 49.7, priority: 0.22, soil: 'Mokattam Limestone', species: 'acacia' },
    { name: 'El Basatin', imgX: 0.835, imgY: 0.655, r: 0.076, baseTemp: 49.1, priority: 0.31, soil: 'Alluvial-Limestone Edge', species: 'tecoma' },
    { name: 'Maadi', imgX: 0.82, imgY: 0.745, r: 0.078, baseTemp: 43.8, priority: 0.62, soil: 'Nile Clay / Maadi Fm.', species: 'sycamore', label: true, lx: -0.07, ly: 0.0 },
    { name: 'Helwan', imgX: 0.86, imgY: 0.845, r: 0.082, baseTemp: 49.9, priority: 0.34, soil: 'Eocene Limestone / Clay', species: 'neem' },
    { name: '15th of May', imgX: 0.94, imgY: 0.85, r: 0.075, baseTemp: 49.5, priority: 0.48, soil: 'Calcareous Wadi Gravel', species: 'acacia' },
    { name: 'Al Tibbin', imgX: 0.865, imgY: 0.925, r: 0.082, baseTemp: 50.8, priority: 0.26, soil: 'Calcareous Desert Fringe', species: 'acacia', label: true, lx: -0.08, ly: -0.035 },
    // West Bank — Giza & Satellite Cities
    { name: 'Imbaba', imgX: 0.69, imgY: 0.435, r: 0.088, baseTemp: 49.8, priority: 0.06, soil: 'Holocene Nile Alluvium', species: 'poinciana', label: true, lx: -0.055, ly: -0.048 },
    { name: 'Bulaq Al-Dakrur', imgX: 0.665, imgY: 0.545, r: 0.088, baseTemp: 49.7, priority: 0.09, soil: 'Alluvial Silty Clay', species: 'tecoma', label: true, lx: -0.08, ly: -0.042 },
    { name: 'Giza / Dokki', imgX: 0.715, imgY: 0.59, r: 0.074, baseTemp: 48.6, priority: 0.42, soil: 'Nile Floodplain Loam', species: 'jacaranda' },
    { name: 'South Giza', imgX: 0.755, imgY: 0.74, r: 0.076, baseTemp: 46.6, priority: 0.56, soil: 'Nile Valley Alluvium', species: 'lebbek' },
    { name: 'North Giza', imgX: 0.585, imgY: 0.345, r: 0.085, baseTemp: 45.8, priority: 0.52, soil: 'Delta Alluvial Clay', species: 'jacaranda' },
    { name: 'Sheikh Zayed', imgX: 0.38, imgY: 0.495, r: 0.084, baseTemp: 48.8, priority: 0.30, soil: 'Desert Calcareous Sand', species: 'neem' },
    { name: '6th of October', imgX: 0.325, imgY: 0.625, r: 0.095, baseTemp: 49.6, priority: 0.28, soil: 'Calcareous Desert Sand', species: 'neem', label: true, lx: -0.01, ly: -0.06 },
    { name: 'October Industrial', imgX: 0.255, imgY: 0.705, r: 0.08, baseTemp: 50.3, priority: 0.35, soil: 'Arid Desert Gravel', species: 'acacia' }
  ];

  // Deterministic planned real Egyptian trees across each district
  const s1PlannedTrees = [];
  s1Districts.forEach((d, di) => {
    const count = d.baseTemp >= 49.2 ? 4 : 2;
    for (let k = 0; k < count; k++) {
      const ang = (di * 2.1 + k * 2.25) % (Math.PI * 2);
      const dist = (0.14 + ((di * 7 + k * 11) % 9) * 0.028) * d.r * 0.82;
      s1PlannedTrees.push({
        imgX: d.imgX + Math.cos(ang) * dist,
        imgY: d.imgY + Math.sin(ang) * dist,
        district: d,
        speciesId: d.species,
        threshold: Math.min(0.95, Math.max(0.03, d.priority * 0.78 + k * 0.055)),
        scale: 0.88 + ((di + k) % 3) * 0.12,
        swayOffset: di * 0.7 + k * 1.4,
        triggered: false
      });
    }
  });

  // User-planted real trees & expanding cool shockwaves (stored in image-normalized coords!)
  const s1UserTrees = [];
  const s1Ripples = [];
  const s1Breezes = Array.from({ length: 13 }, (_, i) => ({
    x: Math.random(),
    y: 0.10 + (i / 13) * 0.78 + (Math.random() - 0.5) * 0.04,
    len: 0.11 + Math.random() * 0.11,
    speed: 0.095 + Math.random() * 0.075,
    amp: 0.008 + Math.random() * 0.011,
    phase: Math.random() * Math.PI * 2
  }));

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  // Convert full basemap image coords (0..1) <-> visible canvas pixels
  function imgToCanvas(ix, iy) {
    const relX = (ix - MAP_CROP.sx) / MAP_CROP.sw;
    const relY = (iy - MAP_CROP.sy) / MAP_CROP.sh;
    return [s1MapRect.x + relX * s1MapRect.w, s1MapRect.y + relY * s1MapRect.h];
  }

  function canvasToImg(cx, cy) {
    const relX = (cx - s1MapRect.x) / s1MapRect.w;
    const relY = (cy - s1MapRect.y) / s1MapRect.h;
    return [MAP_CROP.sx + relX * MAP_CROP.sw, MAP_CROP.sy + relY * MAP_CROP.sh];
  }

  function syncBasemapTransform() {
    if (!s1BasemapEl || s1MapRect.w < 10 || s1MapRect.h < 10) return;
    const fullW = s1MapRect.w / MAP_CROP.sw;
    const fullH = s1MapRect.h / MAP_CROP.sh;
    const fullX = s1MapRect.x - MAP_CROP.sx * fullW;
    const fullY = s1MapRect.y - MAP_CROP.sy * fullH;
    s1BasemapEl.style.width = `${fullW.toFixed(2)}px`;
    s1BasemapEl.style.height = `${fullH.toFixed(2)}px`;
    s1BasemapEl.style.transform = `translate3d(${fullX.toFixed(2)}px, ${fullY.toFixed(2)}px, 0)`;
  }

  function computeMapRect(w, h) {
    const cropAspect = MAP_CROP.sw / MAP_CROP.sh;
    const viewAspect = w / h;
    let dw, dh, dx, dy;
    if (viewAspect > cropAspect) {
      dw = w;
      dh = w / cropAspect;
      dx = 0;
      dy = (h - dh) * 0.56;
    } else {
      dh = h;
      dw = h * cropAspect;
      dx = (w - dw) * 0.72;
      dy = 0;
    }
    s1MapRect = { x: dx, y: dy, w: dw, h: dh };
    syncBasemapTransform();
  }

  // Rich Red -> Coral -> Amber -> Emerald -> Mint thermal color ramp
  function getThermalRGB(cool) {
    const c = clamp01(cool);
    const stops = [
      { t: 0.00, r: 255, g: 34, b: 68 },   // Extreme Crimson Heat
      { t: 0.34, r: 255, g: 102, b: 42 },  // Molten Coral
      { t: 0.60, r: 248, g: 192, b: 20 },  // Solar Amber Transition
      { t: 0.82, r: 16, g: 198, b: 136 },  // Botanical Emerald
      { t: 1.00, r: 0, g: 240, b: 168 }    // Cool Canopy Mint
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (c >= a.t && c <= b.t) {
        const f = (c - a.t) / (b.t - a.t);
        return [
          Math.round(lerp(a.r, b.r, f)),
          Math.round(lerp(a.g, b.g, f)),
          Math.round(lerp(a.b, b.b, f))
        ];
      }
    }
    return [0, 240, 168];
  }

  function rgbStr(rgb, alpha = 1) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }

  function updatePlantFeed(sp, districtName, soilName, manual = false) {
    if (!s1FeedText || !sp) return;
    const key = `${sp.id}:${districtName}:${manual}`;
    if (!manual && key === s1LastFeedKey) return;
    s1LastFeedKey = key;
    const prefix = manual ? 'Planted' : 'Planting';
    s1FeedText.innerHTML = `${prefix} <strong>${sp.en}</strong> (<span class="s1-feed-ar">${sp.ar}</span>) · ${districtName} · <span class="s1-feed-soil">${soilName}</span> · ${sp.eff} m²/10m³`;
  }

  function findNearestDistrict(ix, iy) {
    let best = s1Districts[0];
    let bestD = Infinity;
    for (let i = 0; i < s1Districts.length; i++) {
      const d = s1Districts[i];
      const dist = Math.hypot(ix - d.imgX, iy - d.imgY);
      if (dist < bestD) {
        bestD = dist;
        best = d;
      }
    }
    return best;
  }

  function resizeS1Canvas() {
    if (!s1Canvas) return;
    // Use un-transformed layout clientWidth/clientHeight so .slide scale(0.975) transitions NEVER bake blur into canvas buffers
    const w = s1MapShell ? s1MapShell.clientWidth : s1Canvas.clientWidth;
    const h = s1MapShell ? s1MapShell.clientHeight : s1Canvas.clientHeight;
    if (w < 10 || h < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);

    s1CanvasW = w;
    s1CanvasH = h;
    s1LastDpr = dpr;

    if (s1Canvas.width !== targetW || s1Canvas.height !== targetH) {
      s1Canvas.width = targetW;
      s1Canvas.height = targetH;
    }
    const s1Ctx = s1Canvas.getContext('2d');
    s1Ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s1Ctx.imageSmoothingEnabled = true;
    s1Ctx.imageSmoothingQuality = 'high';

    if (s1ThermalCanvas) {
      const tDpr = Math.min(dpr, 2);
      const tW = Math.round(w * tDpr);
      const tH = Math.round(h * tDpr);
      if (s1ThermalCanvas.width !== tW || s1ThermalCanvas.height !== tH) {
        s1ThermalCanvas.width = tW;
        s1ThermalCanvas.height = tH;
      }
      const tCtx = s1ThermalCanvas.getContext('2d');
      tCtx.setTransform(tDpr, 0, 0, tDpr, 0, 0);
    }

    computeMapRect(s1CanvasW, s1CanvasH);
  }

  window.addEventListener('resize', resizeS1Canvas);
  document.addEventListener('fullscreenchange', () => requestAnimationFrame(resizeS1Canvas));
  if (typeof ResizeObserver !== 'undefined' && s1MapShell) {
    const s1RO = new ResizeObserver(() => resizeS1Canvas());
    s1RO.observe(s1MapShell);
  }

  function spawnCoolingRipple(imgX, imgY, maxR = 62, strong = false) {
    s1Ripples.push({
      imgX,
      imgY,
      r: 4,
      maxR,
      alpha: strong ? 0.92 : 0.65,
      speed: strong ? 1.65 : 1.15
    });
  }

  function syncS1UI(effectiveCool) {
    const c = clamp01(effectiveCool);
    const col = getThermalRGB(c);
    const colCss = rgbStr(col, 1);

    if (s1Slider) s1Slider.value = String(Math.round(s1Progress * 1000) / 10);
    if (s1ScrubberFill) s1ScrubberFill.style.width = `${s1Progress * 100}%`;

    // Active month in the 12-month yearly schedule (JAN .. DEC)
    const monthFloat = clamp01(s1Progress) * 12;
    const monthIdx = Math.min(11, Math.floor(monthFloat * 0.9999));
    const prevCum = monthIdx === 0 ? 0 : S1_CUMULATIVE[monthIdx - 1];
    const nextCum = S1_CUMULATIVE[monthIdx];
    const inMonthFrac = s1Progress <= 0 ? 0 : clamp01(monthFloat - monthIdx);
    const ytdShare = s1Progress >= 0.999 ? 1 : lerp(prevCum, nextCum, inMonthFrac);

    const activeM = S1_MONTHS[monthIdx];
    const monthAdd = Math.round((activeM.weight / S1_TOTAL_WEIGHT) * s1AnnualTarget);
    const userBonus = s1UserTrees.length * Math.max(500, Math.round(s1AnnualTarget * 0.008));
    const totalTrees = Math.round(ytdShare * s1AnnualTarget) + userBonus;

    // Cooling scales logarithmically with annual tree scale (diminishing canopy returns!)
    const scaleBoost = clamp01(Math.log10(Math.max(50000, s1AnnualTarget) / 50000) / 2.5);
    const maxCooling = lerp(5.8, 8.4, scaleBoost);
    const peakTemp = lerp(50.8, 50.8 - maxCooling, c);
    const deltaTemp = peakTemp - 50.8;

    if (s1MonthLabel) {
      s1MonthLabel.textContent = `${activeM.key} PLAN · +${formatTreesShort(monthAdd)}`;
    }
    if (s1HudMonth) {
      s1HudMonth.textContent = `${activeM.key} (+${formatTreesShort(monthAdd)})`;
    }
    if (s1LiveTemp) {
      s1LiveTemp.textContent = `${peakTemp.toFixed(1)}°C`;
      s1LiveTemp.style.color = colCss;
    }
    if (s1LiveTrees) {
      s1LiveTrees.innerHTML = `${formatTreesShort(totalTrees)} <span class="s1-metric-denom">/ ${formatTreesShort(s1AnnualTarget)}</span>`;
    }
    s1MonthCols.forEach((btn, idx) => {
      const done = s1Progress > 0 && idx < monthIdx;
      const isCur = s1Progress > 0 && idx === monthIdx;
      btn.classList.toggle('done', done);
      btn.classList.toggle('current', isCur);
    });
    if (s1ThermalDot) {
      s1ThermalDot.style.background = colCss;
      s1ThermalDot.style.boxShadow = `0 0 12px ${colCss}`;
    }
    if (s1HudPulse) {
      s1HudPulse.style.background = colCss;
      s1HudPulse.style.boxShadow = `0 0 10px ${colCss}`;
    }
    if (s1HudDelta) {
      s1HudDelta.textContent = `${deltaTemp < -0.05 ? deltaTemp.toFixed(1) : '0.0'}°C`;
      s1HudDelta.style.color = c > 0.45 ? '#7efce8' : '#ffb4be';
    }
    if (s1HudState) {
      if (c < 0.22) {
        s1HudState.textContent = 'EXTREME HEAT';
        s1HudState.style.color = '#ff7b8e';
      } else if (c < 0.72) {
        s1HudState.textContent = 'PLANTING WAVE';
        s1HudState.style.color = '#ffd447';
      } else {
        s1HudState.textContent = 'COOLED CANOPY';
        s1HudState.style.color = '#00f0a8';
      }
    }
    if (s1HudBadge) {
      s1HudBadge.style.borderColor = rgbStr(col, 0.52);
    }
    if (s1MapShell) {
      s1MapShell.classList.toggle('is-cooled', c >= 0.55);
    }
  }

  function triggerHeroLogoGust() {
    if (!s1HeroLogo) return;
    s1HeroLogo.classList.remove('gust');
    void s1HeroLogo.offsetWidth;
    s1HeroLogo.classList.add('gust');
    clearTimeout(s1HeroGustTimer);
    s1HeroGustTimer = setTimeout(() => s1HeroLogo.classList.remove('gust'), 950);

    // Send a cool wind surge across Greater Cairo and boost planting wave
    s1GustBoost = 1;
    if (s1Progress < 0.85) {
      s1Progress = Math.min(1, s1Progress + 0.18);
      s1Phase = 'planting';
    }
    spawnCoolingRipple(0.895, 0.345, 76, true); // Al Matariyya
    spawnCoolingRipple(0.69, 0.435, 76, true);  // Imbaba
    spawnCoolingRipple(0.665, 0.545, 72, true); // Bulaq Al-Dakrur
  }

  s1HeroLogo?.addEventListener('click', triggerHeroLogoGust);

  // Species selector pill buttons
  document.querySelectorAll('.s1-sp-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.s1-sp-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      s1SelectedSpecies = btn.dataset.species || 'auto';
      if (s1SelectedSpecies === 'auto') {
        if (s1FeedText) s1FeedText.textContent = 'Auto mode: matching each district’s real Cairo soil to optimal Egyptian trees';
      } else {
        const sp = REAL_SPECIES[s1SelectedSpecies];
        if (sp && s1FeedText) {
          s1FeedText.innerHTML = `Selected <strong>${sp.en}</strong> (<span class="s1-feed-ar">${sp.ar}</span> · ${sp.sci}) — click Cairo to plant · ${sp.eff} m²/10m³`;
        }
      }
    });
  });

  s1Slider?.addEventListener('input', (e) => {
    s1AutoPlay = false;
    s1AutoBtn?.classList.remove('active');
    s1Progress = clamp01(parseFloat(e.target.value) / 100);
    s1PlannedTrees.forEach((tr) => {
      tr.triggered = s1Progress >= tr.threshold;
    });
  });

  s1AutoBtn?.addEventListener('click', () => {
    s1AutoPlay = !s1AutoPlay;
    s1AutoBtn.classList.toggle('active', s1AutoPlay);
    if (s1AutoPlay) {
      s1Phase = s1Progress >= 0.98 ? 'hold_cool' : 'planting';
      s1PhaseElapsed = 0;
    }
  });

  s1ReplayBtn?.addEventListener('click', () => {
    s1UserTrees.length = 0;
    s1Ripples.length = 0;
    s1Progress = 0;
    s1Phase = 'hold_hot';
    s1PhaseElapsed = 0.45;
    s1AutoPlay = true;
    s1LastFeedKey = '';
    s1AutoBtn?.classList.add('active');
    s1PlannedTrees.forEach((tr) => { tr.triggered = false; });
    if (s1FeedText) s1FeedText.textContent = 'Replaying Greater Cairo soil-matched planting wave…';
  });

  s1Canvas?.addEventListener('click', (e) => {
    const rect = s1Canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const cx = (e.clientX - rect.left) * (s1CanvasW / rect.width);
    const cy = (e.clientY - rect.top) * (s1CanvasH / rect.height);
    const [ix, iy] = canvasToImg(cx, cy);
    const nearest = findNearestDistrict(ix, iy);
    const spId = s1SelectedSpecies === 'auto' ? nearest.species : s1SelectedSpecies;
    const sp = REAL_SPECIES[spId] || REAL_SPECIES.neem;
    const now = performance.now();

    // Plant a living 3-tree cluster of the real Egyptian tree species
    const offsets = [[0, 0], [-0.018, 0.012], [0.017, -0.011]];
    offsets.forEach(([ox, oy], idx) => {
      s1UserTrees.push({
        imgX: clamp01(ix + ox),
        imgY: clamp01(iy + oy),
        speciesId: sp.id,
        bornAt: now + idx * 70,
        scale: idx === 0 ? 1.2 : 0.92
      });
    });
    spawnCoolingRipple(ix, iy, 84, true);
    setTimeout(() => spawnCoolingRipple(ix, iy, 54, false), 140);
    s1GustBoost = Math.max(s1GustBoost, 0.55);
    updatePlantFeed(sp, nearest.name, nearest.soil, true);
  });

  function onHeroSlideEnter() {
    resizeS1Canvas();
    requestAnimationFrame(resizeS1Canvas);
    s1LastFrameTime = performance.now();
  }

  // Botanically Distinct Real Egyptian Tree Renderer
  function drawRealEgyptianTree(c, x, y, baseSize, sp, sway, alpha) {
    const size = baseSize * (sp.canopyScale || 1);
    if (size <= 0.4 || alpha <= 0.02) return;
    c.save();
    c.translate(x, y);
    c.globalAlpha = alpha;

    // Soft emerald cooling halo under canopy
    const halo = c.createRadialGradient(0, -size * 0.28, 0, 0, -size * 0.28, size * 2.2);
    halo.addColorStop(0, 'rgba(0, 240, 168, 0.46)');
    halo.addColorStop(0.55, 'rgba(16, 185, 129, 0.14)');
    halo.addColorStop(1, 'rgba(0, 240, 168, 0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(0, -size * 0.28, size * 2.2, 0, Math.PI * 2);
    c.fill();

    // Ground shade shadow
    c.fillStyle = 'rgba(2, 12, 16, 0.65)';
    c.beginPath();
    c.ellipse(0, size * 0.44, size * 0.72, size * 0.24, 0, 0, Math.PI * 2);
    c.fill();

    // Trunk & branches
    c.strokeStyle = sp.trunk || '#cbd5e1';
    c.lineWidth = Math.max(1.3, size * 0.17);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, size * 0.42);
    c.lineTo(sway * 0.35, -size * 0.16);
    c.stroke();

    const sx = sway * 0.6;

    if (sp.style === 'umbrella' || sp.style === 'acacia') {
      // Wide spreading flat-umbrella canopy (Royal Poinciana / Lebbek / Acacia)
      const wMul = sp.style === 'umbrella' ? 1.12 : 1.0;
      c.fillStyle = sp.dark;
      c.beginPath();
      c.ellipse(sx, -size * 0.36, size * wMul, size * 0.48, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.mid;
      c.beginPath();
      c.ellipse(sx - size * 0.26, -size * 0.48, size * 0.62, size * 0.34, -0.1, 0, Math.PI * 2);
      c.ellipse(sx + size * 0.28, -size * 0.44, size * 0.56, size * 0.31, 0.1, 0, Math.PI * 2);
      c.fill();

      // Iconic subtle blossom accents (Poinciana flame tips / Acacia golden puffs)
      c.fillStyle = sp.accent;
      c.beginPath();
      c.arc(sx - size * 0.34, -size * 0.56, size * 0.16, 0, Math.PI * 2);
      c.arc(sx + size * 0.28, -size * 0.52, size * 0.14, 0, Math.PI * 2);
      c.arc(sx + size * 0.02, -size * 0.64, size * 0.13, 0, Math.PI * 2);
      c.fill();
    } else if (sp.style === 'jacaranda') {
      // Feathery multi-lobed emerald canopy with lavender Jacaranda blossoms
      c.fillStyle = sp.dark;
      c.beginPath();
      c.arc(sx - size * 0.32, -size * 0.3, size * 0.54, 0, Math.PI * 2);
      c.arc(sx + size * 0.32, -size * 0.3, size * 0.52, 0, Math.PI * 2);
      c.arc(sx, -size * 0.58, size * 0.58, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.mid;
      c.beginPath();
      c.arc(sx - size * 0.2, -size * 0.44, size * 0.44, 0, Math.PI * 2);
      c.arc(sx + size * 0.22, -size * 0.46, size * 0.4, 0, Math.PI * 2);
      c.fill();

      // Lavender-violet Jacaranda flower clusters
      c.fillStyle = sp.accent;
      c.beginPath();
      c.arc(sx - size * 0.26, -size * 0.62, size * 0.2, 0, Math.PI * 2);
      c.arc(sx + size * 0.22, -size * 0.58, size * 0.18, 0, Math.PI * 2);
      c.arc(sx + size * 0.0, -size * 0.78, size * 0.17, 0, Math.PI * 2);
      c.fill();
    } else if (sp.style === 'tecoma') {
      // Compact vibrant green street crown dotted with golden Yellow Bells
      c.fillStyle = sp.dark;
      c.beginPath();
      c.arc(sx, -size * 0.34, size * 0.72, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.mid;
      c.beginPath();
      c.arc(sx - size * 0.18, -size * 0.48, size * 0.48, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.accent;
      c.beginPath();
      c.arc(sx - size * 0.24, -size * 0.56, size * 0.16, 0, Math.PI * 2);
      c.arc(sx + size * 0.22, -size * 0.42, size * 0.15, 0, Math.PI * 2);
      c.arc(sx + size * 0.04, -size * 0.68, size * 0.14, 0, Math.PI * 2);
      c.fill();
    } else {
      // Lush dense rounded dome (Neem / Egyptian Sycamore Fig)
      c.fillStyle = sp.dark;
      c.beginPath();
      c.arc(sx - size * 0.28, -size * 0.28, size * 0.52, 0, Math.PI * 2);
      c.arc(sx + size * 0.28, -size * 0.28, size * 0.52, 0, Math.PI * 2);
      c.arc(sx, -size * 0.56, size * 0.6, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.mid;
      c.beginPath();
      c.arc(sx - size * 0.16, -size * 0.5, size * 0.46, 0, Math.PI * 2);
      c.arc(sx + size * 0.18, -size * 0.44, size * 0.4, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = sp.accent;
      c.beginPath();
      c.arc(sx - size * 0.2, -size * 0.68, size * 0.22, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  function renderS1CairoMap(now) {
    requestAnimationFrame(renderS1CairoMap);
    if (!s1Canvas || current !== 0) {
      s1LastFrameTime = now;
      return;
    }

    const curW = s1MapShell ? s1MapShell.clientWidth : s1Canvas.clientWidth;
    const curH = s1MapShell ? s1MapShell.clientHeight : s1Canvas.clientHeight;
    const curDpr = Math.min(window.devicePixelRatio || 1, 3);
    if (curW !== s1CanvasW || curH !== s1CanvasH || curDpr !== s1LastDpr) {
      resizeS1Canvas();
    }

    const w = s1CanvasW;
    const h = s1CanvasH;
    if (w < 10 || h < 10) return;

    const dt = Math.min(0.05, (now - s1LastFrameTime) / 1000);
    s1LastFrameTime = now;
    s1GustBoost = Math.max(0, s1GustBoost - dt * 1.15);

    // Autonomous smooth Red -> Green transformation loop
    if (s1AutoPlay) {
      s1PhaseElapsed += dt;
      if (s1Phase === 'hold_hot') {
        s1Progress = 0;
        if (s1PhaseElapsed > 1.15) {
          s1Phase = 'planting';
          s1PhaseElapsed = 0;
        }
      } else if (s1Phase === 'planting') {
        s1Progress = clamp01(s1Progress + dt * 0.13);
        if (s1Progress >= 1) {
          s1Phase = 'hold_cool';
          s1PhaseElapsed = 0;
        }
      } else if (s1Phase === 'hold_cool') {
        s1Progress = 1;
        if (s1PhaseElapsed > 4.0) {
          s1Phase = 'reset_glide';
          s1PhaseElapsed = 0;
        }
      } else if (s1Phase === 'reset_glide') {
        s1Progress = clamp01(s1Progress - dt * 0.72);
        if (s1Progress <= 0) {
          s1Phase = 'hold_hot';
          s1PhaseElapsed = 0;
          s1LastFeedKey = '';
          s1PlannedTrees.forEach((tr) => { tr.triggered = false; });
        }
      }
    }

    const c = s1Canvas.getContext('2d');
    c.clearRect(0, 0, w, h);

    // 1. Native <img id="s1-basemap-img"> renders Greater Cairo basemap underneath at full browser sharpness.
    // Fallback drawImage only runs if the DOM <img> is absent.
    if (!s1BasemapEl && s1BasemapReady) {
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(
        s1BasemapImg,
        MAP_CROP.sx * s1BasemapImg.naturalWidth,
        MAP_CROP.sy * s1BasemapImg.naturalHeight,
        MAP_CROP.sw * s1BasemapImg.naturalWidth,
        MAP_CROP.sh * s1BasemapImg.naturalHeight,
        s1MapRect.x,
        s1MapRect.y,
        s1MapRect.w,
        s1MapRect.h
      );
      c.restore();
    }

    // Compute per-district cooling progress (global wave + user-planted proximity)
    let totalCoolAccum = 0;
    const districtStates = s1Districts.map((d, idx) => {
      const waveCool = clamp01((s1Progress * 1.38 - d.priority * 0.42) / 0.88);
      const baseCool = clamp01((50.8 - d.baseTemp) / 14.5) * 0.42;
      let userCool = 0;
      for (let u = 0; u < s1UserTrees.length; u++) {
        const ut = s1UserTrees[u];
        const dist = Math.hypot(ut.imgX - d.imgX, ut.imgY - d.imgY);
        if (dist < 0.16) {
          userCool += (1 - dist / 0.16) * 0.45;
        }
      }
      const localCool = clamp01(Math.max(baseCool, baseCool * 0.35 + waveCool * 0.96) + userCool);
      totalCoolAccum += localCool;
      return { d, idx, localCool, rgb: getThermalRGB(localCool) };
    });

    const avgCool = clamp01((totalCoolAccum / districtStates.length - 0.08) / 0.86);
    syncS1UI(avgCool);

    // 2. Dynamic Red -> Amber -> Green Thermal Field on dedicated screen-blended thermal canvas
    // Calibrated radius & alpha preserve crisp roads, Nile channels, and city labels even across dense Central Cairo
    const tCtx = s1ThermalCanvas ? s1ThermalCanvas.getContext('2d') : c;
    if (s1ThermalCanvas) {
      tCtx.clearRect(0, 0, w, h);
    }
    tCtx.save();
    tCtx.globalCompositeOperation = 'screen';
    districtStates.forEach(({ d, localCool, rgb }) => {
      const [cx, cy] = imgToCanvas(d.imgX, d.imgY);
      const rad = d.r * s1MapRect.w * (0.94 + Math.sin(now * 0.0018 + d.imgX * 14) * 0.03);
      const grad = tCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const peakAlpha = lerp(0.32, 0.22, localCool);
      grad.addColorStop(0, rgbStr(rgb, peakAlpha));
      grad.addColorStop(0.42, rgbStr(rgb, peakAlpha * 0.44));
      grad.addColorStop(0.76, rgbStr(rgb, peakAlpha * 0.12));
      grad.addColorStop(1, rgbStr(rgb, 0));
      tCtx.fillStyle = grad;
      tCtx.beginPath();
      tCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      tCtx.fill();
    });
    tCtx.restore();

    // 3. Sweeping Naseem Cool Breeze Streamlines across the real city
    const breezeVis = 0.14 + avgCool * 0.46 + s1GustBoost * 0.36;
    c.save();
    c.lineCap = 'round';
    s1Breezes.forEach((b) => {
      b.x += dt * b.speed * (1 + avgCool * 0.7 + s1GustBoost * 2.4);
      if (b.x > 1.18) {
        b.x = -b.len - 0.05;
        b.y = 0.10 + Math.random() * 0.76;
      }
      const x1 = b.x * w;
      const x2 = (b.x + b.len) * w;
      const y1 = b.y * h;
      const wave = Math.sin(now * 0.0022 + b.phase) * b.amp * h;

      const g = c.createLinearGradient(x1, y1, x2, y1);
      g.addColorStop(0, 'rgba(0, 240, 168, 0)');
      g.addColorStop(0.55, `rgba(126, 252, 232, ${breezeVis})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');

      c.strokeStyle = g;
      c.lineWidth = 1.35 + s1GustBoost * 1.1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo((x1 + x2) * 0.5, y1 + wave, x2, y1 - wave * 0.45);
      c.stroke();
    });
    c.restore();

    // 4. Expanding Emerald Cooling Shockwaves
    for (let i = s1Ripples.length - 1; i >= 0; i--) {
      const rp = s1Ripples[i];
      rp.r += rp.speed;
      rp.alpha *= 0.955;
      if (rp.r >= rp.maxR || rp.alpha < 0.02) {
        s1Ripples.splice(i, 1);
        continue;
      }
      const [rx, ry] = imgToCanvas(rp.imgX, rp.imgY);
      c.save();
      c.strokeStyle = `rgba(0, 240, 168, ${rp.alpha})`;
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(rx, ry, rp.r, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // 5. Sprouting Soil-Matched Real Egyptian Trees across Greater Cairo
    const baseTreeSize = Math.max(5.5, Math.min(w, h) * 0.020);
    s1PlannedTrees.forEach((tr) => {
      if (s1Progress >= tr.threshold) {
        const sp = REAL_SPECIES[tr.speciesId] || REAL_SPECIES.neem;
        if (!tr.triggered) {
          tr.triggered = true;
          if (s1Phase === 'planting') {
            spawnCoolingRipple(tr.imgX, tr.imgY, 44, false);
            if (s1SelectedSpecies === 'auto') {
              updatePlantFeed(sp, tr.district.name, tr.district.soil, false);
            }
          }
        }
        const [tx, ty] = imgToCanvas(tr.imgX, tr.imgY);
        const grow = clamp01((s1Progress - tr.threshold) / 0.09);
        const pop = grow < 1 ? 1 - Math.pow(1 - grow, 3) * Math.cos(grow * Math.PI * 1.3) : 1;
        const sway = Math.sin(now * 0.003 + tr.swayOffset) * (1.2 + s1GustBoost * 3.2);
        drawRealEgyptianTree(c, tx, ty, baseTreeSize * tr.scale * pop, sp, sway, Math.min(1, grow * 1.4));
      }
    });

    // 6. Interactive User-Planted Real Egyptian Trees
    s1UserTrees.forEach((ut) => {
      const age = (now - ut.bornAt) / 380;
      if (age < 0) return;
      const [tx, ty] = imgToCanvas(ut.imgX, ut.imgY);
      const sp = REAL_SPECIES[ut.speciesId] || REAL_SPECIES.neem;
      const grow = clamp01(age);
      const pop = grow < 1 ? 1 + Math.sin(grow * Math.PI) * 0.25 : 1;
      const sway = Math.sin(now * 0.0035 + ut.imgX * 19) * (1.4 + s1GustBoost * 3.5);
      drawRealEgyptianTree(c, tx, ty, baseTreeSize * ut.scale * grow * pop, sp, sway, grow);
    });

    // 7. Crisp Priority District Thermal Callouts (pixel-snapped, proportional height, gliding Red -> Green)
    const drawPillRect = (ctx2d, x, y, rw, rh, rad) => {
      ctx2d.beginPath();
      ctx2d.moveTo(x + rad, y);
      ctx2d.lineTo(x + rw - rad, y);
      ctx2d.quadraticCurveTo(x + rw, y, x + rw, y + rad);
      ctx2d.lineTo(x + rw, y + rh - rad);
      ctx2d.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh);
      ctx2d.lineTo(x + rad, y + rh);
      ctx2d.quadraticCurveTo(x, y + rh, x, y + rh - rad);
      ctx2d.lineTo(x, y + rad);
      ctx2d.quadraticCurveTo(x, y, x + rad, y);
      ctx2d.closePath();
    };

    const fontPx = Math.max(10, Math.min(13, Math.round(w * 0.0125)));
    const pillH = Math.round(fontPx * 1.85);
    const pillPadX = Math.round(fontPx * 1.25);

    c.save();
    c.font = `700 ${fontPx}px "JetBrains Mono", monospace`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    districtStates.forEach(({ d, localCool, rgb }) => {
      if (!d.label) return;
      const [bx, by] = imgToCanvas(d.imgX + (d.lx || 0), d.imgY + (d.ly || 0));
      const liveTemp = lerp(d.baseTemp, d.baseTemp - 5.4 * (d.baseTemp >= 48 ? 1.0 : 0.42), localCool);
      const text = `${d.name} · ${liveTemp.toFixed(1)}°C`;
      const tw = Math.ceil(c.measureText(text).width) + pillPadX;
      const lx = Math.round(Math.max(tw / 2 + 10, Math.min(w - tw / 2 - 10, bx)));
      const ly = Math.round(Math.max(46, Math.min(h - 76, by)));
      const rx = Math.round(lx - tw / 2) + 0.5;
      const ry = Math.round(ly - pillH / 2) + 0.5;

      c.fillStyle = 'rgba(4, 14, 21, 0.88)';
      c.strokeStyle = rgbStr(rgb, 0.78);
      c.lineWidth = 1;
      drawPillRect(c, rx, ry, tw, pillH, 6);
      c.fill();
      c.stroke();

      c.fillStyle = '#f8fafc';
      c.fillText(text, lx, ly + 0.5);
    });
    c.restore();
  }

  resizeS1Canvas();
  requestAnimationFrame(renderS1CairoMap);

  // =========================================================================
  // INTERACTIVE WIDGET 1: Bilingual Prompt Toggle (Slide 12)
  // =========================================================================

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
  // INTERACTIVE WIDGET 6: Production Constraint Audit Stagger (Slide 09)
  // =========================================================================
  let auditTimers = [];
  function runAuditAnimation() {
    auditTimers.forEach(clearTimeout);
    auditTimers = [];
    const countEl = document.getElementById('audit-count');
    const rows = Array.from(document.querySelectorAll('.audit-item'));
    const totalChecks = rows.length || 6;
    rows.forEach((r) => {
      r.style.opacity = '0.18';
      r.style.transform = 'translateX(-8px)';
      r.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
    });

    rows.forEach((r, idx) => {
      const t = setTimeout(() => {
        r.style.opacity = '1';
        r.style.transform = 'translateX(0)';
        if (countEl) countEl.textContent = String(idx + 1);
      }, 110 * (idx + 1));
      auditTimers.push(t);
    });
  }

  document.getElementById('rerun-audit-btn')?.addEventListener('click', runAuditAnimation);

  // =========================================================================
  // INTERACTIVE WIDGET 8: Cairo Soil x Real Egyptian Species Explorer (Slide 06)
  // =========================================================================
  const soilProfiles = {
    alluvial: {
      geology: 'HOLOCENE NILE FLOODPLAIN ALLUVIUM',
      title: 'Alluvial Silty Clay & Clayey Silt',
      drain: 'AL-MATARIYA: 0.01 m²/PERSON',
      notes: 'Deep fertile Nile clay covering Cairo’s severest green-space deficit (Al-Matariya at 0.01 m²/person vs 0.74 m² Cairo avg) — supports high-efficiency boulevard shade champions while enforcing root setbacks.',
      species: [
        { en: 'Jacaranda', ar: 'جاكرندا', sci: 'Jacaranda mimosifolia', eff: '23.7 m²/10m³', canopy: '18.3 m', water: '15–24 m³/yr', rule: 'Wide Streets & Parks' },
        { en: 'Royal Poinciana', ar: 'بونسيانا', sci: 'Delonix regia', eff: '20.8 m²/10m³', canopy: '18.3 m', water: '16–26 m³/yr', rule: 'Boulevards & Parks' },
        { en: 'Sycamore Fig', ar: 'جميز مصري', sci: 'Ficus sycomorus', eff: '13.6 m²/10m³', canopy: '20.0 m', water: '22–38 m³/yr', rule: 'Heritage Plazas' }
      ]
    },
    terrace: {
      geology: 'PLEISTOCENE ALLUVIAL-DESERT TERRACES',
      title: 'Gravelly Sand, Silty Sand & Clayey Sand',
      drain: 'GOOD DRAINAGE',
      notes: 'Competent granular sandy-gravelly soils bridging the Nile floodplain and eastern desert fringe — ideal for drought-hardy street trees that protect Cairo’s 500 m³/capita water budget.',
      species: [
        { en: 'Neem', ar: 'نيم', sci: 'Azadirachta indica', eff: '22.7 m²/10m³', canopy: '12.0 m', water: '8–14 m³/yr', rule: 'Urban Streets & Parks' },
        { en: 'Lebbek', ar: 'لبخ', sci: 'Albizia lebbeck', eff: '20.9 m²/10m³', canopy: '15.0 m', water: '12–20 m³/yr', rule: 'Wide Boulevards' },
        { en: 'Pink / Gold Cassia', ar: 'كاسيا', sci: 'Cassia fistula', eff: '13.6 m²/10m³', canopy: '12.2 m', water: '14–22 m³/yr', rule: 'Urban Streets' }
      ]
    },
    calcareous: {
      geology: 'OLIGOCENE–MIOCENE DESERT SEDIMENTS',
      title: 'Calcareous Desert Sand & Swelling Claystone',
      drain: 'TWW / ECP 501 READY',
      notes: 'Eastern & western desert cities (Nasr City, New Cairo, Sheikh Zayed, 6th of October) pair drought-hardy species with Egypt’s 16.4B m³/yr wastewater reuse to avoid draining 98%-Nile freshwater.',
      species: [
        { en: 'Neem', ar: 'نيم', sci: 'Azadirachta indica', eff: '22.7 m²/10m³', canopy: '12.0 m', water: '8–14 m³/yr', rule: 'Very High Drought Tol.' },
        { en: 'Yellow Bells / Tecoma', ar: 'تيكوما', sci: 'Tecoma stans', eff: '22.5 m²/10m³', canopy: '9.1 m', water: '7–12 m³/yr', rule: 'Streets & Medians' },
        { en: 'Sidr / Jujube', ar: 'نبق / سدر', sci: 'Ziziphus spina-christi', eff: '10.5 m²/10m³', canopy: '10.0 m', water: '12–22 m³/yr', rule: 'Desert Cities' }
      ]
    },
    limestone: {
      geology: 'MIDDLE–UPPER EOCENE MOKATTAM PLATEAU',
      title: 'Shallow Calcareous Rocky Soil Over Limestone',
      drain: 'FRACTURED BEDROCK',
      notes: 'Shallow calcareous wadi fill over limestone escarpments (Mokattam, Manshiyat Nasser, Helwan, 15th of May) — demands alkaline-tolerant, low-water deep-root survivors.',
      species: [
        { en: 'Acacia / Sant', ar: 'أكاسيا / سنط', sci: 'Acacia nilotica', eff: '13.6 m²/10m³', canopy: '10.0 m', water: '7–14 m³/yr', rule: 'Highways & Greenbelts' },
        { en: 'Neem', ar: 'نيم', sci: 'Azadirachta indica', eff: '22.7 m²/10m³', canopy: '12.0 m', water: '8–14 m³/yr', rule: 'Calcareous Hardy' },
        { en: 'Olive', ar: 'زيتون', sci: 'Olea europaea', eff: '6.3 m²/10m³', canopy: '8.0 m', water: '12–22 m³/yr', rule: 'Enclosed Parks & Schools' }
      ]
    },
    corridor: {
      geology: 'ARID INDUSTRIAL & HIGHWAY GREENBELTS',
      title: 'Saline Desert Gravel & 530 km² SUHI Fringe',
      drain: '16.4B m³ TWW PRIORITY',
      notes: 'Extreme heat & dust corridors (Al Tibbin, El Salam, October Industrial, Ring Road) tap treated wastewater greenbelts and ultra-low water windbreaks to cool industrial zones.',
      species: [
        { en: 'Yellow Bells / Tecoma', ar: 'تيكوما', sci: 'Tecoma stans', eff: '22.5 m²/10m³', canopy: '9.1 m', water: '7–12 m³/yr', rule: 'Low-Water Medians' },
        { en: 'Acacia / Sant', ar: 'أكاسيا / سنط', sci: 'Acacia saligna', eff: '13.6 m²/10m³', canopy: '10.0 m', water: '7–14 m³/yr', rule: 'Desert Greenbelts' },
        { en: 'Casuarina', ar: 'كازورينا', sci: 'Casuarina equisetifolia', eff: '12.4 m²/10m³', canopy: '12.2 m', water: '10–18 m³/yr', rule: 'Highway Windbreaks' }
      ]
    }
  };

  function renderSoilInspector(key) {
    const data = soilProfiles[key];
    const grid = document.getElementById('si-species-grid');
    if (!data || !grid) return;
    document.getElementById('si-geology').textContent = data.geology;
    document.getElementById('si-title').textContent = data.title;
    document.getElementById('si-drain').textContent = data.drain;
    document.getElementById('si-notes').textContent = data.notes;
    grid.innerHTML = data.species.map((sp) => `
      <div class="k-sp-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:baseline; gap:6px;">
            <strong style="font-family:var(--font-display); font-size:0.96rem; color:#fff;">${sp.en}</strong>
            <span class="k-sp-ar">${sp.ar}</span>
          </div>
          <div class="k-sp-sci">${sp.sci}</div>
        </div>
        <div class="k-sp-metrics">
          <div class="k-sp-mrow"><span style="color:var(--text-muted);">Shade Eff.</span><strong class="mono" style="color:var(--cool-mint);">${sp.eff}</strong></div>
          <div class="k-sp-mrow"><span style="color:var(--text-muted);">Canopy</span><strong class="mono" style="color:#fff;">${sp.canopy}</strong></div>
          <div class="k-sp-mrow"><span style="color:var(--text-muted);">Water/Yr</span><strong class="mono" style="color:var(--cool-cyan);">${sp.water}</strong></div>
          <div class="k-sp-mrow"><span style="color:var(--text-muted);">Site</span><strong style="color:var(--heat-gold); text-align:right;">${sp.rule}</strong></div>
        </div>
      </div>
    `).join('');
  }

  document.querySelectorAll('.k-soil-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.k-soil-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderSoilInspector(btn.dataset.soil);
    });
  });
  renderSoilInspector('alluvial');

  // =========================================================================
  // INTERACTIVE WIDGET 9: All-Egypt National Rollout Waves (Slide 11)
  // =========================================================================
  const egyptWaves = {
    cairo: {
      tag: 'WAVE 01 · LAUNCH BLUEPRINT',
      scale: '15M / YR · 7-YR TIMELINE',
      title: 'Greater Cairo Metropolitan Grid',
      desc: 'Closes Cairo’s 0.74 m²/person green deficit (0.01 m² in Al-Matariya) and 530 km² heat hotspots while proving our PostGIS + H3 schema at 15M-tree scale before nationwide rollout across all 9,900 sites.',
      water: '500 m³ Cap + TWW',
      soil: 'Alluvial + Calcareous',
      species: 'Jacaranda · Neem · Tecoma'
    },
    delta: {
      tag: 'WAVE 02 · DELTA & COASTAL BELT',
      scale: 'ALEXANDRIA · DAKAHLIA · SHARQIA',
      title: 'High-Density Urban & Coastal Saline Zones',
      desc: 'Expands into Alexandria, Dakahlia, and Sharqia using salinity-tolerant species rules and chained governorate rollups across Egypt’s 6,600 target feddans.',
      water: '98% Nile Guarded',
      soil: 'Delta Clay + Saline',
      species: 'Olive · Acacia · Casuarina'
    },
    canal: {
      tag: 'WAVE 03 · CANAL & OASIS CORRIDORS',
      scale: 'SUEZ · FAIYUM · 16.4B m³ TWW',
      title: 'Arid Fringe & Wastewater Greenbelts',
      desc: 'Targets Suez, Faiyum, and desert industrial corridors by routing Egypt’s 16.4B m³/yr wastewater supply into Grade B ECP 501 windbreaks & urban greenbelts.',
      water: '16.4B m³ TWW Reuse',
      soil: 'Sandy Limestone',
      species: 'Neem · Tecoma · Sidr'
    },
    upper: {
      tag: 'WAVE 04 · UPPER EGYPT & RED SEA',
      scale: 'QENA · RED SEA · EXTREME HEAT',
      title: 'Extreme Heat Priority Governorates',
      desc: 'Accounts for +30% to +58% higher evapotranspiration (ET₀) than Cairo/Delta — prioritizing ultra-drought-hardy native shade canopies where cooling impact per resident is highest.',
      water: '+30%–58% ET₀',
      soil: 'Arid Desert / Wadi',
      species: 'Neem · Sidr · Acacia'
    }
  };

  function selectEgyptWave(waveKey) {
    const d = egyptWaves[waveKey];
    if (!d) return;
    document.querySelectorAll('.k-wave-btn, .v-emap-node').forEach((el) => {
      el.classList.toggle('active', el.dataset.wave === waveKey);
    });
    document.getElementById('wd-tag').textContent = d.tag;
    document.getElementById('wd-scale').textContent = d.scale;
    document.getElementById('wd-title').textContent = d.title;
    document.getElementById('wd-desc').textContent = d.desc;
    document.getElementById('wd-water').textContent = d.water;
    document.getElementById('wd-soil').textContent = d.soil;
    document.getElementById('wd-species').textContent = d.species;
  }

  document.querySelectorAll('.k-wave-btn, .v-emap-node').forEach((el) => {
    el.addEventListener('click', () => selectEgyptWave(el.dataset.wave));
  });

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

  // =========================================================================
  // SLIDE 08: Interactive Cool Breeze Gust for Finale Dynamic NASEEM Wind Logo
  // =========================================================================
  (() => {
    const s8Slide = document.querySelector('.s8-finale-slide');
    const s8HeroLogo = document.getElementById('s8-hero-logo');
    if (!s8HeroLogo) return;

    let s8GustTimer = null;

    function triggerS8BreezeGust() {
      s8HeroLogo.classList.remove('gust');
      s8Slide?.classList.remove('s8-breeze-burst');
      void s8HeroLogo.offsetWidth;
      s8HeroLogo.classList.add('gust');
      s8Slide?.classList.add('s8-breeze-burst');

      clearTimeout(s8GustTimer);
      s8GustTimer = setTimeout(() => {
        s8HeroLogo.classList.remove('gust');
        s8Slide?.classList.remove('s8-breeze-burst');
      }, 1050);
    }

    s8HeroLogo.addEventListener('click', triggerS8BreezeGust);

    if (s8Slide && typeof MutationObserver !== 'undefined') {
      let wasActive = s8Slide.classList.contains('active');
      const observer = new MutationObserver(() => {
        const isActive = s8Slide.classList.contains('active');
        if (isActive && !wasActive) {
          setTimeout(triggerS8BreezeGust, 260);
        }
        wasActive = isActive;
      });
      observer.observe(s8Slide, { attributes: true, attributeFilter: ['class'] });
    }
  })();

  // Initialize from URL hash if present
  const hashMatch = location.hash.match(/#slide-(\d+)/);
  const startSlide = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
  goToSlide(startSlide);
})();
