import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface TypewriterHeadlineProps {
  phrases: readonly string[];
  className?: string;
}

/**
 * Displays a complete, continuously readable primary headline on mobile and desktop.
 * Rotates softly across key phrases without ever deleting text to blank or clipping lines.
 */
export const TypewriterHeadline: React.FC<TypewriterHeadlineProps> = ({
  phrases,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);

  const phrasesKey = phrases.join('|');

  useEffect(() => {
    setPhraseIndex(0);
  }, [phrasesKey]);

  useEffect(() => {
    if (prefersReduced || phrases.length <= 1) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((idx) => (idx + 1) % phrases.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [phrases.length, prefersReduced]);

  const currentPhrase = phrases[phraseIndex % phrases.length] || phrases[0] || '';

  if (prefersReduced) {
    return <span className={`inline-block ${className}`}>{phrases[0] || ''}</span>;
  }

  return (
    <span className={`block w-full ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={currentPhrase}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {currentPhrase}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};
