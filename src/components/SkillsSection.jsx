import React from 'react';
import { Container } from 'react-bootstrap';
import FadeInWrapper from './FadeInWrapper';
import SectionHeading from './SectionHeading';
import SkillCard from './SkillCard';

const SkillsSection = ({ skills }) => <section id="skills"><Container className="section-container"><FadeInWrapper><div className="section-heading split-heading"><SectionHeading eyebrow="The toolkit" title="Curious by" italicTitle="default." /><p>I work comfortably between visual details and systems thinking, choosing the tool that best serves the idea.</p></div><div className="skills-grid">{skills.map((skill) => <SkillCard key={skill.title} {...skill} />)}</div></FadeInWrapper></Container></section>;

export default SkillsSection;
