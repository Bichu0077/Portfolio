import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CaseStudy } from '../../app/pages';
import { CATEGORY_LABELS } from './workConfig';
import styles from './ProjectTable.module.css';

const presence = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

function ProjectTable({ projects, caption }) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.yearCell}>Year</th>
            <th scope="col">Title</th>
            <th scope="col">Category</th>
            <th scope="col" className={styles.stackCell}>Stack</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {projects.map(({ slug, year, title, category, stack, status }) => (
              <motion.tr
                key={slug}
                layout
                {...presence}
                className={styles.row}
                onPointerEnter={CaseStudy.preload}
                onFocus={CaseStudy.preload}
                onTouchStart={CaseStudy.preload}
              >
                <td className={`${styles.mono} ${styles.yearCell}`}>{year}</td>
                <th scope="row" className={styles.title}>
                  <Link to={`/work/${slug}`} className={styles.link}>{title}</Link>
                  {/* Narrow screens drop the Year column and show it here instead
                      (display: none elsewhere, so it's never announced twice). */}
                  <span className={styles.inlineYear}>{year}</span>
                </th>
                <td className={styles.mono}>{CATEGORY_LABELS[category]}</td>
                <td className={`${styles.stackCell} ${styles.stack}`}>{stack.join(', ')}</td>
                <td className={`${styles.mono} ${styles[status]}`}>{status}</td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

export default ProjectTable;
