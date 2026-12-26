import React from 'react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { achievements } from '../../data/achievements';
import { profile } from '../../data/profile';
import { skills } from '../../data/skills';
import GitHubActivity from './GitHubActivity';
import styles from './About.module.css';

// Pulls the headline out of an achievement's text ("AIR 5331", "350+", "First
// author") so the row can lead with it; the rest becomes the caption.
const STAT_PATTERN = /AIR\s+\d+|\d[\d,]*\+|first author/i;
export function toTile({ title, description }) {
  const match = description.match(STAT_PATTERN);
  if (!match) return { title, stat: null, text: description };
  const text = description.replace(match[0], '').replace(/^[\s,–-]+/, '');
  return { title, stat: match[0], text };
}

function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-title">
      <div className={styles.inner}>
        <SectionHeading id="about-title" title="About" />

        <div className={styles.columns}>
          <div>
            <p className={styles.bio}>{profile.bio}</p>
            {profile.education.map((edu) => (
              <div key={edu.school} className={styles.education}>
                <h3 className={styles.subheading}>Education</h3>
                <p className={styles.school}>{edu.school}</p>
                <p className={styles.degree}>{edu.degree}, {edu.start} – {edu.end}</p>
                {edu.cgpa && <p className={styles.degree}>CGPA <strong className={styles.cgpa}>{edu.cgpa}</strong></p>}
              </div>
            ))}
          </div>

          <div>
            <h3 className={styles.subheading}>Recognition</h3>
            <ul className={styles.rows}>
              {achievements.map((achievement) => {
                const { title, stat, text } = toTile(achievement);
                return (
                  <li key={title} className={styles.row}>
                    <p className={styles.stat}>{stat ?? text}</p>
                    <p className={styles.caption}>{title}{stat && `: ${text}`}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className={`${styles.columns} ${styles.lower}`}>
          <div>
            <h3 className={styles.subheading}>Skills</h3>
            <dl className={styles.skills}>
              {skills.map((group) => (
                <div key={group.title} className={styles.skillGroup}>
                  <dt>{group.title}</dt>
                  <dd>{group.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
          <GitHubActivity />
        </div>
      </div>
    </section>
  );
}

export default About;
