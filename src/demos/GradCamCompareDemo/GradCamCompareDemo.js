import React from 'react';
import ImageCompareDemo from '../ImageCompareDemo/ImageCompareDemo';

export const MANIFEST_URL = '/assets/thermal/manifest.json';
const LABELS = { before: 'baseline', after: '5-level BiFPN' };

const STATUSES = {
  start: 'Grad-CAM on the same thermal image: the YOLOv11n baseline on the left, the 5-level BiFPN variant on the right.',
  before: 'Mostly the baseline’s Grad-CAM: the regions that drove its detection.',
  after: 'Mostly the 5-level BiFPN’s Grad-CAM on the same image.',
  settle: 'Drag the divider, or focus it and use the arrow keys, to compare the two maps.',
  manual: (p) => `${p}% baseline, ${100 - p}% 5-level BiFPN.`,
};

/** Thermal anomaly detection (honours project): baseline vs BiFPN Grad-CAM. */
function GradCamCompareDemo() {
  return (
    <ImageCompareDemo
      manifestUrl={MANIFEST_URL}
      title="Grad-CAM: baseline vs 5-level BiFPN"
      description="Real Grad-CAM outputs for the same wind-turbine thermal image from the two models. Slide to compare where each one looks."
      labels={LABELS}
      statuses={STATUSES}
      note="Ongoing project: these maps come from the current stage of the study and may change."
      placeholder={(
        <>
          <p>Grad-CAM image pairs go here. Ongoing project.</p>
          <p>
            TODO(bichu): copy 3–4 Grad-CAM pairs to public/assets/thermal/ as &lt;id&gt;-baseline.webp and
            &lt;id&gt;-bifpn.webp, and list them in manifest.json.
          </p>
        </>
      )}
    />
  );
}

export default GradCamCompareDemo;
