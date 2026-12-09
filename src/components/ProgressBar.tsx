import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Language } from '../types';

interface ProgressBarProps {
  lang: Language;
}

/**
 * Scroll progress indicator. Driven by a motion value (no React re-renders),
 * animating only `scaleX`. A stiff, critically-damped spring smooths wheel
 * steps without the visible lag/overshoot of the previous soft spring.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({ lang }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 400,
    damping: 40,
    restDelta: 0.001,
  });

  const isRtl = lang === 'fa';

  return (
    <div
      className="fixed top-0 inset-x-0 h-0.5 z-[60] pointer-events-none"
      aria-hidden="true"
    >
      {/* Fill wrapper: faded out by the language switch so the origin flip
          (right ↔ left) happens while invisible. */}
      <div data-lang-progress-fill="" className="h-full w-full">
        <motion.div
          style={{
            scaleX,
            transformOrigin: isRtl ? 'right' : 'left',
          }}
          className="relative h-full w-full bg-accent"
        />
      </div>
      {/* Brass rule: drawn across the same 2px track in the new reading
          direction during a language switch (scaleX only; idle at scaleX(0)). */}
      <div data-lang-rule="" className="lang-rule" />
    </div>
  );
};
