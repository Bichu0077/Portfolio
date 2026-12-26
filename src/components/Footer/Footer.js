import React from 'react';
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './Footer.module.css';

const LINKS = [
  { label: 'GitHub', href: profile.github, Icon: FiGithub, external: true },
  { label: 'LinkedIn', href: profile.linkedin, Icon: FiLinkedin, external: true },
  { label: 'Email', href: `mailto:${profile.email}`, Icon: FiMail, external: false },
];

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.meta}>
          © {new Date().getFullYear()} {profile.name}, {profile.location}
        </p>
        <ul className={styles.links}>
          {LINKS.map(({ label, href, Icon, external }) => (
            <li key={label}>
              <a
                href={href}
                className={styles.link}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                <Icon aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
