import React from 'react';
import { Button, Container } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import FadeInWrapper from './FadeInWrapper';

function AboutSection({ onResume }) {
  return <section id="about" className="hero-section"><Container className="hero-inner"><div className="hero-copy"><FadeInWrapper><p className="eyebrow">Portfolio / 2026</p><h1>Building useful things<br /><em>with intent.</em></h1><p className="hero-intro">I’m Bichu Devnarayan, a software developer working across full-stack web applications and machine learning. I like clear interfaces, curious problems, and shipping work that earns its place.</p><div className="hero-actions"><Button variant="primary" onClick={onResume}>Download resume <FiArrowUpRight /></Button><a href="#contact" className="text-link">Let’s talk <FiArrowUpRight /></a></div></FadeInWrapper></div><motion.div className="portrait-stage" initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1, delay: 0.2 }}><div className="portrait-note">Available for<br />new conversations</div><img src="/assets/Bichupic.png" alt="Bichu Devnarayan" className="profile-image" /><span className="portrait-index">01 / 04</span></motion.div></Container></section>;
}

export default AboutSection;
