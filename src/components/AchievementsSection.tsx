import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Reveal } from './MotionPrimitives';
import {
  TrendingUp,
  Award,
  Users,
  FileCheck2,
  Trophy,
  BookOpen,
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
};

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const achievements = Array.isArray(content?.achievements) ? content.achievements : [];
  const publication = content?.publication;

  return (
    <section
      id="achievements"
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Header */}
      <Reveal y={22} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'نتایج سنجش‌پذیر مدیریت' : 'Measurable Leadership Outcomes'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'دستاوردها' : 'Managerial & Academic Achievements'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'شاخص‌های کلیدی عملکرد (KPI)، ارتقای استانداردهای سازمانی و پژوهش‌های علمی-کاربردی'
            : 'Key performance indicators, institutional benchmarks, and peer-reviewed psychometric contributions'}
        </p>
      </Reveal>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-7">
        {achievements.map((item, idx) => {
          const Icon = (item.iconName && iconMap[item.iconName]) || Award;
          const isLarge = item.isLarge ?? idx === 0;

          const metricDisplay =
            typeof item.metric === 'object' && item.metric !== null
              ? (item.metric as Record<string, string>)[lang] || (item.metric as Record<string, string>)['fa']
              : item.metric;

          return (
            <Reveal
              key={item.id || idx}
              delay={idx * 0.08}
              y={24}
              scale={0.98}
              className={isLarge ? 'md:col-span-2 lg:col-span-2' : ''}
            >
              <motion.article
                whileHover={{ y: -5 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="neu-card p-7 sm:p-8 flex flex-col justify-between h-full group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="text-xs font-medium text-[#526987]">
                      {item.badge?.[lang] || item.badge?.fa || (isFa ? 'شاخص مدیریتی' : 'Key Indicator')}
                    </span>
                    <motion.div
                      whileHover={{ scale: 1.12, rotate: 6 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                      className="w-10 h-10 rounded-full neu-button flex items-center justify-center text-[#243B5D] shrink-0"
                    >
                      <Icon className="w-4 h-4 stroke-[1.5]" />
                    </motion.div>
                  </div>

                  {metricDisplay && (
                    <div className="text-4xl sm:text-5xl font-medium text-[#1B3252] mb-3 tracking-tight tabular-nums">
                      {metricDisplay}
                    </div>
                  )}

                  <h3
                    className={`${
                      isLarge ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                    } font-medium text-[#1B3252] mb-2 leading-snug group-hover:text-[#3D5A80] transition-colors`}
                  >
                    {item.title?.[lang] || item.title?.fa || ''}
                  </h3>

                  <p
                    className={`${
                      isLarge ? 'text-sm' : 'text-xs sm:text-sm'
                    } font-normal text-[#5C718A] leading-relaxed`}
                  >
                    {item.description?.[lang] || item.description?.fa || ''}
                  </p>
                </div>

                {item.subtext && (
                  <div className="pt-4 mt-5 border-t border-white/60 flex items-center justify-between gap-2 text-xs text-[#5C718A]">
                    <span>{item.subtext?.[lang] || item.subtext?.fa}</span>
                    {item.id === 'enrollment-growth' && (
                      <span className="font-mono text-xs text-[#243B5D] tabular-nums shrink-0">
                        {isFa ? '۱۰۰٪ تکمیل' : '100% Full'}
                      </span>
                    )}
                  </div>
                )}
              </motion.article>
            </Reveal>
          );
        })}

        {/* Publication Card */}
        {publication && (
          <Reveal delay={achievements.length * 0.08} y={24} scale={0.98} className="md:col-span-2 lg:col-span-2">
            <motion.article
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="neu-card p-7 sm:p-8 flex flex-col justify-between h-full group"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-xs font-medium text-[#526987]">
                    {publication.tag?.[lang] || publication.tag?.fa || (isFa ? 'مقاله علمی پژوهشی' : 'Research Paper')}
                  </span>
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: -6 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    className="w-10 h-10 rounded-full neu-button flex items-center justify-center text-[#243B5D] shrink-0"
                  >
                    <BookOpen className="w-4 h-4 stroke-[1.5]" />
                  </motion.div>
                </div>

                <p className="text-xs text-[#526987] font-mono tabular-nums">
                  {publication.dateJournal?.[lang] || publication.dateJournal?.fa}
                </p>

                <h3 className="text-base sm:text-lg font-medium text-[#1B3252] mt-2 mb-2 leading-snug group-hover:text-[#3D5A80] transition-colors">
                  {publication.title?.[lang] || publication.title?.fa}
                </h3>

                <p className="text-xs sm:text-sm font-normal text-[#5C718A] leading-relaxed">
                  {publication.authorsAndCite?.[lang] || publication.authorsAndCite?.fa}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/60 flex items-center justify-between gap-2 text-xs text-[#5C718A]">
                <span>{publication.footerNote?.[lang] || publication.footerNote?.fa}</span>
                <span className="text-[#1B3252] font-medium shrink-0">{publication.badge || 'ISC Indexed'}</span>
              </div>
            </motion.article>
          </Reveal>
        )}
      </div>
    </section>
  );
};
