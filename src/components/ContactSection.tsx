import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { copyToClipboard } from '../utils/browserSafe';
import { LiquidCard, LIQUID_SPRING, Reveal, SMOOTH_EASE } from './MotionPrimitives';
import { Mail, MapPin, Globe, Send, CheckCircle2, Copy, Check, ExternalLink } from 'lucide-react';

interface ContactSectionProps {
  lang: Language;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const contact = content?.contact;
  const recipientEmail = contact?.email || 'doozandehhosna@gmail.com';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);
  const [preparedSummary, setPreparedSummary] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(recipientEmail);
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyPreparedMessage = async () => {
    if (!preparedSummary) return;
    const ok = await copyToClipboard(preparedSummary);
    if (ok) {
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanSubject = formData.subject.trim() || (isFa ? 'پیام از وب‌سایت رسمی حسنا دوزنده' : 'Inquiry from Official Website');
    const cleanMessage = formData.message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) return;

    const fullBody = isFa
      ? `نام و نام خانوادگی: ${cleanName}\nایمیل فرستنده: ${cleanEmail}\n\nمتن پیام:\n${cleanMessage}`
      : `Name: ${cleanName}\nReply Email: ${cleanEmail}\n\nMessage:\n${cleanMessage}`;

    const mailtoHref = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(fullBody)}`;

    setPreparedMailto(mailtoHref);
    setPreparedSummary(`${cleanSubject}\n\n${fullBody}`);

    try {
      window.location.href = mailtoHref;
    } catch {
      // User can also click the direct button below
    }
  };

  return (
    <section
      id="contact"
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Large Floating Liquid Porcelain Contact Panel */}
      <Reveal y={28} scale={0.99}>
        <div className="neu-panel p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 rtl:-right-20 ltr:-left-20 w-72 h-72 liquid-blob-slow opacity-60 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(255,255,255,0.9), rgba(190,213,240,0.42) 55%, transparent 78%)',
            }}
            aria-hidden="true"
          />
          <div className="relative z-10">
          {/* Header Content */}
          <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-14 space-y-3">
            <p className="text-xs font-medium text-[#526987]">
              {contact?.badge?.[lang] || (isFa ? 'ارتباط مستقیم' : 'Direct Communication')}
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1B3252] tracking-tight text-balance">
              {contact?.heading?.[lang] || (isFa ? 'در ارتباط باشیم' : 'Let’s Connect')}
            </h2>

            <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
              {contact?.subheading?.[lang] ||
                (isFa
                  ? 'برای گفت‌وگو درباره آموزش، مدیریت مدرسه و آینده نسل جدید، خوشحال می‌شوم در ارتباط باشیم.'
                  : 'For conversations regarding education, school leadership, and nurturing the next generation, I would be glad to connect.')}
            </p>
          </div>

          {/* Contact Grid: Form + Info Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Recessed Neumorphic Form Controls */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {preparedMailto ? (
                  <motion.div
                    key="contact-confirmation"
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -12 }}
                    transition={{ duration: 0.32, ease: SMOOTH_EASE }}
                    className="neu-card p-7 sm:p-9 text-center flex flex-col items-center justify-center space-y-4"
                  >
                    <motion.div
                      initial={{ scale: 0.6, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                      className="w-14 h-14 rounded-full neu-button flex items-center justify-center text-emerald-700"
                    >
                      <CheckCircle2 className="w-7 h-7" />
                    </motion.div>
                    <h3 className="text-xl font-medium text-[#1B3252]">
                      {isFa ? 'پیام شما برای ارسال ایمیل آماده شد' : 'Your Email Is Ready to Send'}
                    </h3>
                    <p className="text-xs sm:text-sm font-normal text-[#5C718A] max-w-md leading-relaxed">
                      {isFa
                        ? `در صورتی که برنامه ایمیل دستگاه شما به‌صورت خودکار باز نشد، روی دکمه زیر بزنید یا متن پیام را کپی کرده و به نشانی ${recipientEmail} ارسال فرمایید.`
                        : `If your mail app did not open automatically, click below or copy your message to send to ${recipientEmail}.`}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <motion.a
                        whileHover={{ scale: 1.03, y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        href={preparedMailto}
                        className="neu-button-primary min-h-[44px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-normal inline-flex items-center gap-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{isFa ? 'باز کردن برنامه ایمیل' : 'Open Mail App'}</span>
                      </motion.a>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03, y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleCopyPreparedMessage}
                        className="neu-button min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-[#243B5D] inline-flex items-center gap-2 cursor-pointer"
                      >
                        {copiedMessage ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                        <span>
                          {copiedMessage
                            ? isFa ? 'متن پیام کپی شد' : 'Message Copied'
                            : isFa ? 'کپی متن پیام' : 'Copy Message'}
                        </span>
                      </motion.button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPreparedMailto(null);
                        setFormData({ name: '', email: '', subject: '', message: '' });
                      }}
                      className="text-xs font-medium text-[#526987] hover:text-[#1B3252] underline pt-2 cursor-pointer"
                    >
                      {isFa ? 'نوشتن پیام جدید' : 'Compose Another Message'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-name" className="text-xs font-medium text-[#526987] block">
                          {isFa ? 'نام و نام خانوادگی' : 'Full Name'}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder={isFa ? 'مثال: زهرا مرادی' : 'e.g. Zahra Moradi'}
                          className="w-full px-4 py-3 rounded-2xl neu-recessed text-sm font-normal placeholder:text-[#71839A]/55 transition-shadow duration-200"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-email" className="text-xs font-medium text-[#526987] block">
                          {isFa ? 'پست الکترونیکی' : 'Email Address'}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          dir="ltr"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="your.name@example.com"
                          className="w-full px-4 py-3 rounded-2xl neu-recessed text-sm font-normal placeholder:text-[#71839A]/55 transition-shadow duration-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-subject" className="text-xs font-medium text-[#526987] block">
                        {isFa ? 'موضوع گفت‌وگو' : 'Subject of Conversation'}
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder={
                          isFa
                            ? 'راهبری مدرسه، سنجش و هدایت تحصیلی، جلسات اولیا...'
                            : 'School Governance, Psychometrics & Guidance...'
                        }
                        className="w-full px-4 py-3 rounded-2xl neu-recessed text-sm font-normal placeholder:text-[#71839A]/55 transition-shadow duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-message" className="text-xs font-medium text-[#526987] block">
                        {isFa ? 'متن پیام' : 'Your Message'}
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder={
                          isFa
                            ? 'دیدگاه، پرسش یا پیشنهاد همکاری خود را بنویسید...'
                            : 'Write your perspective, inquiry, or collaboration proposal...'
                        }
                        className="w-full px-4 py-3 rounded-2xl neu-recessed text-sm font-normal placeholder:text-[#71839A]/55 resize-none transition-shadow duration-200"
                      />
                    </div>

                    <div className="pt-2">
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                        className="neu-button-primary min-h-[44px] px-8 py-3 rounded-full text-sm font-normal inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4 opacity-90" />
                        <span>{isFa ? 'ارسال پیام از طریق ایمیل' : 'Send via Email'}</span>
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Contact Direct Cards */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              {/* Email Card */}
              <LiquidCard as="div" hoverY={-4} className="neu-card p-6 flex items-start justify-between gap-3 group">
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-11 h-11 liquid-droplet neu-button flex items-center justify-center text-[#243B5D] shrink-0">
                    <Mail className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-normal text-[#5C718A]">
                      {isFa ? 'پست الکترونیکی رسمی' : 'Official Email'}
                    </div>
                    <a
                      href={`mailto:${recipientEmail}`}
                      className="text-sm font-medium text-[#1B3252] hover:underline font-mono mt-0.5 block break-all"
                      dir="ltr"
                    >
                      {recipientEmail}
                    </a>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  transition={LIQUID_SPRING}
                  onClick={handleCopyEmail}
                  className="neu-button liquid-droplet min-w-[40px] min-h-[40px] text-[#5C718A] hover:text-[#1B3252] flex items-center justify-center cursor-pointer shrink-0"
                  title={isFa ? 'کپی آدرس ایمیل' : 'Copy Email'}
                  aria-label={isFa ? 'کپی آدرس ایمیل' : 'Copy Email'}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copiedEmail ? 'check' : 'copy'}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex"
                    >
                      {copiedEmail ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </LiquidCard>

              {/* Official Website Card */}
              <LiquidCard as="div" hoverY={-4} className="neu-card p-6 flex items-center gap-4 group">
                <div className="w-11 h-11 liquid-droplet neu-button flex items-center justify-center text-[#243B5D] shrink-0">
                  <Globe className="w-5 h-5 stroke-[1.5]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-normal text-[#5C718A]">
                    {isFa ? 'وب‌سایت اختصاصی' : 'Official Domain'}
                  </div>
                  <a
                    href={contact?.websiteUrl || `https://${contact?.website || 'douzandeh.ir'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[#1B3252] hover:underline font-mono mt-0.5 block break-all"
                    dir="ltr"
                  >
                    {contact?.website || 'douzandeh.ir'}
                  </a>
                </div>
              </LiquidCard>

              {/* District Location Card */}
              <LiquidCard as="div" hoverY={-4} className="neu-card p-6 flex items-center gap-4 group">
                <div className="w-11 h-11 liquid-droplet neu-button flex items-center justify-center text-[#243B5D] shrink-0">
                  <MapPin className="w-5 h-5 stroke-[1.5]" />
                </div>
                <div>
                  <div className="text-xs font-normal text-[#5C718A]">
                    {isFa ? 'محل استقرار و فعالیت' : 'Office Location'}
                  </div>
                  <div className="text-sm font-medium text-[#1B3252] mt-0.5">
                    {contact?.location?.[lang] ||
                      (isFa ? 'تهران، منطقه ۵ • مجتمع مدارس هما' : 'Tehran, District 5 • Homa Schools Complex')}
                  </div>
                </div>
              </LiquidCard>

              {/* Office Note */}
              <div className="neu-panel-soft p-5 text-xs font-normal text-[#5C718A] leading-relaxed">
                {contact?.officeHoursNote?.[lang] ||
                  contact?.officeHoursNote?.fa ||
                  (isFa
                    ? 'پاسخگویی به مکاتبات آموزشی و درخواست‌های هماهنگی جلسات در روزهای کاری صورت می‌پذیرد.'
                    : 'Educational correspondence and meeting appointments are addressed during working days.')}
              </div>
            </div>
          </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
};
