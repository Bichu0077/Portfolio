import React, { useEffect, useState } from 'react';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { FiMoon, FiSun } from 'react-icons/fi';

const links = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

function SiteNav({ darkMode, onToggleTheme }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('about');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const sections = links.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, .2, .5] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setIsMenuOpen(false);
  return <Navbar expand="lg" className="site-nav fixed-top" expanded={isMenuOpen}>
    <Container><Navbar.Brand href="#about" onClick={closeMenu}>Bichu<span>Dev</span></Navbar.Brand><Navbar.Toggle aria-controls="site-navigation" onClick={() => setIsMenuOpen(!isMenuOpen)} /><Navbar.Collapse id="site-navigation"><Nav className="ms-auto">{links.map((link) => <Nav.Link key={link.id} href={`#${link.id}`} onClick={closeMenu} className={activeSection === link.id ? 'active' : ''}>{link.label}</Nav.Link>)}<Button variant="link" className="theme-toggle ms-lg-3" onClick={onToggleTheme} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>{darkMode ? <FiSun /> : <FiMoon />}</Button></Nav></Navbar.Collapse></Container>
  </Navbar>;
}

export default SiteNav;
