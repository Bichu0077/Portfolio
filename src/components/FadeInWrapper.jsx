import React from 'react';
import { motion } from 'framer-motion';

const FadeInWrapper = ({ children, delay = 0, duration = 0.6 }) => {
  return (
    <motion.div
      className="reveal-wrapper"
      initial={{ opacity: 0, y: 34, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true }}
    >
      {children}
    </motion.div>
  );
};

export default FadeInWrapper;
