import React from 'react';
import Picture from '../Picture/Picture';
import ProjectFigure, { hasFigure } from '../ProjectFigure/ProjectFigure';
import styles from './ProjectCover.module.css';

/** A project's drawn figure; projects without one fall back to their cover image. */
function ProjectCover({ project, decorative = false }) {
  const { slug, title, cover } = project;
  if (hasFigure(slug)) return <ProjectFigure slug={slug} decorative={decorative} />;
  if (!cover) return <div className={styles.empty} />;
  return (
    <Picture
      src={cover.src}
      width={cover.width}
      height={cover.height}
      alt={decorative ? '' : `${title} preview`}
      loading={decorative ? 'lazy' : undefined}
      className={styles.image}
    />
  );
}

export default ProjectCover;
