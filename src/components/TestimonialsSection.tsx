import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { Reveal } from './MotionPrimitives';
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
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Header */}
      <Reveal y={22} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'دیدگاه‌ها و اعتماد متقابل' : 'Stakeholder Perspectives'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'هم‌افزایی با معلمان، اولیا و ناظران' : 'Voices of Trust & Collaboration'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'روایت همکاران، خانواده‌ها و کارشناسان آموزشی از سبک راهبری انسان‌محور'
            : 'Insights from faculty, parents, and district inspectors on empathetic, principled leadership'}
        </p>
      </Reveal>

      {/* Floating Rounded Testimonial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {testimonials.map((t, idx) => (
          <Reveal key={t.id || idx} delay={idx * 0.1} y={26} scale={0.98}>
            <motion.article
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="neu-card p-7 sm:p-8 flex flex-col justify-between h-full group"
            >
              <div>
                <motion.div
                  whileHover={{ scale: 1.1, rotate: -8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                  className="w-10 h-10 rounded-full neu-button flex items-center justify-center text-[#526987] mb-5"
                >
                  <Quote className="w-4 h-4" />
                </motion.div>

                <p className="text-sm font-normal text-[#243B5D] leading-relaxed mb-6">
                  «{t.quote?.[lang] || t.quote?.fa || ''}»
                </p>
              </div>

              <div className="pt-4 border-t border-white/60">
                <div className="text-sm font-medium text-[#1B3252]">
                  {t.author?.[lang] || t.author?.fa || ''}
                </div>
                <div className="text-xs font-normal text-[#5C718A] mt-0.5">
                  {t.role?.[lang] || t.role?.fa || ''}
                </div>
                <div className="text-xs font-normal text-[#526987] mt-0.5">
                  {t.institution?.[lang] || t.institution?.fa || ''}
                </div>
              </div>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  );
};
