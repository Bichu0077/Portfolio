import React, { useRef } from 'react';
import { FiGithub } from 'react-icons/fi';
import { profile } from '../../data/profile';
import { useGitHubEvents, timeAgo } from '../../hooks/useGitHubEvents';
import { useInView } from '../../hooks/useInView';
import styles from './About.module.css';

export const GITHUB_USER = profile.github.replace(/\/+$/, '').split('/').pop();

/** Live public activity (spec 7.10). Fetches once it scrolls near view; never blocks the page. */
function GitHubActivity() {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0 });
  const { status, data } = useGitHubEvents(GITHUB_USER, { enabled: inView });

  return (
    <div ref={ref} className={styles.github} aria-labelledby="github-title" role="region">
      <div className={styles.githubHead}>
        <h3 id="github-title" className={styles.cardTitle}>
          <FiGithub aria-hidden="true" /> GitHub activity
        </h3>
        <a href={profile.github} className={styles.githubUser} target="_blank" rel="noopener noreferrer">
          @{GITHUB_USER}
        </a>
      </div>

      {status === 'ready' && (
        <>
          <p className={styles.repoCount}>
            <span className={styles.repoNumber}>{data.repos}</span> public repositories
          </p>
          {data.events.length > 0 ? (
            <ol className={styles.events} aria-label="Recent public events">
              {data.events.map((event) => (
                <li key={event.id} className={styles.event}>
                  <span>
                    {event.text}{' '}
                    {event.repo && (
                      <a href={`https://github.com/${event.repo}`} target="_blank" rel="noopener noreferrer">
                        {event.repo.replace(`${GITHUB_USER}/`, '')}
                      </a>
                    )}
                  </span>
                  <time className={styles.eventTime} dateTime={event.at}>{timeAgo(event.at)}</time>
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.muted}>No recent public activity.</p>
          )}
        </>
      )}
      {(status === 'idle' || status === 'loading') && <p className={styles.muted}>fetching activity…</p>}
      {status === 'error' && (
        <p className={styles.muted}>
          Live activity isn’t available right now (GitHub may be rate-limiting). Browse{' '}
          <a href={profile.github} target="_blank" rel="noopener noreferrer">github.com/{GITHUB_USER}</a> instead.
        </p>
      )}
    </div>
  );
}

export default GitHubActivity;
