import React, { useEffect, useState } from 'react';
import AboutSection from './components/AboutSection';
import AchievementsSection from './components/AchievementsSection';
import ContactSection from './components/ContactSection';
import ProjectsSection from './components/ProjectsSection';
import ResumeModal from './components/ResumeModal';
import SiteFooter from './components/SiteFooter';
import SiteNav from './components/SiteNav';
import SkillsSection from './components/SkillsSection';
import LoadingScreen from './components/LoadingScreen';
import { achievements, projects, skills } from './data/portfolioData';
import './App.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoaderExiting, setIsLoaderExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setIsLoaderExiting(true), 850);
    const removeTimer = window.setTimeout(() => setIsLoading(false), 1250);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  useEffect(() => {
    try {
      setDarkMode(window.localStorage.getItem('theme') === 'dark');
    } catch (error) {
      setDarkMode(false);
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    } catch (error) {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }, [darkMode]);

  return <div className="app-shell">
    {isLoading && <LoadingScreen isExiting={isLoaderExiting} />}
    <SiteNav darkMode={darkMode} onToggleTheme={() => setDarkMode(!darkMode)} />
    <main>
      <AboutSection onResume={() => setShowModal(true)} />
      <ProjectsSection projects={projects} />
      <SkillsSection skills={skills} />
      <AchievementsSection achievements={achievements} />
      <ContactSection />
    </main>
    <SiteFooter />
    <ResumeModal show={showModal} onHide={() => setShowModal(false)} />
  </div>;
}

export default App;
