import { StrictMode, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
// Fonts: each weight file declares unicode-range subsets (arabic / latin / latin-ext) with
// font-display: swap, so browsers only download the subsets actually rendered and never
// block first paint on font loading.
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

declare global {
  interface Window {
    __APP_MOUNTED__?: boolean;
    __REPORT_BOOT_ERROR__?: (err: unknown) => void;
    __BOOT_RELOAD__?: () => void;
  }
}

/**
 * Signals the index.html boot watchdog only after React has actually committed the first
 * render to the DOM (not merely scheduled it), and removes the watchdog's cache-busting
 * `_r` query parameter from the address bar.
 */
function BootSignal({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.__APP_MOUNTED__ = true;
    try {
      const { search, pathname, hash } = window.location;
      if (/[?&]_r=/.test(search) && window.history && typeof window.history.replaceState === 'function') {
        const cleaned = search.replace(/([?&])_r=[^&]*&?/, '$1').replace(/[?&]$/, '');
        window.history.replaceState(window.history.state, '', pathname + cleaned + hash);
      }
    } catch {
      // Ignore history restrictions in sandboxed WebViews
    }
  }, []);
  return <>{children}</>;
}

const rootElement = document.getElementById('root');

if (rootElement) {
  try {
    createRoot(rootElement).render(
      <StrictMode>
        <BootSignal>
          <ErrorBoundary>
            <MotionConfig reducedMotion="user">
              <App />
            </MotionConfig>
          </ErrorBoundary>
        </BootSignal>
      </StrictMode>
    );
  } catch (err) {
    console.error('Fatal mount error:', err);
    window.__REPORT_BOOT_ERROR__?.(err);
  }
} else {
  window.__REPORT_BOOT_ERROR__?.(new Error('#root element not found'));
}
