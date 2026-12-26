import React from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import MetricCard from '../components/MetricCard/MetricCard';
import MetricPair from '../components/MetricPair/MetricPair';
import { cameFromHome } from '../app/navigationManager';
import DemoSlot from '../demos/DemoSlot';
import { hasDemo } from '../demos/registry';
import { pageTitle } from '../app/siteMeta';
import { projects } from '../data/projects';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { CATEGORY_LABELS, coverLayoutId, heatFor, titleLayoutId } from '../sections/Work/workConfig';
import NotFound from './NotFound';
import ProjectCover from '../components/ProjectCover/ProjectCover';
import styles from './CaseStudy.module.css';

const LINK_LABELS = {
  live: 'Live site',
  github: 'GitHub',
  frontend: 'Frontend repo',
  backend: 'Backend repo',
  paper: 'Paper',
};

const isPlaceholder = (value) => typeof value === 'string' && value.startsWith('TODO');

// Back to #work. When this page was opened from the home page, go back through
// history so the scroll position and the originating card are restored.
function BackLink() {
  const navigate = useNavigate();
  const { key } = useLocation();
  const viaHistory = cameFromHome(key);

  return (
    <Link
      to={{ pathname: '/', hash: '#work' }}
      className={styles.back}
      data-nav-back={viaHistory ? '' : undefined}
      onClick={(event) => {
        if (!viaHistory) return;
        event.preventDefault();
        navigate(-1);
      }}
    >
      <FiArrowLeft aria-hidden="true" /> All work
    </Link>
  );
}

// Null links are hidden; TODO placeholders stay visible but aren't links.
export function ProjectLinks({ links }) {
  const entries = Object.entries(LINK_LABELS).filter(([key]) => links[key] != null);
  if (!entries.length) return null;

  return (
    <ul className={styles.links}>
      {entries.map(([key, label]) => (
        <li key={key}>
          {isPlaceholder(links[key]) ? (
            <span className={styles.pendingLink}>{label} · {links[key]}</span>
          ) : (
            <a href={links[key]} className={styles.linkButton} target="_blank" rel="noopener noreferrer">
              {label} <FiArrowUpRight aria-hidden="true" />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Section({ id, title, wide = false, children }) {
  return (
    <section className={wide ? `${styles.section} ${styles.wide}` : styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>{title}</h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

function CaseStudy() {
  const { slug } = useParams();
  const reducedMotion = useReducedMotion();
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  useDocumentMeta(project ? { title: pageTitle(project.title), description: project.summary } : null);

  if (!project) return <NotFound />;

  const { title, category, status, year, role, summary, problem, approach, results, metrics, stack, links, demo } = project;
  const { comparisons = [], comparisonsNote, demoPending = false } = project;
  const next = projects[(index + 1) % projects.length];

  return (
    <article className={styles.page}>
      <header className={styles.header} data-heat={heatFor(slug)}>
        <div className={styles.headerInner}>
          <div>
            <BackLink />
            {/* tabIndex -1: the navigation manager moves focus here on arrival. */}
            <motion.h1 layoutId={titleLayoutId(slug)} tabIndex={-1} className={styles.title}>{title}</motion.h1>
          </div>
          <motion.div layoutId={coverLayoutId(slug)} className={styles.cover}>
            <ProjectCover project={project} />
          </motion.div>
        </div>
      </header>

      {/* Everything except the morphing title and cover fades in just after them. */}
      <motion.div
        className={styles.body}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.4, delay: 0.2 }}
      >
        <Section id="overview" title="Overview">
          <p className={styles.lead}>{summary}</p>
          <dl className={styles.facts}>
            <div><dt>Type</dt><dd>{CATEGORY_LABELS[category]}</dd></div>
            <div><dt>Role</dt><dd>{role}</dd></div>
            <div><dt>Year</dt><dd>{year}</dd></div>
            <div><dt>Status</dt><dd>{status}</dd></div>
            <div><dt>Stack</dt><dd>{stack.join(', ')}</dd></div>
          </dl>
          <ProjectLinks links={links} />
        </Section>

        <Section id="problem" title="Problem">
          <p>{problem}</p>
        </Section>

        {/* Demos that still need the owner’s images stay off the page (demoPending). */}
        {!demoPending && (
          <Section id="demo" title="See it work" wide>
            {hasDemo(demo) ? (
              <DemoSlot name={demo} />
            ) : (
              <div className={styles.demo}>
                <p className={styles.demoLabel}>interactive explainer — coming soon</p>
                {demo && <p className={styles.demoKey}>{demo}</p>}
              </div>
            )}
          </Section>
        )}

        {approach.length > 0 && (
          <Section id="approach" title="Approach">
            <ul className={styles.bullets}>
              {approach.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </Section>
        )}

        {(metrics.length > 0 || comparisons.length > 0 || results.length > 0) && (
          <Section id="results" title="Results">
            {metrics.length > 0 && (
              <div className={styles.metrics}>
                {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
              </div>
            )}
            {comparisons.length > 0 && (
              <div className={styles.comparisons}>
                <div className={styles.metrics}>
                  {comparisons.map((pair) => <MetricPair key={pair.label} {...pair} />)}
                </div>
                {comparisonsNote && <p className={styles.comparisonsNote}>{comparisonsNote}</p>}
              </div>
            )}
            {results.length > 0 && (
              <ul className={styles.bullets}>
                {results.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </Section>
        )}

        <nav className={styles.next} aria-label="Next project">
          <Link to={`/work/${next.slug}`} className={styles.nextLink}>
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>
              {next.title} <FiArrowRight aria-hidden="true" />
            </span>
          </Link>
        </nav>
      </motion.div>
    </article>
  );
}

export default CaseStudy;
