import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, Reveal, TAP_PRESS, TWEEN } from './MotionPrimitives';
import { ArrowUp, Mail, FileDown } from 'lucide-react';

interface FooterProps {
  lang: Language;
  onOpenResumeModal: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onOpenResumeModal, onOpenAdmin }) => {
  const { content, setActiveView } = useSiteContent();
  const [avatarError, setAvatarError] = useState(false);
  const isFa = lang === 'fa';
  const hero = content?.hero;
  const contact = content?.contact;

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStealthTrigger = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      if (onOpenAdmin) {
        onOpenAdmin();
      } else {
        window.location.hash = '#admin';
        setActiveView('admin');
      }
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 2000);
  };

  const brandName = hero?.name?.[lang] || hero?.name?.fa || (isFa ? 'حسنا دوزنده' : 'Hosna Doozandeh');
  const brandRole = hero?.role?.[lang] || hero?.role?.fa || (isFa ? 'مدیر دبیرستان دخترانه هما' : 'High School Principal');
  const complexBadge = hero?.complexBadge?.[lang] || hero?.complexBadge?.fa || (isFa ? 'مجتمع مدارس هما' : 'Homa Schools');
  const email = contact?.email || 'doozandehhosna@gmail.com';
  const website = contact?.website || 'douzandeh.ir';
  const gregorianYear = new Date().getFullYear();
  let persianYear = '';
  try {
    persianYear = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date());
  } catch {
    persianYear = (gregorianYear - 621).toLocaleString('fa-IR', { useGrouping: false });
  }

  const footerLinks = [
    { href: '#philosophy', label: isFa ? 'فلسفه آموزشی' : 'Philosophy' },
    { href: '#journey', label: isFa ? 'مسیر حرفه‌ای' : 'Journey' },
    { href: '#achievements', label: isFa ? 'دستاوردها' : 'Achievements' },
    { href: '#videos', label: isFa ? 'ویدیوها' : 'Videos' },
    { href: '#contact', label: isFa ? 'تماس' : 'Contact' },
  ];

  return (
    <footer className="on-dark relative z-10 bg-brand-strong text-white/75">
      {/* Brass hairline: the single warm note on the dark band */}
      <div className="h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" aria-hidden="true" />
      <div className="page-container pt-12 pb-8 sm:pt-14">
      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
          {/* Brand Details */}
          <div className="md:col-span-5 lg:col-span-4 flex items-center gap-4 min-w-0">
            <motion.div
              whileHover={HOVER_LIFT}
              transition={TWEEN}
              className="w-14 h-14 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-white/10 ring-2 ring-white/15 shadow-[0_0_0_4px_rgb(180_119_47/0.35)]"
            >
              {!avatarError ? (
                <img
                  src={hero?.photoUrl || '/profile.jpg'}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <span className="text-sm font-bold text-white">
                  {isFa ? 'ح‌د' : 'HD'}
                </span>
              )}
            </motion.div>
            <div className="min-w-0">
              <div className="font-bold text-lg text-white leading-snug">{brandName}</div>
              <div className="text-sm text-white/75 mt-0.5">{brandRole}</div>
              <p className="text-xs text-white/60 mt-1">
                {complexBadge} · {isFa ? 'آموزش و پرورش منطقه ۵ تهران' : 'District 5, Tehran'}
              </p>
            </div>
          </div>

          {/* Quick links */}
          <nav
            aria-label={isFa ? 'پیوندهای پانویس' : 'Footer navigation'}
            className="md:col-span-7 lg:col-span-5 lg:justify-self-center"
          >
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="inline-flex min-h-11 items-center text-white/75 hover:text-white transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Action Controls */}
          <div className="md:col-span-12 lg:col-span-3 flex items-center gap-2.5 flex-wrap lg:justify-end">
            <motion.button
              type="button"
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              onClick={onOpenResumeModal}
              className="btn bg-white text-brand-strong hover:bg-brand-soft"
              id="footer-resume-btn"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>{isFa ? 'رزومه رسمی' : 'Official CV'}</span>
            </motion.button>

            <motion.a
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              href={`mailto:${email}`}
              className="btn-icon border border-white/25 text-white hover:bg-white/10 transition-colors"
              aria-label={isFa ? 'ارسال ایمیل' : 'Send Email'}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
            </motion.a>

            <motion.button
              type="button"
              whileHover={HOVER_LIFT}
              whileTap={TAP_PRESS}
              transition={TWEEN}
              onClick={scrollToTop}
              className="btn-icon border border-white/25 text-white hover:bg-white/10 transition-colors"
              aria-label={isFa ? 'بازگشت به ابتدای صفحه' : 'Back to top'}
              title={isFa ? 'بازگشت به بالا' : 'Back to top'}
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        {/* Domain & Copyright Subtitle */}
        <div className="mt-10 pt-6 border-t border-white/12 text-xs text-white/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 select-none">
          <span onClick={handleStealthTrigger} className="cursor-default">
            {isFa
              ? `© ${persianYear} ${brandName} · تمامی حقوق محفوظ است`
              : `© ${gregorianYear} ${brandName}. All rights reserved.`}
          </span>
          <span dir="ltr" className="tracking-wide">{website}</span>
        </div>
      </Reveal>
      </div>
    </footer>
  );
};
