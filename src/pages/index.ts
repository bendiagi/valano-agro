import type { APIRoute } from 'astro';

/** "/" sends Spanish-language browsers to /es/ and everyone else to /en/. */
export const prerender = false;

export const GET: APIRoute = ({ request }) => {
  const header = request.headers.get('accept-language') ?? '';
  const first = header.split(',')[0]?.trim().toLowerCase() ?? '';
  const target = first.startsWith('es') ? '/es/' : '/en/';
  return new Response(null, {
    status: 302,
    headers: { Location: target, Vary: 'Accept-Language', 'Cache-Control': 'private, no-store' },
  });
};
