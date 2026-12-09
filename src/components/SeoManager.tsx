import React, { useEffect, useLayoutEffect } from 'react';
import { Language } from '../types';
import { applyDocumentLang } from '../i18n/language';
import { useSiteContent } from '../context/ContentContext';
import { parseVideoUrl } from '../utils/videoHelper';

interface SeoManagerProps {
  lang: Language;
}

const SITE_ORIGIN = 'https://douzandeh.ir';
const PAGE_URL: Record<Language, string> = {
  fa: `${SITE_ORIGIN}/`,
  en: `${SITE_ORIGIN}/?lang=en`,
};
const OG_LOCALE: Record<Language, string> = { fa: 'fa_IR', en: 'en_US' };
const IN_LANGUAGE: Record<Language, string> = { fa: 'fa-IR', en: 'en-US' };

const setAttr = (selector: string, attr: string, value: string) => {
  const el = document.querySelector(selector);
  if (el && el.getAttribute(attr) !== value) el.setAttribute(attr, value);
};

/** Sets the static ProfilePage node's inLanguage in the index.html JSON-LD to the current language. */
const syncStaticJsonLdLanguage = (lang: Language) => {
  try {
    const el = document.getElementById('static-seo-jsonld');
    if (!el || !el.textContent) return;
    const data = JSON.parse(el.textContent) as { '@graph'?: Array<Record<string, unknown>> };
    const graph = data['@graph'];
    if (!Array.isArray(graph)) return;
    let changed = false;
    for (const node of graph) {
      if (node && node['@type'] === 'ProfilePage') {
        if (node.inLanguage !== IN_LANGUAGE[lang]) {
          node.inLanguage = IN_LANGUAGE[lang];
          node.url = PAGE_URL[lang];
          changed = true;
        }
      }
    }
    if (changed) el.textContent = JSON.stringify(data, null, 2);
  } catch {
    /* malformed or missing JSON-LD: leave untouched */
  }
};

export const SeoManager: React.FC<SeoManagerProps> = ({ lang }) => {
  const { content } = useSiteContent();

  // Visible document state (lang/dir/title + head tags) is committed in the same frame as
  // the content (layout effect), never later. applyDocumentLang is idempotent, so this is a
  // harmless sync when App's language switch already applied it before the commit.
  useLayoutEffect(() => {
    const isFa = lang === 'fa';
    const heroName = content?.hero?.name?.[lang] || content?.hero?.name?.fa || 'حسنا دوزنده';
    const heroRole = content?.hero?.role?.[lang] || content?.hero?.role?.fa || 'مدیر دبیرستان دخترانه هما (دوره دوم)';
    const heroSpecialty = content?.hero?.specialty?.[lang] || content?.hero?.specialty?.fa || 'روانشناس (سنجش و اندازه‌گیری)';

    const pageTitle = isFa
      ? `${heroName} | ${heroRole} و ${heroSpecialty} | Hosna Douzandeh`
      : `Hosna Douzandeh (حسنا دوزنده) | ${heroRole} & ${heroSpecialty}`;

    const pageDescription = isFa
      ? `وب‌سایت و رزومه رسمی حسنا دوزنده؛ ${heroRole}، ${heroSpecialty}، موسس مدارس دخترانه هما و عضو هیئت مدیره مجتمع مدارس هما در منطقه ۵ تهران.`
      : `Official website and CV of Hosna Douzandeh (حسنا دوزنده); ${heroRole}, ${heroSpecialty}, and Founder of Homa Girls’ Schools in Tehran District 5.`;

    applyDocumentLang(lang);
    if (document.title !== pageTitle) document.title = pageTitle;

    const pageUrl = PAGE_URL[lang];
    setAttr('meta[name="title"]', 'content', pageTitle);
    setAttr('meta[name="description"]', 'content', pageDescription);
    setAttr('meta[property="og:title"]', 'content', pageTitle);
    setAttr('meta[property="og:description"]', 'content', pageDescription);
    setAttr('meta[name="twitter:title"]', 'content', pageTitle);
    setAttr('meta[name="twitter:description"]', 'content', pageDescription);
    setAttr('link[rel="canonical"]', 'href', pageUrl);
    setAttr('meta[property="og:url"]', 'content', pageUrl);
    setAttr('meta[name="twitter:url"]', 'content', pageUrl);
    setAttr('meta[property="og:locale"]', 'content', OG_LOCALE[lang]);
    setAttr('meta[property="og:locale:alternate"]', 'content', OG_LOCALE[isFa ? 'en' : 'fa']);
    setAttr('meta[http-equiv="content-language"]', 'content', IN_LANGUAGE[lang]);
    setAttr('meta[name="language"]', 'content', isFa ? 'Persian' : 'English');
  }, [lang, content]);

  // Structured data is invisible: a normal (post-paint) effect is fine.
  useEffect(() => {
    syncStaticJsonLdLanguage(lang);

    // Inject dynamic VideoObject & Experience structured data from live content
    const dynamicScriptId = 'dynamic-seo-jsonld';
    let scriptEl = document.getElementById(dynamicScriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = dynamicScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const videoObjects = (content?.videos || [])
      .filter((v) => v.videoUrl && v.videoUrl.trim() !== '')
      .map((v) => {
        const parsed = parseVideoUrl(v.videoUrl);
        return {
          '@type': 'VideoObject',
          name: `${v.title?.fa || v.title?.en || 'ویدیوی آموزشی'} - حسنا دوزنده`,
          description: v.description?.fa || v.description?.en || v.title?.fa || '',
          embedUrl: parsed.embedUrl || v.videoUrl,
          contentUrl: v.videoUrl,
          thumbnailUrl: parsed.autoThumbnailUrl || 'https://douzandeh.ir/profile.jpg',
          uploadDate: '2025-01-01T08:00:00+03:30',
          inLanguage: 'fa-IR',
          author: {
            '@type': 'Person',
            name: 'حسنا دوزنده',
            url: 'https://douzandeh.ir/',
          },
        };
      });

    const dynamicSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'مستندات و سخنرانی‌های حسنا دوزنده در مجتمع مدارس هما',
      itemListElement: videoObjects.map((video, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: video,
      })),
    };

    scriptEl.textContent = JSON.stringify(dynamicSchema);
  }, [lang, content]);

  return null;
};
