import { en, type Copy } from './en';
import { es } from './es';
import type { Lang } from './routes';

export const copy: Record<Lang, Copy> = { en, es };
export const t = (lang: Lang) => copy[lang];

/** Replace {name} tokens. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));

export * from './routes';
export type { Copy };
