import React from 'react';

const LoadingScreen = ({ isExiting }) => (
  <div className={`loading-screen ${isExiting ? 'is-exiting' : ''}`} role="status" aria-label="Loading portfolio">
    <div className="loader-mark"><span>B</span><i /></div>
    <p>assembling good ideas<span>...</span></p>
    <div className="loader-line"><b /></div>
  </div>
);

export default LoadingScreen;
