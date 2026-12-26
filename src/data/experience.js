// Order matters: primary entries first, secondary entries render compact.
export const experience = [
  {
    role: 'Junior Software Developer Intern',
    org: 'Pupilfirst',
    location: 'Remote',
    start: 'Jun 2025',
    end: 'Oct 2025',
    tier: 'primary',
    bullets: [
      'Engineered RESTful APIs for the CARE health platform (Node.js, PostgreSQL) with transaction-safe concurrency controls that eliminated data corruption under simultaneous updates.',
      'Built an automated Playwright suite of 15+ integration tests covering critical production paths, cutting manual regression time.',
      'Diagnosed and fixed 5 production bugs in TypeScript/JavaScript affecting data consistency and API reliability; introduced a code-review checklist to curb recurring defects.',
    ],
    tags: ['Node.js', 'PostgreSQL', 'TypeScript', 'Playwright'],
  },
  {
    role: 'ML Research Intern',
    org: 'IIIT Nagpur',
    location: 'Nagpur',
    start: 'Jun 2025',
    end: 'Aug 2025',
    tier: 'primary',
    bullets: [
      'Benchmarked 11 object detection models (Faster R-CNN, YOLOX, ATSS, DINO, etc.) in MMDetection on COCO 2017 val, comparing mAP, inference latency and feature richness; selected DINO Swin-L as the visual encoder.',
      'Designed a Cross-Attentive GRU (CA-GRU) decoder with global visual initialization and gated multimodal fusion, improving CIDEr from 0.1200 to 0.2135 (78% relative gain) through ablations.',
      'Curated a 3,319-image Flickr30k subset for resource-constrained captioning experiments; first author of the resulting IEEE GCON 2026 paper.',
    ],
    tags: ['PyTorch', 'MMDetection', 'Vision-Language'],
  },
  {
    role: 'Research Intern (Quantum Machine Learning)',
    org: 'NIT Warangal',
    location: 'Remote',
    start: 'Aug 2025',
    end: 'Mar 2026',
    tier: 'secondary',
    bullets: [
      'Researched quantum and quantum-inspired models (quantum autoencoders, hybrid quantum–classical architectures) for anomaly detection.',
      'Studied variational quantum algorithms and explored hybrid quantum–classical anomaly detection pipelines.',
    ],
    tags: ['Qiskit', 'PennyLane', 'Quantum ML'],
  },
];
