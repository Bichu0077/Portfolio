import React from 'react';
import ImageCompareDemo from '../ImageCompareDemo/ImageCompareDemo';

export const MANIFEST_URL = '/assets/iama/manifest.json';
const LABELS = { before: 'original', after: 'normalised' };

const STATUSES = {
  start: 'The same steel surface sample: as captured on the left, after illumination normalisation on the right.',
  before: 'Mostly the original capture, with its uneven lighting.',
  after: 'Mostly the illumination-normalised image the detector sees.',
  settle: 'Drag the divider, or focus it and use the arrow keys, to compare.',
  manual: (p) => `${p}% original, ${100 - p}% normalised.`,
};

/** IAMA-Net: steel surface samples before and after illumination normalisation. */
function IlluminationSliderDemo() {
  return (
    <ImageCompareDemo
      manifestUrl={MANIFEST_URL}
      title="Illumination normalisation"
      description="Steel surface samples before and after the illumination-normalisation step that feeds IAMA-Net's attention."
      labels={LABELS}
      statuses={STATUSES}
      placeholder={(
        <>
          <p>Before/after steel surface samples go here.</p>
          <p>
            TODO(bichu): add 2–3 pairs to public/assets/iama/ as &lt;id&gt;-original.webp and
            &lt;id&gt;-normalised.webp, and list them in manifest.json.
          </p>
        </>
      )}
    />
  );
}

export default IlluminationSliderDemo;
