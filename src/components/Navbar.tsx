import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { DURATION, EASE, HOVER_LIFT, TAP_PRESS, TWEEN, TransitionOrigin } from './MotionPrimitives';
import { FileDown, Globe, Menu, X } from 'lucide-react';

interface NavbarProps {
  lang: Language;
  targetLang?: Language;
  isSwitchingLang?: boolean;
  onToggleLang: (origin?: TransitionOrigin) => void;
  onOpenResumeModal: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  targetLang,
  isSwitchingLang = false,
  onToggleLang,
  onOpenResumeModal,
}) => {
  const { content } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('#about');
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const isFa = lang === 'fa';
  const displayLang = targetLang || lang;

  const navLinks = [
    { href: '#about', label: { fa: 'درباره من', en: 'About' } },
    { href: '#philosophy', label: { fa: 'فلسفه آموزشی', en: 'Philosophy' } },
    { href: '#journey', label: { fa: 'مسیر حرفه‌ای', en: 'Journey' } },
    { href: '#achievements', label: { fa: 'دستاوردها', en: 'Achievements' } },
    { href: '#education', label: { fa: 'تحصیلات', en: 'Education' } },
    { href: '#videos', label: { fa: 'ویدیوها', en: 'Videos' } },
    { href: '#contact', label: { fa: 'تماس', en: 'Contact' } },
  ];

  // Close mobile menu on Escape key or desktop resize
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Track active section and scroll elevation passively
  useEffect(() => {
    // Document order. Sections without their own link map to the nearest one
    // (gallery -> videos) or to none (testimonials).
    const sectionIds = [
      'about', 'philosophy', 'journey', 'achievements', 'education',
      'testimonials', 'videos', 'gallery', 'contact',
    ];
    const linkFor: Record<string, string> = { gallery: '#videos', testimonials: '' };
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      setIsScrolled(y > 24);
      const scrollPos = y + 150;
      let current = '#about';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + y <= scrollPos) {
          current = id in linkFor ? linkFor[id] : `#${id}`;
        }
      }
      setActiveSection(current);
    };
    // Throttle to one measurement per frame (React bails out on unchanged values).
    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const triggerLanguageFromElement = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onToggleLang({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const avatarSrc = content?.hero?.photoUrl || '/profile.jpg';
  const brandName =
    content?.hero?.name?.[lang] ||
    content?.hero?.name?.fa ||
    (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');

  const brandRole =
    content?.hero?.role?.[lang] ||
    content?.hero?.role?.fa ||
    (isFa ? 'مدیر دبیرستان دخترانه هما' : 'Principal, Homa Girls’ High School');

  const highlightedNav = hoveredSection || activeSection;

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.base, ease: EASE }}
      className="fixed top-0 inset-x-0 z-50"
    >
      {/* Mobile Backdrop when drawer is open */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base, ease: EASE }}
            className="fixed inset-0 bg-ink/30 -z-10 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sticky bar: solid-ish surface, the only lightly blurred element on the site */}
      <div
        className={`border-b transition-[background-color,border-color,box-shadow] duration-200 ${
          isScrolled || mobileMenuOpen
            ? 'bg-white/92 supports-[backdrop-filter]:backdrop-blur-md border-line shadow-[0_6px_20px_-14px_rgb(20_36_59/0.2)]'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="page-container h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <a
            href="#about"
            className="flex items-center gap-3 min-w-0 min-h-11 rounded-full"
            aria-label={brandName}
          >
            <motion.div
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              tabIndex={-1}
              className="w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-brand-soft ring-2 ring-white shadow-[0_0_0_1px_var(--color-line-strong)]"
            >
              {!avatarError ? (
                <img
                  src={avatarSrc}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <span className="text-xs font-semibold text-brand">
                  {isFa ? 'ح.د' : 'HD'}
                </span>
              )}
            </motion.div>
            <span className="flex flex-col min-w-0 leading-tight">
              <span className="font-bold text-[0.9375rem] text-ink truncate lg:overflow-visible lg:whitespace-nowrap">
                {brandName}
              </span>
              <span className="hidden sm:block lg:hidden xl:block mt-0.5 text-xs text-ink-4 truncate max-w-[18rem]">
                {brandRole}
              </span>
            </span>
          </a>

          {/* Primary navigation (desktop) */}
          <nav
            key={lang}
            aria-label={isFa ? 'منوی اصلی' : 'Primary Navigation'}
            onMouseLeave={() => setHoveredSection(null)}
            className="hidden lg:flex items-center gap-0.5"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.href;
              const isHighlighted = highlightedNav === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onMouseEnter={() => setHoveredSection(link.href)}
                  className={`relative inline-flex items-center h-11 px-2.5 xl:px-3.5 text-[0.8125rem] xl:text-sm transition-colors duration-150 whitespace-nowrap rounded-lg ${
                    isActive
                      ? 'text-brand font-semibold'
                      : 'text-ink-3 font-medium hover:text-ink'
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="nav-liquid-capsule"
                      transition={{ duration: DURATION.base, ease: EASE }}
                      className="absolute inset-x-2.5 xl:inset-x-3.5 bottom-1.5 h-0.5 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                  )}
                  <span>{link.label[lang]}</span>
                </a>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 xl:ps-4 xl:border-s xl:border-line">
            {/* Segmented language switch: فا | EN */}
            <motion.button
              type="button"
              dir="ltr"
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              onClick={triggerLanguageFromElement}
              disabled={isSwitchingLang}
              className="hidden sm:flex relative h-11 p-1 rounded-full items-center cursor-pointer shrink-0 select-none bg-surface-sunken border border-line"
              aria-label={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
              title={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
              id="nav-lang-toggle-btn"
              lang={isFa ? 'en' : 'fa'}
            >
              {/* Sliding thumb: transform-only, unaffected by page direction reflow */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ x: displayLang === 'en' ? '100%' : '0%' }}
                transition={{ duration: DURATION.fast, ease: EASE }}
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-surface shadow-card ring-1 ring-line"
              />

              {/* Persian Side */}
              <span
                className={`relative z-10 w-10 h-full flex items-center justify-center text-xs font-semibold transition-colors duration-200 ${
                  displayLang === 'fa' ? 'text-ink' : 'text-ink-4'
                }`}
                lang="fa"
              >
                فا
              </span>

              {/* English Side */}
              <span
                className={`relative z-10 w-10 h-full flex items-center justify-center text-xs font-semibold transition-colors duration-200 ${
                  displayLang === 'en' ? 'text-ink' : 'text-ink-4'
                }`}
              >
                EN
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              onClick={onOpenResumeModal}
              className="btn btn-primary hidden sm:inline-flex px-4"
              id="nav-resume-btn"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>{isFa ? 'رزومه' : 'CV'}</span>
            </motion.button>

            {/* Mobile Menu Toggle */}
            <motion.button
              type="button"
              whileTap={TAP_PRESS}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden btn-icon btn-secondary"
              aria-label={
                mobileMenuOpen
                  ? isFa
                    ? 'بستن منو'
                    : 'Close menu'
                  : isFa
                    ? 'باز کردن منو'
                    : 'Open menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileMenuOpen ? 'close' : 'open'}
                  initial={{ rotate: -45, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 45, opacity: 0 }}
                  transition={TWEEN}
                  className="inline-flex"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.base, ease: EASE }}
            id="mobile-nav-drawer"
            className="lg:hidden bg-surface border-b border-line shadow-raised max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <nav
              aria-label={isFa ? 'منوی موبایل' : 'Mobile Navigation'}
              className="page-container py-3 flex flex-col"
            >
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DURATION.base, delay: idx * 0.025, ease: EASE }}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={activeSection === link.href ? 'location' : undefined}
                  className={`min-h-12 px-3 rounded-xl text-base transition-colors flex items-center justify-between gap-3 ${
                    activeSection === link.href
                      ? 'bg-brand-tint text-brand font-semibold'
                      : 'text-ink-2 font-medium hover:bg-surface-muted'
                  }`}
                >
                  <span>{link.label[lang]}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      activeSection === link.href ? 'bg-accent' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </motion.a>
              ))}
            </nav>

            <div className="page-container pb-4 pt-3 border-t border-line grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={TAP_PRESS}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setMobileMenuOpen(false);
                  onToggleLang({
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                }}
                className="btn btn-secondary w-full"
              >
                <Globe className="w-4 h-4 text-brand" aria-hidden="true" />
                <span lang={isFa ? 'en' : 'fa'}>{isFa ? 'English' : 'فارسی'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={TAP_PRESS}
                onClick={() => {
                  onOpenResumeModal();
                  setMobileMenuOpen(false);
                }}
                className="btn btn-primary w-full"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'رزومه رسمی' : 'Official CV'}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
