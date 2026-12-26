import React from 'react';
import styles from './ProjectFigure.module.css';

// One drawn figure per project, on a 640 × 360 board: how the thing works, using
// only facts from data/projects.js. Colours are the heat-band tokens, so a figure
// takes on the band it sits in.

function SlotRace() {
  return (
    <>
      <text x="36" y="103" className={styles.strong}>User A</text>
      <rect x="150" y="66" width="220" height="60" className={styles.hot} />
      <rect x="370" y="66" width="234" height="60" className={styles.ink} />
      <text x="168" y="103" className={styles.onHot}>Slot held</text>
      <text x="388" y="103" className={styles.onInk}>Confirmed</text>
      <text x="36" y="237" className={styles.strong}>User B</text>
      <rect x="240" y="200" width="130" height="60" className={styles.dashed} />
      <text x="258" y="237">Blocked</text>
      <path d="M240 126V200M370 126V200" className={styles.thin} />
      <path d="M150 304H604" className={styles.thin} />
      <text x="150" y="334" className={styles.small}>Same slot, same moment</text>
    </>
  );
}

function Cider() {
  // Bar widths are proportional to the scores.
  return (
    <>
      <text x="36" y="54" className={styles.small}>CIDEr on a curated Flickr30k subset</text>
      <rect x="36" y="78" width="319" height="84" className={styles.ink} opacity="0.35" />
      <text x="56" y="131" className={styles.big}>0.1200</text>
      <rect x="36" y="178" width="568" height="112" className={styles.hot} />
      <text x="56" y="253" className={`${styles.huge} ${styles.onHot}`}>0.2135</text>
      <text x="36" y="328" className={styles.small}>With the CA-GRU decoder: 78% relative gain</text>
    </>
  );
}

function Sandbox() {
  return (
    <>
      <path d="M150 180H214M426 180H490" className={styles.thick} />
      <rect x="30" y="140" width="126" height="80" className={styles.ink} />
      <text x="93" y="187" textAnchor="middle" className={styles.onInk}>Submit</text>
      <rect x="214" y="46" width="212" height="268" className={styles.outline} />
      <text x="236" y="86" className={styles.strong}>Docker</text>
      {['CPU limit', 'Memory limit', 'Timeout'].map((label, i) => (
        <g key={label}>
          <text x="236" y={132 + i * 62} className={styles.small}>{label}</text>
          <rect x="236" y={142 + i * 62} width="168" height="10" className={styles.ink} opacity="0.3" />
          <rect x="236" y={142 + i * 62} width={[108, 72, 146][i]} height="10" className={styles.ink} />
        </g>
      ))}
      <rect x="484" y="140" width="126" height="80" className={styles.hot} />
      <text x="547" y="187" textAnchor="middle" className={styles.onHot}>Results</text>
    </>
  );
}

function Turbine() {
  const cells = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const heat = Math.exp(-((col - 2) ** 2 + (row - 2) ** 2) / 2.6);
      cells.push(<rect key={`${row}-${col}`} x={245 + col * 30} y={65 + row * 30} width="28" height="28" className={styles.hot} opacity={heat.toFixed(2)} />);
    }
  }
  return (
    <>
      <path d="M311 150L303 340H337L329 150Z" className={styles.ink} />
      {[-90, 30, 150].map((angle) => (
        <path key={angle} d="M320 128L400 118L474 137L400 147L320 152Z" transform={`rotate(${angle} 320 140)`} className={styles.ink} />
      ))}
      {cells}
      <rect x="238" y="58" width="164" height="164" className={styles.outline} />
    </>
  );
}

function Steel() {
  const scratches = 'M92 246L188 118M150 270L262 124M236 262L300 176';
  return (
    <>
      <rect x="36" y="40" width="276" height="280" className={styles.ink} opacity="0.85" />
      <path d={scratches} className={styles.scratchDim} />
      <rect x="328" y="40" width="276" height="280" className={styles.hot} />
      <path d={scratches} transform="translate(292 0)" className={styles.scratch} />
      <rect x="366" y="100" width="206" height="186" className={styles.boxOnHot} />
    </>
  );
}

function Chunks() {
  const lines = [540, 500, 556, 470, 530, 450];
  return (
    <>
      {lines.map((width, i) => (
        <rect key={width} x="42" y={58 + i * 44} width={width} height="16" className={styles.ink} opacity={i >= 2 && i <= 4 ? 1 : 0.4} />
      ))}
      <rect x="24" y="128" width="592" height="134" className={styles.outlineHot} />
      <rect x="24" y="40" width="592" height="128" className={styles.dashed} />
    </>
  );
}

const FIGURES = {
  turftrack: { Figure: SlotRace, label: 'User A holds a slot, pays and is confirmed. User B is blocked while the hold is active.' },
  'vision-language-captioning': { Figure: Cider, label: 'Bar chart: CIDEr rises from 0.1200 to 0.2135 with the CA-GRU decoder.' },
  codelens: { Figure: Sandbox, label: 'Submitted code runs in a Docker container with CPU, memory and time limits, then returns results.' },
  'thermal-anomaly-detection': { Figure: Turbine, label: 'Drawing of a wind turbine with a heatmap centred on its hub.' },
  'iama-net': { Figure: Steel, label: 'Drawing of a dim steel surface beside the same surface with even lighting, its scratches now boxed.' },
  astrobot: { Figure: Chunks, label: 'Drawing of a text split into overlapping chunks, one of them retrieved.' },
};

export const hasFigure = (slug) => Boolean(FIGURES[slug]);

/** `decorative` hides it from assistive tech where the text beside it says the same. */
function ProjectFigure({ slug, decorative = false }) {
  const entry = FIGURES[slug];
  if (!entry) return null;
  const { Figure, label } = entry;
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label };
  return (
    <svg viewBox="0 0 640 360" className={styles.figure} {...a11y}>
      <Figure />
    </svg>
  );
}

export default ProjectFigure;
