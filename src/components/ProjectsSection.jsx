import React from 'react';
import { Container } from 'react-bootstrap';
import FadeInWrapper from './FadeInWrapper';
import ProjectCard from './ProjectCard';
import SectionHeading from './SectionHeading';

const ProjectsSection = ({ projects }) => <section id="projects" className="band-section"><Container className="section-container"><FadeInWrapper><SectionHeading eyebrow="Selected work" title="Things I’ve made" italicTitle="along the way." description="Three projects, each an exercise in making complexity feel a little more human." /><div className="project-grid">{projects.map((project, index) => <ProjectCard key={project.title} {...project} index={index} />)}</div></FadeInWrapper></Container></section>;

export default ProjectsSection;
