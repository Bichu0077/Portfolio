import { projects } from '../../data/projects';

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'ml', label: 'ML' },
  { id: 'research', label: 'Research' },
];

export const CATEGORY_LABELS = { web: 'Web', ml: 'ML', research: 'Research' };

export const VIEWS = ['grid', 'list'];
export const VIEW_STORAGE_KEY = 'work-view';

export const isFilter = (value) => FILTERS.some((filter) => filter.id === value);

export const matchesFilter = (project, filter) => filter === 'all' || project.category === filter;

// Step of the colour map (data-heat, styles/tokens.css) a project sits in, on the
// home page and in its case-study header. Featured projects take steps 1–3 in
// data order; the rest share step 4.
const featuredSlugs = projects.filter((project) => project.featured).map((project) => project.slug);
export function heatFor(slug) {
  const index = featuredSlugs.indexOf(slug);
  return index === -1 ? 4 : (index % 3) + 1;
}

// Shared element ids for the card → case-study morph (spec 7.5).
export const coverLayoutId = (slug) => `project-cover-${slug}`;
export const titleLayoutId = (slug) => `project-title-${slug}`;
