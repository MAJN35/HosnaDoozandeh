import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { HOVER_LIFT, LIQUID_SPRING, LiquidCard, Reveal } from './MotionPrimitives';
import { Quote } from 'lucide-react';

interface TestimonialsSectionProps {
  lang: Language;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const testimonials = Array.isArray(content?.testimonials) ? content.testimonials : [];

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="section section-band"
    >
      <div className="page-container">
      {/* Header */}
      <Reveal className="section-header">
        <p className="t-eyebrow">
          {isFa ? 'دیدگاه‌ها' : 'Testimonials'}
        </p>
        <h2 id="testimonials-title" className="t-h2">
          {isFa ? 'از زبان اولیا، همکاران و ناظران' : 'In the Words of Parents, Colleagues & Inspectors'}
        </h2>
        <p className="t-lede">
          {isFa
            ? 'تجربه خانواده‌ها، معلمان و کارشناسان آموزشی از همکاری با مدیریت مدرسه.'
            : 'How families, teachers and education officials describe working with her.'}
        </p>
      </Reveal>

      {/* Floating Liquid Porcelain Testimonial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {testimonials.map((t, idx) => (
          <Reveal key={t.id || idx} delay={idx * 0.1}>
            <LiquidCard className="card p-6 sm:p-7 flex flex-col justify-between h-full">
              <figure className="m-0 flex flex-col justify-between h-full">
                <div>
                <motion.div
                  whileHover={HOVER_LIFT}
                  transition={LIQUID_SPRING}
                  className="icon-tile w-10 h-10 mb-5 bg-accent-soft border-accent/20 text-accent-ink"
                >
                  <Quote className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
                </motion.div>

                <blockquote className="t-body text-ink-2 mb-6">
                  {isFa ? '«' : '“'}
                  {t.quote?.[lang] || t.quote?.fa || ''}
                  {isFa ? '»' : '”'}
                </blockquote>
                </div>

              <figcaption className="pt-4 border-t border-line">
                <div className="text-sm font-semibold text-ink">
                  {t.author?.[lang] || t.author?.fa || ''}
                </div>
                <div className="t-meta mt-0.5">
                  {t.role?.[lang] || t.role?.fa || ''}
                </div>
                <div className="t-meta">
                  {t.institution?.[lang] || t.institution?.fa || ''}
                </div>
              </figcaption>
              </figure>
            </LiquidCard>
          </Reveal>
        ))}
      </div>
      </div>
    </section>
  );
};
