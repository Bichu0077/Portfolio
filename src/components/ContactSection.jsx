import React from 'react';
import { Container } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaEnvelope, FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import FadeInWrapper from './FadeInWrapper';

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/Bichu0077', icon: <FaGithub /> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/bichu-devnarayan-2b9b4b288/', icon: <FaLinkedin /> },
  { label: 'X', href: 'https://x.com/BichuDev_2005', icon: <FaTwitter /> },
  { label: 'Email', href: 'mailto:bichudnarayan@gmail.com', icon: <FaEnvelope /> },
];

const ContactSection = () => <section id="contact" className="band-section contact-section"><Container className="section-container"><FadeInWrapper><div className="contact-panel"><div><p className="eyebrow">Have a good idea?</p><h2>Let’s make<br /><em>it real.</em></h2></div><div className="contact-info"><p>Feel free to reach out for collaborations or just a friendly chat.</p><a href="mailto:bichudnarayan@gmail.com" className="email-link">bichudnarayan@gmail.com <FiArrowUpRight /></a><div className="social-links">{socialLinks.map((social) => <motion.a key={social.label} href={social.href} target={social.href.startsWith('http') ? '_blank' : undefined} rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined} whileHover={{ y: -4 }} aria-label={social.label}>{social.icon}</motion.a>)}</div></div></div></FadeInWrapper></Container></section>;

export default ContactSection;
