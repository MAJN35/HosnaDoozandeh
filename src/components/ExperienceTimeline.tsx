import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, LIQUID_SPRING, LiquidCard, Reveal } from './MotionPrimitives';
import { Calendar, Building2, ChevronDown, FileText } from 'lucide-react';

interface ExperienceTimelineProps {
  lang: Language;
  onOpenResumeModal?: () => void;
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({ lang, onOpenResumeModal }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const experiences = Array.isArray(content?.experiences) ? content.experiences : [];

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 65%'],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      id="journey"
      className="section"
    >
      <div className="page-container lg:grid lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
      {/* Header */}
      <Reveal className="section-header lg:sticky lg:top-28 lg:mb-0">
        <p className="t-eyebrow">
          {isFa ? 'سوابق مدیریتی' : 'Experience'}
        </p>
        <h2 className="t-h2">
          {isFa ? 'مسیر حرفه‌ای' : 'Professional Journey'}
        </h2>
        <p className="t-lede">
          {isFa
            ? 'بیش از یک دهه تأسیس، مدیریت و راهبری در مدارس هما؛ از دبستان تا دبیرستان.'
            : 'More than a decade founding, running and governing Homa schools, from elementary to senior high.'}
        </p>
        {onOpenResumeModal && (
          <button type="button" onClick={onOpenResumeModal} className="btn btn-secondary mt-2 self-start">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>{isFa ? 'مشاهده رزومه کامل' : 'View full CV'}</span>
          </button>
        )}
      </Reveal>

      {/* Single-column editorial timeline with scroll-linked spine */}
      </div>

      <div ref={timelineRef} className="relative max-w-3xl lg:max-w-none lg:col-span-8">
        {/* Static track */}
        <div
          className="absolute top-4 bottom-4 start-[11px] w-0.5 rounded-full bg-line"
          aria-hidden="true"
        />

        {/* Scroll-filled spine */}
        <motion.div
          style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
          className="absolute top-4 bottom-4 start-[11px] w-0.5 rounded-full bg-brand-600"
          aria-hidden="true"
        />

        <ol className="space-y-5 sm:space-y-6">
          {experiences.map((exp, index) => {
            const isEven = index % 2 === 0;
            const slideOffset = isEven ? (isFa ? 20 : -20) : (isFa ? -20 : 20);
            const itemKey = exp.id || String(index);
            const isOpen = Boolean(expanded[itemKey]);
            const duties = (Array.isArray(exp.duties?.[lang]) ? exp.duties[lang] : exp.duties?.fa || []).filter(Boolean);

            return (
              <li key={exp.id || index} className="relative ps-10 sm:ps-12">
                {/* Timeline node */}
                <motion.div
                  whileHover={HOVER_LIFT}
                  transition={LIQUID_SPRING}
                  className={`absolute start-0 top-6 z-10 w-6 h-6 rounded-full bg-surface border-2 flex items-center justify-center ${
                    exp.isCurrent ? 'border-brand' : 'border-line-strong'
                  }`}
                  aria-hidden="true"
                >
                  <div
                    className={`w-2 h-2 rounded-full ${exp.isCurrent ? 'bg-accent' : 'bg-ink-4/60'}`}
                  />
                </motion.div>

                <Reveal delay={index * 0.07} x={slideOffset}>
                  <LiquidCard hoverY={-4} className="card p-5 sm:p-6">
                    {/* Period & status */}
                    <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 ltr:tabular-nums">
                        <Calendar className="w-4 h-4 text-ink-4" aria-hidden="true" />
                        <span>{exp.period?.[lang] || exp.period?.fa || ''}</span>
                      </span>

                      {exp.isCurrent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                          {isFa ? 'سمت فعلی' : 'Current Role'}
                        </span>
                      )}
                    </div>

                    <h3 className="t-h3 sm:text-xl">
                      {exp.role?.[lang] || exp.role?.fa || ''}
                    </h3>

                    <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-brand-600">
                      <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{exp.organization?.[lang] || exp.organization?.fa || ''}</span>
                    </div>

                    <p className="t-body mt-3">
                      {exp.description?.[lang] || exp.description?.fa || ''}
                    </p>

                    {duties.length > 0 && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => setExpanded((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }))}
                          aria-expanded={isOpen}
                          aria-controls={`duties-${itemKey}`}
                          className="inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-brand hover:underline underline-offset-4 cursor-pointer"
                        >
                          <span>
                            {isOpen
                              ? isFa ? 'بستن جزئیات' : 'Hide responsibilities'
                              : isFa ? `مسئولیت‌های کلیدی (${duties.length.toLocaleString('fa-IR')})` : `Key responsibilities (${duties.length})`}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <ul id={`duties-${itemKey}`} className="mt-2 space-y-1.5 border-s-2 border-line ps-4">
                            {duties.map((d, dIdx) => (
                              <li key={dIdx} className="t-body text-[0.9375rem]">{d}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </LiquidCard>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
      </div>
    </section>
  );
};
