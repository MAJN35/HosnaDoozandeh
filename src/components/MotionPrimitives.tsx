import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe } from 'lucide-react';
import { Language } from '../types';

export const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
  immediate?: boolean;
}

/**
 * Mobile-safe, compositor-only scroll reveal wrapper.
 * Uses IntersectionObserver with a mount/scroll fallback so sections never get
 * stuck invisible on older mobile browsers or WebViews.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 24,
  x = 0,
  scale = 1,
  duration = 0.65,
  immediate = false,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) {
      setVisible(true);
      return;
    }

    // If element is already near or above the viewport, reveal immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 60) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '60px 0px -20px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <motion.div
      ref={ref}
      initial={immediate ? { opacity: 0, y, x, scale } : false}
      animate={
        visible
          ? { opacity: 1, y: 0, x: 0, scale: 1 }
          : { opacity: 0, y, x, scale }
      }
      transition={{
        duration,
        delay: visible ? delay : 0,
        ease: SMOOTH_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface LanguageTransitionOverlayProps {
  isSwitching: boolean;
  targetLang: Language;
}

/**
 * Frosted neumorphic transition veil shown briefly during RTL <-> LTR language swaps
 * so the direction flip feels fluid, intentional, and seamless.
 */
export const LanguageTransitionOverlay: React.FC<LanguageTransitionOverlayProps> = ({
  isSwitching,
  targetLang,
}) => {
  const isFa = targetLang === 'fa';

  return (
    <AnimatePresence>
      {isSwitching && (
        <motion.div
          key="lang-transition-veil"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: SMOOTH_EASE }}
          className="fixed inset-0 z-[80] pointer-events-none flex items-center justify-center bg-[#E8F0F8]/78 backdrop-blur-md"
          aria-live="polite"
        >
          {/* Soft expanding ambient ring */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 0.35 }}
            exit={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 0.55, ease: SMOOTH_EASE }}
            className="absolute w-56 h-56 rounded-full bg-gradient-to-tr from-[#3D5A80]/25 via-[#8FA8C8]/25 to-white/60 blur-2xl"
          />

          {/* Floating frosted neumorphic badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.28, ease: SMOOTH_EASE }}
            dir={isFa ? 'rtl' : 'ltr'}
            className="relative neu-panel px-7 py-5 flex items-center gap-4 shadow-xl"
          >
            <motion.div
              initial={{ rotate: -90, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              exit={{ rotate: 90, scale: 0.8 }}
              transition={{ duration: 0.38, ease: SMOOTH_EASE }}
              className="w-11 h-11 rounded-full neu-dial flex items-center justify-center text-[#243B5D] shrink-0"
            >
              <Globe className="w-5 h-5 text-[#3D5A80]" />
            </motion.div>

            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-medium text-[#1B3252] tracking-tight">
                {isFa ? 'نسخه فارسی' : 'English Edition'}
              </span>
              <span className="text-xs text-[#5C718A]">
                {isFa ? 'حسنا دوزنده · مجتمع مدارس هما' : 'Hosna Doozandeh · Homa Schools'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
