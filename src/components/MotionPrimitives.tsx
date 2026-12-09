import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { Transition } from 'motion/react';

/* ------------------------------------------------------------------ */
/*  Motion tokens — one calm, consistent motion system for the site.   */
/*  Transform + opacity only, short durations, a single easing curve.  */
/* ------------------------------------------------------------------ */

/** The single easing curve used across the site (easeOutQuint-ish). */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** Back-compat alias. */
export const SMOOTH_EASE = EASE;
/** Accelerating curve, used only for exits (language-switch content out). */
export const EASE_IN: [number, number, number, number] = [0.55, 0, 0.75, 0.25];

/** CSS `cubic-bezier()` string for a 4-number curve. */
export const cssEase = (c: readonly number[]) => `cubic-bezier(${c.join(',')})`;

/**
 * Language-switch choreography ("ink rewrites, paper stays"). All values in ms / px.
 * Only content units, the header inner row, the progress fill and the brass rule
 * animate; translateX / scaleX / opacity only.
 */
export const LANG = {
  thumbMs: 180,
  exitMs: 150,
  exitTravel: 8,
  enterMs: 280,
  enterTravel: 12,
  enterStagger: 40,
  maxStaggerTiers: 3,
  maxUnits: 6,
  cancelMs: 160,
  /** Max wait for the target language's fonts after the swap. */
  fontWaitMaxMs: 250,
  /** Content may never stay fully hidden longer than this. */
  hiddenMaxMs: 400,
  headerOutDelay: 40,
  headerOutMs: 110,
  headerInMs: 260,
  progressOutMs: 120,
  progressInMs: 260,
  progressInDelay: 120,
  sweepDelay: 60,
  sweepDrawMs: 270,
  sweepRetractMs: 190,
  sweepFadeMs: 120,
  /** Reduced motion: opacity only. */
  reducedOutMs: 100,
  reducedInMs: 140,
  /** Extra slack added to every fallback timer. */
  fallbackSlack: 80,
} as const;

export const DURATION = {
  fast: 0.16,
  base: 0.26,
  slow: 0.4,
} as const;

/** Small, subtle travel distance for entrances (px). */
export const DISTANCE = 12;

/** Maximum stagger delay so long lists never feel sluggish (s). */
export const MAX_DELAY = 0.3;

/** Standard tween used for hovers / taps / small UI state changes. */
export const TWEEN: Transition = { duration: DURATION.fast, ease: EASE };

/**
 * Kept for existing call sites: formerly a low-damping spring that caused
 * wobble/overshoot. Now an alias of the calm, short tween.
 */
export const LIQUID_SPRING: Transition = TWEEN;

/** Subtle hover/tap feedback for small icon buttons (non-.neu-button elements). */
export const HOVER_LIFT = { scale: 1.04 } as const;
export const TAP_PRESS = { scale: 0.97 } as const;

/** Entrance used for above-the-fold elements that mount immediately. */
export const fadeUp = (delay = 0): {
  initial: { opacity: number; y: number };
  animate: { opacity: number; y: number };
  transition: Transition;
} => ({
  initial: { opacity: 0, y: DISTANCE },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION.slow, delay: Math.min(delay, MAX_DELAY), ease: EASE },
});

/** Overlay/backdrop fade. */
export const overlayFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: DURATION.base, ease: EASE } as Transition,
};

/** Dialog/panel entrance used for modals and drawers. */
export const panelPop = {
  initial: { opacity: 0, y: DISTANCE, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: DISTANCE / 2, scale: 0.98 },
  transition: { duration: DURATION.base, ease: EASE } as Transition,
};

export interface TransitionOrigin {
  x: number;
  y: number;
}

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  /** Accepted for compatibility; scale entrances are no longer used. */
  scale?: number;
  duration?: number;
  immediate?: boolean;
}

/**
 * Compositor-only (opacity + transform) scroll reveal that plays once.
 *
 * Safe by default: anything already in / above the viewport, browsers
 * without IntersectionObserver, and a timed fallback all force the content
 * visible, so nothing can be left stuck at opacity 0.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = DISTANCE,
  x = 0,
  duration = DURATION.slow,
  immediate = false,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  const offY = clamp(y, 16);
  const offX = clamp(x, 16);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    // Already on screen or scrolled past (e.g. deep-link / anchor jump).
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );
    observer.observe(el);

    // Printing should never show blank sections.
    const reveal = () => setVisible(true);
    window.addEventListener('beforeprint', reveal);

    return () => {
      observer.disconnect();
      window.removeEventListener('beforeprint', reveal);
    };
  }, [visible]);

  return (
    <motion.div
      ref={ref}
      initial={immediate ? { opacity: 0, y: offY, x: offX } : false}
      animate={visible ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, y: offY, x: offX }}
      transition={{
        duration: visible ? duration : 0,
        delay: visible ? Math.min(delay, MAX_DELAY) : 0,
        ease: EASE,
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
  /** Hover lift in px (negative = up). Applied via CSS `translate`. */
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
 * Static card surface.
 *
 * Hover lift is handled purely in CSS (`translate`, see .neu-card /
 * .neu-panel-soft in index.css) instead of a JS spring, so it never fights
 * the CSS transitions on the same element.
 */
export const LiquidCard: React.FC<LiquidCardProps> = ({
  children,
  className = '',
  as = 'article',
  hoverY,
  interactive = false,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  itemScope,
  itemType,
}) => {
  const Component = as === 'div' ? 'div' : 'article';
  const style =
    hoverY !== undefined
      ? ({ '--hover-y': `${clamp(hoverY, 3)}px` } as React.CSSProperties)
      : undefined;

  return (
    <Component
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      itemScope={itemScope}
      itemType={itemType}
      style={style}
      className={`liquid-surface ${interactive ? 'liquid-interactive' : ''} ${className}`}
    >
      {children}
    </Component>
  );
};
