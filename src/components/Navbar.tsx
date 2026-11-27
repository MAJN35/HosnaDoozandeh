import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { FileDown, Globe, Menu, X } from 'lucide-react';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenResumeModal: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  onOpenResumeModal,
}) => {
  const { content } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('#about');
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

  // Track active section passively on scroll
  useEffect(() => {
    const sectionIds = ['about', 'philosophy', 'journey', 'achievements', 'gallery', 'videos', 'contact'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = '#about';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id === 'gallery' ? '#achievements' : `#${id}`;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const avatarSrc = content?.hero?.photoUrl || './profile.jpg';
  const brandName = content?.hero?.name?.[lang] || content?.hero?.name?.fa || (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');

  return (
    <header className="fixed top-3 inset-x-3 sm:inset-x-6 max-w-6xl mx-auto z-50">
      {/* Mobile Backdrop when drawer is open */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-[#1B3252]/20 -z-10 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating Soft Physical Bar */}
      <div className="bg-[#EDF4FA]/95 backdrop-blur-md border border-white/80 rounded-full px-3.5 sm:px-6 py-2 sm:py-2.5 shadow-[-6px_-6px_16px_rgba(255,255,255,0.92),6px_8px_20px_rgba(175,195,222,0.36),inset_0_1px_1px_rgba(255,255,255,0.95)] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a href="#about" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-full overflow-hidden neu-circle-node p-0.5 shrink-0 flex items-center justify-center bg-[#E5EEF7]">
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
          </div>
          <span className="font-medium text-sm sm:text-base text-[#243B5D] tracking-tight whitespace-nowrap shrink-0">
            {brandName}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label={isFa ? 'منوی اصلی' : 'Primary Navigation'} className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#1B3252] border-[#3D5A80]'
                    : 'text-[#5C718A] border-transparent hover:text-[#243B5D] hover:border-[#8FA8C8]/60'
                }`}
              >
                {link.label[lang]}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language Switch & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="neu-button min-h-[38px] px-3 py-1.5 rounded-full text-xs font-medium text-[#243B5D] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            aria-label={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
            id="nav-lang-toggle-btn"
          >
            <Globe className="w-3.5 h-3.5 text-[#5C718A]" />
            <span>{isFa ? 'EN' : 'فا'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenResumeModal}
            className="neu-button-primary min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-normal flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            id="nav-resume-btn"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isFa ? 'رزومه رسمی' : 'Official CV'}</span>
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden neu-button min-w-[40px] min-h-[40px] rounded-full text-[#243B5D] flex items-center justify-center cursor-pointer"
            aria-label={mobileMenuOpen ? (isFa ? 'بستن منو' : 'Close menu') : (isFa ? 'باز کردن منو' : 'Open menu')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden mt-2 p-4 bg-[#EDF4FA]/98 backdrop-blur-md border border-white/80 rounded-[28px] shadow-[-8px_-8px_20px_rgba(255,255,255,0.95),8px_10px_24px_rgba(175,195,222,0.4)]"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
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
                </a>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-white/60 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  setMobileMenuOpen(false);
                }}
                className="neu-button flex-1 min-h-[44px] py-2 rounded-full text-xs font-medium text-[#243B5D] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#5C718A]" />
                <span>{isFa ? 'English Version' : 'نسخه فارسی'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenResumeModal();
                  setMobileMenuOpen(false);
                }}
                className="neu-button-primary flex-1 min-h-[44px] py-2 rounded-full text-xs font-normal flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>{isFa ? 'دریافت رزومه' : 'Official CV'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
