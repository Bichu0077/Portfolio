import React, { useId, useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { experience } from '../../data/experience';
import styles from './Experience.module.css';

function Details({ entry }) {
  return (
    <>
      <ul className={styles.bullets}>
        {entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
      </ul>
      <ul className={styles.tags} aria-label="Tools">
        {entry.tags.map((tag) => <li key={tag}>{tag}</li>)}
      </ul>
    </>
  );
}

// Secondary entries keep their details behind a disclosure button.
function Disclosure({ entry }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Hide details' : 'Show details'}
        <FiChevronDown aria-hidden="true" className={open ? styles.chevronOpen : styles.chevron} />
        <span className="visually-hidden"> for {entry.org}</span>
      </button>
      <div id={detailsId} hidden={!open}>
        <Details entry={entry} />
      </div>
    </>
  );
}

function Experience() {
  return (
    <section id="experience" className={styles.experience} data-heat="5" aria-labelledby="experience-title">
      <div className={styles.inner}>
        <SectionHeading id="experience-title" title="Experience" />
        <ol className={styles.entries}>
          {experience.map((entry) => (
            <li key={`${entry.org}-${entry.role}`} className={styles.entry}>
              <div>
                <p className={entry.tier === 'primary' ? styles.org : `${styles.org} ${styles.minor}`}>{entry.org}</p>
                <p className={styles.when}>{entry.start} – {entry.end}, {entry.location}</p>
              </div>
              <div>
                <h3 className={styles.role}>{entry.role}</h3>
                {entry.tier === 'primary' ? <Details entry={entry} /> : <Disclosure entry={entry} />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Experience;
