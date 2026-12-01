/** RSS feed of English news and articles. */
import type { APIRoute } from 'astro';
import { allPosts, postPath } from '../../lib/posts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const posts = (await allPosts()).filter((p) => p.data.lang === 'en');
  const items = posts
    .map((p) => {
      const url = abs(postPath(p));
      return `<item><title>${esc(p.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><category>${p.data.kind === 'news' ? 'News' : 'Articles'}</category><description>${esc(p.data.description)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Valano Agro: hibiscus news and articles</title><link>${abs('/en/news/')}</link><atom:link href="${abs('/en/feed.xml')}" rel="self" type="application/rss+xml"/><description>News on the Nigeria–Mexico dried hibiscus trade and practical guides on quality, pests and export documents.</description><language>en</language>${posts[0] ? `<lastBuildDate>${posts[0].data.date.toUTCString()}</lastBuildDate>` : ''}${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
