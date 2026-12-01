export const langs = ['en', 'es'] as const;
export type Lang = (typeof langs)[number];

export type PageKey =
  | 'home'
  | 'hibiscus'
  | 'quality'
  | 'about'
  | 'quote'
  | 'sent'
  | 'privacy'
  | 'profile'
  | 'specSheet'
  | 'news'
  | 'articles';

/** Every page's address in each language. The EN | ES switch maps through this table. */
export const routes: Record<PageKey, Record<Lang, string>> = {
  home: { en: '/en/', es: '/es/' },
  hibiscus: { en: '/en/hibiscus/', es: '/es/flor-de-jamaica/' },
  quality: { en: '/en/quality-and-export/', es: '/es/calidad-y-exportacion/' },
  about: { en: '/en/about/', es: '/es/nosotros/' },
  quote: { en: '/en/quote/', es: '/es/cotizacion/' },
  sent: { en: '/en/quote/sent/', es: '/es/cotizacion/enviada/' },
  privacy: { en: '/en/privacy/', es: '/es/privacidad/' },
  profile: { en: '/en/exporter-profile/', es: '/es/perfil-exportador/' },
  specSheet: { en: '/en/hibiscus/spec-sheet/', es: '/es/flor-de-jamaica/ficha-tecnica/' },
  news: { en: '/en/news/', es: '/es/noticias/' },
  articles: { en: '/en/articles/', es: '/es/articulos/' },
};

/** Pages listed in the sitemap and indexed by search engines. */
export const indexedPages: PageKey[] = ['home', 'hibiscus', 'quality', 'about', 'news', 'articles', 'quote', 'privacy'];

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'es' : 'en');
export const path = (key: PageKey, lang: Lang) => routes[key][lang];
