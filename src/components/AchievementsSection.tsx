import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, LIQUID_SPRING, LiquidCard, Reveal } from './MotionPrimitives';
import {
  TrendingUp,
  Award,
  Users,
  FileCheck2,
  Trophy,
  BookOpen,
  HeartHandshake,
} from 'lucide-react';

interface AchievementsSectionProps {
  lang: Language;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp,
  Award,
  Users,
  FileCheck2,
  Trophy,
  BookOpen,
  HeartHandshake,
};

/** Distinct default icons per known achievement, so the grid isn't one repeated glyph. */
const defaultIconById: Record<string, React.ComponentType<{ className?: string }>> = {
  'enrollment-growth': TrendingUp,
  'satisfaction-index': HeartHandshake,
  'faculty-recruitment': Users,
  'operational-plan': FileCheck2,
  'district-rank': Trophy,
};

/** English fallbacks for metrics stored only as Persian strings. */
const enMetricById: Record<string, string> = {
  'enrollment-growth': 'Sustained growth',
  'satisfaction-index': '80%+',
  'faculty-recruitment': '40+',
  'operational-plan': 'OP charter',
  'district-rank': 'Top rank',
};
const PERSIAN_CHARS = /[\u0600-\u06FF]/;
const toLatinDigits = (v: string) =>
  v.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/٪/g, '%');

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const achievements = Array.isArray(content?.achievements) ? content.achievements : [];
  const publication = content?.publication;

  return (
    <section
      id="achievements"
      className="section section-band"
    >
      <div className="page-container">
      {/* Header */}
      <Reveal className="section-header">
        <p className="t-eyebrow">
          {isFa ? 'نتایج سنجش‌پذیر مدیریت' : 'Measurable Leadership Outcomes'}
        </p>
        <h2 className="t-h2">
          {isFa ? 'دستاوردها' : 'Managerial & Academic Achievements'}
        </h2>
        <p className="t-lede">
          {isFa
            ? 'شاخص‌های کلیدی عملکرد (KPI)، ارتقای استانداردهای سازمانی و پژوهش‌های علمی-کاربردی'
            : 'Key performance indicators, institutional benchmarks, and peer-reviewed psychometric contributions'}
        </p>
      </Reveal>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {achievements.map((item, idx) => {
          const Icon =
            (item.iconName && iconMap[item.iconName]) || (item.id && defaultIconById[item.id]) || Award;
          const isLarge = item.isLarge ?? idx === 0;

          const rawMetric =
            typeof item.metric === 'object' && item.metric !== null
              ? (item.metric as Record<string, string>)[lang] || (item.metric as Record<string, string>)['fa']
              : item.metric;
          let metricDisplay = rawMetric;
          if (!isFa && typeof rawMetric === 'string' && PERSIAN_CHARS.test(rawMetric)) {
            const latin = toLatinDigits(rawMetric);
            metricDisplay = PERSIAN_CHARS.test(latin)
              ? (item.id && enMetricById[item.id]) || latin
              : latin;
          }

          return (
            <Reveal
              key={item.id || idx}
              delay={idx * 0.08}
             
             
              className={isLarge ? 'sm:col-span-2' : ''}
            >
              <LiquidCard className="card p-6 sm:p-7 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="text-xs font-semibold text-ink-4">
                      {item.badge?.[lang] || item.badge?.fa || (isFa ? 'شاخص مدیریتی' : 'Key Indicator')}
                    </span>
                    <motion.div
                      whileHover={HOVER_LIFT}
                      transition={LIQUID_SPRING}
                      className="icon-tile"
                    >
                      <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                    </motion.div>
                  </div>

                  {metricDisplay && (
                    <div className={`t-num font-bold text-brand mb-3 leading-tight ${isLarge ? 'text-4xl sm:text-[2.75rem]' : 'text-3xl sm:text-4xl'}`}>
                      {metricDisplay}
                    </div>
                  )}

                  <h3
                    className={`t-h3 mb-2 ${isLarge ? 'sm:text-xl' : ''}`}
                  >
                    {item.title?.[lang] || item.title?.fa || ''}
                  </h3>

                  <p
                    className="t-body"
                  >
                    {item.description?.[lang] || item.description?.fa || ''}
                  </p>
                </div>

                {item.subtext && (
                  <div className="pt-4 mt-5 border-t border-line flex items-center justify-between gap-2 t-meta">
                    <span>{item.subtext?.[lang] || item.subtext?.fa}</span>
                    {item.id === 'enrollment-growth' && (
                      <span className="text-xs font-semibold text-accent-ink bg-accent-soft rounded-full px-2.5 py-0.5 ltr:tabular-nums shrink-0">
                        {isFa ? '۱۰۰٪ تکمیل' : '100% Full'}
                      </span>
                    )}
                  </div>
                )}
              </LiquidCard>
            </Reveal>
          );
        })}

        {/* Publication Card */}
        {publication && (
          <Reveal delay={achievements.length * 0.08} className="sm:col-span-2">
            <LiquidCard className="card p-6 sm:p-7 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-xs font-semibold text-ink-4">
                    {publication.tag?.[lang] || publication.tag?.fa || (isFa ? 'مقاله علمی پژوهشی' : 'Research Paper')}
                  </span>
                  <motion.div
                    whileHover={HOVER_LIFT}
                    transition={LIQUID_SPRING}
                    className="icon-tile"
                  >
                    <BookOpen className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </motion.div>
                </div>

                <p className="t-meta ltr:tabular-nums">
                  {publication.dateJournal?.[lang] || publication.dateJournal?.fa}
                </p>

                <h3 className="t-h3 mt-1.5 mb-2">
                  {publication.title?.[lang] || publication.title?.fa}
                </h3>

                <p className="t-body">
                  {publication.authorsAndCite?.[lang] || publication.authorsAndCite?.fa}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-line flex items-center justify-between gap-2 t-meta">
                <span>{publication.footerNote?.[lang] || publication.footerNote?.fa}</span>
                <span className="text-xs font-semibold text-brand bg-brand-tint border border-brand-soft rounded-full px-2.5 py-0.5 shrink-0" dir="ltr">{publication.badge || 'ISC Indexed'}</span>
              </div>
            </LiquidCard>
          </Reveal>
        )}
      </div>
      </div>
    </section>
  );
};
