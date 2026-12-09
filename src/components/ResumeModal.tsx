import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogA11y } from './MediaDialog';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { copyToClipboard } from '../utils/browserSafe';
import {
  personalInfo,
  skillsList,
  experiences as cvExperiences,
  educationList,
  certifications,
  academicPublication,
  extracurricularActivities,
  managerialAchievements,
} from '../data/cvData';
import {
  Printer,
  FileDown,
  X,
  Mail,
  MapPin,
  Calendar,
  Globe,
  CheckCircle,
  Copy,
  Check,
} from 'lucide-react';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLang?: Language;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  defaultLang = 'fa',
}) => {
  const { content } = useSiteContent();
  const [modalLang, setModalLang] = useState<Language>(defaultLang);
  const [copiedText, setCopiedText] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  // Sync modal language whenever modal opens or site language changes
  useEffect(() => {
    if (isOpen) {
      setModalLang(defaultLang);
    }
  }, [isOpen, defaultLang]);

  // Esc closes, focus is trapped and returned, background scroll is locked.
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogA11y(isOpen, onClose, panelRef);

  // While open, print only the CV sheet (see "UX designer additions" in index.css).
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('cv-print-open');
    return () => document.body.classList.remove('cv-print-open');
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  // Career history follows the admin-editable site content, falling back to the CV data.
  const experiences =
    Array.isArray(content?.experiences) && content.experiences.length > 0
      ? content.experiences.map((e) => ({
          ...e,
          duties: {
            fa: Array.isArray(e.duties?.fa) ? e.duties.fa : [],
            en: Array.isArray(e.duties?.en) ? e.duties.en : [],
          },
        }))
      : cvExperiences;

  const isFa = modalLang === 'fa';
  const livePhotoUrl = content?.hero?.photoUrl || personalInfo.contact.photoUrl || '/profile.jpg';
  const liveEmail = content?.contact?.email || personalInfo.contact.email;
  const liveWebsite = content?.contact?.website || personalInfo.contact.website;

  const handlePrint = () => {
    window.print();
  };

  const generateMarkdownResume = () => {
    return `# ${personalInfo.name[modalLang]}
${personalInfo.title[modalLang]}
${personalInfo.subtitle[modalLang]}

## Contact Information
- Email: ${liveEmail}
- Website: ${liveWebsite}
- Location: ${personalInfo.contact.location[modalLang]}
- Birth Year: ${personalInfo.contact.birthYear[modalLang]}

## Executive Summary
${personalInfo.bio[modalLang]}

## Managerial & Career History
${experiences
  .map(
    (e) => `### ${e.role[modalLang]} - ${e.organization[modalLang]} (${e.period[modalLang]})
${e.description[modalLang]}
Key Duties:
${e.duties[modalLang].map((d) => `- ${d}`).join('\n')}`
  )
  .join('\n\n')}

## Key Managerial Achievements
${managerialAchievements
  .map((a) => `- **${a.title[modalLang]}**: ${a.description[modalLang]}`)
  .join('\n')}

## Academic Education
${educationList
  .map(
    (edu) => `- **${edu.degree[modalLang]}** | ${edu.institution[modalLang]} (${edu.period[modalLang]})`
  )
  .join('\n')}

## Peer-Reviewed Publication
- **${academicPublication.title[modalLang]}**, ${academicPublication.authors[modalLang]}, ${academicPublication.journal[modalLang]}, ${academicPublication.details[modalLang]}.

## Specialized Professional Courses
${certifications
  .map(
    (c) => `- **${c.title[modalLang]}** - ${c.issuer[modalLang]}`
  )
  .join('\n')}

## Skills & Competencies
${skillsList.map((s) => `- ${s.name[modalLang]}`).join('\n')}

## Languages
- Persian (Native)
- English: Upper-Intermediate

## Social Responsibility
- ${extracurricularActivities.map((e) => `${e.title[modalLang]}: ${e.description[modalLang]}`).join('\n')}
`;
  };

  const handleDownloadText = () => {
    const textContent = generateMarkdownResume();
    // BOM so Windows editors detect UTF-8 (Persian text).
    const blob = new Blob(['\uFEFF' + textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `CV_Hosna_Douzandeh_${modalLang.toUpperCase()}.txt`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyText = async () => {
    const ok = await copyToClipboard(generateMarkdownResume());
    if (ok) {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  return createPortal(
    <div
      className="cv-print-root fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-ink/70 overflow-y-auto print:p-0 print:bg-white print:static"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isFa ? 'رزومه حسنا دوزنده' : 'CV — Hosna Douzandeh'}
    >
      {/* Modal Dialog Card */}
      <div
        className="relative w-full max-w-5xl my-auto bg-white rounded-3xl shadow-raised border border-line overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none"
        ref={panelRef}
        tabIndex={-1}
        dir={isFa ? 'rtl' : 'ltr'}
        lang={modalLang}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (No-Print) */}
        <div className="no-print px-4 sm:px-7 py-3 bg-surface-muted border-b border-line flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-sm font-semibold text-ink-2">
              {isFa ? 'رزومه' : 'Curriculum Vitae'}
            </span>
            <div
              className="flex items-center rounded-full bg-surface-sunken border border-line p-1 text-xs"
              role="group"
              aria-label={isFa ? 'زبان رزومه' : 'CV language'}
            >
              <button
                type="button"
                onClick={() => setModalLang('fa')}
                aria-pressed={isFa}
                lang="fa"
                className={`min-h-9 px-3.5 rounded-full transition-colors cursor-pointer ${
                  isFa ? 'bg-surface text-ink font-semibold shadow-card ring-1 ring-line' : 'text-ink-3 font-medium hover:text-ink'
                }`}
              >
                فارسی
              </button>
              <button
                type="button"
                onClick={() => setModalLang('en')}
                aria-pressed={!isFa}
                lang="en"
                className={`min-h-9 px-3.5 rounded-full transition-colors cursor-pointer ${
                  !isFa ? 'bg-surface text-ink font-semibold shadow-card ring-1 ring-line' : 'text-ink-3 font-medium hover:text-ink'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="btn btn-secondary px-3.5 text-[0.8125rem]"
              title={isFa ? 'کپی متن کامل رزومه' : 'Copy CV as text'}
              aria-label={isFa ? 'کپی متن کامل رزومه' : 'Copy CV as text'}
              id="modal-copy-cv-btn"
            >
              {copiedText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{isFa ? 'کپی شد!' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span className="hidden md:inline">{isFa ? 'کپی متن' : 'Copy text'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadText}
              className="btn btn-secondary px-3.5 text-[0.8125rem]"
              title={isFa ? 'دریافت فایل متنی (.txt)' : 'Download as text (.txt)'}
              aria-label={isFa ? 'دریافت فایل متنی (.txt)' : 'Download as text (.txt)'}
              id="modal-download-md-btn"
            >
              <FileDown className="w-4 h-4 text-brand" aria-hidden="true" />
              <span className="hidden md:inline">{isFa ? 'فایل متنی' : 'Text file'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-primary px-4 text-[0.8125rem]"
              id="modal-print-cv-btn"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{isFa ? 'چاپ / ذخیره PDF' : 'Print / Save PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="btn-icon btn-secondary"
              aria-label={isFa ? 'بستن (Esc)' : 'Close (Esc)'}
              id="modal-close-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document View */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-10 bg-white print:p-0 print:overflow-visible text-slate-800">
          {/* Header Bar */}
          <div className="pb-6 border-b-2 border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {personalInfo.name[modalLang]}
              </h1>

              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm font-semibold">
                <span className="text-blue-900">{personalInfo.role[modalLang]}</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-700">
                  {isFa ? 'روان‌شناس (سنجش و اندازه‌گیری)' : 'Psychometrics & Educational Measurement'}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-1 font-medium">
                {personalInfo.subtitle[modalLang]}
              </p>
            </div>

            {/* Official Photo */}
            {!photoError && (
              <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden border border-slate-300 shrink-0 bg-slate-100">
                <img
                  src={livePhotoUrl}
                  alt={personalInfo.name[modalLang]}
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoError(true)}
                />
              </div>
            )}
          </div>

          {/* Main 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6">
            {/* Main Column */}
            <div className="md:col-span-8 space-y-6">
              <div>
                <h2 className="text-xs font-bold text-blue-950 pb-1.5 mb-2 border-b border-slate-300">
                  {isFa ? 'خلاصه رزومه' : 'Executive Summary'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed sm:text-justify">
                  {personalInfo.bio[modalLang]}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-bold text-blue-950 pb-1.5 mb-3 border-b border-slate-300">
                  {isFa ? 'سوابق مدیریتی و شغلی' : 'Managerial & Career History'}
                </h2>
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="pb-3 border-b border-slate-100 last:border-b-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900 text-sm">
                          {exp.role[modalLang]}
                        </span>
                        <span className="font-semibold text-blue-900 tabular-nums shrink-0">
                          {exp.period[modalLang]}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        {exp.organization[modalLang]}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">
                        {exp.description[modalLang]}
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {exp.duties[modalLang].map((duty, dIdx) => (
                          <li key={dIdx} className="text-xs text-slate-700 flex items-start gap-1.5">
                            <span className="text-blue-700 mt-0.5 font-bold">•</span>
                            <span>{duty}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold text-blue-950 pb-1.5 mb-2.5 border-b border-slate-300">
                  {isFa ? 'دستاوردهای مدیریتی' : 'Managerial Achievements'}
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {managerialAchievements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-900">{item.title[modalLang]}</span>
                        <span className="text-slate-600 block mt-0.5">{item.description[modalLang]}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="break-inside-avoid">
                <h2 className="text-xs font-bold text-blue-950 pb-1.5 mb-2 border-b border-slate-300">
                  {isFa ? 'مقاله علمی پژوهشی' : 'Peer-Reviewed Publication'}
                </h2>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <p className="font-bold text-slate-900">
                    {academicPublication.title[modalLang]}
                  </p>
                  <p className="text-slate-600 mt-1">
                    {academicPublication.authors[modalLang]} —{' '}
                    <span className="font-semibold text-blue-800">
                      {academicPublication.journal[modalLang]}
                    </span>
                    ، {academicPublication.details[modalLang]}
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar Column */}
            <div className="md:col-span-4 space-y-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <h3 className="font-bold text-slate-900 pb-1 border-b border-slate-200 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-700" />
                  <span>{isFa ? 'اطلاعات تماس و هویت' : 'Contact & Profile'}</span>
                </h3>
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="break-all">{liveEmail}</span>
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono">{liveWebsite}</span>
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{personalInfo.contact.location[modalLang]}</span>
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {isFa
                      ? `سال تولد: ${personalInfo.contact.birthYear[modalLang]}`
                      : `Birth Year: ${personalInfo.contact.birthYear[modalLang]}`}
                  </span>
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-blue-950 pb-1.5 mb-2.5 border-b border-slate-300">
                  {isFa ? 'مهارت‌ها و توانمندی‌ها' : 'Skills & Competencies'}
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {skillsList.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-blue-700 font-bold">·</span>
                      <span>{s.name[modalLang]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold text-blue-950 pb-1.5 mb-2 border-b border-slate-300">
                  {isFa ? 'تحصیلات' : 'Academic Education'}
                </h3>
                <div className="space-y-3">
                  {educationList.map((edu, idx) => (
                    <div key={idx} className="text-xs">
                      <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                        <span>{edu.degree[modalLang]}</span>
                        <span className="text-slate-500 font-normal tabular-nums shrink-0">{edu.period[modalLang]}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{edu.institution[modalLang]}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-blue-950 pb-1.5 mb-2 border-b border-slate-300">
                  {isFa ? 'دوره‌های تکمیلی آموزشی' : 'Advanced Training'}
                </h3>
                <div className="space-y-2 text-xs">
                  {certifications.map((c, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-900">{c.title[modalLang]}</p>
                      <p className="text-blue-800 font-medium text-[11px] mt-0.5">{c.issuer[modalLang]}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-blue-950 pb-1.5 mb-1.5 border-b border-slate-300">
                  {isFa ? 'زبان‌های خارجی' : 'Languages'}
                </h3>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-800">
                    {isFa ? 'زبان فارسی: مادری / مسلط' : 'Persian: Native'}
                  </p>
                  <p className="font-semibold text-slate-800">
                    {isFa ? 'زبان انگلیسی: متوسط به بالا (Upper-Intermediate)' : 'English: Upper-Intermediate'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-blue-950 pb-1.5 mb-2 border-b border-slate-300">
                  {isFa ? 'فعالیت‌های تکمیلی' : 'Complementary Activities'}
                </h3>
                <div className="space-y-2 text-xs text-slate-700">
                  {extracurricularActivities.map((act, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{act.title[modalLang]}</span>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{act.period[modalLang]}</span>
                      </div>
                      <span className="text-slate-600 text-[11px] leading-tight block mt-0.5">
                        {act.description[modalLang]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {isFa ? `${personalInfo.name.fa} • ${personalInfo.role.fa}` : `${personalInfo.name.en} • ${personalInfo.role.en}`}
            </span>
            <span dir="ltr">{liveWebsite}</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
