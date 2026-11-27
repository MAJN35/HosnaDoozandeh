import React from 'react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Calendar, Building2 } from 'lucide-react';

interface ExperienceTimelineProps {
  lang: Language;
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const experiences = Array.isArray(content?.experiences) ? content.experiences : [];

  return (
    <section
      id="journey"
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-18 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'سوابق سازمانی و مدیریتی' : 'Career Progression'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'مسیر حرفه‌ای' : 'Professional Journey'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'بیش از یک دهه راهبری، تأسیس و مدیریت در سطوح مختلف مجتمع مدارس هما'
            : 'Over a decade of foundational leadership, founding, and governance across Homa Schools'}
        </p>
      </div>

      {/* Physical Interface Timeline (RTL & LTR Pixel-Aligned on Mobile and Desktop) */}
      <div className="relative">
        {/* Continuous Connecting Line */}
        <div
          className="absolute top-5 bottom-5 rtl:right-4 ltr:left-4 md:rtl:right-1/2 md:ltr:left-1/2 rtl:translate-x-1/2 ltr:-translate-x-1/2 w-[2px] bg-[#C8D9EA]"
          aria-hidden="true"
        />

        {/* Timeline Items List */}
        <div className="space-y-8 sm:space-y-10">
          {experiences.map((exp, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={exp.id || index}
                className={`relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12 ${
                  isEven ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Centered Timeline Node */}
                <div
                  className="absolute top-6 md:top-1/2 md:-translate-y-1/2 rtl:right-4 ltr:left-4 md:rtl:right-1/2 md:ltr:left-1/2 rtl:translate-x-1/2 ltr:-translate-x-1/2 z-10 w-8 h-8 rounded-full neu-circle-node flex items-center justify-center"
                  aria-hidden="true"
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      exp.isCurrent ? 'bg-[#3D5A80] ring-4 ring-[#3D5A80]/20' : 'bg-[#8FA8C8]'
                    }`}
                  />
                </div>

                {/* Content Card */}
                <div
                  className={`w-full md:w-[calc(50%-2.5rem)] rtl:pr-12 ltr:pl-12 md:rtl:pr-0 md:ltr:pl-0 ${
                    isEven
                      ? 'rtl:md:text-right ltr:md:text-left'
                      : 'rtl:md:text-left ltr:md:text-right'
                  }`}
                >
                  <article className="neu-card p-6 sm:p-7">
                    {/* Period & Active Metadata (clean unboxed text with separator) */}
                    <div
                      className={`flex items-center gap-2 mb-2.5 flex-wrap text-xs text-[#526987] ${
                        isEven
                          ? 'rtl:md:justify-start ltr:md:justify-end'
                          : 'rtl:md:justify-end ltr:md:justify-start'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#526987]" />
                        <span>{exp.period?.[lang] || exp.period?.fa || ''}</span>
                      </span>

                      {exp.isCurrent && (
                        <>
                          <span aria-hidden="true" className="text-[#8FA8C8]">·</span>
                          <span className="font-medium text-[#1B3252]">
                            {isFa ? 'سمت فعال' : 'Active Role'}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Role */}
                    <h3 className="text-lg sm:text-xl font-medium text-[#1B3252] mb-1 tracking-tight">
                      {exp.role?.[lang] || exp.role?.fa || ''}
                    </h3>

                    {/* Institution */}
                    <div
                      className={`flex items-center gap-1.5 text-xs font-medium text-[#526987] mb-3 ${
                        isEven
                          ? 'rtl:md:justify-start ltr:md:justify-end'
                          : 'rtl:md:justify-end ltr:md:justify-start'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{exp.organization?.[lang] || exp.organization?.fa || ''}</span>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-sm font-normal text-[#5C718A] leading-relaxed">
                      {exp.description?.[lang] || exp.description?.fa || ''}
                    </p>
                  </article>
                </div>

                {/* Empty opposite placeholder on desktop */}
                <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
