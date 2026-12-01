# Valano Agro website: build plan

Source: *Valano Agro: Focus Decision and Website Positioning* (1 December 2026).
The brief already settles positioning, copy (EN + ES), colours, fonts, page list and launch checklist.
This plan covers how to build it.

**Goal:** a small, fast, bilingual site that answers one question for a Mexican importer: "Will this hibiscus clear SENASICA?" Every page ends in a next step: sample, quote, WhatsApp or profile download.

---

## 1. Stack

| Piece | Choice | Why |
|---|---|---|
| Site | **Astro** static site, plain CSS with design tokens | Built-in `/en` and `/es` routing, ships almost no JavaScript, so it loads fast on a mid-range Android phone on Mexican mobile data |
| Copy | One content file per page per language (`src/content/en/…`, `src/content/es/…`) | Spanish is a full version, and copy can be edited without touching layout |
| Hosting | **Vercel** with the `@astrojs/vercel` adapter | Pages are prebuilt static files on Vercel's CDN; a preview URL for every change; HTTPS and custom domain |
| Quote form | One **Vercel Function** (`/api/quote`) + **Resend** for email | Vercel has no built-in forms, so one small server route checks the request and emails it to sales@ |
| Spam | Hidden honeypot field + **Cloudflare Turnstile** (free, no puzzles for most visitors) | Keeps bots out without a CAPTCHA wall |
| Analytics | **Plausible** (cookieless) | Tracks sample, quote and WhatsApp clicks by language without a cookie banner. Vercel Web Analytics custom events need the paid Pro plan |
| Fonts | Manrope + Inter, self-hosted | No Google Fonts request; Spanish accents included |
| Later, optional | Pages CMS or Decap CMS | A web editor for the content files, so copy changes don't need a developer |

Decided 1 December 2026: build in code with Astro, hosted on Vercel (instead of the brief's Webflow or Framer suggestion).

## 2. Site map

| Page | English | Spanish |
|---|---|---|
| Home | `/en/` | `/es/` |
| Our hibiscus | `/en/hibiscus/` | `/es/flor-de-jamaica/` |
| Quality and export | `/en/quality-and-export/` | `/es/calidad-y-exportacion/` |
| About | `/en/about/` | `/es/nosotros/` |
| Request a quote | `/en/quote/` | `/es/cotizacion/` |
| Privacy notice | `/en/privacy/` | `/es/privacidad/` |
| Quote sent | `/en/quote/sent/` | `/es/cotizacion/enviada/` |
| Page not found | `404` (both languages) | |

- `/` sends Spanish-language browsers to `/es/`, everyone else to `/en/` (a `vercel.json` redirect on the `Accept-Language` header).
- The EN | ES switch maps each page to its pair, so visitors stay on the same page.
- Every page carries `hreflang` en/es/x-default, its own title and meta description from the brief, and the right `lang` attribute.
- Downloads: `exporter-profile-en.pdf`, `perfil-exportador-es.pdf`, `spec-sheet-en.pdf`, `ficha-tecnica-es.pdf`.

## 3. Design system (from the brief)

- **Tokens:** the nine colours (Hibiscus Red `#7A1F2B` … White), type scale (H1 44/52 → 32/40 mobile, etc.), 8 px spacing unit, 1200 px max width, 96/64 px section gaps, 6 px radius.
- **Components:**
  - Header: wordmark, nav, EN | ES, "Request a quote" button; mobile "Menu" button with the quote button kept visible
  - Buttons: primary (red fill, 48 px), secondary (red outline)
  - Promise grid: 5 line icons (sieve, crossed drop, shield, document, phone)
  - Spec table: measure / limit, tabular numbers, note "We can supply to your spec."
  - Process steps: numbered red circles
  - Audience cards: importers / exporters, each with its own quote button
  - CTA band, footer, photo slot (shows a labelled `[photo]` box until real photos arrive)
  - Fixed WhatsApp button, pre-filled message in the page's language
  - Quote form
- **Accessibility:** 2 px focus outline, 44 px touch targets, skip link, underlined body links, fades only and off under reduced motion. The brief's colour pairs already pass WCAG AA.
- **Logo:** start with a text wordmark (Manrope Bold, Hibiscus Red); swap in the designed logo and favicon when ready.

## 4. Quote form

- Fields, required flags, dropdown options and every error message exactly as in the brief, in both languages.
- Validate when the visitor leaves each field; show the error under it; never clear what they typed.
- Phone field with country code; country dropdown puts Mexico and Nigeria first.
- Optional spec file upload, **4 MB** limit (Vercel Functions accept requests up to 4.5 MB), checked in the browser before sending. The error message offers WhatsApp for bigger files. Use "4" wherever the brief says [5] MB.
- Hidden fields record the form's language and the request type for sorting.
- `/api/quote` (Vercel Function):
  - repeats the field checks on the server
  - checks the honeypot and Turnstile token
  - emails sales@ through Resend with the file attached; the subject line carries request type, country and language
  - sends the visitor a short confirmation in their language
- Secrets (Resend API key, Turnstile secret) live in Vercel environment variables, never in the code.
- The page has a normal form post, so it still works with JavaScript off.
- WhatsApp alerts for new requests: optional Zapier or Make step later; the WhatsApp button stays the fast lane.
- Success page with name and reply day; failure message with a WhatsApp fallback.
- Pre-select "A sample" or "A container quote" from the button the visitor clicked (`?want=sample`).

## 5. Build phases

| # | Phase | Output |
|---|---|---|
| 0 | Setup | Astro project, git repo, Vercel project on a preview URL, fonts, tokens, base layout, language routing |
| 1 | Components | Everything in section 3, checked on a test page at 360 px and 1280 px |
| 2 | Pages, English | All six pages with the brief's copy; placeholders visible |
| 3 | Pages, Spanish | Same pages with the brief's Spanish; About translated (marked for native review) |
| 4 | Form and WhatsApp | `/api/quote` function, Resend and Turnstile keys set in Vercel, test submissions reaching email in both languages |
| 5 | PDFs | Profile and spec sheet as print-styled pages, exported to PDF in both languages, dated in the footer |
| 6 | SEO and analytics | Titles, meta, hreflang, sitemap, Open Graph image, alt text in both languages, Plausible goals |
| 7 | QA | Section 6 checks plus a real phone on mobile data |
| 8 | Launch | Domain pointed at Vercel, business email, Resend domain verified (SPF/DKIM records) so quote emails don't land in spam, Search Console, Google Business Profile, LinkedIn page |

Phases 0–4 can be built now with placeholders. Phases 5–8 need the inputs in section 7.

## 6. Guard rails built into the code

The brief's "what to avoid" list, turned into rules the build enforces:

1. **Placeholder check.** Any `[__]`, `[number]`, `[photo]` or other `[...]` in published copy fails the production build. The preview site shows them highlighted.
2. **Track 2 switch.** One setting, `directExport: false`. While off, the site hides:
   - Quality steps 4–5
   - the export document list
   - "Pest-free: fumigated and inspected before it is sealed" (shows "fumigated before delivery" instead, and only if a licensed fumigator treats every load)
   - CIF wording
   - any NAQS or NEPC mention

   Turn it on when the Track 2 checklist is done.
3. **Registrations show only when filled.** RC, NEPC and NAQS numbers render only when a real number is in the company settings file.
4. **No prices and no headline figures.** A build check blocks `$`, "million", "billion", "largest", "leading", "premium", "world-class", "Lagos-based" in page copy.
5. **Images.** WebP, under 200 KB each (checked at build), with width and height set so pages don't jump while loading.

QA checks:
- Lighthouse mobile scores of 90+ on all pages
- keyboard-only walk-through
- screen reader check of the form in both languages
- 404 page and language-switch mapping on every page

## 7. Inputs needed from Valano (by when)

**Before preview sign-off:**
- WhatsApp Business number, sales email, office hours
- Reply time (the brief's [24] hours)
- Standard spec limits: moisture, foreign matter, broken calyces, ash
- Season start month, payment terms

**Before launch:**
- Domain (check valanoagro.com)
- Accounts in Valano's name: Vercel, GitHub, Resend, Cloudflare (for Turnstile), Plausible
- CAC RC number, registered address
- Logo files
- 15–20 photos from the shot list
- Native Mexican Spanish review of every Spanish line
- Privacy notice text (lawyer check under NDPA 2023)
- About-page buyer sentence (after the first buyer conversations)

**Track 2, later:** NEPC number, NAQS registration, fumigator name, lab name, CIF terms.

