/**
 * Language state helpers shared by the boot path, App and SEO.
 *
 * Rules (must stay in sync with the ES5 boot script in index.html):
 *   ?lang=fa|en  >  localStorage 'hd.lang'  >  'fa'
 * fa → dir=rtl, en → dir=ltr. Every storage / history access is guarded so
 * old WebViews, private mode and sandboxed iframes never throw.
 */

export type Lang = 'fa' | 'en';

export const LANG_STORAGE_KEY = 'hd.lang';

function isLang(value: unknown): value is Lang {
  return value === 'fa' || value === 'en';
}

function readUrlLang(): Lang | null {
  try {
    if (typeof window === 'undefined' || !window.location) return null;
    const match = /[?&]lang=([^&#]*)/i.exec(window.location.search || '');
    if (!match) return null;
    const value = decodeURIComponent(match[1]).toLowerCase();
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

function readStoredLang(): Lang | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const value = window.localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

export function getInitialLang(): Lang {
  return readUrlLang() || readStoredLang() || 'fa';
}

export function persistLang(lang: Lang): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* storage unavailable (private mode, quota, disabled) — ignore */
  }
}

/** Builds a search string with `lang` set (en) or removed (fa), keeping other params in order (boot retry `_r` is dropped). */
function buildSearch(search: string, lang: Lang): string {
  const raw = search.charAt(0) === '?' ? search.slice(1) : search;
  const parts = raw ? raw.split('&') : [];
  const kept: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    const key = part.split('=')[0];
    let decodedKey = key;
    try {
      decodedKey = decodeURIComponent(key);
    } catch {
      /* keep raw key */
    }
    const lower = decodedKey.toLowerCase();
    // drop our own param and the boot-retry param `_r`
    if (lower === 'lang' || lower === '_r') continue;
    kept.push(part);
  }
  if (lang === 'en') kept.push('lang=en');
  return kept.length ? '?' + kept.join('&') : '';
}

export function syncLangToUrl(lang: Lang): void {
  try {
    if (typeof window === 'undefined') return;
    const history = window.history;
    const location = window.location;
    if (!history || typeof history.replaceState !== 'function' || !location) return;
    const nextSearch = buildSearch(location.search || '', lang);
    if (nextSearch === (location.search || '')) return;
    const url = (location.pathname || '/') + nextSearch + (location.hash || '');
    history.replaceState(history.state, '', url);
  } catch {
    /* history API blocked (sandboxed iframe, file://) — ignore */
  }
}

export function applyDocumentLang(lang: Lang): void {
  try {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (root.getAttribute('lang') !== lang) root.setAttribute('lang', lang);
    if (root.getAttribute('dir') !== dir) root.setAttribute('dir', dir);
  } catch {
    /* ignore */
  }
}

const FONT_FAMILY: Record<Lang, string> = {
  fa: 'Vazirmatn',
  en: '"Plus Jakarta Sans"',
};
const FONT_WEIGHTS = [400, 500, 600, 700];
// Sample text makes the browser pick the unicode-range subset actually used.
const FONT_SAMPLE: Record<Lang, string> = {
  fa: 'سلام',
  en: 'Aa',
};

const fontPromises: Partial<Record<Lang, Promise<void>>> = {};

type FontFaceSetLike = { load: (font: string, text?: string) => Promise<unknown> };

function getFontSet(): FontFaceSetLike | null {
  try {
    if (typeof document === 'undefined') return null;
    const fonts = (document as unknown as { fonts?: FontFaceSetLike }).fonts;
    return fonts && typeof fonts.load === 'function' ? fonts : null;
  } catch {
    return null;
  }
}

function loadLangFonts(lang: Lang): Promise<void> {
  const existing = fontPromises[lang];
  if (existing) return existing;
  const fonts = getFontSet();
  if (!fonts) {
    const resolved = Promise.resolve();
    fontPromises[lang] = resolved;
    return resolved;
  }
  const jobs: Promise<unknown>[] = [];
  for (let i = 0; i < FONT_WEIGHTS.length; i++) {
    const spec = FONT_WEIGHTS[i] + ' 1em ' + FONT_FAMILY[lang];
    try {
      jobs.push(fonts.load(spec, FONT_SAMPLE[lang]).catch(() => undefined));
    } catch {
      /* invalid spec / API quirk — skip */
    }
  }
  const all = Promise.all(jobs).then(
    () => undefined,
    () => undefined,
  );
  fontPromises[lang] = all;
  return all;
}

/** Idempotent: starts loading the language's font faces (all used weights). */
export function prefetchLangFonts(lang: Lang): void {
  loadLangFonts(lang);
}

/**
 * Prefetches the given language's fonts when the browser is idle
 * (requestIdleCallback, fallback setTimeout 3s). Skipped when Save-Data is on.
 * Intent prefetch (hover/focus/touchstart) should call prefetchLangFonts directly.
 */
export function prefetchLangFontsOnIdle(lang: Lang, timeoutMs = 3000): void {
  try {
    if (typeof window === 'undefined') return;
    const nav = navigator as unknown as { connection?: { saveData?: boolean } };
    if (nav.connection && nav.connection.saveData) return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(() => prefetchLangFonts(lang), { timeout: timeoutMs });
    } else {
      window.setTimeout(() => prefetchLangFonts(lang), timeoutMs);
    }
  } catch {
    /* ignore */
  }
}

/** Resolves once the language's fonts are loaded or after maxMs. Never rejects. */
export function waitForLangFonts(lang: Lang, maxMs: number): Promise<void> {
  if (!getFontSet()) return Promise.resolve();
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const timer = setTimeout(finish, Math.max(0, maxMs));
    loadLangFonts(lang).then(
      () => {
        clearTimeout(timer);
        finish();
      },
      () => {
        clearTimeout(timer);
        finish();
      },
    );
  });
}
