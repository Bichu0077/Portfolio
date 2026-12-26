import React from 'react';
import { SITE_META } from '../app/siteMeta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import Hero from '../sections/Hero/Hero';
import Work from '../sections/Work/Work';
import Experience from '../sections/Experience/Experience';
import About from '../sections/About/About';
import Contact from '../sections/Contact/Contact';

// Hash scrolling and scroll restoration live in app/navigationManager.js.
function Home() {
  useDocumentMeta(SITE_META);

  return (
    <>
      <Hero />
      <Work />
      <Experience />
      <About />
      <Contact />
    </>
  );
}

export default Home;
