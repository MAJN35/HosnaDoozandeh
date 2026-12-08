import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { SMOOTH_EASE } from './MotionPrimitives';
import { FileDown, Globe, Menu, X } from 'lucide-react';

interface NavbarProps {
  lang: Language;
  isSwitchingLang?: boolean;
  onToggleLang: () => void;
  onOpenResumeModal: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  isSwitchingLang = false,
  onToggleLang,
  onOpenResumeModal,
}) => {
  const { content } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('#about');
  const [isScrolled, setIsScrolled] = useState(false);
  const isFa = lang === 'fa';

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

  const avatarSrc = content?.hero?.photoUrl || './profile.jpg';
  const brandName = content?.hero?.name?.[lang] || content?.hero?.name?.fa || (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: SMOOTH_EASE }}
      className="fixed top-3 inset-x-3 sm:inset-x-6 max-w-6xl mx-auto z-50"
    >
      {/* Mobile Backdrop when drawer is open */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#1B3252]/20 backdrop-blur-[2px] -z-10 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating Soft Physical Bar */}
      <div
        className={`backdrop-blur-md border border-white/80 rounded-full px-3.5 sm:px-6 transition-all duration-300 flex items-center justify-between gap-4 sm:gap-8 ${
          isScrolled
            ? 'bg-[#EDF4FA]/96 py-2 shadow-[-6px_-6px_16px_rgba(255,255,255,0.92),8px_12px_26px_rgba(160,182,212,0.44),inset_0_1px_1px_rgba(255,255,255,0.98)]'
            : 'bg-[#EDF4FA]/92 py-2.5 shadow-[-6px_-6px_16px_rgba(255,255,255,0.92),6px_8px_20px_rgba(175,195,222,0.36),inset_0_1px_1px_rgba(255,255,255,0.95)]'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <a href="#about" className="flex items-center gap-2.5 group shrink-0">
          <motion.div
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="w-9 h-9 rounded-full overflow-hidden neu-circle-node p-0.5 shrink-0 flex items-center justify-center bg-[#E5EEF7]"
          >
            {!avatarError ? (
              <img
                src={avatarSrc}
                alt={brandName}
                className="w-full h-full object-cover rounded-full object-top"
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

        {/* Zone 2: Clean Single-Line Navigation Links with Gliding Active Indicator */}
        <nav aria-label={isFa ? 'منوی اصلی' : 'Primary Navigation'} className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1B3252]'
                    : 'text-[#5C718A] hover:text-[#243B5D]'
                }`}
              >
                <span>{link.label[lang]}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#3D5A80]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Animated Language Switch & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={onToggleLang}
            disabled={isSwitchingLang}
            className="neu-button min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium text-[#243B5D] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 overflow-hidden"
            aria-label={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
            id="nav-lang-toggle-btn"
          >
            <motion.span
              animate={{ rotate: isFa ? 0 : 180 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="inline-flex items-center justify-center"
            >
              <Globe className="w-3.5 h-3.5 text-[#3D5A80]" />
            </motion.span>
            <span className="relative inline-flex w-5 justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={lang}
                  initial={{ y: -12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 12, opacity: 0 }}
                  transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                  className="block"
                >
                  {isFa ? 'EN' : 'فا'}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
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
            className="lg:hidden neu-button min-w-[40px] min-h-[40px] rounded-full text-[#243B5D] flex items-center justify-center cursor-pointer"
            aria-label={mobileMenuOpen ? (isFa ? 'بستن منو' : 'Close menu') : (isFa ? 'باز کردن منو' : 'Open menu')}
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
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            className="lg:hidden mt-2 p-4 bg-[#EDF4FA]/98 backdrop-blur-md border border-white/80 rounded-[28px] shadow-[-8px_-8px_20px_rgba(255,255,255,0.95),8px_10px_24px_rgba(175,195,222,0.4)]"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: isFa ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.035, ease: SMOOTH_EASE }}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-normal transition-colors flex items-center justify-between ${
                    activeSection === link.href
                      ? 'bg-[#E1ECF7] text-[#1B3252] font-medium'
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

            <div className="mt-3 pt-3 border-t border-white/60 flex items-center justify-between gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleLang();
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
