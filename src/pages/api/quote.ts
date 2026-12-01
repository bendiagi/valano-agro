/**
 * Quote form handler (Vercel Function).
 * Checks the request again on the server, stops bots (honeypot + optional Turnstile),
 * and emails it to sales through Resend with any spec file attached.
 *
 * Environment: RESEND_API_KEY, QUOTE_TO_EMAIL, QUOTE_FROM_EMAIL, TURNSTILE_SECRET_KEY (optional).
 * Without RESEND_API_KEY, local development logs the request instead of sending it.
 */
import type { APIRoute } from 'astro';
import { site } from '../../config/site';
import { routes, type Lang } from '../../i18n/routes';
import { checkField, joinPhone, FIELD_LIMITS, type FieldName } from '../../lib/form';
import { getCountryCallingCode, isSupportedCountry, type CountryCode } from 'libphonenumber-js';

export const prerender = false;

const env = (key: string): string | undefined =>
  (typeof process !== 'undefined' ? process.env[key] : undefined) ?? (import.meta.env[key] as string | undefined);

const WANT_LABEL: Record<string, string> = {
  sample: 'Sample',
  container: 'Container',
  truckload: 'Truckload (Nigeria)',
  inquiry: 'General inquiry',
  partnership: 'Partnership proposal',
};

const str = (form: FormData, key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = env('TURNSTILE_SECRET_KEY');
  if (!secret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return Boolean(data.success);
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { ok: false, error: 'bad_request' }, 'en');
  }

  const lang: Lang = form.get('lang') === 'es' ? 'es' : 'en';

  function reply(status: number, body: Record<string, unknown>, l: Lang) {
    if (wantsJson) return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    const to = body.ok ? routes.sent[l] : `${routes.quote[l]}?error=1`;
    return new Response(null, { status: 303, headers: { Location: to } });
  }

  // Honeypot: bots fill every field. Pretend it worked.
  if (str(form, 'website', 200)) return reply(200, { ok: true }, lang);

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? (() => { try { return clientAddress; } catch { return null; } })();
  if (!(await verifyTurnstile(str(form, 'cf-turnstile-response', 4096), ip))) {
    return reply(400, { ok: false, error: 'captcha' }, lang);
  }

  const data = {
    name: str(form, 'name', FIELD_LIMITS.name),
    company: str(form, 'company', FIELD_LIMITS.company),
    country: str(form, 'country', FIELD_LIMITS.country).toUpperCase(),
    phone: (() => {
      const iso = str(form, 'phoneCountry', 2).toUpperCase();
      const dial = isSupportedCountry(iso) ? getCountryCallingCode(iso as CountryCode) : '';
      return joinPhone(dial, iso, str(form, 'phone', FIELD_LIMITS.phone));
    })(),
    email: str(form, 'email', FIELD_LIMITS.email),
    want: str(form, 'want', 20),
    quantity: str(form, 'quantity', FIELD_LIMITS.quantity),
    destination: str(form, 'destination', FIELD_LIMITS.destination),
    notes: str(form, 'notes', FIELD_LIMITS.notes),
  };
  const fileEntry = form.get('file');
  const file = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

  const fields: FieldName[] = ['name', 'company', 'country', 'phone', 'email', 'want', 'quantity', 'file'];
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const key = checkField(f, f === 'file' ? '' : data[f as keyof typeof data], {
      limitMb: site.uploadLimitMb,
      file: file ? { name: file.name, size: file.size } : null,
    });
    if (key) errors[f] = key;
  }
  if (!/^[A-Z]{2}$/.test(data.country)) errors.country = 'country';
  if (Object.keys(errors).length) return reply(400, { ok: false, error: 'invalid', errors }, lang);

  const countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(data.country) ?? data.country;
  // Easy to scan in an inbox, e.g. "Quote request · Sample · Mexico · Acme SA · ES"
  // Inquiries and partnership proposals aren't quote requests, so their subject leads with the type.
  const isQuote = ['sample', 'container', 'truckload'].includes(data.want);
  const subject = [
    isQuote ? 'Quote request' : '',
    WANT_LABEL[data.want],
    data.quantity ? `${data.quantity} t` : '',
    countryName,
    data.company.replace(/\s+/g, ' '),
    lang.toUpperCase(),
  ]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 160);
  const text = [
    `New request from the ${lang === 'es' ? 'Spanish' : 'English'} website`,
    '',
    `I want:        ${WANT_LABEL[data.want]}`,
    `Name:          ${data.name}`,
    `Company:       ${data.company}`,
    `Country:       ${countryName}`,
    `Phone:         ${data.phone}`,
    `Email:         ${data.email}`,
    `Quantity (t):  ${data.quantity || '-'}`,
    `Destination:   ${data.destination || '-'}`,
    '',
    'Spec or notes:',
    data.notes || '-',
    '',
    file ? `Attached: ${file.name} (${Math.round(file.size / 1024)} KB)` : 'No file attached',
    `Language: ${lang}`,
  ].join('\n');

  const apiKey = env('RESEND_API_KEY');
  if (!apiKey) {
    if (import.meta.env.DEV) {
      console.info(`[quote] RESEND_API_KEY not set; request not emailed.\nSubject: ${subject}\n${text}`);
      return reply(200, { ok: true, dev: true }, lang);
    }
    console.error('[quote] RESEND_API_KEY is not set');
    return reply(500, { ok: false, error: 'not_configured' }, lang);
  }

  const attachments = file
    ? [{ filename: file.name.replace(/[^\w.\- ]/g, '_').slice(0, 120), content: Buffer.from(await file.arrayBuffer()).toString('base64') }]
    : undefined;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('QUOTE_FROM_EMAIL') ?? 'Valano Agro website <onboarding@resend.dev>',
      to: (env('QUOTE_TO_EMAIL') || site.contact.email).split(',').map((s) => s.trim()).filter(Boolean),
      reply_to: data.email,
      subject,
      text,
      attachments,
      tags: [{ name: 'lang', value: lang }, { name: 'want', value: data.want }],
    }),
  });

  if (!res.ok) {
    console.error('[quote] Resend error', res.status, await res.text().catch(() => ''));
    return reply(502, { ok: false, error: 'send_failed' }, lang);
  }
  return reply(200, { ok: true }, lang);
};

export const GET: APIRoute = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
