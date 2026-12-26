import React from 'react';
import { FiCopy, FiFileText, FiGithub, FiLinkedin } from 'react-icons/fi';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { profile } from '../../data/profile';
import { useCopyEmail } from '../../hooks/useCopyEmail';
import styles from './Contact.module.css';

const SOCIALS = [
  { label: 'GitHub', href: profile.github, Icon: FiGithub },
  { label: 'LinkedIn', href: profile.linkedin, Icon: FiLinkedin },
];

function Contact() {
  const copyEmail = useCopyEmail();

  return (
    <section id="contact" className={styles.contact} data-heat="2" aria-labelledby="contact-title">
      <div className={styles.inner}>
        <SectionHeading id="contact-title" title="Let’s talk" />
        <p className={styles.lead}>Email is the fastest way to reach me.</p>

        <div className={styles.cta}>
          <a href={`mailto:${profile.email}`} className={styles.email}>
            {profile.email}
          </a>
          <button type="button" className={styles.copy} onClick={copyEmail}>
            <FiCopy aria-hidden="true" /> Copy email
          </button>
        </div>

        <ul className={styles.links}>
          {SOCIALS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a href={href} className={styles.link} target="_blank" rel="noopener noreferrer">
                <Icon aria-hidden="true" /> {label}
              </a>
            </li>
          ))}
          <li>
            <a href={profile.resume} className={styles.link} target="_blank" rel="noopener noreferrer">
              <FiFileText aria-hidden="true" /> Resume (PDF)
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default Contact;
