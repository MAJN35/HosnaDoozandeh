import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Film, Play, X } from 'lucide-react';
import { Language } from '../types';
import { overlayFade, panelPop } from './MotionPrimitives';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal behaviour shared by the CV sheet, video player and gallery
 * lightbox: Esc closes, Tab is trapped inside, focus returns to the trigger,
 * and the page behind does not scroll.
 */
export function useDialogA11y(
  open: boolean,
  onClose: () => void,
  panelRef: React.RefObject<HTMLElement | null>,
  onKeyDown?: (e: KeyboardEvent) => void
) {
  const onCloseRef = useRef(onClose);
  const onKeyDownRef = useRef(onKeyDown);
  onCloseRef.current = onClose;
  onKeyDownRef.current = onKeyDown;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the panel's first control (usually the close button) after mount.
    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const initial =
        panel.querySelector<HTMLElement>('[data-autofocus]') ||
        panel.querySelector<HTMLElement>(FOCUSABLE);
      (initial || panel).focus({ preventScroll: true });
    }, 30);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;
        const nodes = (Array.prototype.slice.call(panel.querySelectorAll(FOCUSABLE)) as HTMLElement[]).filter(
          (n) => n.offsetParent !== null || n === document.activeElement
        );
        if (nodes.length === 0) {
          e.preventDefault();
          panel.focus();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !panel.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      onKeyDownRef.current?.(e);
    };

    // Tab presses inside an embedded player (iframe) never reach `handleKey`,
    // so focus can leave the dialog from there. Pull it back in.
    const handleFocusIn = (e: FocusEvent) => {
      const panel = panelRef.current;
      const target = e.target as Node | null;
      if (!panel || !target || panel.contains(target)) return;
      const first = panel.querySelector<HTMLElement>('[data-autofocus]') || panel.querySelector<HTMLElement>(FOCUSABLE);
      (first || panel).focus({ preventScroll: true });
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('focusin', handleFocusIn);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open, panelRef]);
}

interface MediaDialogProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  title: string;
  subtitle?: React.ReactNode;
  /** Extra keyboard handling (e.g. arrow keys in the gallery). */
  onKeyDown?: (e: KeyboardEvent) => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Portal-mounted dialog used for video playback and the gallery lightbox. */
export const MediaDialog: React.FC<MediaDialogProps> = ({
  open,
  onClose,
  lang,
  title,
  subtitle,
  onKeyDown,
  children,
  footer,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isFa = lang === 'fa';
  useDialogA11y(open, onClose, panelRef, onKeyDown);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
          dir={isFa ? 'rtl' : 'ltr'}
          lang={lang}
        >
          <motion.div
            {...overlayFade}
            onClick={onClose}
            className="absolute inset-0 bg-ink/70"
            aria-hidden="true"
          />
          <motion.div
            {...panelPop}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="media-dialog-title"
            tabIndex={-1}
            className="relative w-full max-w-4xl surface-panel shadow-raised p-4 sm:p-6 z-10 max-h-[92vh] flex flex-col overflow-y-auto outline-none"
          >
            <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-line mb-4">
              <div className="min-w-0">
                <h3 id="media-dialog-title" className="text-base sm:text-lg font-semibold text-ink">
                  {title}
                </h3>
                {subtitle && <div className="t-meta mt-0.5">{subtitle}</div>}
              </div>
              <button
                type="button"
                onClick={onClose}
                data-autofocus
                className="btn-icon btn-secondary shrink-0"
                aria-label={isFa ? 'بستن (Esc)' : 'Close (Esc)'}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {children}
            {footer}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

interface MediaPosterProps {
  imageUrl?: string | null;
  alt: string;
  /** Small label shown on the fallback poster (e.g. category). */
  label?: string;
  platform?: string;
  isVideo?: boolean;
  className?: string;
}

/**
 * Consistent cover for videos and gallery items. Uses the real image when it
 * loads; otherwise shows the same branded poster everywhere, so a blocked or
 * missing thumbnail never leaves an empty or broken box.
 */
export const MediaPoster: React.FC<MediaPosterProps> = ({
  imageUrl,
  alt,
  label,
  platform,
  isVideo = false,
  className = 'aspect-video',
}) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [imageUrl]);
  const showImage = Boolean(imageUrl) && !failed;

  return (
    <div className={`media-poster w-full ${className} relative overflow-hidden`}>
      {showImage ? (
        <img
          src={imageUrl as string}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-5 text-center select-none" aria-hidden="true">
          {!isVideo && <Film className="w-8 h-8 text-white/45" />}
          {label && !isVideo && <span className="text-xs font-medium text-white/75">{label}</span>}
        </div>
      )}

      {isVideo && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" aria-hidden="true" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
            <div className="w-14 h-14 rounded-full bg-white/95 shadow-raised flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white">
                <Play className="w-4 h-4 fill-white translate-x-[1px]" />
              </div>
            </div>
          </div>
          {platform && (
            <span className="absolute bottom-2.5 end-3 rounded-md bg-ink/60 px-2 py-0.5 text-xs font-medium text-white" aria-hidden="true">
              {platform}
            </span>
          )}
        </>
      )}
    </div>
  );
};

/** Embedded player shared by the video section and the gallery lightbox. */
export const VideoPlayerFrame: React.FC<{
  type: string;
  embedUrl: string;
  isPlaceholder: boolean;
  title: string;
  poster?: string | null;
  lang: Language;
}> = ({ type, embedUrl, isPlaceholder, title, poster, lang }) => {
  const isFa = lang === 'fa';
  return (
    <div className="w-full aspect-video rounded-xl overflow-hidden bg-black relative flex items-center justify-center shrink-0">
      {!isPlaceholder && (type === 'aparat' || type === 'youtube' || type === 'vimeo') ? (
        <iframe
          src={embedUrl}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : !isPlaceholder && type === 'direct' ? (
        <video controls autoPlay playsInline className="w-full h-full object-contain" poster={poster || undefined} src={embedUrl}>
          {isFa ? 'مرورگر شما از پخش این ویدیو پشتیبانی نمی‌کند.' : 'Your browser does not support video playback.'}
        </video>
      ) : (
        <div className="media-poster w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
          <Film className="w-8 h-8 mb-3 opacity-80" aria-hidden="true" />
          <p className="text-sm text-white/85 max-w-md">
            {isFa ? 'این ویدیو به‌زودی در دسترس قرار می‌گیرد.' : 'This video will be available soon.'}
          </p>
        </div>
      )}
    </div>
  );
};
