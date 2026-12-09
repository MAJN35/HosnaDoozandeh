import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Production build notes (douzandeh.ir via ArvanCloud -> GitHub Pages):
 *
 * - Normal multi-file build: a small index.html plus content-hashed JS/CSS under /assets/.
 *   The previous "inline everything into a ~740 KB index.html" approach made every visit
 *   re-download the whole app (HTML is not cacheable long-term) and put the app script at
 *   the very end of a huge document, which stalled on slow/filtered connections.
 * - @vitejs/plugin-legacy emits a <script nomodule> SystemJS/core-js build so that old,
 *   never-updated Android System WebViews (common in Iran where Google Play is unavailable,
 *   and used by Telegram/Eitaa/Rubika/Instagram in-app browsers) and old iOS Safari can still
 *   run the site. Modern browsers lacking dynamic import / import.meta also fall back to it.
 * - The modern bundle targets Chrome 64+/Safari 12+ syntax; the few runtime APIs it needs that
 *   older-but-ESM-capable engines lack are shimmed by the ES5 boot guard in index.html.
 * - base is '/' so the GitHub Pages 404.html SPA fallback resolves assets on deep links.
 */
export default defineConfig(({ command }) => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      legacy({
        targets: ['chrome >= 49', 'android >= 5', 'safari >= 10', 'ios >= 10', 'firefox >= 52', 'edge >= 15'],
        modernTargets: ['chrome >= 64', 'edge >= 79', 'safari >= 12', 'ios >= 12', 'firefox >= 67'],
        // No separate modern polyfill chunk (saves a request + ~10 KB gz on the critical path):
        // the only runtime APIs the modern bundle needs on Chrome 64-70 / Safari 12.0
        // (queueMicrotask, AbortController, globalThis) are shimmed inline in index.html.
        modernPolyfills: false,
        renderLegacyChunks: true,
      }),
    ],
    define:
      command === 'build'
        ? {
            'process.env.NODE_ENV': JSON.stringify('production'),
          }
        : undefined,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      cssTarget: ['safari12', 'chrome64'],
      cssCodeSplit: true,
      assetsInlineLimit: 4096,
      // Avoid an extra render-blocking <link rel="modulepreload"> polyfill script
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          // Keep big, rarely-changing vendor code in its own long-cacheable chunk
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react-vendor';
              if (/[\\/]node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion-vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
