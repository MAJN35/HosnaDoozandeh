import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, Reveal, TAP_PRESS, TWEEN, fadeUp } from './MotionPrimitives';
import { FileDown, Mail, GraduationCap, ShieldCheck } from 'lucide-react';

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
    hero?.name?.[lang] || hero?.name?.fa || (isFa ? 'حسنا دوزنده' : 'Hosna Douzandeh');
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
  const photoUrl = hero?.photoUrl || '/profile.jpg';
  const stats = Array.isArray(hero?.stats) ? hero.stats : [];

  // Split "۱۰+" / "2,000+" / "80%" into figure + unit so the unit can take the accent.
  const splitFigure = (raw: string) => {
    const m = /^(.*?)([+%٪]+)$/.exec(raw.trim());
    return m ? { figure: m[1], unit: m[2] } : { figure: raw, unit: '' };
  };

  const monogram = isFa ? 'ح.د' : 'HD';
  const credentials = isFa
    ? ['موسس و نماینده حقوقی مدارس دخترانه هما', 'عضو هیئت‌مدیره']
    : ['Founder & Legal Representative, Homa Girls’ Schools', 'Board Member'];

  return (
    <section
      id="about"
      aria-labelledby="hero-title"
      className="hero-ground relative isolate pt-24 pb-14 sm:pt-32 md:pb-20 lg:pt-36 lg:pb-24"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="page-container relative z-[1]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Text column */}
          <div data-lang-unit="" className="lg:col-span-7 flex flex-col items-start order-2 lg:order-1">
            <motion.p {...fadeUp(0.05)} className="t-eyebrow">
              {eyebrowText}
            </motion.p>

            <motion.div {...fadeUp(0.1)} className="mt-5">
              <h1 id="hero-title" className="t-display">
                {nameText}
              </h1>
              <p className="mt-4 flex flex-col gap-1.5">
                <span className="text-lg sm:text-[1.3125rem] font-semibold text-brand leading-snug">
                  {roleText}
                </span>
                <span className="text-base sm:text-lg text-ink-3 leading-snug">
                  {specialtyText}
                </span>
              </p>

              {/* Credentials line: quiet, separated by hairline dots */}
              <ul
                className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.8125rem] font-medium text-ink-3"
                aria-label={isFa ? 'سمت‌ها' : 'Positions'}
              >
                {credentials.map((c, i) => (
                  <li key={c} className="inline-flex items-center gap-3">
                    {i > 0 && <span className="w-1 h-1 rounded-full bg-line-strong" aria-hidden="true" />}
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {quoteText && (
              <motion.blockquote
                {...fadeUp(0.15)}
                className="relative mt-8 max-w-xl ps-5 sm:ps-6 border-s-2 border-accent"
              >
                <p className="t-lede text-ink-2">{quoteText}</p>
              </motion.blockquote>
            )}

            {/* Primary actions */}
            <motion.div
              {...fadeUp(0.2)}
              className="mt-9 flex flex-col min-[400px]:flex-row min-[400px]:flex-wrap gap-3 w-full min-[400px]:w-auto"
            >
              <motion.a
                whileHover={HOVER_LIFT}
                whileTap={TAP_PRESS}
                transition={TWEEN}
                href="#contact"
                className="btn btn-primary px-6 min-h-12"
                id="hero-explore-btn"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'تماس و هماهنگی' : 'Get in Touch'}</span>
              </motion.a>

              <motion.button
                type="button"
                whileHover={HOVER_LIFT}
                whileTap={TAP_PRESS}
                transition={TWEEN}
                onClick={onOpenResumeModal}
                className="btn btn-secondary px-6 min-h-12"
                id="hero-cv-btn"
              >
                <FileDown className="w-4 h-4 text-brand" aria-hidden="true" />
                <span>{isFa ? 'مشاهده رزومه رسمی' : 'View Official CV'}</span>
              </motion.button>
            </motion.div>

            {/* Credential note */}
            {charterText && (
              <motion.div {...fadeUp(0.25)} className="mt-6 inline-flex items-start gap-2 t-meta">
                <ShieldCheck className="w-4 h-4 mt-[0.2em] text-accent shrink-0" aria-hidden="true" />
                <span>{charterText}</span>
              </motion.div>
            )}
          </div>

          {/* Portrait column */}
          <div data-lang-unit="" className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2">
            <motion.figure
              {...fadeUp(0.1)}
              className="relative w-full max-w-[14.5rem] sm:max-w-[18.5rem] lg:max-w-[23rem]"
            >
              <div className="relative p-2.5 sm:p-3">
                {/* Hairline outer frame (passe-partout) */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-[1.875rem] border border-line-strong/80 bg-white/60"
                  aria-hidden="true"
                />

                <div className="portrait-plate relative aspect-[4/5] rounded-3xl overflow-hidden ring-1 ring-line shadow-raised">
                  {!photoError ? (
                    <img
                      src={photoUrl}
                      alt={`${nameText} - ${roleText} (${specialtyText})`}
                      className="w-full h-full object-cover object-[50%_30%]"
                      referrerPolicy="no-referrer"
                      fetchPriority="high"
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-brand select-none">
                      <GraduationCap className="w-12 h-12 mb-2 opacity-60" aria-hidden="true" />
                      <span className="text-lg font-semibold">{nameText}</span>
                    </div>
                  )}
                </div>

                {/* Monogram seal on the frame corner */}
                <span
                  className="monogram absolute -bottom-3 end-7 sm:end-8 w-11 h-11 sm:w-12 sm:h-12 text-[0.8125rem] sm:text-sm"
                  aria-hidden="true"
                  dir={isFa ? 'rtl' : 'ltr'}
                >
                  {monogram}
                </span>
              </div>

              {/* Editorial figure caption */}
              <figcaption className="mt-6 px-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-sm text-ink-3">
                <GraduationCap className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                <span className="font-semibold text-ink whitespace-nowrap">{complexBadge}</span>
                <span className="hidden min-[400px]:inline w-1 h-1 rounded-full bg-line-strong" aria-hidden="true" />
                <span className="hidden min-[400px]:inline whitespace-nowrap">{isFa ? 'منطقه ۵ تهران' : 'District 5, Tehran'}</span>
              </figcaption>
            </motion.figure>
          </div>
        </div>

        {/* Key figures */}
        {stats.length > 0 && (
          <dl data-lang-unit="" className="mt-12 sm:mt-16 grid grid-cols-3 rounded-2xl border border-line bg-surface shadow-card overflow-hidden">
            {stats.map((stat, idx) => {
              const { figure, unit } = splitFigure(stat?.value?.[lang] || stat?.value?.fa || '');
              return (
                <Reveal
                  key={stat.id || idx}
                  delay={0.2 + idx * 0.05}
                  immediate
                  className={`relative px-3 py-5 sm:px-7 sm:py-7 text-center sm:text-start ${
                    idx > 0 ? 'border-s border-line' : ''
                  }`}
                >
                  <dt className="sr-only">{stat?.label?.[lang] || stat?.label?.fa || ''}</dt>
                  <dd className="t-num flex items-baseline justify-center sm:justify-start gap-0.5 text-[1.625rem] sm:text-[2.5rem] font-bold text-brand leading-none">
                    <span>{figure}</span>
                    {unit && <span className="text-accent text-[0.7em] font-semibold">{unit}</span>}
                  </dd>
                  <dd className="mt-2.5 text-xs sm:text-sm font-semibold text-ink-2" aria-hidden="true">
                    {stat?.label?.[lang] || stat?.label?.fa || ''}
                  </dd>
                  <dd className="hidden sm:block mt-0.5 text-xs text-ink-4">
                    {stat?.sub?.[lang] || stat?.sub?.fa || ''}
                  </dd>
                </Reveal>
              );
            })}
          </dl>
        )}
      </motion.div>
    </section>
  );
};
