import { profile } from '../data/profile';

// Home's title and description. Keep public/index.html's <title> and meta
// description identical, so the first paint matches.
export const SITE_NAME = profile.name;
// Production origin, for canonical and og:url (public/index.html has the same).
export const SITE_URL = 'https://bichuportfolio.netlify.app';

export const SITE_META = {
  title: `${profile.name} — ${profile.role}`,
  description: `${profile.name}, ML engineer and full-stack developer. ${profile.tagline}`,
};

export const pageTitle = (title) => `${title} — ${SITE_NAME}`;
