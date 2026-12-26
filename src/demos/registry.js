import { lazyWithPreload } from '../app/lazyWithPreload';

// Demo key (a project's `demo` field) → lazily loaded component. Each demo is its
// own chunk, so demo code never ships with the home page or other case studies.
// Keys without an entry render the "coming soon" placeholder.
export const demos = {
  SlotRaceDemo: lazyWithPreload(() => import('./SlotRaceDemo/SlotRaceDemo')),
  SandboxPipelineDemo: lazyWithPreload(() => import('./SandboxPipelineDemo/SandboxPipelineDemo')),
  ChunkingDemo: lazyWithPreload(() => import('./ChunkingDemo/ChunkingDemo')),
  AttentionCaptionDemo: lazyWithPreload(() => import('./AttentionCaptionDemo/AttentionCaptionDemo')),
  GradCamCompareDemo: lazyWithPreload(() => import('./GradCamCompareDemo/GradCamCompareDemo')),
  IlluminationSliderDemo: lazyWithPreload(() => import('./IlluminationSliderDemo/IlluminationSliderDemo')),
};

export const hasDemo = (key) => Boolean(key && demos[key]);
