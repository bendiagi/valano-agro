import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  // Keep preview deployments out of search results.
  const production = process.env.VERCEL_ENV === 'production';
  const body = production
    ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
