import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Language } from '../types';

interface ProgressBarProps {
  lang: Language;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ lang }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  const isRtl = lang === 'fa';

  return (
    <div
      className="fixed top-0 inset-x-0 h-[4px] z-[60] pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      {/* Underlying subtle track */}
      <div className="absolute inset-0 bg-[#3D5A80]/10" />

      {/* Flowing Liquid Ribbon */}
      <motion.div
        style={{
          scaleX,
          transformOrigin: isRtl ? 'right' : 'left',
        }}
        className="relative h-full w-full rounded-full bg-gradient-to-r from-[#6B8EB6] via-[#3D5A80] to-[#1E3352] shadow-[0_0_14px_rgba(61,90,128,0.65),0_0_5px_rgba(255,255,255,0.9)]"
      >
        {/* Leading Liquid Meniscus Droplet */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 liquid-blob-medium bg-gradient-to-br from-white via-[#E5EEF7] to-[#8FA8C8] shadow-[0_0_12px_rgba(61,90,128,0.85),0_0_6px_#ffffff] ${
            isRtl ? 'left-0 -translate-x-1/2' : 'right-0 translate-x-1/2'
          }`}
        />
      </motion.div>
    </div>
  );
};
