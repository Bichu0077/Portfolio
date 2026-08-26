import React from 'react';
import { Container } from 'react-bootstrap';

const SiteFooter = () => <footer className="site-footer"><Container><div className="d-flex flex-column flex-md-row justify-content-between align-items-center"><p>© {new Date().getFullYear()} Bichu Devnarayan</p><div className="footer-links"><a href="https://github.com/Bichu0077" target="_blank" rel="noopener noreferrer">GitHub</a><a href="https://www.linkedin.com/in/bichu-devnarayan-2b9b4b288/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://x.com/BichuDev_2005" target="_blank" rel="noopener noreferrer">X</a></div></div></Container></footer>;

export default SiteFooter;
