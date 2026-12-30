/**
 * Central club configuration.
 *
 * PERA 34 is a design concept. Everything in this file is the single place to
 * put REAL club data (domain, e-mail, phone, address, social accounts, ticket
 * shop, form endpoints).
 *
 * While `demo` is true or a field is empty:
 *  - search engines are blocked (noindex, nofollow),
 *  - no canonical / Open Graph URL is emitted without a real domain,
 *  - contact links and ticket buttons are shown as passive demo notes,
 *  - forms never send or store data.
 *
 * To go live: fill the real values and set `demo: false`.
 */
export type ClubConfig = {
  demo: boolean;
  name: string;
  legalName: string;
  slogan: string;
  founded: number;
  city: string;
  district: string;
  season: string;
  arena: { name: string; capacity: number; address: string };
  /** Real production origin, for example "https://pera34.com" (no trailing slash). */
  siteUrl: string;
  ogImage: string;
  contact: { general: string; tickets: string; press: string; phone: string };
  ticketsUrl: string;
  social: { instagram: string; x: string; youtube: string };
  /** POST endpoints that accept JSON. Empty string = form is shown, but never sends. */
  forms: { trialEndpoint: string; sponsorEndpoint: string };
};

export const CLUB: ClubConfig = {
  demo: true,
  name: 'PERA 34',
  legalName: 'Pera Basketbol Kulübü',
  slogan: 'Gece Vardiyası',
  founded: 1968,
  city: 'İstanbul',
  district: 'Beyoğlu',
  season: '26/27',
  arena: { name: 'Haliç Arena', capacity: 5400, address: '' },
  siteUrl: '',
  ogImage: 'images/hero-1600.webp',
  contact: { general: '', tickets: '', press: '', phone: '' },
  ticketsUrl: '',
  social: { instagram: '', x: '', youtube: '' },
  forms: { trialEndpoint: '', sponsorEndpoint: '' },
};

export const isDemo = (cfg: ClubConfig = CLUB) => cfg.demo;

/** True only when a real site origin is configured and demo mode is off. */
export const hasPublicSiteUrl = (cfg: ClubConfig = CLUB) =>
  !cfg.demo && /^https?:\/\//.test(cfg.siteUrl);

export const hasAnyRealContact = (cfg: ClubConfig = CLUB) =>
  Boolean(cfg.contact.general || cfg.contact.tickets || cfg.contact.press || cfg.contact.phone);

export const ticketMode = (cfg: ClubConfig = CLUB): 'external' | 'demo' =>
  cfg.ticketsUrl ? 'external' : 'demo';
