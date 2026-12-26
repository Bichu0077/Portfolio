import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiRotateCcw } from 'react-icons/fi';
import { profile } from '../../data/profile';
import { useBoot } from '../../hooks/useBoot';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../hooks/useTheme';
import { createAttention } from './attention';
import Picture from '../../components/Picture/Picture';
import styles from './Hero.module.css';

const WORDS = profile.tagline.split(' ');

function Hero() {
  const photoRef = useRef(null);
  const canvasRef = useRef(null);
  const attentionRef = useRef(null);
  // Index of the word being attended to; null when the map is at rest.
  const [active, setActive] = useState(null);

  const { booted } = useBoot();
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();

  useEffect(() => {
    if (!booted) return undefined;
    const attention = createAttention({
      canvas: canvasRef.current,
      img: photoRef.current,
      words: WORDS,
      reducedMotion,
      onWord: setActive,
    });
    attentionRef.current = attention;
    attention.play();
    return () => {
      attention.destroy();
      attentionRef.current = null;
    };
  }, [booted, reducedMotion]);

  useEffect(() => {
    attentionRef.current?.refreshStyle();
  }, [theme]);

  const attend = (index) => {
    setActive(index);
    attentionRef.current?.focus(index);
  };

  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-name">
      <div className={styles.copy}>
        <div>
          <h1 id="hero-name" className={styles.name}>{profile.name}</h1>
          <p className={styles.role}>ML engineer and full-stack developer, {profile.location}</p>
        </div>

        {/* Pointing at a word is an extra on top of plain text; keyboard users get Replay. */}
        <p className={active === null ? styles.tagline : `${styles.tagline} ${styles.attending}`} onPointerLeave={() => attend(null)}>
          {WORDS.map((word, index) => (
            <React.Fragment key={`${word}-${index}`}>
              <span
                className={active === index ? `${styles.word} ${styles.active}` : styles.word}
                onPointerEnter={() => attend(index)}
              >
                {word}
              </span>
              {index < WORDS.length - 1 && ' '}
            </React.Fragment>
          ))}
        </p>

        <div>
          <div className={styles.ctas}>
            <Link to={{ pathname: '/', hash: '#work' }} className={styles.primary}>
              View work <FiArrowDown aria-hidden="true" />
            </Link>
            <a href={profile.resume} className={styles.link} target="_blank" rel="noopener noreferrer">Resume (PDF)</a>
            <a href={profile.github} className={styles.link} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={profile.linkedin} className={styles.link} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
          <p className={styles.note}>
            Point at or tap a word to see where it looks in the photo. It’s an illustration of the{' '}
            <Link to="/work/vision-language-captioning">attention in my captioning paper</Link>, not model output.
          </p>
        </div>
      </div>

      <div className={styles.photoFrame}>
        <Picture
          ref={photoRef}
          src={profile.photo.src}
          width={profile.photo.width}
          height={profile.photo.height}
          alt={`Portrait of ${profile.name}`}
          className={styles.photo}
          fetchPriority="high"
        />
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        {!reducedMotion && (
          <button type="button" className={styles.replay} onClick={() => attentionRef.current?.play()}>
            <FiRotateCcw aria-hidden="true" /> Replay
          </button>
        )}
      </div>
    </section>
  );
}

export default Hero;
