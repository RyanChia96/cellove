import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';

export type Post = CollectionEntry<'journal'>;

/**
 * English posts sit in src/content/journal, Chinese translations in
 * src/content/journal/zh under the SAME filename, so the two share a slug and
 * the language switcher can move between them.
 */
export function postLang(post: Post): Lang {
  return post.id.startsWith('zh/') ? 'zh' : 'en';
}

/** URL slug without the language folder. */
export function postSlug(post: Post): string {
  return post.id.replace(/^zh\//, '');
}

/** Published posts in one language, newest first. */
export async function getPosts(lang: Lang = 'en'): Promise<Post[]> {
  const posts = await getCollection('journal', (p) => !p.data.draft && postLang(p) === lang);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/**
 * Read time from the actual text, never typed in by hand: 200 words a minute
 * for English, and for Chinese about 400 characters a minute, counting hanzi
 * (Chinese has no spaces, so a word count would call every post "1 min").
 */
export function readTime(post: Post): string {
  const body = post.body ?? '';
  if (postLang(post) === 'zh') {
    const chars = (body.match(/[㐀-鿿]/g) ?? []).length;
    return `阅读约 ${Math.max(1, Math.round(chars / 400))} 分钟`;
  }
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export function formatDate(d: Date, lang: Lang = 'en'): string {
  return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-MY', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Cards for the index and the homepage teaser: real posts first, then the
 *  placeholder cards to fill the row until there are three real posts.
 *  Placeholders link to the Journal index, never to a URL that would 404. */
export type Card = { k: string; d: string; meta: string; img: string; href: string; alt: string };

const PLACEHOLDERS: Card[] = [];

export async function getCards(limit = Infinity, lang: Lang = 'en'): Promise<{ cards: Card[]; count: number }> {
  const posts = await getPosts(lang);
  const prefix = lang === 'zh' ? '/zh' : '';
  const real: Card[] = posts.map((p) => ({
    k: p.data.title.replace(/[.。]$/, ''),
    d: p.data.description,
    // Non-breaking spaces, so a narrow card never splits "5" from "min read".
    meta: `${formatDate(p.data.date, lang)} · ${readTime(p).replace(/ /g, '\u00a0')}`,
    img: p.data.image,
    href: `${prefix}/journal/${postSlug(p)}`,
    alt: p.data.imageAlt,
  }));
  return { cards: [...real, ...PLACEHOLDERS].slice(0, limit), count: posts.length };
}
