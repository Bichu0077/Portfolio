# Portfolio Redesign Spec — "Inference"

Owner: Bichu Devnarayan · Live: https://bichuportfolio.netlify.app · Branch: `redesign`

This is the source of truth for the rebuild. Don't invent content. Anything marked `TODO(bichu)` needs the owner to fill it in. **Section 10 (visual direction v2) replaces sections 4, 7.2, 7.4, 7.7 and 7.8 where they differ.**

---

## 1. Goal

A vibrant, technically ambitious portfolio that **is itself the strongest frontend project on it**. It should work for two audiences:

- **Recruiters (30-second skim):** name, role, top experience, flagship projects, resume, contact. All of this must be reachable without any animation finishing.
- **Engineers (5-minute dig):** case studies with interactive demos, clean architecture, good performance and accessibility.

The concept is **"Inference"**: the site behaves like a vision model looking at itself. Detection boxes, confidence labels, attention heatmaps and loading-weights motifs appear as a design language, used with restraint. It is an original concept, not a copy of any reference site.

## 2. Stack (keep)

- Create React App (`react-scripts` 5), React 19
- framer-motion (animation, layout transitions)
- React-Bootstrap: keep only where it helps (Modal, maybe Container). Do not fight it for custom visuals.
- react-icons
- **Add:** `react-router-dom` (case-study routes)
- **No** Tailwind, no three.js, no new UI kits. The canvas work is hand-written.
- Styling: **CSS Modules** per component (`Component.module.css`) + one `src/styles/tokens.css` for design tokens + `src/styles/global.css`. No minified CSS, no `:nth-child` layout hacks tied to item counts.

## 3. What to keep from the old site

- `public/assets/` (photo, screenshots, resume PDF). Case-sensitive paths.
- The framer-motion Proxy mock from `src/App.test.js` (move it to `src/setupTests.js` or a shared mock).
- Content in `src/data/`, with an expanded shape (section 6).
- Everything else (components, `App.css`, loader) is replaced.

## 4. Visual design

### Palette (vibrant, defined as CSS custom properties in `tokens.css`)

Themes are applied via `data-theme` on `<html>`, persisted in `localStorage` (`theme`), defaulting to `prefers-color-scheme`.

| Token | `dark` (default) | `light` | `signal` (bold third theme) |
|---|---|---|---|
| `--bg` | `#0B0D17` | `#F7F5EF` | `#14002E` |
| `--surface` | `#141828` | `#FFFFFF` | `#22004A` |
| `--ink` | `#EDEFF7` | `#121420` | `#FFF4E6` |
| `--muted` | `#8B91A8` | `#5A5F73` | `#C9B3E8` |
| `--line` | `#262B40` | `#E2DFD5` | `#3D1A6B` |
| `--accent` (primary) | `#7C5CFF` violet | `#5B3DF5` | `#FFD23F` |
| `--accent-2` (detection) | `#C6FF3D` lime | `#3F8F00` | `#2DE2E6` |
| `--accent-3` (alert) | `#FF5D73` coral | `#D92D4A` | `#FF5D73` |
| `--accent-4` | `#2DE2E6` cyan | `#0B8A8D` | `#C6FF3D` |

Contrast must meet WCAG AA for body text in every theme. Check and adjust the values if needed.

### Type (Google Fonts)

- Display: **Bricolage Grotesque** (700–800), used big
- Body: **Inter**
- Mono / detection labels / UI chrome: **JetBrains Mono**

### Motifs

- **Detection boxes:** 1.5px `--accent-2` corner brackets + mono label chip, e.g. `ml_engineer 0.97`.
- **Confidence numbers** as small mono metadata (dates, tags, counts).
- **Heatmap gradients** (violet → coral → lime) for section backgrounds, kept subtle.
- Grain/noise overlay at very low opacity (CSS, not an image).

## 5. Information architecture

```
/                 Home (single scroll)
  #hero
  #work           filterable project grid/list
  #experience     scroll-driven timeline
  #about          short bio + education + achievements + skills
  #contact
/work/:slug       Case study page (one per project)
*                 404 styled as "no detections found"
```

Netlify needs `public/_redirects` with `/*  /index.html  200`.

## 6. Content (data files)

Split into `src/data/profile.js`, `experience.js`, `projects.js`, `achievements.js`, `skills.js`. Icons are referenced by **name string** and mapped in a component, so the data files stay plain data.

### profile

- Name: Bichu Devnarayan
- Role line: `ML Engineer · Full-Stack Developer`
- Tagline (draft, owner may edit): "I build vision models and the products around them."
- Location: Kerala, India
- Email: bichudnarayan@gmail.com
- GitHub: https://github.com/Bichu0077
- LinkedIn: https://www.linkedin.com/in/bichu-devnarayan-2b9b4b288/
- Resume: `/assets/` + `TODO(bichu): resume filename`
- **Do not** put the phone number on the site.

### education

- Indian Institute of Information Technology Kottayam, B.Tech (Honours) in Computer Science and Engineering, Aug 2023 – Present, CGPA **8.95**

### experience (order matters: first two are primary, QML is secondary)

1. **Junior Software Developer Intern, Pupilfirst** (Remote), Jun 2025 – Oct 2025 — `primary`
   - Engineered RESTful APIs for the CARE health platform (Node.js, PostgreSQL) with transaction-safe concurrency controls that eliminated data corruption under simultaneous updates.
   - Built an automated Playwright suite of 15+ integration tests covering critical production paths, cutting manual regression time.
   - Diagnosed and fixed 5 production bugs in TypeScript/JavaScript affecting data consistency and API reliability; introduced a code-review checklist to curb recurring defects.
   - Tags: Node.js, PostgreSQL, TypeScript, Playwright
2. **ML Research Intern, IIIT Nagpur** (Nagpur), Jun 2025 – Aug 2025 — `primary`
   - Benchmarked 11 object detection models (Faster R-CNN, YOLOX, ATSS, DINO, etc.) in MMDetection on COCO 2017 val, comparing mAP, inference latency and feature richness; selected DINO Swin-L as the visual encoder.
   - Designed a Cross-Attentive GRU (CA-GRU) decoder with global visual initialization and gated multimodal fusion, improving CIDEr from 0.1200 to 0.2135 (78% relative gain) through ablations.
   - Curated a 3,319-image Flickr30k subset for resource-constrained captioning experiments; first author of the resulting IEEE GCON 2026 paper.
   - Tags: PyTorch, MMDetection, Vision-Language
3. **Research Intern (Quantum Machine Learning), NIT Warangal** (Remote), Aug 2025 – Mar 2026 — `secondary` (render smaller/collapsed)
   - Researched quantum and quantum-inspired models (quantum autoencoders, hybrid quantum–classical architectures) for anomaly detection.
   - Studied variational quantum algorithms and explored hybrid quantum–classical anomaly detection pipelines.
   - Tags: Qiskit, PennyLane, Quantum ML

### projects

Each project: `slug, title, year, status ('shipped' | 'ongoing' | 'published'), category ('web' | 'ml' | 'research'), featured (bool), summary (1 line), problem, approach (bullets), results (bullets/metrics), stack[], links{live, github, frontend, backend, paper}, cover image, demo (component key or null)`.

**Featured (flagship, top of #work):**

1. **TurfTrack** — `web`, shipped — React, TypeScript, Node.js, Supabase
   - Full-stack turf booking system that prevents double-booking with tentative reservations that auto-expire (TTL).
   - Razorpay integration with HMAC-SHA256 signature verification against tampering/replay; admin dashboards with real-time analytics.
   - OTP authentication built from scratch with SMTP + Resend fallback (99%+ delivery), handling token expiry and edge cases.
   - Links: `TODO(bichu)` live, frontend repo, backend repo
   - Demo: `SlotRaceDemo`
2. **Vision-Language Image Captioning (IEEE GCON 2026)** — `research`, published — PyTorch, MMDetection, Transformers
   - Dense 1536-dim visual tokens from DINO Swin-L; lightweight CA-GRU decoder with token-level cross-attention and gated multimodal fusion.
   - CIDEr 0.1200 → 0.2135 (78% relative gain); evaluated with BLEU, METEOR, CIDEr on a curated Flickr30k subset.
   - Paper: "Benchmarking Object Detection Models in MMDetection and Enhancing Vision-Language Generation with Decoder Architectures" (first author). Link: `TODO(bichu)`
   - Demo: `AttentionCaptionDemo`
3. **CodeLens** — `web`, shipped — React, TypeScript, FastAPI, PostgreSQL, Docker
   - LeetCode-style platform with Monaco Editor, JWT auth and real-time submission tracking.
   - Untrusted code runs in isolated Docker containers with CPU, memory and timeout limits.
   - WebSocket result streaming; Groq-powered contextual hints generated from failing test cases.
   - Links: GitHub `TODO(bichu)`
   - Demo: `SandboxPipelineDemo`

**More work:**

4. **Explainable Thermal Anomaly Detection for Wind Turbines** — `research`, ongoing (B.Tech Honours project, IIIT Kottayam) — PyTorch, YOLO, OpenCV, Grad-CAM
   - Thermal-infrared anomaly detection on the KI-VISIR dataset (1,206 images, 30 turbines).
   - Phase 1: benchmarked YOLOv8/v10/v11 variants (best mAP@50 0.747, YOLOv8m).
   - Phase 2: architecture study on YOLOv11n: attention (CBAM/SE), P2 head, 3/4/5-level BiFPN, augmentation and optimizer comparisons.
   - Explainability: Grad-CAM comparison of the baseline vs the 5-level BiFPN variant.
   - Demo: `GradCamCompareDemo` (uses real Grad-CAM output images; `TODO(bichu)`: copy 3–4 image pairs to `public/assets/thermal/`)
5. **IAMA-Net — Steel Surface Defect Detection** — `ml`, shipped (course project) — PyTorch, YOLO11s
   - Illumination-aware multi-scale attention on a YOLO11s baseline, trained on NEU-DET with zero-shot transfer to GC10-DET.
   - Matched-protocol study: all variants retrained under the same protocol, with bootstrap confidence intervals, asking whether illumination normalisation plus lightweight attention really helps.
   - Results: `TODO(bichu)`: headline numbers
   - Demo: `IlluminationSliderDemo` (`TODO(bichu)`: 2–3 before/after sample images)
6. **AstroBot — RAG Chatbot** — `ml`, shipped — LangChain, FastAPI, FAISS, Docker
   - Astrophysics Q&A RAG system with persistent multi-turn memory.
   - 25% retrieval accuracy improvement moving from naive chunking to semantic chunking with overlap.
   - Dockerized; FAISS + sentence-transformers with a Pytest validation suite.
   - Links: GitHub `TODO(bichu)`
   - Demo: `ChunkingDemo`

**Do not** describe any project as fine-tuning foundation models, and do not describe Supabase as a vector DB.

### achievements

- IEEE GCON 2026: first author, "Benchmarking Object Detection Models in MMDetection and Enhancing Vision-Language Generation with Decoder Architectures"
- GATE 2026: AIR 5331 in CS
- LeetCode: 350+ DSA problems solved in C++
- GameDev Utopia, IIITK: PR & Social Media Lead

### skills (grouped)

- Languages: Python, C++, Java, JavaScript, TypeScript
- ML / CV: PyTorch, MMDetection, OpenCV, scikit-learn, LangChain, Transformers
- Web: React, Node.js, Express, FastAPI, REST, WebSockets
- Data: PostgreSQL, MongoDB, MySQL, FAISS
- Infra & testing: Docker, Linux, AWS, GitHub Actions, Playwright, Jest

## 7. Features

### 7.1 Boot loader

- Mono text: `loading weights…` with a fast progress bar → `model ready ✓`, then the hero reveals.
- Total ≤ 900 ms. Shows **once per session** (`sessionStorage`). Click/keypress skips it. Skipped entirely under `prefers-reduced-motion`.

### 7.2 Hero (signature piece)

- Huge display name, role line, tagline, two CTAs (View work, Resume) and social icons.
- A `<canvas>` overlay draws **animated detection boxes** that lock onto real DOM elements (name, photo, tagline, CTA). Boxes ease in, jitter slightly like live inference, and show labels such as `ml_engineer 0.97`, `full_stack 0.94`, `caffeine 0.99`.
- **Cursor detection box:** on pointer-fine devices, a box follows the cursor with spring easing. Its label changes based on what it's hovering (`project`, `link`, `button`). Hidden on touch devices.
- Target rects come from refs + `ResizeObserver`. Animation uses one `requestAnimationFrame` loop that pauses when the hero is off-screen (`IntersectionObserver`) or the tab is hidden.
- Reduced motion: static boxes, no jitter, no cursor box.

### 7.3 Theme system

- Three themes (dark / light / signal) cycled from a nav button and the command palette.
- Switching uses `document.startViewTransition` with a **circular reveal from the click point**, with a plain fallback where unsupported.

### 7.4 Work section

- Filter chips: All / Web / ML / Research, with animated reflow (framer-motion `layout` + `AnimatePresence`).
- View toggle: **Grid** (cards with covers) / **List** (dense table: year, title, category, stack). The choice persists in `localStorage`.
- Featured projects first and visually larger in grid view. The layout must work for any number of projects.
- Card hover: detection-box corners appear around the card with its category as the label.

### 7.5 Case-study pages (`/work/:slug`)

- **Shared-element transition**: the card's cover/title morph into the page header (`layoutId`).
- Sections: Overview (role, year, status, stack, links) → Problem → Approach → **Interactive demo** → Results (metric cards with count-up) → Next project link.
- Scroll restoration: back navigation returns to the same spot in #work.
- Routes lazy-loaded (`React.lazy` + `Suspense`), so demo code never ships in the home bundle.

### 7.6 Interactive demos

All are **simulations or precomputed data**, labelled as such ("interactive explainer, not the live model"). No ML runs in the browser. Each is self-contained in `src/demos/<Name>/`, keyboard-operable, and has a reduced-motion version.

- `SlotRaceDemo` (TurfTrack): two simulated users try to book the same slot. Shows tentative hold → TTL countdown → confirm or expire, and why the second user is blocked. Controls: replay, change TTL, toggle "without holds" to show the double-booking bug.
- `AttentionCaptionDemo` (captioning): an image with a region grid. The caption generates word by word, and the attention heatmap over regions updates per word. Uses a hand-authored JSON of per-word attention weights.
- `SandboxPipelineDemo` (CodeLens): animated pipeline: submit → container spawn → per-test results streaming in over a mock WebSocket → resource gauges (CPU/mem/time) with a deliberately failing "infinite loop" run hitting the timeout.
- `GradCamCompareDemo` (thermal): a drag slider comparing baseline vs BiFPN Grad-CAM overlays on the same thermal image, with an image picker.
- `IlluminationSliderDemo` (IAMA-Net): before/after illumination normalisation slider on steel surface samples.
- `ChunkingDemo` (AstroBot): the same paragraph chunked naive vs semantic-with-overlap, with chunk boundaries highlighted and a query showing which chunk gets retrieved in each.

### 7.7 Experience timeline

- Vertical timeline with a progress line driven by scroll (`useScroll`).
- Primary entries are expanded with bullets and tags; the QML entry is compact and expandable.

### 7.8 About

- Short bio (`TODO(bichu)`: 2–3 sentences in his voice), photo with detection box, education card, achievements as stat tiles (GATE AIR, LeetCode count, IEEE paper), skills grouped with icons.

### 7.9 Command palette

- Opens with `Ctrl/Cmd + K` or a nav button. Fuzzy search over: sections, projects (navigates to case study), theme switch, copy email (toast), open resume, GitHub, LinkedIn.
- Full keyboard support (↑ ↓ Enter Esc), focus trap, `role="dialog"` + `aria-modal`, `aria-activedescendant` listbox pattern. Built by hand, no library.

### 7.10 GitHub activity widget

- In #about: public repo count + last ~5 public events from `https://api.github.com/users/Bichu0077/events/public`.
- Cached in `sessionStorage` for 1 hour; graceful fallback text on error or rate limit. Must never block render.

### 7.11 Contact

- Big email CTA with copy-to-clipboard + toast, social links, resume button. No backend form.

## 8. Quality bar (non-negotiable)

- **Performance:** Lighthouse ≥ 95 performance on mobile for `/`. Route-level code splitting, images in WebP with explicit width/height, `loading="lazy"` below the fold, fonts with `display=swap` + preconnect.
- **Accessibility:** Lighthouse a11y 100. Semantic landmarks, a skip link, visible focus styles, alt text, all interactions keyboard-reachable, `prefers-reduced-motion` respected everywhere.
- **Responsive:** 360px to 1920px. No horizontal scroll. Canvas effects are reduced on mobile.
- **SEO / sharing:** real `<title>`, meta description, Open Graph + Twitter tags, `og-image.png` (1200×630, `TODO(bichu)`: design or generate it), per-route titles on case studies, `manifest.json` updated, favicon.
- **Tests:** keep the framer-motion mock. Tests for: renders identity, filter chips filter, view toggle persists, command palette opens/filters/navigates, theme persists. `npm test -- --watchAll=false` and `npm run build` must pass with no ESLint warnings.

## 9. Folder structure (target)

```
src/
  app/            App.js, routes.js, ThemeProvider, CommandPaletteProvider
  components/     Nav, Footer, SectionHeading, DetectionBox, Toast, ...
  sections/       Hero/, Work/, Experience/, About/, Contact/
  pages/          Home.js, CaseStudy.js, NotFound.js
  demos/          SlotRaceDemo/, AttentionCaptionDemo/, ...
  hooks/          useTheme, useReducedMotion, useHotkey, useLocalStorage, useGitHubEvents
  data/           profile.js, experience.js, projects.js, achievements.js, skills.js
  styles/         tokens.css, global.css
```

## 10. Visual direction v2: "Attention"

The concept is still "Inference", but it now drives the page's structure instead of decorating dark cards. The audience is SDE and ML roles equally.

- **Hero:** the tagline is the interface. The portrait is drawn through the theme's colour map; pointing at or tapping a word shows the patches it "attends to" as the real photo. It plays once on load, then rests on the whole person, with a Replay button. It is labelled as an illustration, not model output. Reduced motion: static.
- **Colour:** scientific colour maps. Dark and light use inferno, signal uses viridis. The page is full-width bands stepping through the map (`data-heat="1".."5"` in `tokens.css`).
- **Type:** Mona Sans for everything; JetBrains Mono only for code and simulated output in demos.
- **Work:** featured projects are full-width bands with a drawn figure (`components/ProjectFigure`) that explains the mechanism using facts from the data. Other projects are compact rows. Filters and the list view stay.
- **Experience and About:** wide two-column rows; no repeated portrait, no tag chips.
- **Case studies:** the header sits in the project's band colour; the demo comes before Approach.
- **Unfinished content is hidden, not shown as a TODO.** `demoPending: true` on a project keeps its demo off the page until its assets are in `public/`.
- **Avoid:** eyebrow labels, section numbers, gradient text, identical cards, grain.

### Morph checks

Run on a production build at 1440px and 390px, for a featured band and a compact row, after touching `navigationManager.js` or `PageFrame`. Hover first (preload), click, then go back:

- the first frame puts the case-study cover exactly on the band's on-screen box;
- on arrival scroll is 0 and focus is on the h1;
- on return scroll is restored exactly, the cover is back in the same box, and focus is on its link.
