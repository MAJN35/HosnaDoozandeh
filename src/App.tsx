/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Language } from './types';
import { useLanguageTransition } from './hooks/useLanguageTransition';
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
import { EducationSection } from './components/EducationSection';
import { Footer } from './components/Footer';
import { SeoManager } from './components/SeoManager';

// Code-split heavy admin & resume modal views so mobile visitors load fast
const loadResumeModal = () => import('./components/ResumeModal');
const ResumeModal = lazy(() =>
  loadResumeModal().then((m) => ({ default: m.ResumeModal }))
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
      className="min-h-screen bg-canvas text-ink-2 flex items-center justify-center p-6"
    >
      <div className="card px-8 py-6 text-center space-y-3">
        <div className="w-8 h-8 mx-auto rounded-full border-2 border-brand/20 border-t-brand animate-spin" />
        <p className="text-sm text-ink-3">
          {isFa ? 'در حال بارگذاری...' : 'Loading...'}
        </p>
      </div>
    </div>
  );
}

function MainSite() {
  // Language + switch choreography live in an external state machine
  // (src/hooks/useLanguageTransition.ts); a click never re-renders this tree.
  const { lang, controller: langSwitch, statusRef } = useLanguageTransition();
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const { activeView, isAdminLoggedIn, setActiveView } = useSiteContent();

  // Warm the CV sheet chunk once the page is idle so "View CV" opens instantly.
  useEffect(() => {
    const id = window.setTimeout(() => {
      loadResumeModal().catch(() => {
        // Ignore: it will be fetched again on demand.
      });
    }, 2500);
    return () => window.clearTimeout(id);
  }, []);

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
      className="min-h-screen flex flex-col bg-canvas text-ink-2 relative overflow-x-clip"
    >
      {/* Dynamic SEO & Structured Data Manager */}
      <SeoManager lang={lang} />


      {/* Scroll Progress Bar at very top */}
      <ProgressBar lang={lang} />

      {/* Keyboard skip link */}
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[70] btn btn-primary"
      >
        {lang === 'fa' ? 'پرش به محتوای اصلی' : 'Skip to main content'}
      </a>

      {/* Floating Soft Liquid-Porcelain Navigation Bar */}
      {/* Persistent live region: announces the new language after each swap */}
      <div ref={statusRef} className="sr-only" role="status" aria-live="polite" aria-atomic="true" />

      <Navbar
        lang={lang}
        langSwitch={langSwitch}
        onOpenResumeModal={() => setIsResumeModalOpen(true)}
        onOpenAdmin={() => {
          window.location.hash = '#admin';
          setActiveView('admin');
        }}
      />

      {/* Main content: never animated as a whole. Only its in-viewport content
          units (.page-container / hero columns) move during a language switch. */}
      <main className="flex-1 relative z-10">
          {/* Floating Hero Panel with Liquid Portrait Aura & Statistic Cards */}
          <Hero
            lang={lang}
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
          />

          {/* Leadership Philosophy */}
          <PhilosophySection lang={lang} />

          {/* Information architecture: who she is → how she leads → track record
              (career, achievements, credentials) → what others say → media → contact. */}

          {/* Professional Journey */}
          <ExperienceTimeline
            lang={lang}
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
          />

          {/* Achievements & peer-reviewed publication */}
          <AchievementsSection lang={lang} />

          {/* Degrees, professional training, languages */}
          <EducationSection
            lang={lang}
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
          />

          {/* Testimonials */}
          <TestimonialsSection lang={lang} />

          {/* Talks, events & milestones */}
          <VideosSection lang={lang} />

          {/* Gallery & community work */}
          <GallerySection lang={lang} />

          {/* Contact */}
          <ContactSection lang={lang} />
        </main>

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
