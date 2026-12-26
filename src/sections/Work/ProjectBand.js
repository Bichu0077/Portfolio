import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CaseStudy } from '../../app/pages';
import ProjectCover from '../../components/ProjectCover/ProjectCover';
import { CATEGORY_LABELS, coverLayoutId, heatFor, titleLayoutId } from './workConfig';
import styles from './ProjectBand.module.css';

const presence = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * One project as a full-width band in its step of the colour map. `compact`
 * bands (the non-featured projects) are a shorter row with a small figure.
 * A direct child of AnimatePresence (popLayout), so it takes framer-motion's ref.
 */
function ProjectBand({ ref, project, compact = false }) {
  const { slug, title, category, status, year, summary, stack } = project;

  return (
    <motion.li ref={ref} layout="position" {...presence} data-heat={heatFor(slug)} className={compact ? styles.compact : styles.band}>
      {/* Fetch the case-study chunk on intent, so a click never shows a Suspense
          fallback (which would break the cover/title morph). */}
      <article
        className={styles.inner}
        onPointerEnter={CaseStudy.preload}
        onFocus={CaseStudy.preload}
        onTouchStart={CaseStudy.preload}
      >
        <div className={styles.copy}>
          <p className={styles.meta}>{CATEGORY_LABELS[category]}, {status}, {year}</p>
          <motion.h3 layoutId={titleLayoutId(slug)} className={styles.title}>
            <Link to={`/work/${slug}`} className={styles.link}>{title}</Link>
          </motion.h3>
          <p className={styles.summary}>{summary}</p>
          <p className={styles.stack}><span className="visually-hidden">Built with </span>{stack.join(', ')}</p>
        </div>
        <motion.div layoutId={coverLayoutId(slug)} className={styles.cover}>
          <ProjectCover project={project} decorative />
        </motion.div>
      </article>
    </motion.li>
  );
}

export default ProjectBand;
