import type { APIRoute } from 'astro';
import { routes, langs, indexedPages } from '../i18n';
import { allPosts, postPath, translationsOf, isoDate } from '../lib/posts';

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const link = (lang: string, href: string) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`;

  const pageUrls = indexedPages.flatMap((page) =>
    langs.map((lang) => {
      const alternates = langs
        .map((l) => link(l, abs(routes[page][l])))
        .concat(link('x-default', abs(routes[page].en)))
        .join('');
      return `<url><loc>${abs(routes[page][lang])}</loc>${alternates}</url>`;
    }),
  );

  const posts = await allPosts();
  const postUrls = await Promise.all(
    posts.map(async (p) => {
      const versions = [p, ...(await translationsOf(p))];
      const alternates =
        versions.length > 1
          ? versions.map((v) => link(v.data.lang, abs(postPath(v)))).join('') +
            link('x-default', abs(postPath(versions.find((v) => v.data.lang === 'en') ?? p)))
          : '';
      return `<url><loc>${abs(postPath(p))}</loc><lastmod>${isoDate(p.data.updated ?? p.data.date)}</lastmod>${alternates}</url>`;
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${[...pageUrls, ...postUrls].join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
