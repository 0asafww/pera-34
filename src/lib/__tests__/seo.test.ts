import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CLUB } from '../../config';
import type { ClubConfig } from '../../config';
import { applyHtmlTokens, buildJsonLd, buildSeo } from '../../seo';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

const liveConfig: ClubConfig = {
  ...CLUB,
  demo: false,
  siteUrl: 'https://pera34.example.org',
  contact: { general: 'info@pera34.example.org', tickets: 'bilet@pera34.example.org', press: '', phone: '+90 212 111 22 33' },
  arena: { ...CLUB.arena, address: 'Kemankeş Cad. No: 1' },
};

describe('SEO output', () => {
  it('demo mode blocks indexing and emits no fake canonical / OG URL', () => {
    const seo = buildSeo(CLUB);
    expect(seo.live).toBe(false);
    expect(seo.robots).toBe('noindex,nofollow');
    expect(seo.canonical).toBe('');
    expect(seo.ogImage).toBe('');

    const out = applyHtmlTokens(html, CLUB, '/');
    expect(out).toContain('<meta name="robots" content="noindex,nofollow" />');
    expect(out).not.toContain('rel="canonical"');
    expect(out).not.toContain('og:url');
    expect(out).not.toContain('og:image');
    expect(out).not.toContain('pera34.example');
    expect(out).not.toContain('000 34 34');
    expect(out).not.toContain('__');
    expect(out).toContain('Demo');
  });

  it('live mode builds canonical, OG and Twitter tags from config', () => {
    const seo = buildSeo(liveConfig);
    expect(seo.robots).toBe('index,follow');
    expect(seo.canonical).toBe('https://pera34.example.org/');
    expect(seo.ogImage).toBe('https://pera34.example.org/images/hero-1600.webp');

    const out = applyHtmlTokens(html, liveConfig, '/');
    expect(out).toContain('<link rel="canonical" href="https://pera34.example.org/" />');
    expect(out).toContain('property="og:url" content="https://pera34.example.org/"');
    expect(out).toContain('property="og:image" content="https://pera34.example.org/images/hero-1600.webp"');
    expect(out).toContain('name="twitter:image" content="https://pera34.example.org/images/hero-1600.webp"');
    expect(out).not.toContain('noindex');
  });

  it('JSON-LD only contains configured fields', () => {
    const demoLd = buildJsonLd(CLUB);
    expect(demoLd.email).toBeUndefined();
    expect(demoLd.telephone).toBeUndefined();
    expect(demoLd.address).toBeUndefined();
    expect(demoLd.homeLocation).toMatchObject({ name: 'Haliç Arena', capacity: 5400 });

    const liveLd = buildJsonLd(liveConfig);
    expect(liveLd.email).toBe('info@pera34.example.org');
    expect(liveLd.url).toBe('https://pera34.example.org');
    expect(liveLd.address).toMatchObject({ streetAddress: 'Kemankeş Cad. No: 1' });
  });

  it('sub-path builds rewrite preload, favicon and base paths (GitHub Pages)', () => {
    const out = applyHtmlTokens(html, liveConfig, '/pera-34/');
    expect(out).toContain('href="/pera-34/favicon.svg"');
    expect(out).toContain('href="/pera-34/images/hero-1600.webp"');
    expect(out).toContain('imagesrcset="/pera-34/images/hero-960.webp 960w, /pera-34/images/hero-1600.webp 1600w, /pera-34/images/hero-2400.webp 2400w"');
    expect(out).not.toContain('href="/images/hero-1600.webp"');
  });

  it('data.ts image URLs use the Vite base path', async () => {
    const data = await import('../../data');
    expect(data.imgUrl('hero', 1600)).toBe('/images/hero-1600.webp');
    expect(data.MEDIA.videoDesktop.mp4).toBe('/media/hero-loop.mp4');
    expect(data.buildSrcSet('fans')).toContain('/images/fans-1600.webp 1600w');
  });
});
