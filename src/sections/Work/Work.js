import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { FiGrid, FiList } from 'react-icons/fi';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { projects } from '../../data/projects';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import ProjectBand from './ProjectBand';
import ProjectTable from './ProjectTable';
import { FILTERS, VIEWS, VIEW_STORAGE_KEY, isFilter, matchesFilter } from './workConfig';
import styles from './Work.module.css';

const MOTION = { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] };
const INSTANT = { duration: 0 };
const isView = (value) => VIEWS.includes(value);

const counts = Object.fromEntries(
  FILTERS.map(({ id }) => [id, projects.filter((project) => matchesFilter(project, id)).length]),
);

function Work() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [view, setView] = useLocalStorage(VIEW_STORAGE_KEY, 'grid', isView);

  const requested = searchParams.get('filter');
  const filter = isFilter(requested) ? requested : 'all';
  const visible = projects.filter((project) => matchesFilter(project, filter));
  const featured = visible.filter((project) => project.featured);
  const more = visible.filter((project) => !project.featured);
  const filterLabel = FILTERS.find(({ id }) => id === filter).label;

  // The filter lives in the URL (?filter=ml#work) so filtered views are shareable.
  // Replace, not push: chip clicks shouldn't pile up history entries.
  const setFilter = (id) => {
    const params = new URLSearchParams(searchParams);
    if (id === 'all') params.delete('filter');
    else params.set('filter', id);
    const search = params.toString();
    navigate({ search: search ? `?${search}` : '', hash: '#work' }, { replace: true, preventScrollReset: true });
  };

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <div className={styles.inner}>
        <SectionHeading id="work-title" title="Selected work" />

        <div className={styles.toolbar}>
          <div className={styles.chips} role="group" aria-label="Filter projects by category">
            {FILTERS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={styles.chip}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
                <span className={styles.count} aria-hidden="true">{counts[id]}</span>
              </button>
            ))}
          </div>
          <div className={styles.views} role="group" aria-label="Layout">
            <button type="button" className={styles.viewButton} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
              <FiGrid aria-hidden="true" /> Grid
            </button>
            <button type="button" className={styles.viewButton} aria-pressed={view === 'list'} onClick={() => setView('list')}>
              <FiList aria-hidden="true" /> List
            </button>
          </div>
        </div>

        <p className={styles.status} aria-live="polite">
          {visible.length} of {projects.length} projects
        </p>
      </div>

      {/* Reduced motion: same components, zero-duration transitions, so changes are instant. */}
      <MotionConfig transition={reducedMotion ? INSTANT : MOTION}>
        {view === 'grid' ? (
          <ul className={styles.bands}>
            <AnimatePresence mode="popLayout" initial={false}>
              {[...featured, ...more].map((project) => (
                <ProjectBand key={project.slug} project={project} compact={!project.featured} />
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className={`${styles.inner} ${styles.tableWrap}`}>
            <ProjectTable projects={[...featured, ...more]} caption={`Projects: ${filterLabel}`} />
          </div>
        )}
      </MotionConfig>
    </section>
  );
}

export default Work;
