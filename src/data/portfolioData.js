import {
  FiCode,
  FiServer,
  FiCpu,
  FiTool,
  FiCloud,
} from 'react-icons/fi';

export const skills = [
  {
    icon: <FiCode />,
    title: 'Languages',
    skills: ['Python', 'C++', 'C', 'Java', 'JavaScript', 'TypeScript'],
    size: 'large',
  },
  {
    icon: <FiServer />,
    title: 'Backend & Web',
    skills: ['React', 'Node.js', 'FastAPI', 'Django', 'REST APIs'],
  },
  {
    icon: <FiCpu />,
    title: 'Machine Learning & AI',
    skills: [
      'PyTorch',
      'TensorFlow',
      'Scikit-learn',
      'LangChain',
      'Transformers',
      'Deep Learning',
      'NLP',
    ],
    size: 'wide',
  },
  {
    icon: <FiTool />,
    title: 'Databases & Tools',
    skills: [
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'Git',
      'GitHub',
      'Docker',
      'Linux',
    ],
  },
  {
    icon: <FiCloud />,
    title: 'Cloud & Deployment',
    skills: ['AWS', 'GCP', 'GitHub Actions', 'CI/CD'],
  },
];

export const projects = [

    
  {
    title: 'TurfTrack',
    tagline: 'A secure full-stack booking platform with real-time management',
    description:
      'Built a full-stack booking system with tentative reservations and auto-expiry to prevent double-booking. Integrated Razorpay payments with HMAC-SHA256 verification, real-time admin analytics, and OTP-based authentication with reliable fallback delivery.',
    image: '/assets/turftrack.png',
    link: '#',
    source: 'https://github.com/Bichu0077/Turf-Track_fe',
    tech: ['React', 'TypeScript', 'Node.js', 'Supabase', 'Razorpay'],
  },

  {
    title: 'AstroBot',
    tagline: 'A production-ready RAG assistant for astrophysics Q&A',
    description:
      'Built a retrieval-augmented generation system for astrophysics questions with persistent multi-turn memory. Improved retrieval accuracy by 25% using semantic chunking and overlap strategies, with FAISS and sentence-transformers for retrieval.',
    image: '/assets/astrobot.png',
    link: '#',
    source: 'https://github.com/Bichu0077/Astrobot',
    tech: ['LangChain', 'FastAPI', 'FAISS', 'Docker', 'Python'],
  },

  {
    title: 'CodeLens',
    tagline: 'An AI-powered coding platform for solving and debugging problems',
    description:
      'Built a LeetCode-style coding platform with Monaco Editor, JWT authentication, real-time submissions, and secure Docker-based code execution. Added WebSocket result streaming and contextual AI hints generated from failing test cases and user submissions.',
    image: '/assets/codelens.png',
    link: '#',
    source: 'https://github.com/Bichu0077/CodeLens',
    tech: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Docker'],
  },


  {
    title: 'Vision-Language Image Captioning',
    tagline: 'A lightweight vision-language model for image caption generation',
    description:
      'Built a vision-language captioning system using DINO Swin-L visual features and a Cross-Attentive GRU decoder with token-level cross-attention and gated multimodal fusion. Improved CIDEr from 0.1200 to 0.2135 through ablation-driven architectural refinements.',
    image: '/assets/captioning.png',
    link: '#',
    source: '#',
    tech: ['PyTorch', 'MMDetection', 'Transformers', 'Flickr30k'],
  },


  {
    title: 'Thermal Fault Detection',
    tagline: 'Computer vision for wind-turbine fault detection from thermal imagery',
    description:
      'Developing a computer vision pipeline for detecting faults in wind-turbine components using thermal infrared imagery from the KI-VISIR dataset. The project includes annotation preprocessing, YOLO-based detection, progressive training experiments, and detailed error analysis.',
    image: '/assets/thermal-fault.png',
    link: '#',
    source: '#',
    tech: ['PyTorch', 'YOLO', 'OpenCV', 'Computer Vision'],
  },
];

export const achievements = [
  {
    title: 'IEEE GCON 2026',
    issuer: 'IEEE',
    date: '2026',
    description:
      'First author of a paper on benchmarking object detection models in MMDetection and improving vision-language generation with decoder architectures; accepted for publication.',
  },
  {
    title: 'GATE 2026',
    issuer: 'GATE',
    date: '2026',
    description:
      'Secured an All India Rank of 5331 in Computer Science.',
  },
  {
    title: '250+ LeetCode Problems',
    issuer: 'LeetCode',
    date: '2026',
    description:
      'Solved 250+ data structures and algorithms problems primarily using C++.',
  },
  {
    title: 'GameDev Utopia',
    issuer: 'IIIT Kottayam',
    date: '2025',
    description:
      'Served as PR & Social Media Lead, driving promotion and outreach for technical events and game jams.',
  },
];