import React, { useRef, useState } from 'react';
import { Language, VideoItemContent } from '../types';
import { useSiteContent } from '../context/ContentContext';
import { parseVideoUrl } from '../utils/videoHelper';
import { LiquidCard, Reveal } from './MotionPrimitives';
import { MediaDialog, MediaPoster, VideoPlayerFrame } from './MediaDialog';
import { Play, Clock, Calendar, ExternalLink } from 'lucide-react';

// Show digits in the script of the current language (content is authored in Persian).
const localizeDigits = (value: string, lang: Language) =>
  lang === 'en'
    ? value.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    : value.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

interface VideosSectionProps {
  lang: Language;
}

export const VideosSection: React.FC<VideosSectionProps> = ({ lang }) => {
  const { content } = useSiteContent();
  const isFa = lang === 'fa';
  const videos: VideoItemContent[] = Array.isArray(content?.videos) ? content.videos : [];
  const [openVideo, setActiveVideo] = useState<VideoItemContent | null>(null);
  // Keep the last video rendered while the dialog animates out.
  const lastVideoRef = useRef<VideoItemContent | null>(null);
  if (openVideo) lastVideoRef.current = openVideo;
  const activeVideo = openVideo || lastVideoRef.current;

  if (videos.length === 0) {
    return null;
  }

  const t = (v?: { fa: string; en: string }) => v?.[lang] || v?.fa || '';
  const parsedActive = activeVideo ? parseVideoUrl(activeVideo.videoUrl) : null;

  return (
    <section id="videos" aria-labelledby="videos-title" className="section section-band">
      <div className="page-container">
        <Reveal className="section-header">
          <p className="t-eyebrow">{isFa ? 'ویدیوها' : 'Videos'}</p>
          <h2 id="videos-title" className="t-h2">
            {isFa ? 'همایش‌ها، رویدادها و افتخارات' : 'Talks, Events & Milestones'}
          </h2>
          <p className="t-lede">
            {isFa
              ? 'گزیده‌ای از حضور در همایش‌های علمی، رویدادهای مدارس هما و افتخارات دانش‌آموزان.'
              : 'Selected recordings from academic conferences, Homa school events, and student achievements.'}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {videos.map((video, idx) => {
            const parsed = parseVideoUrl(video.videoUrl);
            const title = t(video.title);
            const category = t(video.category);
            const description = t(video.description);
            const open = () => setActiveVideo(video);

            return (
              <Reveal key={video.id || idx} delay={idx * 0.08}>
                <LiquidCard
                  hoverY={-4}
                  interactive
                  role="button"
                  tabIndex={0}
                  itemScope
                  itemType="https://schema.org/VideoObject"
                  onClick={open}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      open();
                    }
                  }}
                  className="card card-interactive group flex flex-col cursor-pointer relative overflow-hidden h-full"
                >
                  <MediaPoster
                    imageUrl={video.thumbnailUrl || parsed.autoThumbnailUrl}
                    alt={title}
                    platform={parsed.isPlaceholder ? undefined : isFa ? parsed.platformName : parsed.type === 'aparat' ? 'Aparat' : parsed.platformName}
                    isVideo
                  />

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {category && (
                        <div className="text-xs font-semibold text-accent-ink mb-1.5">{category}</div>
                      )}
                      <h3 itemProp="name" className="t-h3 mb-1.5 line-clamp-2 group-hover:text-brand-600 transition-colors">
                        {title}
                      </h3>
                      <p itemProp="description" className="t-body line-clamp-2">
                        {description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-3 t-meta">
                      <span className="flex items-center gap-3 ltr:tabular-nums">
                        {video.date && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-ink-4" aria-hidden="true" />
                            <span itemProp="uploadDate">{localizeDigits(video.date, lang)}</span>
                          </span>
                        )}
                        {video.duration && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-ink-4" aria-hidden="true" />
                            {localizeDigits(video.duration, lang)}
                          </span>
                        )}
                      </span>
                      <span className="text-brand group-hover:underline underline-offset-4 flex items-center gap-1.5 text-sm font-semibold">
                        <span>{isFa ? 'تماشا' : 'Watch'}</span>
                        <Play className="w-3 h-3 fill-current rtl:-scale-x-100" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </LiquidCard>
              </Reveal>
            );
          })}
        </div>

        <MediaDialog
          open={Boolean(openVideo && parsedActive)}
          onClose={() => setActiveVideo(null)}
          lang={lang}
          title={t(activeVideo?.title)}
          subtitle={[t(activeVideo?.category), activeVideo?.date ? localizeDigits(activeVideo.date, lang) : '']
            .filter(Boolean)
            .join(' · ')}
          footer={
            activeVideo && parsedActive ? (
              <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <p className="t-body max-w-2xl whitespace-pre-line">{t(activeVideo.description)}</p>
                {activeVideo.videoUrl && !parsedActive.isPlaceholder && (
                  <a
                    href={activeVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary shrink-0"
                  >
                    <span>
                      {isFa ? `تماشا در ${parsedActive.platformName}` : 'Open on video site'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : null
          }
        >
          {activeVideo && parsedActive && (
            <VideoPlayerFrame
              type={parsedActive.type}
              embedUrl={parsedActive.embedUrl}
              isPlaceholder={parsedActive.isPlaceholder}
              title={t(activeVideo.title)}
              poster={activeVideo.thumbnailUrl || parsedActive.autoThumbnailUrl}
              lang={lang}
            />
          )}
        </MediaDialog>
      </div>
    </section>
  );
};
