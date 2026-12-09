import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Reveal } from './MotionPrimitives';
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

  return (
    <footer className="relative z-10 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <Reveal y={20}>
        {/* Floating Soft Liquid-Porcelain Bar */}
        <div className="neu-panel-soft p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand Details */}
          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ scale: 1.09 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="w-11 h-11 liquid-droplet overflow-hidden neu-circle-node p-0.5 shrink-0 flex items-center justify-center bg-[#E5EEF7]"
            >
              {!avatarError ? (
                <img
                  src={hero?.photoUrl || './profile.jpg'}
                  alt={`${brandName} - ${brandRole}`}
                  className="w-full h-full object-cover rounded-[inherit] object-top"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <span className="text-xs font-medium text-[#3D5A80]">
                  {isFa ? 'ح.د' : 'HD'}
                </span>
              )}
            </motion.div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-base text-[#1B3252]">{brandName}</span>
                <span aria-hidden="true" className="text-[#8FA8C8]">·</span>
                <span className="text-xs font-normal text-[#526987]">{brandRole}</span>
              </div>
              <p className="text-xs font-normal text-[#5C718A] mt-0.5">
                {complexBadge} · {isFa ? 'آموزش و پرورش منطقه ۵ تهران' : 'District 5 Tehran'}
              </p>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={onOpenResumeModal}
              className="neu-button min-h-[40px] px-4 py-2 rounded-full text-xs font-medium text-[#243B5D] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              id="footer-resume-btn"
            >
              <FileDown className="w-3.5 h-3.5 text-[#526987]" />
              <span>{isFa ? 'رزومه رسمی' : 'Official CV'}</span>
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.1, y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              href={`mailto:${email}`}
              className="neu-button liquid-droplet min-w-[40px] min-h-[40px] text-[#526987] hover:text-[#1B3252] flex items-center justify-center cursor-pointer"
              aria-label={isFa ? 'ارسال ایمیل' : 'Send Email'}
            >
              <Mail className="w-4 h-4" />
            </motion.a>

            <motion.button
              type="button"
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={scrollToTop}
              className="neu-button liquid-droplet min-w-[40px] min-h-[40px] text-[#526987] hover:text-[#1B3252] flex items-center justify-center cursor-pointer"
              aria-label={isFa ? 'بازگشت به ابتدای صفحه' : 'Back to top'}
              title={isFa ? 'بازگشت به بالا' : 'Back to top'}
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Domain & Copyright Subtitle */}
        <div className="mt-6 text-center text-xs font-normal text-[#5C718A] flex flex-col sm:flex-row items-center justify-center gap-2 select-none">
          <span onClick={handleStealthTrigger} className="cursor-default">
            {isFa
              ? 'تمامی حقوق محفوظ است © ۱۴۰۴ حسنا دوزنده'
              : 'All rights reserved © 2026 Hosna Doozandeh'}
          </span>
          <span className="hidden sm:inline text-[#8FA8C8]" aria-hidden="true">·</span>
          <span className="font-mono text-[11px]">{website}</span>
        </div>
      </Reveal>
    </footer>
  );
};
