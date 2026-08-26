import React from 'react';
import { FiArrowUpRight } from 'react-icons/fi';

const ProjectCard = ({ title, tagline, description, image, link, source, tech = [], index = 0 }) => (
  <article className="project-card">
    <div className="project-media" style={{ backgroundImage: `url("${image}")` }}><img src={image} alt={`${title} project preview`} /></div>
    <div className="project-content"><span className="project-number">0{index + 1} / PROJECT</span><h3>{title}</h3><p className="project-tagline">{tagline}</p><p>{description}</p><div className="tech-stack">{tech.map((item) => <span className="tech-tag" key={item}>{item}</span>)}</div><div className="project-links">{link && <a href={link} target="_blank" rel="noopener noreferrer">Live link <FiArrowUpRight /></a>}{source && <a href={source} target="_blank" rel="noopener noreferrer">Repo <FiArrowUpRight /></a>}</div></div>
  </article>
);

export default ProjectCard;
