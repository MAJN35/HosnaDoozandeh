import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

/**
 * Inlines the compiled entry JS and CSS directly into dist/index.html during production builds
 * while keeping fonts (.woff2/.woff) and images as normal static files under ./assets/.
 *
 * Why: Eliminates multi-chunk ESM waterfalls, CORS/crossorigin failures, and ArvanCloud/CDN
 * stale-HTML vs hashed-asset 404 mismatches on GitHub Pages so the app boots atomically
 * in a single HTML request even on slow or proxied mobile networks.
 */
function inlineAppAssetsPlugin(): Plugin {
  return {
    name: 'inline-app-assets',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;

        let out = html;

        // 1. Inline compiled CSS assets and rebase relative font/asset URLs from ./ to ./assets/
        for (const [fileName, asset] of Object.entries(bundle)) {
          if (asset.type === 'asset' && fileName.endsWith('.css')) {
            const rawCss =
              typeof asset.source === 'string'
                ? asset.source
                : Buffer.from(asset.source).toString('utf8');

            const rebasedCss = rawCss
              .replace(/url\(\s*(['"]?)\.\/(?!assets\/)/g, 'url($1./assets/')
              .replace(/<\/style/gi, '<\\/style');

            const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const linkRe = new RegExp(
              `<link\\b[^>]*href=["'](?:\\.?\\/)?${escapedName}["'][^>]*\\/?>`,
              'i'
            );

            if (linkRe.test(out)) {
              out = out.replace(linkRe, () => `<style>${rebasedCss}</style>`);
              delete bundle[fileName];
            }
          }
        }

        // 2. Remove any modulepreload links for inlined chunks
        out = out.replace(/<link\b[^>]*rel=["']modulepreload["'][^>]*\/?>\s*/gi, '');

        // 3. Inline entry JS chunk cleanly at the end of <body> so DOM (#root) is guaranteed ready
        for (const [fileName, chunk] of Object.entries(bundle)) {
          if (chunk.type === 'chunk' && chunk.isEntry) {
            const safeJs = chunk.code.replace(/<\/script/gi, '<\\/script');
            const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const scriptRe = new RegExp(
              `<script\\b[^>]*src=["'](?:\\.?\\/)?${escapedName}["'][^>]*>\\s*<\\/script>`,
              'i'
            );

            if (scriptRe.test(out)) {
              out = out.replace(scriptRe, '');
              out = out.replace(
                /<\/body>/i,
                () => `    <script>${safeJs}</script>\n  </body>`
              );
              delete bundle[fileName];
            }
          }
        }

        return out;
      },
    },
  };
}

export default defineConfig(({ command }) => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), inlineAppAssetsPlugin()],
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
      target: ['es2018', 'safari13', 'chrome70', 'firefox68'],
      cssTarget: ['safari13', 'chrome70'],
      cssCodeSplit: false,
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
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
