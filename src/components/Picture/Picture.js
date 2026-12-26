import React from 'react';
import styles from './Picture.module.css';

const RASTER = /\.(png|jpe?g)$/i;

/** '/assets/x.png' → '/assets/x.webp'; null for anything that has no WebP sibling by convention. */
export const webpFor = (src) => (RASTER.test(src) ? src.replace(RASTER, '.webp') : null);

/**
 * An <img> that prefers a WebP sibling of the same name (public/assets/x.webp
 * next to x.png), falling back to the original. Data files keep pointing at the
 * original; Picture.test.js checks that every such image has its sibling.
 * <picture> is display: contents, so layout and measured boxes are the img's own.
 */
function Picture({ ref, src, alt, ...imgProps }) {
  const image = <img ref={ref} src={src} alt={alt} {...imgProps} />;
  const webp = webpFor(src);
  if (!webp) return image;
  return (
    <picture className={styles.picture}>
      <source srcSet={webp} type="image/webp" />
      {image}
    </picture>
  );
}

export default Picture;
