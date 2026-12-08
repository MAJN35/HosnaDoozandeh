import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Reveal, SMOOTH_EASE } from './MotionPrimitives';
import { FileDown, ArrowDown, GraduationCap, ShieldCheck } from 'lucide-react';

interface HeroProps {
  lang: Language;
  onOpenResumeModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({ lang, onOpenResumeModal }) => {
  const { content } = useSiteContent();
  const [photoError, setPhotoError] = useState(false);
  const isFa = lang === 'fa';
  const hero = content?.hero;

  const eyebrowText =
    hero?.eyebrow?.[lang] ||
    hero?.eyebrow?.fa ||
    (isFa ? 'مدیریت با نگاه انسانی' : 'Human-Centered Educational Leadership');
  const nameText =
    hero?.name?.[lang] || hero?.name?.fa || (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');
  const roleText =
    hero?.role?.[lang] ||
    hero?.role?.fa ||
    (isFa ? 'مدیر دبیرستان دخترانه هما (دوره دوم)' : 'Principal, Homa Girls’ High School');
  const specialtyText =
    hero?.specialty?.[lang] ||
    hero?.specialty?.fa ||
    (isFa ? 'روانشناس (سنجش و اندازه‌گیری)' : 'Psychometrics Specialist');
  const quoteText = hero?.quote?.[lang] || hero?.quote?.fa || '';
  const charterText = hero?.charterText?.[lang] || hero?.charterText?.fa || '';
  const complexBadge =
    hero?.complexBadge?.[lang] ||
    hero?.complexBadge?.fa ||
    (isFa ? 'مجتمع مدارس هما' : 'Homa Schools');
  const photoUrl = hero?.photoUrl || './profile.jpg';
  const stats = Array.isArray(hero?.stats) ? hero.stats : [];

  return (
    <section
      id="about"
      className="pt-24 pb-12 sm:pt-32 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Large Floating Hero Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: SMOOTH_EASE }}
        className="neu-panel p-6 sm:p-10 lg:p-14 relative overflow-hidden"
      >
        {/* Subtle Ambient Light Orbs (purely compositor-friendly) */}
        <motion.div
          animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.06, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 rtl:-left-24 ltr:-right-24 w-72 h-72 rounded-full bg-gradient-to-br from-white/70 via-[#D5E4F4]/40 to-transparent blur-3xl"
          aria-hidden="true"
        />

        {/* Main Grid: Info Area + Concentric Portrait Dial */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Main Content */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* Clean Unboxed Kicker */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: SMOOTH_EASE }}
              className="text-xs sm:text-sm font-medium text-[#526987] tracking-normal"
            >
              {eyebrowText}
              <span className="mx-2 text-[#8FA8C8]" aria-hidden="true">·</span>
              <span className="text-[#71839A] font-normal">{complexBadge}</span>
            </motion.p>

            {/* Name & Title */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.12, ease: SMOOTH_EASE }}
              className="space-y-3"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1B3252] tracking-tight leading-tight text-balance">
                {nameText}
              </h1>
              <p className="text-base sm:text-xl font-normal text-[#4D6480] leading-relaxed">
                {roleText}
                <span className="mx-2 text-[#8FA8C8]" aria-hidden="true">/</span>
                <span className="text-sm sm:text-base font-normal text-[#637994]">
                  {specialtyText}
                </span>
              </p>
            </motion.div>

            {/* Educational Philosophy Quote */}
            {quoteText && (
              <motion.blockquote
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.2, ease: SMOOTH_EASE }}
                className="text-base sm:text-lg text-[#243B5D]/90 font-normal leading-relaxed max-w-2xl"
              >
                {quoteText}
              </motion.blockquote>
            )}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26, ease: SMOOTH_EASE }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                href="#philosophy"
                className="neu-button-primary min-h-[44px] px-6 sm:px-8 py-3 rounded-full text-sm font-normal inline-flex items-center gap-2 cursor-pointer whitespace-nowrap group"
                id="hero-explore-btn"
              >
                <span>{isFa ? 'آشنایی با من' : 'Learn More'}</span>
                <motion.span
                  animate={{ y: [0, 3, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex"
                >
                  <ArrowDown className="w-4 h-4 opacity-85" />
                </motion.span>
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                onClick={onOpenResumeModal}
                className="neu-button min-h-[44px] px-6 sm:px-7 py-3 rounded-full text-sm font-medium text-[#243B5D] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                id="hero-cv-btn"
              >
                <FileDown className="w-4 h-4 text-[#526987]" />
                <span>{isFa ? 'مشاهده رزومه رسمی' : 'Official CV'}</span>
              </motion.button>
            </motion.div>

            {/* Subtle Credential Text */}
            {charterText && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.34, ease: SMOOTH_EASE }}
                className="flex items-center gap-2 pt-1 text-xs font-normal text-[#5C718A]"
              >
                <ShieldCheck className="w-4 h-4 text-[#3D5A80] shrink-0" />
                <span>{charterText}</span>
              </motion.div>
            )}
          </div>

          {/* Portrait Column with Gentle Floating Bezel */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: SMOOTH_EASE }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.025 }}
                className="w-60 h-60 sm:w-76 sm:h-76 md:w-84 md:h-84 neu-dial p-4 sm:p-5 flex items-center justify-center relative"
              >
                {/* Inner Sunken Ring */}
                <div className="w-full h-full rounded-full p-2 sm:p-2.5 neu-recessed flex items-center justify-center overflow-hidden">
                  {/* Portrait Surface */}
                  <div className="w-full h-full rounded-full overflow-hidden relative shadow-inner bg-gradient-to-br from-[#DCE8F5] to-[#C8D9EC] flex items-center justify-center">
                    {!photoError ? (
                      <img
                        src={photoUrl}
                        alt={`${nameText} - ${roleText} (${specialtyText})`}
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out hover:scale-105"
                        referrerPolicy="no-referrer"
                        fetchPriority="high"
                        onError={() => setPhotoError(true)}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#3D5A80] select-none">
                        <GraduationCap className="w-12 h-12 mb-2 opacity-60" />
                        <span className="text-lg font-medium">{nameText}</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Safely Bounded Institution Label */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.34, ease: SMOOTH_EASE }}
                className="mt-4 flex justify-center"
              >
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#4D6480]">
                  <GraduationCap className="w-4 h-4 text-[#3D5A80]" />
                  <span>{complexBadge}</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Full-Width Statistics Strip */}
        {stats.length > 0 && (
          <div className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-white/60">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
              {stats.map((stat, idx) => (
                <Reveal key={stat.id || idx} delay={0.18 + idx * 0.09} y={20} immediate>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="neu-panel-soft p-6 sm:p-7 flex flex-col items-center text-center h-full"
                  >
                    <div className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1B3252] tracking-tight tabular-nums mb-2">
                      {stat?.value?.[lang] || stat?.value?.fa || ''}
                    </div>
                    <div className="text-sm font-medium text-[#243B5D] mb-1">
                      {stat?.label?.[lang] || stat?.label?.fa || ''}
                    </div>
                    <div className="text-xs font-normal text-[#5C718A]">
                      {stat?.sub?.[lang] || stat?.sub?.fa || ''}
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
};
