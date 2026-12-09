import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { LIQUID_SPRING, SMOOTH_EASE, TransitionOrigin } from './MotionPrimitives';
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
    const sectionIds = ['about', 'philosophy', 'journey', 'achievements', 'gallery', 'videos', 'contact'];
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      const scrollPos = y + 150;
      let current = '#about';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id === 'gallery' ? '#achievements' : `#${id}`;
        }
      }
      setActiveSection(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const triggerLanguageFromElement = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onToggleLang({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const avatarSrc = content?.hero?.photoUrl || './profile.jpg';
  const brandName =
    content?.hero?.name?.[lang] ||
    content?.hero?.name?.fa ||
    (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');

  const highlightedNav = hoveredSection || activeSection;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: SMOOTH_EASE }}
      className="fixed top-3 inset-x-3 sm:inset-x-6 max-w-6xl mx-auto z-50"
    >
      {/* Mobile Backdrop when drawer is open */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-[#1B3252]/20 backdrop-blur-[3px] -z-10 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating Liquid Porcelain Bar */}
      <div
        className={`backdrop-blur-xl border border-white/85 rounded-full px-3.5 sm:px-5 transition-all duration-300 flex items-center justify-between gap-4 sm:gap-6 ${
          isScrolled
            ? 'bg-[#EEF5FC]/92 py-2 shadow-[-6px_-6px_16px_rgba(255,255,255,0.94),8px_14px_28px_rgba(155,180,212,0.46),inset_0_1.5px_2px_rgba(255,255,255,0.98)]'
            : 'bg-[#EEF5FC]/86 py-2.5 shadow-[-6px_-6px_16px_rgba(255,255,255,0.92),6px_10px_22px_rgba(170,192,220,0.38),inset_0_1.5px_2px_rgba(255,255,255,0.96)]'
        }`}
      >
        {/* Zone 1: Brand Wordmark with Liquid Avatar Medallion */}
        <a href="#about" className="flex items-center gap-2.5 group shrink-0">
          <motion.div
            whileHover={{ scale: 1.09 }}
            whileTap={{ scale: 0.94 }}
            transition={LIQUID_SPRING}
            className="w-9 h-9 liquid-droplet overflow-hidden neu-circle-node p-0.5 shrink-0 flex items-center justify-center bg-[#E5EEF7]"
          >
            {!avatarError ? (
              <img
                src={avatarSrc}
                alt={brandName}
                className="w-full h-full object-cover rounded-[inherit] object-top"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="text-xs font-medium text-[#3D5A80]">
                {isFa ? 'ح.د' : 'HD'}
              </span>
            )}
          </motion.div>
          <span className="font-medium text-sm sm:text-base text-[#243B5D] tracking-tight whitespace-nowrap shrink-0">
            {brandName}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links with Gliding Liquid Capsule */}
        <nav
          aria-label={isFa ? 'منوی اصلی' : 'Primary Navigation'}
          onMouseLeave={() => setHoveredSection(null)}
          className="hidden lg:flex items-center gap-1 xl:gap-1.5"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            const isHighlighted = highlightedNav === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredSection(link.href)}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 rounded-full ${
                  isActive || isHighlighted
                    ? 'text-[#1B3252]'
                    : 'text-[#5C718A] hover:text-[#243B5D]'
                }`}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="nav-liquid-capsule"
                    transition={{
                      type: 'spring',
                      stiffness: 340,
                      damping: 26,
                      mass: 0.85,
                    }}
                    className="absolute inset-0 rounded-full bg-white/85 shadow-[-2px_-2px_6px_rgba(255,255,255,0.95),3px_4px_10px_rgba(166,188,216,0.34),inset_0_1px_1px_rgba(255,255,255,1)] border border-white/80 -z-10"
                  />
                )}
                <span>{link.label[lang]}</span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Tactile Liquid Segmented Language Switcher & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Segmented Liquid Porcelain Switch: فا | EN */}
          <motion.button
            type="button"
            dir="ltr"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={LIQUID_SPRING}
            onClick={triggerLanguageFromElement}
            disabled={isSwitchingLang}
            className="neu-recessed relative h-[38px] p-1 rounded-full flex items-center cursor-pointer shrink-0 select-none"
            aria-label={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
            title={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
            id="nav-lang-toggle-btn"
          >
            {/* Persian Side */}
            <span
              className={`relative z-10 w-8 h-full flex items-center justify-center text-[11px] font-medium transition-colors duration-250 ${
                displayLang === 'fa' ? 'text-[#1B3252]' : 'text-[#6A7F99]'
              }`}
            >
              {displayLang === 'fa' && (
                <motion.span
                  layoutId="lang-liquid-thumb"
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 24,
                    mass: 0.78,
                  }}
                  className="absolute inset-0 rounded-full bg-gradient-to-b from-white to-[#EDF4FA] shadow-[-2px_-2px_5px_rgba(255,255,255,0.95),2px_3px_8px_rgba(155,180,212,0.45),inset_0_1px_1px_rgba(255,255,255,1)] border border-white/90 -z-10"
                />
              )}
              فا
            </span>

            {/* English Side */}
            <span
              className={`relative z-10 w-8 h-full flex items-center justify-center text-[11px] font-medium transition-colors duration-250 ${
                displayLang === 'en' ? 'text-[#1B3252]' : 'text-[#6A7F99]'
              }`}
            >
              {displayLang === 'en' && (
                <motion.span
                  layoutId="lang-liquid-thumb"
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 24,
                    mass: 0.78,
                  }}
                  className="absolute inset-0 rounded-full bg-gradient-to-b from-white to-[#EDF4FA] shadow-[-2px_-2px_5px_rgba(255,255,255,0.95),2px_3px_8px_rgba(155,180,212,0.45),inset_0_1px_1px_rgba(255,255,255,1)] border border-white/90 -z-10"
                />
              )}
              EN
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={LIQUID_SPRING}
            onClick={onOpenResumeModal}
            className="neu-button-primary min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-normal flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            id="nav-resume-btn"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isFa ? 'رزومه رسمی' : 'Official CV'}</span>
          </motion.button>

          {/* Mobile Menu Hamburger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden neu-button liquid-droplet min-w-[40px] min-h-[40px] text-[#243B5D] flex items-center justify-center cursor-pointer"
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
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileMenuOpen ? 'close' : 'open'}
                initial={{ rotate: -60, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 60, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="inline-flex"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.28, ease: SMOOTH_EASE }}
            className="lg:hidden mt-2.5 p-4 bg-[#EEF5FC]/96 backdrop-blur-xl border border-white/85 rounded-[30px] shadow-[-8px_-8px_20px_rgba(255,255,255,0.95),8px_12px_28px_rgba(165,188,218,0.44)]"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: isFa ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24, delay: idx * 0.035, ease: SMOOTH_EASE }}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-normal transition-colors flex items-center justify-between ${
                    activeSection === link.href
                      ? 'bg-white/85 text-[#1B3252] font-medium shadow-sm'
                      : 'text-[#243B5D] hover:bg-[#E5EEF7]'
                  }`}
                >
                  <span>{link.label[lang]}</span>
                  <span className="text-xs text-[#71839A]" aria-hidden="true">
                    {isFa ? '←' : '→'}
                  </span>
                </motion.a>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-white/70 flex items-center justify-between gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setMobileMenuOpen(false);
                  onToggleLang({
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                }}
                className="neu-button flex-1 min-h-[44px] py-2 rounded-full text-xs font-medium text-[#243B5D] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#3D5A80]" />
                <span>{isFa ? 'English Version' : 'نسخه فارسی'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onOpenResumeModal();
                  setMobileMenuOpen(false);
                }}
                className="neu-button-primary flex-1 min-h-[44px] py-2 rounded-full text-xs font-normal flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>{isFa ? 'دریافت رزومه' : 'Official CV'}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
