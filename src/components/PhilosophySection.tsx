import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Reveal } from './MotionPrimitives';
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
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Section Header */}
      <Reveal y={22} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'اصول راهبری دبیرستان' : 'Educational Framework'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'فلسفه آموزشی' : 'Leadership Philosophy'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'چهار رکن بنیادین در مدیریت انسان‌محور و هدایت نسل آینده‌ساز دختران دبیرستان هما'
            : 'Four foundational pillars guiding human-centered school leadership and character development'}
        </p>
      </Reveal>

      {/* Four Raised Neumorphic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {pillars.map((pillar, idx) => {
          const Icon = (pillar.iconName && iconMap[pillar.iconName]) || Sparkles;
          return (
            <Reveal key={pillar.id || idx} delay={idx * 0.09} y={26} scale={0.98}>
              <motion.article
                whileHover={{ y: -5 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="neu-card p-7 sm:p-9 flex flex-col justify-between h-full group"
              >
                <div>
                  {/* Monochrome Raised Icon with Spring Tilt */}
                  <motion.div
                    whileHover={{ scale: 1.08, rotate: -4 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    className="w-13 h-13 rounded-2xl neu-button flex items-center justify-center mb-5 text-[#243B5D]"
                  >
                    <Icon className="w-6 h-6 stroke-[1.5] text-[#243B5D]" />
                  </motion.div>

                  {/* Card Title & Subtitle */}
                  <h3 className="text-xl sm:text-2xl font-medium text-[#1B3252] mb-1.5 tracking-tight group-hover:text-[#3D5A80] transition-colors">
                    {pillar.title?.[lang] || pillar.title?.fa || ''}
                  </h3>
                  <div className="text-xs font-medium text-[#526987] mb-3.5">
                    {pillar.subtitle?.[lang] || pillar.subtitle?.fa || ''}
                  </div>

                  {/* Description */}
                  <p className="text-sm font-normal text-[#5C718A] leading-relaxed">
                    {pillar.description?.[lang] || pillar.description?.fa || ''}
                  </p>
                </div>

                {/* Subtle bottom caption */}
                <div className="pt-5 mt-6 border-t border-white/60 flex items-center justify-between text-xs text-[#637994]">
                  <span>{isFa ? 'دبیرستان دخترانه هما' : 'Homa Girls’ High School'}</span>
                  <span className="tabular-nums font-mono text-[11px]">
                    {isFa ? `۰${idx + 1}` : `0${idx + 1}`}
                  </span>
                </div>
              </motion.article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
};
