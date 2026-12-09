import React, { useRef, useState } from 'react';
import { Language } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { parseVideoUrl } from '../utils/videoHelper';
import { LiquidCard, Reveal } from './MotionPrimitives';
import { MediaDialog, MediaPoster, VideoPlayerFrame } from './MediaDialog';
import { ChevronLeft, ChevronRight, Expand, Film } from 'lucide-react';

interface GallerySectionProps {
  lang: Language;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const gallery = Array.isArray(content?.gallery) ? content.gallery : [];

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // Keep the last item rendered while the dialog animates out.
  const lastIndexRef = useRef(0);
  if (openIndex !== null) lastIndexRef.current = openIndex;

  if (gallery.length === 0) {
    return null;
  }

  const t = (v?: { fa: string; en: string }) => v?.[lang] || v?.fa || '';
  const fmt = (n: number) => (isFa ? n.toLocaleString('fa-IR') : String(n));
  const count = gallery.length;
  const isSingle = count === 1;

  const activeIndex = Math.min(lastIndexRef.current, count - 1);
  const active = gallery[activeIndex];
  const activeParsed = active?.videoUrl ? parseVideoUrl(active.videoUrl) : null;

  const step = (dir: 1 | -1) =>
    setOpenIndex((i) => (i === null ? i : (i + dir + count) % count));

  // Arrow keys follow reading direction: in RTL, ArrowLeft moves forward.
  const handleArrows = (e: KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(isFa ? -1 : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(isFa ? 1 : -1);
    }
  };

  const PrevIcon = isFa ? ChevronRight : ChevronLeft;
  const NextIcon = isFa ? ChevronLeft : ChevronRight;

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section">
      <div className="page-container">
        <Reveal className="section-header">
          <p className="t-eyebrow">{isFa ? 'گزارش تصویری' : 'Gallery'}</p>
          <h2 id="gallery-title" className="t-h2">
            {isFa ? 'فعالیت‌ها و مسئولیت اجتماعی' : 'Activities & Community Work'}
          </h2>
          <p className="t-lede">
            {isFa
              ? 'تصاویر و گزارش‌هایی از برنامه‌های آموزشی، پرورشی و اجتماعی مدارس هما.'
              : 'Photos and short reports from Homa schools’ educational, extracurricular and community programmes.'}
          </p>
        </Reveal>

        <div
          className={
            isSingle
              ? 'grid grid-cols-1'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
          }
        >
          {gallery.map((item, idx) => {
            const hasVideo = Boolean(item.videoUrl);
            const parsed = hasVideo ? parseVideoUrl(item.videoUrl) : null;
            const title = t(item.title);
            const category = t(item.category);
            const description = t(item.description);
            const open = () => setOpenIndex(idx);

            return (
              <Reveal key={item.id || idx} delay={idx * 0.08}>
                <LiquidCard
                  interactive
                  role="button"
                  tabIndex={0}
                  onClick={open}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      open();
                    }
                  }}
                  className={`card card-interactive group overflow-hidden h-full cursor-pointer ${
                    isSingle ? 'grid grid-cols-1 md:grid-cols-2 items-stretch' : 'flex flex-col'
                  }`}
                >
                  <MediaPoster
                    imageUrl={item.imageUrl || parsed?.autoThumbnailUrl}
                    alt={title}
                    label={category}
                    isVideo={hasVideo}
                    className={isSingle ? 'aspect-video md:aspect-auto md:h-full md:min-h-64' : item.aspect || 'aspect-video'}
                  />

                  <div className={`p-5 sm:p-6 space-y-1.5 ${isSingle ? 'md:p-8 flex flex-col justify-center' : ''}`}>
                    {category && <div className="text-xs font-semibold text-accent-ink">{category}</div>}
                    <h3 className="t-h3 sm:text-xl">{title}</h3>
                    <p className="t-body">{description}</p>
                    <span className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-brand group-hover:underline underline-offset-4">
                      {hasVideo ? (
                        <Film className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Expand className="w-4 h-4" aria-hidden="true" />
                      )}
                      {hasVideo ? (isFa ? 'تماشای ویدیو' : 'Watch video') : isFa ? 'نمایش بزرگ‌تر' : 'View larger'}
                    </span>
                  </div>
                </LiquidCard>
              </Reveal>
            );
          })}
        </div>

        <MediaDialog
          open={openIndex !== null}
          onClose={() => setOpenIndex(null)}
          lang={lang}
          title={t(active?.title)}
          subtitle={
            count > 1
              ? `${t(active?.category)}${t(active?.category) ? ' · ' : ''}${fmt(activeIndex + 1)} ${isFa ? 'از' : 'of'} ${fmt(count)}`
              : t(active?.category)
          }
          onKeyDown={handleArrows}
          footer={
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="t-body max-w-2xl">{t(active?.description)}</p>
              {count > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="btn btn-secondary"
                    aria-label={isFa ? 'مورد قبلی' : 'Previous item'}
                  >
                    <PrevIcon className="w-4 h-4" aria-hidden="true" />
                    <span>{isFa ? 'قبلی' : 'Previous'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="btn btn-secondary"
                    aria-label={isFa ? 'مورد بعدی' : 'Next item'}
                  >
                    <span>{isFa ? 'بعدی' : 'Next'}</span>
                    <NextIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          }
        >
          {active &&
            (activeParsed ? (
              <VideoPlayerFrame
                key={activeIndex}
                type={activeParsed.type}
                embedUrl={activeParsed.embedUrl}
                isPlaceholder={activeParsed.isPlaceholder}
                title={t(active.title)}
                poster={active.imageUrl}
                lang={lang}
              />
            ) : (
              <MediaPoster
                key={activeIndex}
                imageUrl={active.imageUrl}
                alt={t(active.title)}
                label={t(active.category)}
                className="aspect-video rounded-xl [&>img]:object-contain bg-black"
              />
            ))}
        </MediaDialog>
      </div>
    </section>
  );
};
