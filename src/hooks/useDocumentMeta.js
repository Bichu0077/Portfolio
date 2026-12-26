import { useEffect } from 'react';
import { SITE_URL } from '../app/siteMeta';

// Finds (or creates) <meta name|property="key"> and sets its content.
function setMeta(attribute, key, content) {
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

/**
 * Sets document.title, the meta description, their Open Graph / Twitter
 * twins, and the canonical URL while a page is mounted. Each
 * page sets its own (Home sets the site defaults), rather than restoring the
 * previous values on unmount: during an animated transition both pages are
 * mounted, so the exiting page's cleanup would run last and win.
 * Pass null to skip (e.g. when a child renders the 404 and sets its own).
 */
export function useDocumentMeta(meta) {
  const title = meta?.title;
  const description = meta?.description;

  useEffect(() => {
    if (!title) return;
    document.title = title;
    setMeta('property', 'og:title', title);
    setMeta('name', 'twitter:title', title);
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
      setMeta('name', 'twitter:description', description);
    }
    // Runs when the entering page mounts, so the location is already the new one.
    const url = `${SITE_URL}${window.location.pathname}`;
    setMeta('property', 'og:url', url);
    setCanonical(url);
  }, [title, description]);
}
