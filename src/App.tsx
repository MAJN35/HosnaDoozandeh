/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from './types';
import { ContentProvider, useSiteContent } from './context/ContentContext';
import { ProgressBar } from './components/ProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PhilosophySection } from './components/PhilosophySection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { AchievementsSection } from './components/AchievementsSection';
import { GallerySection } from './components/GallerySection';
import { VideosSection } from './components/VideosSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { SeoManager } from './components/SeoManager';
import { LanguageTransitionOverlay, SMOOTH_EASE } from './components/MotionPrimitives';

// Code-split heavy admin & resume modal views so mobile visitors load fast
const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);
const AdminLogin = lazy(() =>
  import('./components/Admin/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminDashboard = lazy(() =>
  import('./components/Admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

function ViewLoadingFallback({ lang }: { lang: Language }) {
  const isFa = lang === 'fa';
  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#E8F0F8] text-[#243B5D] flex items-center justify-center p-6"
    >
      <div className="neu-panel-soft px-8 py-6 text-center space-y-3">
        <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#3D5A80]/25 border-t-[#3D5A80] animate-spin" />
        <p className="text-sm text-[#526987]">
          {isFa ? 'در حال بارگذاری...' : 'Loading...'}
        </p>
      </div>
    </div>
  );
}

function MainSite() {
  const [lang, setLang] = useState<Language>('fa');
  const [targetLang, setTargetLang] = useState<Language>('fa');
  const [isSwitchingLang, setIsSwitchingLang] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const { activeView, isAdminLoggedIn, setActiveView } = useSiteContent();

  const swapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
    };
  }, []);

  const toggleLanguage = () => {
    if (isSwitchingLang) return;
    const nextLang: Language = lang === 'fa' ? 'en' : 'fa';
    setTargetLang(nextLang);
    setIsSwitchingLang(true);

    // Swap RTL <-> LTR at the midpoint of the frosted veil for a silky transition
    swapTimerRef.current = setTimeout(() => {
      setLang(nextLang);
    }, 190);

    endTimerRef.current = setTimeout(() => {
      setIsSwitchingLang(false);
    }, 480);
  };

  const returnToPublicSite = () => {
    try {
      window.location.hash = '';
    } catch {
      // Ignore hash write restrictions
    }
    setActiveView('public');
  };

  // If user navigated to Admin view (#admin or state)
  if (activeView === 'admin') {
    return (
      <Suspense fallback={<ViewLoadingFallback lang={lang} />}>
        {!isAdminLoggedIn ? (
          <AdminLogin lang={lang} onBackToSite={returnToPublicSite} />
        ) : (
          <AdminDashboard lang={lang} onBackToSite={returnToPublicSite} />
        )}
      </Suspense>
    );
  }

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#E8F0F8] text-[#243B5D] selection:bg-[#D5E3F0] selection:text-[#1B3252] relative overflow-x-clip"
    >
      {/* Dynamic SEO & Structured Data Manager */}
      <SeoManager lang={lang} />

      {/* Silky Language Switch Transition Overlay */}
      <LanguageTransitionOverlay isSwitching={isSwitchingLang} targetLang={targetLang} />

      {/* Scroll Progress Bar at very top */}
      <ProgressBar lang={lang} />

      {/* Floating Soft Neumorphic Navigation Bar */}
      <Navbar
        lang={lang}
        isSwitchingLang={isSwitchingLang}
        onToggleLang={toggleLanguage}
        onOpenResumeModal={() => setIsResumeModalOpen(true)}
        onOpenAdmin={() => {
          window.location.hash = '#admin';
          setActiveView('admin');
        }}
      />

      {/* Main Structural Flow with Directional Cross-Fade on Language Change */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={lang}
          initial={{ opacity: 0.35, x: lang === 'fa' ? 16 : -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0.35, x: lang === 'fa' ? -16 : 16 }}
          transition={{ duration: 0.38, ease: SMOOTH_EASE }}
          className="flex-1"
        >
          {/* Floating Hero Panel with Concentric Portrait Dial & Statistic Cards */}
          <Hero
            lang={lang}
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
          />

          {/* Leadership Philosophy */}
          <PhilosophySection lang={lang} />

          {/* Professional Journey */}
          <ExperienceTimeline lang={lang} />

          {/* Achievements */}
          <AchievementsSection lang={lang} />

          {/* Gallery & Activities */}
          <GallerySection lang={lang} />

          {/* Video Keynotes, Documentaries & Psychometrics Media */}
          <VideosSection lang={lang} />

          {/* Testimonials */}
          <TestimonialsSection lang={lang} />

          {/* Contact Panel */}
          <ContactSection lang={lang} />
        </motion.main>
      </AnimatePresence>

      {/* Soft Neumorphic Footer */}
      <Footer
        lang={lang}
        onOpenResumeModal={() => setIsResumeModalOpen(true)}
        onOpenAdmin={() => {
          window.location.hash = '#admin';
          setActiveView('admin');
        }}
      />

      {/* Official Resume Sheet Modal (loaded on demand) */}
      {isResumeModalOpen && (
        <Suspense fallback={null}>
          <ResumeModal
            isOpen={isResumeModalOpen}
            onClose={() => setIsResumeModalOpen(false)}
            defaultLang={lang}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <MainSite />
    </ContentProvider>
  );
}
