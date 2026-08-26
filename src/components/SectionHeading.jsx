import React from 'react';

const SectionHeading = ({ eyebrow, title, italicTitle, description, dark = false }) => (
  <div className={`section-heading ${dark ? 'section-heading-dark' : ''}`}>
    <p className="eyebrow">{eyebrow}</p>
    <h2>{title}<br /><em>{italicTitle}</em></h2>
    {description && <p>{description}</p>}
  </div>
);

export default SectionHeading;
