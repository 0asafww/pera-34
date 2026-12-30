import type { ClubConfig } from './config.ts';
import { hasPublicSiteUrl } from './config.ts';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const absolute = (cfg: ClubConfig, path: string) => {
  if (!cfg.siteUrl) return '';
  return `${cfg.siteUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
};

export const buildSeo = (cfg: ClubConfig) => {
  const live = hasPublicSiteUrl(cfg);
  const image = cfg.ogImage ? absolute(cfg, cfg.ogImage) : '';
  return {
    live,
    robots: live ? 'index,follow' : 'noindex,nofollow',
    canonical: live && cfg.siteUrl ? `${cfg.siteUrl.replace(/\/$/, '')}/` : '',
    ogUrl: live && cfg.siteUrl ? `${cfg.siteUrl.replace(/\/$/, '')}/` : '',
    ogImage: live ? image : '',
    twitterImage: live ? image : '',
  };
};

/** Structured data built only from real, configured fields. */
export const buildJsonLd = (cfg: ClubConfig) => {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    name: cfg.legalName,
    alternateName: cfg.name,
    sport: 'Basketball',
    foundingDate: String(cfg.founded),
    slogan: cfg.slogan,
    disambiguatingDescription: cfg.demo
      ? 'Kurgusal basketbol kulübü tasarım konsepti. Tüm kulüp, oyuncu ve maç verileri demodur.'
      : undefined,
  };
  if (cfg.siteUrl) data.url = cfg.siteUrl;
  if (cfg.contact.general) data.email = cfg.contact.general;
  if (cfg.contact.phone) data.telephone = cfg.contact.phone;
  if (cfg.arena.address) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: cfg.arena.address,
      addressLocality: cfg.city,
      addressCountry: 'TR',
    };
  } else if (!cfg.demo) {
    data.address = {
      '@type': 'PostalAddress',
      addressLocality: cfg.city,
      addressCountry: 'TR',
    };
  }
  data.homeLocation = {
    '@type': 'StadiumOrArena',
    name: cfg.arena.name,
    capacity: cfg.arena.capacity,
  };
  if (Object.values(cfg.social).some(Boolean)) data.sameAs = Object.values(cfg.social).filter(Boolean);
  // Drop undefined keys so the JSON stays clean.
  return JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
};

const tag = (name: 'name' | 'property', key: string, content: string) =>
  content ? `    <meta ${name}="${key}" content="${escapeHtml(content)}" />` : '';

/**
 * Replaces __TOKENS__ inside index.html using the club config and the Vite base.
 * Works for the root build and for sub-path builds such as GitHub Pages.
 */
export const applyHtmlTokens = (html: string, cfg: ClubConfig, base: string) => {
  const seo = buildSeo(cfg);
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const canonical = seo.canonical
    ? `    <link rel="canonical" href="${escapeHtml(seo.canonical)}" />`
    : '    <!-- Canonical yok: gerçek alan adı src/config.ts içinde tanımlanana kadar demo modu. -->';
  const ogTags = [
    tag('property', 'og:url', seo.ogUrl),
    tag('property', 'og:image', seo.ogImage),
    tag('name', 'twitter:image', seo.twitterImage),
  ]
    .filter(Boolean)
    .join('\n');
  const heroImage = `${prefix}images/hero-1600.webp`;
  const heroSrcSet = [
    `${prefix}images/hero-960.webp 960w`,
    `${prefix}images/hero-1600.webp 1600w`,
    `${prefix}images/hero-2400.webp 2400w`,
  ].join(', ');
  const jsonLd = JSON.stringify(buildJsonLd(cfg), null, 2).replace(/</g, '\\u003c');

  const tokens: Record<string, string> = {
    __BASE__: prefix,
    __ROBOTS__: seo.robots,
    __CANONICAL_TAG__: canonical,
    __OG_TAGS__: ogTags,
    __JSONLD__: `    <script type="application/ld+json">\n${jsonLd}\n    </script>`,
    __DEMO_META__: cfg.demo
      ? '    <meta name="description" content="Demo: PERA 34 kurgusal bir basketbol kulübü tasarım konseptidir. Tüm kulüp, oyuncu, maç ve iletişim bilgileri demodur." />'
      : '',
    __HERO_PRELOAD__: `    <link
      rel="preload"
      as="image"
      href="${heroImage}"
      imagesrcset="${heroSrcSet}"
      imagesizes="100vw"
      fetchpriority="high"
    />`,
  };

  let output = html;
  for (const [token, value] of Object.entries(tokens)) {
    output = output.split(token).join(value);
  }
  return output;
};
