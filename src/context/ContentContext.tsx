import React, { createContext, useContext, useState, useEffect } from 'react';
import { SiteContent } from '../types';
import { defaultSiteContent } from '../data/defaultSiteContent';
import {
  verifyCredentials,
  setAdminCredentials,
  resetCredentialsToDefault,
  getStoredAuthConfig,
  checkLockoutStatus,
} from '../utils/authSecurity';
import { safeStorageGet, safeStorageSet, safeStorageRemove } from '../utils/browserSafe';

interface LoginResult {
  success: boolean;
  isLocked?: boolean;
  remainingSeconds?: number;
}

interface ContentContextType {
  content: SiteContent;
  updateContent: (newContent: SiteContent) => void;
  updateSection: <K extends keyof SiteContent>(section: K, data: SiteContent[K]) => void;
  resetContent: () => void;
  isAdminLoggedIn: boolean;
  login: (user: string, pass: string) => Promise<LoginResult>;
  logout: () => void;
  changeCredentials: (user: string, pass: string) => Promise<void>;
  resetCredentials: () => void;
  authStatus: { isCustomized: boolean; updatedAt: string };
  activeView: 'public' | 'admin';
  setActiveView: (view: 'public' | 'admin') => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'douzandeh_portfolio_content_v3';
const AUTH_KEY = 'douzandeh_portfolio_admin_auth';

const ContentContext = createContext<ContentContextType | undefined>(undefined);

function isPlainObject(val: unknown): val is Record<string, any> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function mergeBilingual(
  fallback: { fa: string; en: string },
  candidate: unknown
): { fa: string; en: string } {
  if (!isPlainObject(candidate)) return fallback;
  return {
    fa: typeof candidate.fa === 'string' ? candidate.fa : fallback.fa,
    en: typeof candidate.en === 'string' ? candidate.en : fallback.en,
  };
}

function hydrateSiteContent(raw: unknown): SiteContent {
  if (!isPlainObject(raw)) return defaultSiteContent;

  const parsed = raw;
  const rawHero = isPlainObject(parsed.hero) ? parsed.hero : {};
  const rawPub = isPlainObject(parsed.publication) ? parsed.publication : {};
  const rawContact = isPlainObject(parsed.contact) ? parsed.contact : {};

  const mergedAchievements: SiteContent['achievements'] =
    Array.isArray(parsed.achievements) && parsed.achievements.length > 0
      ? parsed.achievements.map((item: unknown, idx: number) => {
          const def = defaultSiteContent.achievements[idx] || defaultSiteContent.achievements[0];
          const safeItem = isPlainObject(item) ? item : {};
          return {
            ...def,
            ...safeItem,
            badge: mergeBilingual(def.badge, safeItem.badge ?? safeItem.tag),
            title: mergeBilingual(def.title, safeItem.title),
            description: mergeBilingual(def.description, safeItem.description),
            subtext: def.subtext
              ? mergeBilingual(def.subtext, safeItem.subtext ?? safeItem.footer)
              : isPlainObject(safeItem.subtext)
                ? mergeBilingual({ fa: '', en: '' }, safeItem.subtext)
                : undefined,
          };
        })
      : defaultSiteContent.achievements;

  const safeStats: SiteContent['hero']['stats'] =
    Array.isArray(rawHero.stats) && rawHero.stats.length > 0
      ? (rawHero.stats.filter(isPlainObject) as SiteContent['hero']['stats'])
      : defaultSiteContent.hero.stats;

  const safePillars: SiteContent['pillars'] =
    Array.isArray(parsed.pillars) && parsed.pillars.length > 0
      ? (parsed.pillars.filter(isPlainObject) as SiteContent['pillars'])
      : defaultSiteContent.pillars;

  const safeExperiences: SiteContent['experiences'] =
    Array.isArray(parsed.experiences) && parsed.experiences.length > 0
      ? (parsed.experiences.filter(isPlainObject) as SiteContent['experiences'])
      : defaultSiteContent.experiences;

  const safeGallery: SiteContent['gallery'] = Array.isArray(parsed.gallery)
    ? (parsed.gallery.filter(isPlainObject) as SiteContent['gallery'])
    : defaultSiteContent.gallery;

  const safeTestimonials: SiteContent['testimonials'] =
    Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
      ? (parsed.testimonials.filter(isPlainObject) as SiteContent['testimonials'])
      : defaultSiteContent.testimonials;

  const safeVideos: SiteContent['videos'] =
    Array.isArray(parsed.videos) && parsed.videos.length > 0
      ? (parsed.videos
          .filter(isPlainObject)
          .map(({ thumbnailUrl: _ignored, ...rest }) => rest) as SiteContent['videos'])
      : defaultSiteContent.videos;

  return {
    ...defaultSiteContent,
    hero: {
      ...defaultSiteContent.hero,
      ...rawHero,
      name: mergeBilingual(defaultSiteContent.hero.name, rawHero.name),
      role: mergeBilingual(defaultSiteContent.hero.role, rawHero.role),
      specialty: mergeBilingual(defaultSiteContent.hero.specialty, rawHero.specialty),
      quote: mergeBilingual(defaultSiteContent.hero.quote, rawHero.quote),
      eyebrow: mergeBilingual(defaultSiteContent.hero.eyebrow, rawHero.eyebrow),
      charterText: mergeBilingual(defaultSiteContent.hero.charterText, rawHero.charterText),
      complexBadge: mergeBilingual(defaultSiteContent.hero.complexBadge, rawHero.complexBadge),
      photoUrl:
        typeof rawHero.photoUrl === 'string' && rawHero.photoUrl.trim()
          ? rawHero.photoUrl
          : defaultSiteContent.hero.photoUrl,
      stats: safeStats,
    },
    pillars: safePillars,
    experiences: safeExperiences,
    achievements: mergedAchievements,
    publication: {
      ...defaultSiteContent.publication,
      ...rawPub,
      tag: mergeBilingual(defaultSiteContent.publication.tag, rawPub.tag),
      dateJournal: mergeBilingual(
        defaultSiteContent.publication.dateJournal,
        rawPub.dateJournal ?? rawPub.season
      ),
      title: mergeBilingual(defaultSiteContent.publication.title, rawPub.title),
      authorsAndCite: mergeBilingual(
        defaultSiteContent.publication.authorsAndCite,
        rawPub.authorsAndCite ?? rawPub.authors
      ),
      footerNote: mergeBilingual(
        defaultSiteContent.publication.footerNote,
        rawPub.footerNote ?? rawPub.field
      ),
    },
    gallery: safeGallery,
    videos: safeVideos,
    testimonials: safeTestimonials,
    contact: {
      ...defaultSiteContent.contact,
      ...rawContact,
      badge: mergeBilingual(defaultSiteContent.contact.badge, rawContact.badge),
      heading: mergeBilingual(defaultSiteContent.contact.heading, rawContact.heading),
      subheading: mergeBilingual(defaultSiteContent.contact.subheading, rawContact.subheading),
      location: mergeBilingual(defaultSiteContent.contact.location, rawContact.location),
      officeHoursNote: mergeBilingual(
        defaultSiteContent.contact.officeHoursNote,
        rawContact.officeHoursNote ?? rawContact.officeNote
      ),
    },
  };
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load content from localStorage with strict schema validation or fallback to default
  const [content, setContent] = useState<SiteContent>(() => {
    try {
      const saved = safeStorageGet('local', STORAGE_KEY);
      if (saved) {
        return hydrateSiteContent(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not load saved content, using defaults', e);
    }
    return defaultSiteContent;
  });

  // Admin Auth State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return safeStorageGet('session', AUTH_KEY) === 'true';
  });

  // Auth Status (Customized or Default)
  const [authStatus, setAuthStatus] = useState<{ isCustomized: boolean; updatedAt: string }>(() => {
    const config = getStoredAuthConfig();
    return { isCustomized: config.isCustomized, updatedAt: config.updatedAt };
  });

  const SECRET_ADMIN_HASHES = ['#admin', '#panel', '#manage', '#login', '#secret', '#douzandeh-admin'];

  // View State ('public' or 'admin')
  const [activeView, setActiveView] = useState<'public' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.toLowerCase();
      if (SECRET_ADMIN_HASHES.includes(hash)) {
        return 'admin';
      }
    }
    return 'public';
  });

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Sync hash changes and secret keyboard shortcut (Ctrl+Shift+A or Alt+A)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (SECRET_ADMIN_HASHES.includes(hash)) {
        setActiveView('admin');
      } else if (hash === '' || hash === '#') {
        setActiveView('public');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) || (e.altKey && (e.key === 'A' || e.key === 'a'))) {
        e.preventDefault();
        window.location.hash = '#admin';
        setActiveView('admin');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const updateContent = (newContent: SiteContent) => {
    setContent(newContent);
    const saved = safeStorageSet('local', STORAGE_KEY, JSON.stringify(newContent));
    if (saved) {
      showToast('تغییرات با موفقیت ذخیره شد');
    } else {
      showToast('تغییرات در نشست فعلی اعمال شد (محدودیت حافظه مرورگر)');
    }
  };

  const updateSection = <K extends keyof SiteContent>(section: K, data: SiteContent[K]) => {
    setContent((prev) => {
      const updated = { ...prev, [section]: data };
      safeStorageSet('local', STORAGE_KEY, JSON.stringify(updated));
      showToast('بخش با موفقیت به‌روزرسانی شد');
      return updated;
    });
  };

  const resetContent = () => {
    setContent(defaultSiteContent);
    safeStorageRemove('local', STORAGE_KEY);
    showToast('تمام اطلاعات به حالت اولیه بازگردانده شد');
  };

  const login = async (user: string, pass: string): Promise<LoginResult> => {
    const lockout = checkLockoutStatus();
    if (lockout.isLocked) {
      return {
        success: false,
        isLocked: true,
        remainingSeconds: lockout.remainingSeconds,
      };
    }

    const isValid = await verifyCredentials(user, pass);

    if (isValid) {
      setIsAdminLoggedIn(true);
      safeStorageSet('session', AUTH_KEY, 'true');
      showToast('ورود با موفقیت انجام شد');
      return { success: true };
    }

    const afterAttemptLockout = checkLockoutStatus();
    return {
      success: false,
      isLocked: afterAttemptLockout.isLocked,
      remainingSeconds: afterAttemptLockout.remainingSeconds,
    };
  };

  const changeCredentials = async (newUser: string, newPass: string): Promise<void> => {
    await setAdminCredentials(newUser, newPass);
    const config = getStoredAuthConfig();
    setAuthStatus({ isCustomized: true, updatedAt: config.updatedAt });
    showToast('اطلاعات ورود مدیر با موفقیت و به‌صورت رمزنگاری‌شده تغییر یافت');
  };

  const resetCredentials = () => {
    resetCredentialsToDefault();
    const config = getStoredAuthConfig();
    setAuthStatus({ isCustomized: false, updatedAt: config.updatedAt });
    showToast('اطلاعات ورود به مقادیر پیش‌فرض بازگردانده شد');
  };

  const logout = () => {
    setIsAdminLoggedIn(false);
    safeStorageRemove('session', AUTH_KEY);
    showToast('از بخش مدیریت خارج شدید');
  };

  return (
    <ContentContext.Provider
      value={{
        content,
        updateContent,
        updateSection,
        resetContent,
        isAdminLoggedIn,
        login,
        logout,
        changeCredentials,
        resetCredentials,
        authStatus,
        activeView,
        setActiveView,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useSiteContent must be used within a ContentProvider');
  }
  return context;
};
