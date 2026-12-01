import { getCollection, type CollectionEntry } from 'astro:content';
import { routes, type Lang } from '../i18n/routes';

export type Post = CollectionEntry<'posts'>;
export type Kind = Post['data']['kind'];

const isProd = process.env.VERCEL_ENV === 'production';

export const slugOf = (p: Post) => p.id.split('/').pop()!;
export const sectionKey = (kind: Kind) => (kind === 'news' ? 'news' : 'articles') as 'news' | 'articles';
export const postPath = (p: Post) => `${routes[sectionKey(p.data.kind)][p.data.lang]}${slugOf(p)}/`;

const byDate = (a: Post, b: Post) => b.data.date.getTime() - a.data.date.getTime() || (b.data.featured ? 1 : 0) - (a.data.featured ? 1 : 0);

/** Published posts, newest first. Drafts and future-dated posts are hidden on production builds. */
export async function allPosts() {
  const now = Date.now();
  const list = await getCollection('posts', ({ data }) => !isProd || (!data.draft && data.date.getTime() <= now));
  return list.sort(byDate);
}

/**
 * Posts to list on a language's section page: that language's posts, plus English
 * posts that have no translation yet (shown with an "In English" label).
 */
export async function listFor(kind: Kind, lang: Lang) {
  const list = (await allPosts()).filter((p) => p.data.kind === kind);
  if (lang === 'en') return list.filter((p) => p.data.lang === 'en');
  const translated = new Set(list.filter((p) => p.data.lang === lang).map((p) => p.data.translationKey).filter(Boolean));
  return list.filter((p) => p.data.lang === lang || (p.data.lang === 'en' && !translated.has(p.data.translationKey ?? slugOf(p))));
}

/** The same post in other languages (matched by translationKey, or by the English slug). */
export async function translationsOf(post: Post) {
  const key = post.data.translationKey ?? slugOf(post);
  return (await allPosts()).filter((p) => p.id !== post.id && (p.data.translationKey ?? slugOf(p)) === key);
}

export async function relatedTo(post: Post, n = 3) {
  const tags = new Set(post.data.tags);
  const pool = (await allPosts()).filter((p) => p.id !== post.id && p.data.lang === post.data.lang);
  return pool
    .map((p) => ({ p, score: p.data.tags.filter((t) => tags.has(t)).length * 2 + (p.data.kind === post.data.kind ? 1 : 0) }))
    .sort((a, b) => b.score - a.score || byDate(a.p, b.p))
    .slice(0, n)
    .map(({ p }) => p);
}

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));

export const formatDate = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
