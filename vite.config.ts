import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { CLUB } from './src/config.ts';
import { applyHtmlTokens } from './src/seo.ts';

/**
 * - Injects SEO tags from src/config.ts (demo mode = noindex, no fake canonical).
 * - Copies index.html to 404.html for SPA deep links on GitHub Pages.
 * - Writes .nojekyll so GitHub Pages serves files as-is.
 */
const peraHtml = (base: string, outDirName: string): Plugin => ({
  name: 'pera-html-seo',
  transformIndexHtml(html) {
    return applyHtmlTokens(html, CLUB, base);
  },
  closeBundle() {
    const outDir = resolve(process.cwd(), outDirName);
    const index = resolve(outDir, 'index.html');
    if (!existsSync(index)) return;
    try {
      if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
      copyFileSync(index, resolve(outDir, '404.html'));
      writeFileSync(resolve(outDir, '.nojekyll'), '');
      const live = !CLUB.demo && /^https?:\/\//.test(CLUB.siteUrl);
      writeFileSync(
        resolve(outDir, 'robots.txt'),
        live
          ? `User-agent: *\nAllow: /\nSitemap: ${CLUB.siteUrl.replace(/\/$/, '')}/sitemap.xml\n`
          : 'User-agent: *\nDisallow: /\n# Demo modu: gerçek alan adı ve gerçek kulüp bilgileri eklenene kadar indeksleme kapalı.\n',
      );
    } catch {
      // Non-fatal: only needed for static sub-path hosting.
    }
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawBase = process.env.VITE_BASE || env.VITE_BASE || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  return {
    base,
    plugins: [react(), peraHtml(base, 'dist')],
    server: {
      host: '0.0.0.0',
      port: 3000,
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'three';
            if (id.includes('node_modules/gsap')) return 'gsap';
            if (id.includes('node_modules/lenis')) return 'lenis';
            return undefined;
          },
        },
      },
    },
  };
});
