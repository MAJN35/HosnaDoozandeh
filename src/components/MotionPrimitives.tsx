import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Globe } from 'lucide-react';
import { Language } from '../types';

export const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const LIQUID_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 22,
  mass: 0.9,
};

export interface TransitionOrigin {
  x: number;
  y: number;
}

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
 * Uses IntersectionObserver with an immediate viewport fallback so sections
 * never get stuck invisible on older mobile browsers or WebViews.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 24,
  x = 0,
  scale = 1,
  duration = 0.68,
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

interface LiquidCardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'article' | 'div';
  hoverY?: number;
  interactive?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  role?: string;
  tabIndex?: number;
  itemScope?: boolean;
  itemType?: string;
}

/**
 * Interactive liquid-porcelain container with cursor-tracking light refraction
 * and viscous spring elasticity.
 */
export const LiquidCard: React.FC<LiquidCardProps> = ({
  children,
  className = '',
  as = 'article',
  hoverY = -5,
  interactive = false,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  itemScope,
  itemType,
}) => {
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--lx', `${x}px`);
    e.currentTarget.style.setProperty('--ly', `${y}px`);
  }, []);

  const Component = as === 'div' ? motion.div : motion.article;

  return (
    <Component
      onPointerMove={handlePointerMove}
      whileHover={{ y: hoverY }}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      transition={LIQUID_SPRING}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      itemScope={itemScope}
      itemType={itemType}
      className={`liquid-surface ${className}`}
    >
      {children}
    </Component>
  );
};

/**
 * Ambient full-viewport liquid porcelain shapes that softly morph behind content
 * and flow gently across the axis when switching between RTL (Persian) and LTR (English).
 */
export const LiquidBackground: React.FC<{ lang: Language }> = ({ lang }) => {
  const isFa = lang === 'fa';

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Primary top-corner fluid porcelain pool */}
      <motion.div
        animate={{
          x: isFa ? '0%' : '56%',
          y: isFa ? '0%' : '4%',
        }}
        transition={{ duration: 1.15, ease: SMOOTH_EASE }}
        className="absolute -top-28 left-[-8%] w-[34rem] h-[34rem] sm:w-[42rem] sm:h-[42rem]"
      >
        <div
          className="w-full h-full liquid-blob-slow opacity-70 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 38% 36%, rgba(255,255,255,0.92), rgba(203,222,243,0.48) 54%, rgba(232,240,248,0) 76%)',
          }}
        />
      </motion.div>

      {/* Secondary mid-scroll liquid slate mist */}
      <motion.div
        animate={{
          x: isFa ? '58%' : '-6%',
          y: isFa ? '4%' : '-2%',
        }}
        transition={{ duration: 1.25, ease: SMOOTH_EASE }}
        className="absolute top-[36%] left-0 w-[28rem] h-[28rem] sm:w-[36rem] sm:h-[36rem]"
      >
        <div
          className="w-full h-full liquid-blob-medium opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 52% 48%, rgba(182,207,235,0.52), rgba(226,238,249,0.34) 55%, rgba(232,240,248,0) 78%)',
          }}
        />
      </motion.div>

      {/* Subtle lower alabaster pool */}
      <motion.div
        animate={{
          x: isFa ? '12%' : '42%',
        }}
        transition={{ duration: 1.2, ease: SMOOTH_EASE }}
        className="absolute -bottom-32 left-0 w-[30rem] h-[30rem] sm:w-[38rem] sm:h-[38rem]"
      >
        <div
          className="w-full h-full liquid-blob-slow opacity-65 blur-3xl"
          style={{
            animationDelay: '-4s',
            background:
              'radial-gradient(circle at 46% 52%, rgba(255,255,255,0.88), rgba(196,216,239,0.4) 56%, rgba(232,240,248,0) 76%)',
          }}
        />
      </motion.div>
    </div>
  );
};

interface LanguageTransitionOverlayProps {
  isSwitching: boolean;
  targetLang: Language;
  origin: TransitionOrigin;
}

/**
 * Click-origin liquid wave curtain + sculpted morphing porcelain droplet badge
 * that orchestrates an editorial, fluid RTL <-> LTR language transition.
 */
export const LanguageTransitionOverlay: React.FC<LanguageTransitionOverlayProps> = ({
  isSwitching,
  targetLang,
  origin,
}) => {
  const isFa = targetLang === 'fa';
  const ox = `${Math.round(origin.x)}px`;
  const oy = `${Math.round(origin.y)}px`;

  return (
    <AnimatePresence>
      {isSwitching && (
        <motion.div
          key="liquid-lang-transition"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: SMOOTH_EASE }}
          className="fixed inset-0 z-[80] pointer-events-none overflow-hidden"
          aria-live="polite"
        >
          {/* Layer 1: Origin-blooming liquid glass veil */}
          <motion.div
            initial={{
              clipPath: `circle(18px at ${ox} ${oy})`,
              opacity: 0.85,
            }}
            animate={{
              clipPath: `circle(165vmax at ${ox} ${oy})`,
              opacity: 1,
            }}
            exit={{
              opacity: 0,
              scale: 1.03,
            }}
            transition={{
              clipPath: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.28, ease: SMOOTH_EASE },
              scale: { duration: 0.34, ease: SMOOTH_EASE },
            }}
            className="absolute inset-0 bg-gradient-to-br from-[#EDF4FA]/92 via-[#E6EFF8]/88 to-[#DCE8F5]/92 backdrop-blur-xl"
          />

          {/* Layer 2: Twin liquid surface-tension ripple rings radiating from the exact button clicked */}
          <motion.div
            initial={{ scale: 0.1, opacity: 0.75 }}
            animate={{ scale: 14, opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{ left: ox, top: oy }}
            className="absolute -ml-14 -mt-14 w-28 h-28 rounded-full border-2 border-white/90 shadow-[0_0_40px_rgba(61,90,128,0.22)]"
          />
          <motion.div
            initial={{ scale: 0.1, opacity: 0.55 }}
            animate={{ scale: 10, opacity: 0 }}
            transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{ left: ox, top: oy }}
            className="absolute -ml-14 -mt-14 w-28 h-28 rounded-full border border-[#3D5A80]/35"
          />

          {/* Layer 3: Centered morphing liquid porcelain medallion */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            {/* Soft fluid ambient bloom behind medallion */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.15, opacity: 0.75 }}
              exit={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.52, ease: SMOOTH_EASE }}
              className="absolute w-72 h-72 liquid-blob-medium blur-2xl"
              style={{
                background:
                  'radial-gradient(circle at 42% 40%, rgba(255,255,255,0.95), rgba(143,168,200,0.34) 58%, transparent 78%)',
              }}
            />

            {/* Liquid Porcelain Floating Capsule */}
            <motion.div
              initial={{ opacity: 0, scale: 0.84, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -14 }}
              transition={{ duration: 0.34, delay: 0.06, ease: SMOOTH_EASE }}
              dir={isFa ? 'rtl' : 'ltr'}
              className="relative px-8 py-6 bg-[#F0F6FC]/95 border border-white/90 shadow-[-12px_-12px_30px_rgba(255,255,255,0.98),14px_18px_38px_rgba(145,172,206,0.48),inset_0_2px_2px_rgba(255,255,255,0.96)] flex items-center gap-5 max-w-sm"
              style={{
                borderRadius: '38px 30px 40px 28px',
              }}
            >
              {/* Morphing Liquid Droplet Globe Medallion */}
              <motion.div
                initial={{ rotate: isFa ? 85 : -85, scale: 0.72 }}
                animate={{ rotate: 0, scale: 1 }}
                exit={{ rotate: isFa ? -45 : 45, scale: 0.8 }}
                transition={{ duration: 0.44, ease: SMOOTH_EASE }}
                className="w-14 h-14 liquid-blob-medium neu-dial flex items-center justify-center shrink-0 relative"
              >
                <Globe className="w-6 h-6 text-[#243B5D] stroke-[1.6]" />
              </motion.div>

              <div className="flex flex-col min-w-0">
                {/* Directional Flow Indicator */}
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#526987] mb-1">
                  <span className="opacity-60">{isFa ? 'English' : 'فارسی'}</span>
                  <motion.span
                    initial={{ x: isFa ? 6 : -6, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.32, delay: 0.12, ease: SMOOTH_EASE }}
                    className="inline-flex text-[#3D5A80]"
                  >
                    {isFa ? (
                      <ArrowLeft className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                  </motion.span>
                  <span className="text-[#1B3252]">{isFa ? 'فارسی' : 'English'}</span>
                </div>

                <span className="text-lg sm:text-xl font-medium text-[#1B3252] tracking-tight leading-snug">
                  {isFa ? 'نسخه فارسی' : 'English Edition'}
                </span>

                <span className="text-xs text-[#5C718A] mt-0.5 truncate">
                  {isFa ? 'حسنا دوزنده · مجتمع مدارس هما' : 'Hosna Doozandeh · Homa Schools'}
                </span>

                {/* Subtle liquid settling bar */}
                <div className="mt-3 h-1 w-full rounded-full bg-[#DCE8F5] overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.52, ease: SMOOTH_EASE }}
                    style={{ transformOrigin: isFa ? 'right' : 'left' }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-[#5B7CA3] via-[#3D5A80] to-[#243B5D]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
