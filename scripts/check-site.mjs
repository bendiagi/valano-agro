#!/usr/bin/env node
/**
 * Guard rails from the brief's "what to avoid" list, run after every build.
 *
 * Errors (always fail the build):
 *   - banned words and headline numbers ("$", "million", "leading", "premium", ...)
 *   - local images over 200 KB
 * Placeholders ([__], [phone], [24] ...):
 *   - preview builds: listed as warnings
 *   - production builds (VERCEL_ENV=production) or STRICT=1: fail the build
 * Warnings: interim stock photos still in use, exclamation marks.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const strict = process.env.STRICT === '1' || process.env.VERCEL_ENV === 'production';
const roots = ['.vercel/output/static', 'dist/client', 'dist'].filter((d) => existsSync(d));
if (!roots.length) {
  console.error('check-site: no build output found. Run astro build first.');
  process.exit(1);
}
const root = roots[0];

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(root);
const pages = files.filter((f) => f.endsWith('.html'));

const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, '’')
    .replace(/\s+/g, ' ');

const banned = [
  [/\$\s?\d|US\$|\bUSD\b/i, 'prices or dollar figures'],
  [/\b(million|billion|millones|mil millones)\b/i, 'headline trade figures'],
  [/\b(leading|largest|number one|world-class|premium|l[íi]der|el mayor)\b/i, 'claims the brief bans'],
  [/\b(solutions|seamless|end-to-end|leverag\w*|synerg\w*)\b/i, 'filler the brief bans'],
  [/\bLagos-based\b/i, '"Lagos-based" (name the sourcing areas instead)'],
  [/\b(SENASICA[- ]approved|approved by SENASICA|NAQS[- ]certified|aprobad[oa] por SENASICA)\b/i, 'registration claims'],
  [/\bzobo leaves\b/i, '"zobo leaves" (it is the calyx)'],
];
// News and articles report public figures and quote other people's claims, so the
// rules for Valano's own sales copy (no dollar figures, no "largest") do not apply there.
const editorial = /^\/(en|es)\/(news|noticias|articles|articulos)\//;
const salesOnly = new Set(['prices or dollar figures', 'headline trade figures', 'claims the brief bans']);
const placeholder = /\[[^\]\n]{1,160}\]/g;

const errors = [];
const warnings = [];
const placeholderHits = new Map();

for (const file of pages) {
  const rel = '/' + relative(root, file).replace(/index\.html$/, '');
  const text = visibleText(readFileSync(file, 'utf8'));
  for (const [re, why] of banned) {
    if (editorial.test(rel) && salesOnly.has(why)) continue;
    const m = text.match(re);
    if (m) errors.push(`${rel}: "${m[0]}" (${why})`);
  }
  const ph = text.match(placeholder) ?? [];
  if (ph.length) placeholderHits.set(rel, [...new Set(ph)]);
  if (/[a-záéíóú]!(\s|$)/i.test(text)) warnings.push(`${rel}: exclamation mark (brief: calm, no exclamation marks)`);
  if (readFileSync(file, 'utf8').includes('data-stock')) warnings.push(`${rel}: interim stock photo (replace with real Valano photos)`);
}

for (const file of files.filter((f) => ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(extname(f).toLowerCase()))) {
  const kb = statSync(file).size / 1024;
  if (kb > 200) errors.push(`${relative(root, file)}: image is ${Math.round(kb)} KB (limit 200 KB)`);
}

const total = [...placeholderHits.values()].reduce((n, list) => n + list.length, 0);
if (total) {
  const lines = [...placeholderHits].map(([page, list]) => `  ${page}\n    ${list.join('\n    ')}`);
  const msg = `${total} placeholder(s) left to fill:\n${lines.join('\n')}`;
  (strict ? errors : warnings).push(msg);
}

const uniq = (list) => [...new Set(list)];
for (const w of uniq(warnings)) console.warn(`⚠ ${w}`);
for (const e of uniq(errors)) console.error(`✖ ${e}`);
console.log(`check-site: ${pages.length} pages checked in ${root} (${strict ? 'strict' : 'preview'} mode)`);
if (errors.length) {
  console.error(`check-site: ${errors.length} problem(s). ${strict ? 'Production builds need every placeholder filled.' : ''}`);
  process.exit(1);
}
