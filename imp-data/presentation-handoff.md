# Presentation Handoff: NASEEM — نسيم (CoolCairo AI · Team T2-07)

**Workspace:** `/home/devel/Documents/hackathon/presentation`  
**Git Branch:** `fourth-iter` (latest commit `60c2d98`; uncommitted working-tree changes contain the finalized 8-slide visual-first base in `index.html`, `styles.css`, and `app.js`)  
**Updated:** 2026-12-28

---

## 1. Non-Negotiable Rules & User Preferences (READ FIRST)
1. **NEVER touch `<header class="deck-header">` or `<footer class="deck-footer">` (HTML or CSS):** Both are 100% finalized. Only work inside `<main class="slides-viewport">` and slide-specific styles/scripts.
2. **Visualizers-First Aesthetic:** Always prioritize dynamic, colorful, animated visuals (gauges, SVG diagrams, interactive maps, live flows) over text-heavy bullet lists.
3. **Color Theme:** Signature **Red → Coral → Amber → Emerald → Mint** thermal-to-canopy glide on deep obsidian (`#051118`).
4. **Map Style Preference:** User **likes** `assets/cairo-dark-basemap.jpg` (clean dark CartoDB Dark Matter-style map of Greater Cairo with real Nile, Ring Road, Cairo, Giza, Maadi, Helwan, Sheikh Zayed, 6th of October). User explicitly **rejected/reverted** AI-generated photorealistic satellite imagery as looking too artificial — do **not** swap back to generated satellite textures.
5. **Team Roster Rule:** Always show **First Name + Role only** (no full/last names, no UG/GRAD badges):
   - **Nada** — Backend & Frontend
   - **Ahmed** — AI, Data & Backend
   - **Sohila** — Backend Engineering
   - **Shahd** — Frontend Engineering
   - **Mohammed** — DB, Infra & Ops
6. **Pitch Pacing (Demo-First):** Judges will focus heavily on the **Live Demo**. Keep the slide deck tight (**8 slides**, ~2.5 min pre-demo) so the live platform gets maximum stage time.
7. **Zero-Overflow Fluid Scaling:** Design strictly in `rem` units inside the fluid root (`html { font-size: calc(clamp(10.5px, min(1.11vw, 1.78vh), 28px) * var(--ui-scale)); }`). Inner viewport height budget per slide is `~41.5rem`.

---

## 2. Current 8-Slide Architecture (`index.html`, `styles.css`, `app.js`)

| # | Chapter | Mood | Status | Visual & Interactive Highlights |
|---|---|---|---|---|
| **01** | `01 · HERO` | `spectrum` | **Locked base** | Hero-scale living `NASEEM \| نسيم` wind logo (amplified from footer SVG with unique `hero*` gradient IDs; click fires breeze gust), minimal **`Make Cairo Cooler Again.`** headline, full-height expanded **12-month yearly planting planner** (default **`15M/yr`**, live adjustable `150K / 1M / 5M / 15M` + `−/+`, clickable `JAN–DEC` bars + chunky red→green slider + 4-stat proof strip), and full-height interactive **Greater Cairo dark basemap** (`#s1-cairo-canvas` over `assets/cairo-dark-basemap.jpg`) planting soil-matched real Egyptian trees (`Jacaranda`, `Neem`, `Poinciana`, `Tecoma`, `Lebbek`, `Acacia`, `Sycamore Fig`) with click-to-plant & live soil feed. |
| **02** | `02 · MEET OUR TEAM` | `spectrum` | **Locked base** | 5 sculptural Red → Green builder cards (First Name + Role + initial medallion + 2 stack tags) + bottom full-stack flow ribbon. |
| **03** | `03 · CRISIS & MANDATE` | `heat` | **Base complete** | 4 animated visual infographic gauges (**Green Space depletion bars** `0.87 → 0.74 m²`, `-910,894 m²`, `Al-Matariya 0.01 m²`; **SUHI surge spark-area** `3.8°C avg / 7.5°C max`, `359 → 530 km²` hotspots, `585 → 1,471 km²` urban area; **Water scarcity tank** `500 m³` <½ UN `1,000 m³`, `98% Nile`, `16.4B m³` TWW; **100M Trees progress donut** `12.8M` by Feb 2026 vs `15M/yr × 7 yrs`, `9,900 sites`, `6,600 feddans`, `$62.5M / ~EGP 3B`) + Red→Green Blind Planting vs. B2G (3 Ministries: Local Dev, Environment, Housing) & B2B contrast bar + clickable source strip. |
| **04** | `04 · DATA & POSTGIS` | `data` | **Base complete** | Animated 3-column flow with dashed traveling streams: 3 data input streams (`8-Yr Sentinel-2/Landsat`, `150K–300K OSM LineStrings + 5 Soils + 35 Species`, `SCD Type 2 CAPMAS / Costs / Water`) ➜ glowing **H3 Hexagonal Grid + PostgreSQL 16 / PostGIS 3.4** center hub (spatial inheritance, yearly partitioning, idempotent `UPSERT`, Digital Tree Coding anti-cut ledger) ➜ 3-tier **Zero-Drift Chained Materialized Views** (`mv_street_monthly_state → mv_district_monthly_summary → mv_governorate_summary`). |
| **05** | `05 · AI & TRUST` | `trust` | **Base complete** | Flagship 15M/yr Cairo prompt banner + split layout: clickable 2×2 kinetic AI engine (`8-Yr History → Mathematical Optimizer → Live PostGIS Tools → RAG + LLM` grounded in Aug 2024 Scientific Advisory Committee) + replayable **6/6 Zero-Hallucinated-Math Constraint Audit Receipt** (`#rerun-audit-btn`). |
| **06** | `06 · LIVE DEMO` | `spectrum` | **Base complete** | Main event launchpad with `🚀 Launch Live App` CTA (`https://naseem-kohl.vercel.app`), `assets/extracted/naseem-live-ui.jpg` showcase with 4 pulsing interactive pins (`1–4`) synced to the 4-step demo flow + recorded backup badge. |
| **07** | `07 · ALL-EGYPT SCALE` | `canopy` | **Base complete** | **Interactive Glowing SVG Map of Egypt** with clickable regional rollout beacons (`Greater Cairo 15M/yr`, `Alex & Delta`, `Suez & Canal 16.4B m³ TWW`, `Upper Egypt +58% ET₀`) synced to wave selector pills, `Governorate → District → Street` hierarchy, and live region inspector card. |
| **08** | `08 · Q&A & VISION` | `spectrum` | **Base complete** | Grand `NASEEM · نسيم` closing lockup + 2 Q&A readiness cards (**Monthly Freshness & 500 m³ water discipline / zero IoT bloat**; **Protecting $62.5M / ~EGP 3B & Digital Tree Coding / Dec 2026 anti-cutting decree**) + clickable verified citations strip. |

---

## 3. Source Context Files (`./context/`)
All **38/38 verified data points and reference URLs** from `context/data` and all 4 phases from `context/key-info` are already embedded across Slides 01–08 and synced into every slide's `data-notes` (toggle with `N`):
- `context/key-info` — Master 4-phase pitch narrative (Who We Are / Data & PostGIS / AI & Trust / Live Demo & All-Egypt Scale).
- `context/data` — Verified statistics & source URLs (SIS Feb/Aug 2026, Arab News Jun 2024, Egypt Today Feb/Dec 2026, Aly & Dimitrijevic Cairo Green Space, Horizon Research SUHI 2000–2021, Egypt Water/Wastewater).
- `context/public-trees-list.json` — 35 Egyptian urban/afforestation tree species (names EN/AR/scientific, shade efficiency, canopy, water/yr, ECP 501 TWW, street rules).
- `context/soil-type.json` & `context/soil-type-for-great-cairo.pdf` — Greater Cairo district geological/soil mapping.
- `context/handoff`, `context/db-design-disc.history`, `context/db-deployment-plan.history` — PostgreSQL 16 + PostGIS 3.4 database & local self-hosted ops architecture.

---

## 4. Technical Notes & Next Steps for the Next Agent
1. **Uncommitted Working Tree:** `index.html`, `styles.css`, and `app.js` currently hold the new 8-slide visual base on top of commit `60c2d98`. Review with the user in browser before committing.
2. **Slide 06 Live Demo Visual:** Currently displays `assets/extracted/naseem-live-ui.jpg` (from an earlier UI iteration). Swap this image + pin coordinates (`left`/`top` on `.ui-pin`) once the final production web UI screenshot is captured, and verify the live app URL (`https://naseem-kohl.vercel.app`) & GitHub link.
3. **Optional Dead-Code Cleanup:** Because the deck was condensed from 12 → 8 slides, `styles.css` and `app.js` still retain a few harmless unused blocks from the earlier draft (e.g., `soilProfiles`, `chunkTracks`, `canopySlider`, `districtData`, and `.k-soil-*` CSS). Safe to prune during final polish without affecting any active slide.
4. **Slide Index Triggers in `app.js` (`goToSlide`):**
   - `current === 0` → `onHeroSlideEnter()` (Cairo canvas resize & clock sync)
   - `current === 2` → `animateCounters(activeSlide)` (Slide 03 crisis KPI count-ups)
   - `current === 4` → `runAuditAnimation()` (Slide 05 `6/6` constraint audit stagger)
   - Keep `slideSummaries` length (currently `8`) strictly equal to `<section class="slide">` count (`8`) so footer pips and `G` Overview Grid stay aligned.
5. **Controls Reference:** `←` / `→` / `Space` navigate · `F` fullscreen · `G` overview grid · `N` speaker notes · `+`/`-`/`0` live UI scale fine-tuning · `Esc` close overlays.
