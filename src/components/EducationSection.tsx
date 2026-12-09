import React from 'react';
import { Language } from '../types';
import { educationList, certifications, languageSkills } from '../data/cvData';
import { Reveal } from './MotionPrimitives';
import { GraduationCap, Award, Languages, FileText } from 'lucide-react';

interface EducationSectionProps {
  lang: Language;
  onOpenResumeModal?: () => void;
}

/**
 * Education & professional training — the academic basis for the
 * psychometrics specialism (the peer-reviewed paper itself is featured in
 * the Achievements section, so it is not repeated here).
 */
export const EducationSection: React.FC<EducationSectionProps> = ({ lang, onOpenResumeModal }) => {
  const isFa = lang === 'fa';

  return (
    <section id="education" aria-labelledby="education-title" className="section">
      <div className="page-container">
        <Reveal className="section-header">
          <p className="t-eyebrow">{isFa ? 'تحصیلات و آموزش' : 'Education'}</p>
          <h2 id="education-title" className="t-h2">
            {isFa ? 'تحصیلات و دوره‌های تخصصی' : 'Education & Professional Training'}
          </h2>
          <p className="t-lede">
            {isFa
              ? 'پشتوانه علمی در روان‌سنجی و مدیریت آموزشی، همراه با دوره‌های تکمیلی در راهبری مدرسه، اخلاق حرفه‌ای و ارتباط با خانواده‌ها.'
              : 'Academic grounding in psychometrics and educational management, complemented by training in school leadership, professional ethics and family engagement.'}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Degrees */}
          <Reveal className="lg:col-span-7">
            <h3 className="flex items-center gap-2.5 t-h3 mb-4">
              <span className="icon-tile w-9 h-9">
                <GraduationCap className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              {isFa ? 'مدارک دانشگاهی' : 'Degrees'}
            </h3>
            <ol className="card divide-y divide-line overflow-hidden">
              {educationList.map((edu, idx) => (
                <li key={idx} className="p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                    <h4 className="text-base sm:text-[1.0625rem] font-semibold text-ink">
                      {edu.degree[lang]}
                    </h4>
                    <span className="t-meta shrink-0 ltr:tabular-nums">{edu.period[lang]}</span>
                  </div>
                  <p className="text-sm font-medium text-brand-600 mt-1">{edu.institution[lang]}</p>
                  <p className="t-body mt-2">{edu.field[lang]}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          {/* Training + languages */}
          <Reveal className="lg:col-span-5" delay={0.08}>
            <h3 className="flex items-center gap-2.5 t-h3 mb-4">
              <span className="icon-tile w-9 h-9">
                <Award className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              {isFa ? 'دوره‌های تخصصی' : 'Professional Training'}
            </h3>
            <ul className="card divide-y divide-line overflow-hidden">
              {certifications.map((c, idx) => (
                <li key={idx} className="px-5 py-4">
                  <p className="text-[0.9375rem] font-semibold text-ink leading-snug">{c.title[lang]}</p>
                  <p className="t-meta mt-1">{c.issuer[lang]}</p>
                </li>
              ))}
            </ul>

            <div className="card p-5 mt-6">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink mb-3">
                <Languages className="w-4 h-4 text-brand-600" aria-hidden="true" />
                {isFa ? 'زبان‌ها' : 'Languages'}
              </h3>
              <dl className="space-y-1.5">
                {languageSkills.map((l, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 text-sm">
                    <dt className="font-medium text-ink-2">{l.language[lang]}</dt>
                    <dd className="t-meta">{l.level[lang]}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {onOpenResumeModal && (
              <button type="button" onClick={onOpenResumeModal} className="btn btn-primary w-full sm:w-auto mt-6">
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'مشاهده و دریافت رزومه کامل' : 'View & download full CV'}</span>
              </button>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
