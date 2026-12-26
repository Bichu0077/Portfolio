// Featured projects come first, in display order. `demo` is a key into src/demos/.
// `cover` is { src, width, height } (intrinsic pixels) or null.
// `metrics` are headline numbers for the case-study count-up cards, taken from
// the `results` text: { value, decimals?, prefix?, suffix?, label }.
// `comparisons` (optional) are static baseline → variant pairs, shown as plain
// text instead of count-ups: { label, baseline, variant }. `comparisonsNote`
// is an optional caption under them. `demoPending` keeps a demo off the page
// until its assets are in public/.
export const projects = [
  {
    slug: 'turftrack',
    title: 'TurfTrack',
    role: 'Team Lead, Lead Developer',
    year: '2025',
    status: 'shipped',
    category: 'web',
    featured: true,
    summary:
      'Full-stack turf booking system that prevents double-booking with tentative reservations that auto-expire (TTL).',
    problem: 'To enable turf owners to manage bookings and payments in real-time, while providing a seamless booking experience for users.',
    approach: [
      'Razorpay integration with HMAC-SHA256 signature verification against tampering/replay; admin dashboards with real-time analytics.',
    ],
    results: [
      'OTP authentication built from scratch with SMTP + Resend fallback (99%+ delivery), handling token expiry and edge cases.',
    ],
    metrics: [{ value: 99, suffix: '%+', label: 'OTP delivery (SMTP + Resend fallback)' }],
    stack: ['React', 'TypeScript', 'Node.js', 'Supabase'],
    links: {
      live: 'https://turftrack.netlify.app/',
      github: null,
      frontend: 'https://github.com/Bichu0077/Turf-Track_fe',
      backend: 'https://github.com/Bichu0077/Turf_Track_be',
      paper: null,
    },
    cover: { src: '/assets/turftrack.png', width: 658, height: 422 },
    demo: 'SlotRaceDemo',
  },
  {
    slug: 'vision-language-captioning',
    title: 'Vision-Language Image Captioning (IEEE GCON 2026)',
    role: 'Researcher',
    year: '2025',
    status: 'published',
    category: 'research',
    featured: true,
    summary:
      'Dense 1536-dim visual tokens from DINO Swin-L; lightweight CA-GRU decoder with token-level cross-attention and gated multimodal fusion.',
    problem: 'To improve the accuracy and fluency of image captioning by leveraging the power of vision-language models.',
    approach: [],
    results: [
      'CIDEr 0.1200 → 0.2135 (78% relative gain); evaluated with BLEU, METEOR, CIDEr on a curated Flickr30k subset.',
      'Paper: "Benchmarking Object Detection Models in MMDetection and Enhancing Vision-Language Generation with Decoder Architectures" (first author).',
    ],
    metrics: [
      { value: 78, suffix: '%', label: 'relative CIDEr gain' },
      { value: 0.2135, decimals: 4, label: 'CIDEr, up from 0.1200' },
    ],
    stack: ['PyTorch', 'MMDetection', 'Transformers'],
    links: {
      live: null,
      github: null,
      frontend: null,
      backend: null,
      paper: 'https://ieeexplore.ieee.org/document/11648367',
    },
    cover: { src: '/assets/captioning.png', width: 420, height: 493 },
    // TODO(bichu): images and attention JSON in public/assets/caption/, then drop demoPending.
    demo: 'AttentionCaptionDemo',
    demoPending: true,
  },
  {
    slug: 'codelens',
    title: 'CodeLens',
    role: 'Developer',
    year: '2026',
    status: 'shipped',
    category: 'web',
    featured: true,
    summary: 'LeetCode-style platform with Monaco Editor, JWT auth and real-time submission tracking.',
    problem: 'To provide a secure and efficient coding platform for users to solve and debug problems, with real-time feedback and contextual AI hints.',
    approach: [
      'Untrusted code runs in isolated Docker containers with CPU, memory and timeout limits.',
      'WebSocket result streaming; Groq-powered contextual hints generated from failing test cases.',
    ],
    results: [],
    metrics: [],
    stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Docker'],
    links: {
      live: null,
      github: 'https://github.com/Bichu0077/CodeLens',
      frontend: null,
      backend: null,
      paper: null,
    },
    cover: { src: '/assets/codelens.png', width: 535, height: 487 },
    demo: 'SandboxPipelineDemo',
  },
  {
    slug: 'thermal-anomaly-detection',
    title: 'Explainable Thermal Anomaly Detection for Wind Turbines',
    role: 'Researcher',
    year: '2026',
    status: 'ongoing',
    category: 'research',
    featured: false,
    context: 'B.Tech Honours project, IIIT Kottayam',
    summary: 'Thermal-infrared anomaly detection on the KI-VISIR dataset (1,206 images, 30 turbines).',
    problem: 'To detect thermal anomalies in wind turbines using thermal-infrared imagery.',
    approach: [
      'Phase 2: architecture study on YOLOv11n: attention (CBAM/SE), P2 head, 3/4/5-level BiFPN, augmentation and optimizer comparisons.',
      'Explainability: Grad-CAM comparison of the baseline vs the 5-level BiFPN variant.',
    ],
    results: ['Phase 1: benchmarked YOLOv8/v10/v11 variants (best mAP@50 0.747, YOLOv8m).'],
    metrics: [{ value: 0.747, decimals: 3, label: 'best mAP@50 (YOLOv8m, phase 1)' }],
    stack: ['PyTorch', 'YOLO', 'OpenCV', 'Grad-CAM'],
    links: { live: null, github: null, frontend: null, backend: null, paper: null },
    cover: { src: '/assets/thermal-fault.png', width: 657, height: 433 },
    // TODO(bichu): copy 3–4 Grad-CAM image pairs to public/assets/thermal/, then drop demoPending.
    demo: 'GradCamCompareDemo',
    demoPending: true,
  },
  {
    slug: 'iama-net',
    title: 'IAMA-Net — Steel Surface Defect Detection',
    role: 'Developer',
    year: '2026',
    status: 'shipped',
    category: 'ml',
    featured: false,
    context: 'Course project',
    summary:
      'Illumination-aware multi-scale attention on a YOLO11s baseline, trained on NEU-DET with zero-shot transfer to GC10-DET.',
    problem: 'To detect steel surface defects under varying illumination conditions.',
    approach: [
      'Matched-protocol study: all variants retrained under the same protocol, with bootstrap confidence intervals, asking whether illumination normalisation plus lightweight attention really helps.',
    ],
    results: ['Phase 1: illumination normalisation + multi-scale attention improves mAP@50 from 0.787 → 0.812 on NEU-DET, and 0.667 → 0.689 on GC10-DET.'],
    metrics: [],
    comparisons: [
      { label: 'mAP@50 · NEU-DET', baseline: '0.787', variant: '0.812' },
      { label: 'mAP@50 · GC10-DET', baseline: '0.667', variant: '0.689' },
    ],
    // TODO(bichu): bootstrap 95% CIs for both pairs; then decide whether to call it a clear gain.
    comparisonsNote: 'These are point estimates. Bootstrap confidence intervals are still to come.',
    stack: ['PyTorch', 'YOLO11s'],
    links: { live: null, github: null, frontend: null, backend: null, paper: null },
    cover: null,
    // TODO(bichu): 2–3 before/after sample images in public/assets/iama/, then drop demoPending.
    demo: 'IlluminationSliderDemo',
    demoPending: true,
  },
  {
    slug: 'astrobot',
    title: 'AstroBot — RAG Chatbot',
    role: 'Developer',
    year: '2025',
    status: 'shipped',
    category: 'ml',
    featured: false,
    summary: 'Astrophysics Q&A RAG system with persistent multi-turn memory.',
    problem: 'To enable users to ask and answer questions about the universe, with persistent multi-turn memory.',
    approach: ['Dockerized; FAISS + sentence-transformers with a Pytest validation suite.'],
    results: ['25% retrieval accuracy improvement moving from naive chunking to semantic chunking with overlap.'],
    metrics: [{ value: 25, suffix: '%', label: 'retrieval accuracy improvement' }],
    stack: ['LangChain', 'FastAPI', 'FAISS', 'Docker'],
    links: {
      live: null,
      github: 'https://github.com/Bichu0077/Astrobot',
      frontend: null,
      backend: null,
      paper: null,
    },
    cover: { src: '/assets/astrobot.png', width: 540, height: 491 },
    demo: 'ChunkingDemo',
  },
];
