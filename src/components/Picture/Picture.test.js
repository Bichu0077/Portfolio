import fs from 'fs';
import path from 'path';
import { render } from '@testing-library/react';
import Picture, { webpFor } from './Picture';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';

const PUBLIC = path.join(__dirname, '../../../public');

test('every image the data points at has its WebP sibling in public/', () => {
  const sources = [profile.photo.src, ...projects.map((p) => p.cover?.src).filter(Boolean)];
  sources.forEach((src) => {
    expect(fs.existsSync(path.join(PUBLIC, src))).toBe(true);
    const webp = webpFor(src);
    if (webp) expect({ src, webpExists: fs.existsSync(path.join(PUBLIC, webp)) }).toEqual({ src, webpExists: true });
  });
});

test('renders <picture> with a WebP source and the original as fallback', () => {
  const { container } = render(<Picture src="/assets/a.png" alt="A" width={10} height={20} loading="lazy" />);
  expect(container.querySelector('picture source')).toHaveAttribute('srcset', '/assets/a.webp');
  expect(container.querySelector('picture source')).toHaveAttribute('type', 'image/webp');
  const img = container.querySelector('picture img');
  expect(img).toHaveAttribute('src', '/assets/a.png');
  expect(img).toHaveAttribute('alt', 'A');
  expect(img).toHaveAttribute('width', '10');
  expect(img).toHaveAttribute('loading', 'lazy');
});

test('non-raster sources render a plain img', () => {
  const { container } = render(<Picture src="/assets/a.svg" alt="" />);
  expect(container.querySelector('picture')).toBeNull();
  expect(container.querySelector('img')).toHaveAttribute('src', '/assets/a.svg');
});
