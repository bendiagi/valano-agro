/** Shared rules for the quote form: used by the browser script and the /api/quote function. */

export const FIELD_LIMITS = {
  name: 200,
  company: 200,
  country: 2,
  phone: 30,
  email: 254,
  quantity: 12,
  destination: 200,
  notes: 5000,
} as const;

export const WANT_VALUES = ['sample', 'container', 'truckload', 'inquiry', 'partnership'] as const;

export const FILE_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'jpg', 'jpeg', 'png', 'webp', 'heic'] as const;
export const FILE_ACCEPT = FILE_TYPES.map((e) => `.${e}`).join(',');

export const patterns = {
  // Starts with + and a country code; allows spaces, dots, dashes and brackets.
  phone: /^\+\d[\d\s().-]{6,30}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  quantity: /^\d{1,6}([.,]\d{1,3})?$/,
};

/**
 * Joins the dial code from the country-code picker with the number the visitor typed.
 * A number that already starts with + is kept as typed (pasted international numbers).
 * The national trunk 0 is dropped (Nigeria 0708… → +234 708…), except in Italy and
 * its neighbours, where the 0 is part of the number.
 */
export function joinPhone(dial: string, iso: string, local: string): string {
  const n = local.trim().replace(/\s+/g, ' ');
  if (!n) return '';
  if (n.startsWith('+')) return n;
  if (n.startsWith('00')) return `+${n.slice(2)}`;
  if (!dial) return '';
  const keepZero = ['IT', 'SM', 'VA'].includes(iso);
  return `+${dial} ${keepZero ? n : n.replace(/^0+/, '')}`;
}

export type FieldName = 'name' | 'company' | 'country' | 'phone' | 'email' | 'want' | 'quantity' | 'file';

export interface FileInfo {
  name: string;
  size: number;
}

/** Returns the error key for a field, or null when valid. */
export function checkField(field: FieldName, value: string, opts: { limitMb: number; file?: FileInfo | null }): string | null {
  const v = value.trim();
  switch (field) {
    case 'name':
    case 'company':
    case 'country':
      return v ? null : field;
    case 'phone':
      return patterns.phone.test(v) ? null : 'phone';
    case 'email':
      return patterns.email.test(v) ? null : 'email';
    case 'want':
      return (WANT_VALUES as readonly string[]).includes(v) ? null : 'want';
    case 'quantity':
      return !v || patterns.quantity.test(v) ? null : 'quantity';
    case 'file': {
      const f = opts.file;
      if (!f || !f.size) return null;
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      if (!(FILE_TYPES as readonly string[]).includes(ext)) return 'fileType';
      return f.size <= opts.limitMb * 1024 * 1024 ? null : 'fileSize';
    }
  }
}
