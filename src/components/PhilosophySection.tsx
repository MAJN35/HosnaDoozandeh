import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, LIQUID_SPRING, LiquidCard, Reveal } from './MotionPrimitives';
import { UserCheck, Sparkles, Award, HeartHandshake, Activity, ShieldCheck, GraduationCap, Users } from 'lucide-react';

interface PhilosophySectionProps {
  lang: Language;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  UserCheck,
  HeartHandshake,
  Award,
  Sparkles,
  Activity,
  ShieldCheck,
  GraduationCap,
  Users,
};

export const PhilosophySection: React.FC<PhilosophySectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const pillars = Array.isArray(content?.pillars) ? content.pillars : [];

  return (
    <section
      id="philosophy"
      className="section section-band"
    >
      <div className="page-container">
      {/* Section Header */}
      <Reveal className="section-header">
        <p className="t-eyebrow">
          {isFa ? 'اصول راهبری دبیرستان' : 'Educational Framework'}
        </p>
        <h2 className="t-h2">
          {isFa ? 'فلسفه آموزشی' : 'Leadership Philosophy'}
        </h2>
        <p className="t-lede">
          {isFa
            ? 'چهار رکن بنیادین در مدیریت انسان‌محور و هدایت نسل آینده‌ساز دختران دبیرستان هما'
            : 'Four foundational pillars guiding human-centered school leadership and character development'}
        </p>
      </Reveal>

      {/* Four Liquid Porcelain Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {pillars.map((pillar, idx) => {
          const Icon = (pillar.iconName && iconMap[pillar.iconName]) || Sparkles;
          return (
            <Reveal key={pillar.id || idx} delay={idx * 0.09}>
              <LiquidCard className="card p-6 sm:p-8 flex flex-col h-full">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                  <motion.div
                    whileHover={HOVER_LIFT}
                    transition={LIQUID_SPRING}
                    className="icon-tile"
                  >
                    <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </motion.div>
                  <span className="card-index inline-flex items-center gap-2" aria-hidden="true">
                    <span className="w-4 h-px bg-accent/60" />
                    {isFa ? `۰${(idx + 1).toLocaleString('fa-IR')}` : `0${idx + 1}`}
                  </span>
                  </div>

                  {/* Card Title & Subtitle */}
                  <h3 className="t-h3 sm:text-xl">
                    {pillar.title?.[lang] || pillar.title?.fa || ''}
                  </h3>
                  <div className="mt-1 mb-3 text-sm font-medium text-brand-600">
                    {pillar.subtitle?.[lang] || pillar.subtitle?.fa || ''}
                  </div>

                  {/* Description */}
                  <p className="t-body">
                    {pillar.description?.[lang] || pillar.description?.fa || ''}
                  </p>
                </div>
              </LiquidCard>
            </Reveal>
          );
        })}
      </div>
      </div>
    </section>
  );
};
