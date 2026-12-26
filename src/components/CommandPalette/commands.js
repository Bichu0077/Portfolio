import { profile } from '../../data/profile';
import { projects } from '../../data/projects';

const SECTIONS = [
  { id: 'hero', label: 'Home', keywords: ['top', 'intro', 'start'] },
  { id: 'work', label: 'Work', keywords: ['projects', 'portfolio'] },
  { id: 'experience', label: 'Experience', keywords: ['internships', 'jobs', 'timeline'] },
  { id: 'about', label: 'About', keywords: ['bio', 'education', 'skills', 'github'] },
  { id: 'contact', label: 'Contact', keywords: ['email', 'reach'] },
];

const openExternal = (url) => window.open(url, '_blank', 'noopener,noreferrer');

/**
 * Every palette command: { id, group, label, keywords?, run, restoreFocus? }.
 * `restoreFocus: false` for commands that open another page, whose h1 takes focus.
 */
export function buildCommands({ navigate, theme, themes, setTheme, copyEmail }) {
  return [
    ...SECTIONS.map((section) => ({
      id: `section-${section.id}`,
      group: 'Go to',
      label: section.label,
      keywords: section.keywords,
      run: () => navigate({ pathname: '/', hash: `#${section.id}` }),
    })),
    ...projects.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Project',
      label: project.title,
      keywords: [project.category, ...project.stack, project.summary],
      run: () => navigate(`/work/${project.slug}`),
      restoreFocus: false,
    })),
    ...themes.filter((t) => t !== theme).map((t) => ({
      id: `theme-${t}`,
      group: 'Theme',
      label: `Switch to ${t} theme`,
      keywords: ['theme', 'colour', 'color', 'mode', 'appearance'],
      run: () => setTheme(t),
    })),
    {
      id: 'copy-email',
      group: 'Action',
      label: 'Copy email address',
      keywords: [profile.email, 'contact', 'mail'],
      run: copyEmail,
    },
    {
      id: 'resume',
      group: 'Link',
      label: 'Open resume',
      keywords: ['cv', 'pdf'],
      run: () => openExternal(profile.resume),
    },
    {
      id: 'github',
      group: 'Link',
      label: 'GitHub',
      keywords: ['code', 'repositories'],
      run: () => openExternal(profile.github),
    },
    {
      id: 'linkedin',
      group: 'Link',
      label: 'LinkedIn',
      keywords: ['profile', 'network'],
      run: () => openExternal(profile.linkedin),
    },
  ];
}
