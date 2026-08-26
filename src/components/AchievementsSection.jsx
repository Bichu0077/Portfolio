import React from 'react';
import { Container } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FiAward } from 'react-icons/fi';
import FadeInWrapper from './FadeInWrapper';
import SectionHeading from './SectionHeading';

const AchievementsSection = ({ achievements }) => <section id="achievements" className="achievements-section"><Container className="section-container"><FadeInWrapper><div className="section-heading split-heading"><SectionHeading eyebrow="A work in progress" title="Small wins," italicTitle="kept close." dark /><p>Milestones belong here too. This is a living record of the moments that sharpened the work.</p></div><div className="achievement-grid">{achievements.map((achievement, index) => <motion.article className="achievement-item" key={achievement.title} whileHover={{ x: 6 }}><span className="achievement-number">0{index + 1}</span><FiAward /><div><p className="achievement-date">{achievement.date}</p><h3>{achievement.title}</h3><p className="achievement-issuer">{achievement.issuer}</p><p>{achievement.description}</p></div></motion.article>)}</div></FadeInWrapper></Container></section>;

export default AchievementsSection;
