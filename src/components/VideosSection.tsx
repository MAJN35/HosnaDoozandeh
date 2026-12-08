import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, VideoItemContent } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { parseVideoUrl, ParsedVideo } from '../utils/videoHelper';
import { Reveal, SMOOTH_EASE } from './MotionPrimitives';
import {
  Play,
  X,
  Clock,
  Calendar,
  Film,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface VideosSectionProps {
  lang: Language;
}

const LazyVideoPreview: React.FC<{
  parsed: ParsedVideo;
  title: string;
}> = ({ parsed, title }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [aparatPoster, setAparatPoster] = useState<string | null>(null);
  const [aparatChecked, setAparatChecked] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    setIsDesktop(typeof window !== 'undefined' && window.innerWidth >= 768);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || parsed.type !== 'aparat' || !parsed.videoId || parsed.autoThumbnailUrl) {
      return;
    }

    let cancelled = false;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = window.setTimeout(() => controller?.abort(), 3000);

    fetch(`https://www.aparat.com/etc/api/video/videohash/${encodeURIComponent(parsed.videoId)}`, {
      signal: controller?.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const poster = data?.video?.big_poster || data?.video?.small_poster || null;
        if (typeof poster === 'string' && /^https?:\/\//i.test(poster)) {
          setAparatPoster(poster);
        }
      })
      .catch(() => {
        // Silently ignore CORS / network timeouts
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (!cancelled) setAparatChecked(true);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller?.abort();
    };
  }, [inView, parsed.type, parsed.videoId, parsed.autoThumbnailUrl]);

  const resolvedImage = !imgError ? parsed.autoThumbnailUrl || aparatPoster : null;

  return (
    <div
      ref={containerRef}
      className="w-full aspect-video rounded-[20px] overflow-hidden relative shadow-inner bg-gradient-to-br from-[#1B3252] via-[#243B5D] to-[#3D5A80] flex items-center justify-center"
    >
      {resolvedImage ? (
        <img
          src={resolvedImage}
          alt={`${title} - حسنا دوزنده`}
          itemProp="thumbnailUrl"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
        />
      ) : inView &&
        isDesktop &&
        !parsed.isPlaceholder &&
        (parsed.type !== 'aparat' || aparatChecked) &&
        (parsed.type === 'aparat' || parsed.type === 'youtube' || parsed.type === 'vimeo') &&
        parsed.previewEmbedUrl ? (
        <iframe
          src={parsed.previewEmbedUrl}
          title={`${title} - حسنا دوزنده`}
          className="w-full h-full border-0 pointer-events-none select-none scale-[1.01]"
          loading="lazy"
          tabIndex={-1}
        />
      ) : inView && !parsed.isPlaceholder && parsed.type === 'direct' ? (
        <video
          src={`${parsed.embedUrl}#t=0.5`}
          preload="metadata"
          muted
          playsInline
          className="w-full h-full object-cover pointer-events-none"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-5 text-white/85 select-none">
          <Film className="w-9 h-9 mb-2 opacity-35" />
          <span className="text-xs font-normal opacity-80 line-clamp-2 px-4 text-center max-w-xs leading-relaxed">
            {title}
          </span>
        </div>
      )}

      {/* Measured contrast scrim */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#1B3252]/70 via-[#1B3252]/20 to-transparent group-hover:from-[#1B3252]/80 transition-colors duration-300" />

      {/* Center Play Affordance */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
        <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full neu-dial flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ease-out shadow-lg">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full neu-button-primary flex items-center justify-center text-white">
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white rtl:translate-x-[-1px] ltr:translate-x-[1px]" />
          </div>
        </div>
      </div>

      {/* Platform label in bottom corner on contrast scrim */}
      <div className="absolute bottom-2.5 rtl:left-3 ltr:right-3 z-20 text-[11px] font-medium text-white/90">
        {parsed.platformName}
      </div>
    </div>
  );
};

export const VideosSection: React.FC<VideosSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const videos: VideoItemContent[] = Array.isArray(content?.videos) ? content.videos : [];

  const [activeVideo, setActiveVideo] = useState<VideoItemContent | null>(null);
  const [demoPlaying, setDemoPlaying] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideo(null);
        setDemoPlaying(false);
      }
    };
    if (activeVideo) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeVideo]);

  if (videos.length === 0) {
    return null;
  }

  const parsedActiveVideo = activeVideo ? parseVideoUrl(activeVideo.videoUrl) : null;

  return (
    <section
      id="videos"
      aria-label={isFa ? 'ویدیوها و سخنرانی‌های حسنا دوزنده' : 'Videos & Keynotes by Hosna Doozandeh'}
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Section Header */}
      <Reveal y={22} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-medium text-[#526987]">
          {isFa ? 'ویدیوها و رسانه‌ها' : 'Videos & Keynotes'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-medium text-[#1B3252] tracking-tight text-balance">
          {isFa ? 'مستندات و سخنرانی‌های تخصصی' : 'Documentaries & Academic Keynotes'}
        </h2>
        <p className="text-sm sm:text-base font-normal text-[#5C718A] leading-relaxed">
          {isFa
            ? 'گزیده‌ای از مستندات معرفی دبیرستان دخترانه هما، سمینارهای هدایت تحصیلی و کارگاه‌های سنجش و روان‌سنجی حسنا دوزنده'
            : 'Explore video recordings of school activities, parent consultation keynotes, and psychometric workshops'}
        </p>
      </Reveal>

      {/* Videos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {videos.map((video, idx) => {
          const parsed = parseVideoUrl(video.videoUrl);
          const title = video.title?.[lang] || video.title?.fa || '';
          const category = video.category?.[lang] || video.category?.fa || '';
          const description = video.description?.[lang] || video.description?.fa || '';

          return (
            <Reveal key={video.id || idx} delay={idx * 0.09} y={26} scale={0.98}>
              <motion.article
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                role="button"
                tabIndex={0}
                itemScope
                itemType="https://schema.org/VideoObject"
                onClick={() => {
                  setActiveVideo(video);
                  setDemoPlaying(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveVideo(video);
                    setDemoPlaying(false);
                  }
                }}
                className="neu-card p-3.5 sm:p-4 group flex flex-col justify-between cursor-pointer relative overflow-hidden h-full"
              >
                <LazyVideoPreview parsed={parsed} title={title} />

                {/* Video Info */}
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {(category || video.duration) && (
                      <div className="flex items-center gap-2 text-xs text-[#526987] mb-1.5 flex-wrap">
                        {category && <span>{category}</span>}
                        {category && video.duration && <span aria-hidden="true">·</span>}
                        {video.duration && (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock className="w-3 h-3" />
                            {video.duration}
                          </span>
                        )}
                      </div>
                    )}

                    <h3
                      itemProp="name"
                      className="text-base sm:text-lg font-medium text-[#1B3252] mb-1.5 leading-snug line-clamp-2 group-hover:text-[#3D5A80] transition-colors"
                    >
                      {title}
                    </h3>
                    <p
                      itemProp="description"
                      className="text-xs sm:text-sm font-normal text-[#5C718A] leading-relaxed line-clamp-2"
                    >
                      {description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/60 flex items-center justify-between text-xs text-[#5C718A]">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#3D5A80]" />
                      <span itemProp="uploadDate">{video.date || (isFa ? '۱۴۰۴' : '2026')}</span>
                    </span>

                    <span className="text-[#3D5A80] group-hover:underline flex items-center gap-1 text-xs font-medium">
                      <span>{isFa ? 'مشاهده ویدیو' : 'Watch Video'}</span>
                      <Play className="w-3 h-3 fill-current transition-transform group-hover:scale-110" />
                    </span>
                  </div>
                </div>
              </motion.article>
            </Reveal>
          );
        })}
      </div>

      {/* Interactive Video Player Modal */}
      <AnimatePresence>
        {activeVideo && parsedActiveVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => {
                setActiveVideo(null);
                setDemoPlaying(false);
              }}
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
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-white/60 mb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full neu-dial flex items-center justify-center text-[#3D5A80] shrink-0">
                    <Film className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-medium text-[#1B3252] truncate">
                      {activeVideo.title?.[lang] || activeVideo.title?.fa}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#5C718A] font-normal mt-0.5">
                      <span>{activeVideo.category?.[lang] || activeVideo.category?.fa}</span>
                      {activeVideo.duration && <span>· {activeVideo.duration}</span>}
                    </div>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  onClick={() => {
                    setActiveVideo(null);
                    setDemoPlaying(false);
                  }}
                  className="neu-button min-w-[40px] min-h-[40px] rounded-full text-[#5C718A] hover:text-[#1B3252] flex items-center justify-center cursor-pointer shrink-0"
                  aria-label={isFa ? 'بستن' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Video Player Screen Container */}
              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black relative shadow-inner neu-recessed flex items-center justify-center">
                {(parsedActiveVideo.type === 'aparat' ||
                  parsedActiveVideo.type === 'youtube' ||
                  parsedActiveVideo.type === 'vimeo') && (
                  <iframe
                    src={parsedActiveVideo.embedUrl}
                    title={activeVideo.title?.[lang] || activeVideo.title?.fa}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                )}

                {parsedActiveVideo.type === 'direct' && !parsedActiveVideo.isPlaceholder && (
                  <video
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                    poster={parsedActiveVideo.autoThumbnailUrl || undefined}
                    src={parsedActiveVideo.embedUrl}
                  >
                    {isFa
                      ? 'مرورگر شما از پخش این فرمت ویدیو پشتیبانی نمی‌کند.'
                      : 'Your browser does not support video playback.'}
                  </video>
                )}

                {parsedActiveVideo.isPlaceholder && (
                  <div className="w-full h-full relative flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-[#1B3252] via-[#243B5D] to-[#3D5A80] overflow-hidden">
                    {!demoPlaying ? (
                      <div className="relative z-10 max-w-lg space-y-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto bg-white/10 border border-white/20 flex items-center justify-center shadow-2xl">
                          <Play className="w-8 h-8 text-white fill-white rtl:translate-x-[-2px] ltr:translate-x-[2px]" />
                        </div>

                        <div>
                          <div className="inline-flex items-center gap-1.5 text-amber-200 text-xs font-medium mb-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{isFa ? 'پیش‌نمایش آماده ویدیو' : 'Video Placeholder Ready'}</span>
                          </div>
                          <h4 className="text-lg sm:text-xl font-medium text-white">
                            {activeVideo.title?.[lang] || activeVideo.title?.fa}
                          </h4>
                          <p className="text-xs sm:text-sm text-[#D6E4F0] font-normal mt-1.5 leading-relaxed">
                            {isFa
                              ? 'می‌توانید در پنل مدیریت لینک ویدیوی آپارات (Aparat)، یوتیوب یا لینک فایل MP4 خود را درج نمایید تا بلافاصله اینجا پخش شود.'
                              : 'Paste your Aparat, YouTube, or direct MP4 URL in the admin panel to play it here.'}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center justify-center gap-3">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setDemoPlaying(true)}
                            className="neu-button-primary px-5 py-2.5 rounded-full text-xs font-medium text-white shadow-lg flex items-center gap-2 cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-white" />
                            <span>{isFa ? 'پخش آزمایشی نمونه' : 'Play Demo'}</span>
                          </motion.button>
                        </div>
                      </div>
                    ) : (
                      <video
                        controls
                        autoPlay
                        playsInline
                        className="w-full h-full object-contain"
                        src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Video Description & Actions */}
              <div className="mt-4 pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <p className="text-[#526987] font-normal leading-relaxed max-w-2xl">
                  {activeVideo.description?.[lang] || activeVideo.description?.fa}
                </p>

                {activeVideo.videoUrl && !parsedActiveVideo.isPlaceholder && (
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href={activeVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-button min-h-[38px] px-4 py-1.5 rounded-full text-[#243B5D] flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                  >
                    <span>{isFa ? 'مشاهده در صفحه اصلی' : 'Open Video Link'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </motion.a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
