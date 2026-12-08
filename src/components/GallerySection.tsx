import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, GalleryItemContent } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { parseVideoUrl } from '../utils/videoHelper';
import { Reveal, SMOOTH_EASE } from './MotionPrimitives';
import { Play, X, Film } from 'lucide-react';

interface GallerySectionProps {
  lang: Language;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const gallery = Array.isArray(content?.gallery) ? content.gallery : [];

  const [activeVideoItem, setActiveVideoItem] = useState<GalleryItemContent | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideoItem(null);
    };
    if (activeVideoItem) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeVideoItem]);

  if (gallery.length === 0) {
    return null;
  }

  const parsedActiveVideo = activeVideoItem?.videoUrl ? parseVideoUrl(activeVideoItem.videoUrl) : null;

  return (
    <section
      id="gallery"
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Header */}
      <Reveal y={22} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'نگارخانه و زیست‌بوم آموزشی' : 'Educational Environment'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'فعالیت‌ها و فضاهای یادگیری' : 'Activities & Learning Spaces'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'تصاویری از محیط پویا، تعاملی و پرورشی دبیرستان دخترانه هما و برنامه‌های تخصصی'
            : 'Moments capturing vibrant mentorship, instructional spaces, and community advocacy'}
        </p>
      </Reveal>

      {/* Editorial Gallery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8">
        {gallery.map((item, idx) => {
          const itemKey = item.id || String(idx);
          const hasVideo = Boolean(item.videoUrl);
          const parsedItemVideo = hasVideo ? parseVideoUrl(item.videoUrl) : null;
          const displayImageUrl = !failedImages[itemKey]
            ? item.imageUrl || parsedItemVideo?.autoThumbnailUrl || ''
            : '';
          const title = item.title?.[lang] || item.title?.fa || '';
          const category = item.category?.[lang] || item.category?.fa || '';
          const description = item.description?.[lang] || item.description?.fa || '';
          const spanClass =
            gallery.length === 1
              ? 'lg:col-span-12 max-w-4xl mx-auto w-full'
              : item.span || 'lg:col-span-6';

          return (
            <Reveal key={itemKey} delay={idx * 0.09} y={26} scale={0.98} className={spanClass}>
              <motion.article
                whileHover={{ y: -5 }}
                whileTap={hasVideo ? { scale: 0.99 } : undefined}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                role={hasVideo ? 'button' : undefined}
                tabIndex={hasVideo ? 0 : undefined}
                onClick={() => {
                  if (hasVideo) setActiveVideoItem(item);
                }}
                onKeyDown={(e) => {
                  if (hasVideo && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setActiveVideoItem(item);
                  }
                }}
                className={`neu-card p-3 sm:p-4 group flex flex-col justify-between overflow-hidden h-full ${
                  hasVideo ? 'cursor-pointer' : ''
                }`}
              >
                {/* Image / Video Cover Container */}
                <div
                  className={`w-full ${
                    item.aspect || 'aspect-video'
                  } rounded-[20px] overflow-hidden relative shadow-inner bg-gradient-to-br from-[#1B3252] via-[#243B5D] to-[#3D5A80] flex items-center justify-center`}
                >
                  {displayImageUrl ? (
                    <img
                      src={displayImageUrl}
                      alt={`${title} - حسنا دوزنده`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [itemKey]: true,
                        }))
                      }
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/85 select-none">
                      <Film className="w-10 h-10 mb-2 opacity-50" />
                      <span className="text-sm font-normal line-clamp-2 max-w-md">{title}</span>
                    </div>
                  )}

                  {/* Play Indicator if item has video */}
                  {hasVideo && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#1B3252]/20 group-hover:bg-[#1B3252]/38 transition-colors duration-300">
                      <motion.div
                        whileHover={{ scale: 1.12 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                        className="w-14 h-14 rounded-full neu-dial flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300"
                      >
                        <div className="w-9 h-9 rounded-full neu-button-primary flex items-center justify-center text-white">
                          <Play className="w-4 h-4 fill-white rtl:translate-x-[-1px] ltr:translate-x-[1px]" />
                        </div>
                      </motion.div>
                    </div>
                  )}

                  {/* Scrim at bottom for legibility when video badge present */}
                  {hasVideo && (
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/25 to-transparent pointer-events-none" />
                  )}

                  {hasVideo && (
                    <div className="absolute bottom-3 rtl:right-4 ltr:left-4 text-xs font-medium text-white flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5" />
                      <span>{isFa ? 'پخش ویدیو' : 'Watch Video'}</span>
                    </div>
                  )}
                </div>

                {/* Editorial Caption Area */}
                <div className="p-4 sm:p-5 space-y-1.5">
                  {category && (
                    <div className="text-xs font-medium text-[#526987]">{category}</div>
                  )}
                  <h3 className="text-lg sm:text-xl font-medium text-[#1B3252] tracking-tight group-hover:text-[#3D5A80] transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm font-normal text-[#5C718A] leading-relaxed">
                    {description}
                  </p>
                </div>
              </motion.article>
            </Reveal>
          );
        })}
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {activeVideoItem && parsedActiveVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setActiveVideoItem(null)}
              className="absolute inset-0 bg-[#1B3252]/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              className="relative w-full max-w-4xl neu-panel p-4 sm:p-6 z-10 max-h-[92vh] flex flex-col overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/60 mb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full neu-dial flex items-center justify-center text-[#3D5A80] shrink-0">
                    <Film className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-medium text-[#1B3252] truncate">
                      {activeVideoItem.title?.[lang] || activeVideoItem.title?.fa}
                    </h3>
                    <p className="text-xs text-[#5C718A] font-normal">
                      {activeVideoItem.category?.[lang] || activeVideoItem.category?.fa}
                    </p>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  onClick={() => setActiveVideoItem(null)}
                  className="neu-button min-w-[40px] min-h-[40px] rounded-full text-[#5C718A] hover:text-[#1B3252] flex items-center justify-center cursor-pointer shrink-0"
                  aria-label={isFa ? 'بستن' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black relative shadow-inner neu-recessed flex items-center justify-center">
                {parsedActiveVideo.type === 'aparat' ||
                parsedActiveVideo.type === 'youtube' ||
                parsedActiveVideo.type === 'vimeo' ? (
                  <iframe
                    src={parsedActiveVideo.embedUrl}
                    title={activeVideoItem.title?.[lang] || activeVideoItem.title?.fa}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : parsedActiveVideo.type === 'direct' && !parsedActiveVideo.isPlaceholder ? (
                  <video
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                    poster={activeVideoItem.imageUrl || undefined}
                    src={parsedActiveVideo.embedUrl}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-[#1B3252] to-[#3D5A80]">
                    <Play className="w-10 h-10 mb-2 opacity-80" />
                    <h4 className="text-base font-medium">
                      {activeVideoItem.title?.[lang] || activeVideoItem.title?.fa}
                    </h4>
                    <p className="text-xs text-[#D6E4F0] font-normal mt-1 max-w-md">
                      {isFa
                        ? 'پیش‌نمایش ویدیو آماده است. می‌توانید لینک ویدیو را در پنل مدیریت ویرایش کنید.'
                        : 'Video placeholder ready.'}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
