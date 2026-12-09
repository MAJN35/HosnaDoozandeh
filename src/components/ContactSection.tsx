import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { copyToClipboard } from '../utils/browserSafe';
import { DURATION, EASE, HOVER_LIFT, LIQUID_SPRING, Reveal, TAP_PRESS, TWEEN } from './MotionPrimitives';
import { Mail, MapPin, Globe, Send, CheckCircle2, Copy, Check, ExternalLink } from 'lucide-react';

interface ContactSectionProps {
  lang: Language;
}

type Topic = 'admissions' | 'academic' | 'media' | 'other';
const TOPICS: { id: Topic; fa: string; en: string }[] = [
  { id: 'admissions', fa: 'ثبت‌نام و امور دانش‌آموزان', en: 'Admissions & students' },
  { id: 'academic', fa: 'همکاری علمی و پژوهشی', en: 'Academic collaboration' },
  { id: 'media', fa: 'رسانه و مصاحبه', en: 'Media & interviews' },
  { id: 'other', fa: 'سایر موارد', en: 'Other' },
];

// Validation errors are stored as codes and rendered at render time, so a visible
// error switches language together with the page.
type ErrorCode = 'nameRequired' | 'messageTooShort';
const ERROR_TEXT: Record<ErrorCode, Record<Language, string>> = {
  nameRequired: { fa: 'لطفاً نام خود را وارد کنید.', en: 'Please enter your name.' },
  messageTooShort: {
    fa: 'لطفاً متن پیام را بنویسید (دست‌کم ۱۰ نویسه).',
    en: 'Please write your message (at least 10 characters).',
  },
};

/** The user's own input captured at submit time; the mailto text is derived from it per language. */
interface PreparedMessage {
  name: string;
  subject: string;
  message: string;
  topic: Topic;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const contact = content?.contact;
  const recipientEmail = contact?.email || 'doozandehhosna@gmail.com';

  const [formData, setFormData] = useState({ name: '', subject: '', message: '' });
  const [topic, setTopic] = useState<Topic>('admissions');
  const [errors, setErrors] = useState<{ name?: ErrorCode; message?: ErrorCode }>({});

  const [prepared, setPrepared] = useState<PreparedMessage | null>(null);

  // Recomputed when the language changes; the user's own text is never altered.
  const { preparedMailto, preparedSummary } = useMemo(() => {
    if (!prepared) return { preparedMailto: null as string | null, preparedSummary: '' };
    const topicLabel = TOPICS.find((x) => x.id === prepared.topic)!;
    const subject =
      prepared.subject ||
      (isFa ? `${topicLabel.fa} | پیام از وب‌سایت` : `${topicLabel.en} | Website enquiry`);
    const body = isFa
      ? `${prepared.message}\n\n—\n${prepared.name}\nموضوع: ${topicLabel.fa}`
      : `${prepared.message}\n\n—\n${prepared.name}\nTopic: ${topicLabel.en}`;
    return {
      preparedMailto: `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      preparedSummary: `${subject}\n\n${body}`,
    };
  }, [prepared, isFa, recipientEmail]);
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

  const validate = () => {
    const next: { name?: ErrorCode; message?: ErrorCode } = {};
    if (!formData.name.trim()) next.name = 'nameRequired';
    if (formData.message.trim().length < 10) next.message = 'messageTooShort';
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (found.name || found.message) {
      const firstId = found.name ? 'contact-name' : 'contact-message';
      document.getElementById(firstId)?.focus();
      return;
    }

    const topicLabel = TOPICS.find((x) => x.id === topic)!;
    const cleanName = formData.name.trim();
    const cleanSubject =
      formData.subject.trim() ||
      (isFa ? `${topicLabel.fa} | پیام از وب‌سایت` : `${topicLabel.en} | Website enquiry`);
    const cleanMessage = formData.message.trim();

    const fullBody = isFa
      ? `${cleanMessage}\n\n—\n${cleanName}\nموضوع: ${topicLabel.fa}`
      : `${cleanMessage}\n\n—\n${cleanName}\nTopic: ${topicLabel.en}`;

    const mailtoHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(fullBody)}`;

    setPrepared({ name: cleanName, subject: formData.subject.trim(), message: cleanMessage, topic });

    try {
      window.location.href = mailtoHref;
    } catch {
      // The user can also use the buttons on the confirmation screen.
    }
  };

  // dir="auto" keeps typed Persian RTL in the English UI (and vice versa). An empty field
  // follows the page direction explicitly, because old engines resolve an empty
  // dir="auto" field to LTR, which would misalign the caret and placeholder in Persian.
  const pageDir: 'rtl' | 'ltr' = isFa ? 'rtl' : 'ltr';
  const autoDir = (value: string): 'auto' | 'rtl' | 'ltr' => (value ? 'auto' : pageDir);

  const fieldProps = (key: 'name' | 'message') => ({
    'aria-invalid': errors[key] ? (true as const) : undefined,
    'aria-describedby': errors[key] ? `contact-${key}-error` : undefined,
  });

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section section-band"
    >
      <div className="page-container">
      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-x-14 gap-y-10">
          {/* Header */}
          <div className="order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1 flex flex-col gap-3">
            <p className="t-eyebrow">
              {contact?.badge?.[lang] || (isFa ? 'تماس' : 'Contact')}
            </p>

            <h2 id="contact-title" className="t-h2">
              {contact?.heading?.[lang] || (isFa ? 'در ارتباط باشیم' : 'Get in Touch')}
            </h2>

            <p className="t-lede">
              {contact?.subheading?.[lang] ||
                (isFa
                  ? 'برای گفت‌وگو درباره آموزش، مدیریت مدرسه و آینده نسل جدید، خوشحال می‌شوم در ارتباط باشیم.'
                  : 'For conversations regarding education, school leadership, and nurturing the next generation, I would be glad to connect.')}
            </p>
                    </div>

          {/* Form */}
          <div className="order-3 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2">
            <div className="surface-panel p-5 sm:p-8">
              <AnimatePresence mode="wait">
                {preparedMailto ? (
                  <motion.div
                    key="contact-confirmation"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: DURATION.base, ease: EASE }}
                    role="status"
                    className="py-6 sm:py-10 text-center flex flex-col items-center justify-center space-y-4"
                  >
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={TWEEN}
                      className="w-14 h-14 rounded-full bg-emerald-50 ring-1 ring-emerald-200 flex items-center justify-center text-emerald-700"
                    >
                      <CheckCircle2 className="w-7 h-7" />
                    </motion.div>
                    <h3 className="t-h3 sm:text-xl">
                      {isFa ? 'پیام شما در برنامه ایمیل آماده ارسال است' : 'Your message is ready in your email app'}
                    </h3>
                    <p className="t-body max-w-md">
                      {isFa
                        ? `پیام هنوز ارسال نشده است؛ لطفاً آن را از برنامه ایمیل خود بفرستید. اگر برنامه ایمیل باز نشد، متن پیام را کپی کنید و به نشانی ${recipientEmail} بفرستید.`
                        : `It has not been sent yet — please send it from your email app. If no app opened, copy the message and send it to ${recipientEmail}.`}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <motion.a
                        whileHover={HOVER_LIFT}
                        whileTap={TAP_PRESS}
                        href={preparedMailto}
                        className="btn btn-primary"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{isFa ? 'باز کردن دوباره برنامه ایمیل' : 'Open email app again'}</span>
                      </motion.a>

                      <motion.button
                        type="button"
                        whileHover={HOVER_LIFT}
                        whileTap={TAP_PRESS}
                        onClick={handleCopyPreparedMessage}
                        className="btn btn-secondary"
                      >
                        {copiedMessage ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                        <span>
                          {copiedMessage
                            ? isFa ? 'متن پیام کپی شد' : 'Message copied'
                            : isFa ? 'کپی متن پیام' : 'Copy message'}
                        </span>
                      </motion.button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepared(null);
                        setFormData({ name: '', subject: '', message: '' });
                      }}
                      className="btn btn-ghost text-sm"
                    >
                      {isFa ? 'ویرایش یا نوشتن پیام دیگر' : 'Edit or write another message'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: DURATION.base, ease: EASE }}
                    onSubmit={handleSubmit}
                    noValidate
                    aria-labelledby="contact-form-title"
                    className="space-y-5"
                  >
                    <div>
                      <h3 id="contact-form-title" className="t-h3">
                        {isFa ? 'نوشتن پیام' : 'Write a message'}
                      </h3>
                      <p className="t-meta mt-1">
                        {isFa
                          ? 'با زدن «ادامه در برنامه ایمیل»، پیام شما در برنامه ایمیل دستگاهتان آماده می‌شود تا خودتان آن را ارسال کنید. این فرم اطلاعاتی را ذخیره نمی‌کند.'
                          : 'Pressing “Continue in email app” opens your own email app with the message filled in, ready for you to send. This form does not store any data.'}
                      </p>
                    </div>

                    <fieldset>
                      <legend className="text-sm font-semibold text-ink-2 mb-2">
                        {isFa ? 'موضوع پیام' : 'What is this about?'}
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {TOPICS.map((tp) => {
                          const selected = topic === tp.id;
                          return (
                            <label
                              key={tp.id}
                              className={`cursor-pointer select-none rounded-full border px-3.5 min-h-10 inline-flex items-center text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40 ${
                                selected
                                  ? 'bg-brand text-white border-brand'
                                  : 'bg-surface text-ink-2 border-line hover:border-line-strong'
                              }`}
                            >
                              <input
                                type="radio"
                                name="contact-topic"
                                value={tp.id}
                                checked={selected}
                                onChange={() => setTopic(tp.id)}
                                className="sr-only"
                              />
                              {isFa ? tp.fa : tp.en}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="text-sm font-semibold text-ink-2 block">
                        {isFa ? 'نام و نام خانوادگی' : 'Full name'}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        dir={autoDir(formData.name)}
                        autoComplete="name"
                        required
                        {...fieldProps('name')}
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: undefined });
                        }}
                        className="w-full px-4 py-3 rounded-xl field text-base sm:text-[0.9375rem] min-h-12 transition-shadow duration-200"
                      />
                      {errors.name && (
                        <p id="contact-name-error" className="field-error">{ERROR_TEXT[errors.name][lang]}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-subject" className="text-sm font-semibold text-ink-2 block">
                        {isFa ? 'عنوان' : 'Subject'}{' '}
                        <span className="font-normal text-ink-4">{isFa ? '(اختیاری)' : '(optional)'}</span>
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        dir={autoDir(formData.subject)}
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl field text-base sm:text-[0.9375rem] min-h-12 transition-shadow duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-message" className="text-sm font-semibold text-ink-2 block">
                        {isFa ? 'متن پیام' : 'Message'}
                      </label>
                      <textarea
                        id="contact-message"
                        dir={autoDir(formData.message)}
                        required
                        rows={5}
                        {...fieldProps('message')}
                        value={formData.message}
                        onChange={(e) => {
                          setFormData({ ...formData, message: e.target.value });
                          if (errors.message) setErrors({ ...errors, message: undefined });
                        }}
                        placeholder={
                          isFa
                            ? 'پرسش یا درخواست خود را بنویسید؛ در صورت نیاز، شماره تماس خود را نیز ذکر کنید.'
                            : 'Write your question or request; add a phone number if you would like a call back.'
                        }
                        className="w-full px-4 py-3 rounded-xl field text-base sm:text-[0.9375rem] min-h-12 resize-y transition-shadow duration-200"
                      />
                      {errors.message && (
                        <p id="contact-message-error" className="field-error">{ERROR_TEXT[errors.message][lang]}</p>
                      )}
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
                      <motion.button
                        type="submit"
                        whileHover={HOVER_LIFT}
                        whileTap={TAP_PRESS}
                        transition={TWEEN}
                        className="btn btn-primary w-full sm:w-auto px-7"
                      >
                        <Send className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
                        <span>{isFa ? 'ادامه در برنامه ایمیل' : 'Continue in email app'}</span>
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Direct contact details */}
          <div className="order-2 lg:col-span-5 lg:col-start-1 lg:row-start-2 flex flex-col gap-4">
            <div className="card divide-y divide-line overflow-hidden">
              {/* Email Card */}
              <div className="p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="icon-tile max-[399px]:hidden">
                    <Mail className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="t-meta">
                      {isFa ? 'ایمیل' : 'Email'}
                    </div>
                    <a
                      href={`mailto:${recipientEmail}`}
                      className="text-sm sm:text-[0.9375rem] font-semibold text-ink hover:text-brand-600 hover:underline underline-offset-4 block py-3 -my-2.5 break-all text-start"
                      dir="ltr"
                    >
                      {recipientEmail}
                    </a>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={HOVER_LIFT}
                  whileTap={TAP_PRESS}
                  transition={LIQUID_SPRING}
                  onClick={handleCopyEmail}
                  className="btn-icon btn-secondary"
                  title={copiedEmail ? (isFa ? 'کپی شد' : 'Copied') : isFa ? 'کپی نشانی ایمیل' : 'Copy email address'}
                  aria-label={copiedEmail ? (isFa ? 'کپی شد' : 'Copied') : isFa ? 'کپی نشانی ایمیل' : 'Copy email address'}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copiedEmail ? 'check' : 'copy'}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={TWEEN}
                      className="inline-flex"
                    >
                      {copiedEmail ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </div>

              {/* Official Website Card */}
              <div className="p-5 flex items-center gap-4">
                <div className="icon-tile">
                  <Globe className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="t-meta">
                    {isFa ? 'وب‌سایت' : 'Website'}
                  </div>
                  <a
                    href={contact?.websiteUrl || `https://${contact?.website || 'douzandeh.ir'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[0.9375rem] font-semibold text-ink hover:text-brand-600 hover:underline underline-offset-4 block py-3 -my-2.5 break-all"
                    dir="ltr"
                  >
                    {contact?.website || 'douzandeh.ir'}
                  </a>
                </div>
              </div>

              {/* District Location Card */}
              <div className="p-5 flex items-center gap-4">
                <div className="icon-tile">
                  <MapPin className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                </div>
                <div>
                  <div className="t-meta">
                    {isFa ? 'محل فعالیت' : 'Location'}
                  </div>
                  <div className="text-[0.9375rem] font-semibold text-ink mt-0.5">
                    {contact?.location?.[lang] ||
                      (isFa ? 'تهران، منطقه ۵ • مجتمع مدارس هما' : 'Tehran, District 5 • Homa Schools Complex')}
                  </div>
                </div>
              </div>

              {/* Office Note */}
              <div className="p-5 bg-surface-muted t-meta">
                {contact?.officeHoursNote?.[lang] ||
                  contact?.officeHoursNote?.fa ||
                  (isFa
                    ? 'پاسخگویی به مکاتبات آموزشی و درخواست‌های هماهنگی جلسات در روزهای کاری صورت می‌پذیرد.'
                    : 'Educational correspondence and meeting appointments are addressed during working days.')}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
      </div>
    </section>
  );
};
