/**
 * Company settings. Edit this file to fill the brief's placeholders.
 *
 * Any value still in [square brackets] is a placeholder: it shows highlighted on
 * preview builds and blocks a production build (see scripts/check-site.mjs).
 */

export const site = {
  name: 'Valano Agro',
  legalName: 'Valano Agro Ltd',

  /**
   * Track 2 switch. Keep false until the NEPC certificate, NAQS registration and
   * fumigation set-up are in place. While false the site hides export steps 4–5,
   * the export document list, FOB/CIF terms and every NAQS/NEPC mention.
   */
  directExport: false,

  /** True only if a licensed fumigator treats every load before delivery. */
  fumigatorEveryLoad: false,

  /** Registrations: leave empty until issued. They only appear once filled. */
  registrations: {
    rcNumber: '',
    nepcNumber: '',
    naqsNumber: '',
  },

  contact: {
    role: { en: 'Sales', es: 'Ventas' },
    /** International format, e.g. +234 800 000 0000 */
    phone: '[phone]',
    /** WhatsApp Business number, international format */
    whatsapp: '[WhatsApp number]',
    email: '[sales email]',
    linkedin: '',
    address: '[registered address]',
  },

  /** Reply promise, in working hours. */
  replyHours: '[24]',

  /** Office hours in Lagos time (WAT, UTC+1). Mexico City is UTC−6, 7 hours behind. */
  officeHours: {
    confirmed: false,
    days: { en: 'Monday to Friday', es: 'lunes a viernes' },
    openLagos: 8,
    closeLagos: 17,
  },

  /** Standard spec limits. Fill each after agreeing limits with buyers and a lab. */
  spec: {
    moistureMax: '[__]',
    foreignMatterMax: '[__]',
    brokenMax: '[__]',
    ashMax: '[__]',
  },

  /** Lab used for salmonella and ash tests (Quality page). */
  labName: '[lab name]',

  /** Upload limit for spec files. Vercel Functions accept requests up to 4.5 MB. */
  uploadLimitMb: 4,
} as const;

export const isSet = (value: string | undefined | null): value is string =>
  Boolean(value && value.trim() && !/\[[^\]]*\]/.test(value));

/** Digits only, for wa.me and tel: links. Empty when the number is still a placeholder. */
export const digits = (value: string) => (isSet(value) ? value.replace(/[^\d]/g, '') : '');
