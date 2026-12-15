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

/** Topic labels, in the order the Journal filters show them. */
export type Topic = Post['data']['topic'];
export const TOPICS: Record<Topic, Record<Lang, string>> = {
  cellular: { en: 'Cellular health', zh: '细胞健康' },
  regenerative: { en: 'Regenerative science', zh: '再生科学' },
  absorption: { en: 'Absorption', zh: '吸收科学' },
  prevention: { en: 'Prevention & ageing', zh: '预防与老龄化' },
  evidence: { en: 'Reading the evidence', zh: '解读证据' },
};
export const TOPIC_ORDER = Object.keys(TOPICS) as Topic[];

/** A post as the index, the homepage and "Keep reading" show it. */
export type Card = {
  k: string; d: string; meta: string; img: string; href: string; alt: string;
  topic: Topic; topicLabel: string; date: string; iso: string;
};

export function toCard(p: Post, lang: Lang = 'en'): Card {
  const prefix = lang === 'zh' ? '/zh' : '';
  return {
    k: p.data.title.replace(/[.。]$/, ''),
    d: p.data.description,
    meta: readTime(p),
    img: p.data.image,
    href: `${prefix}/journal/${postSlug(p)}`,
    alt: p.data.imageAlt,
    topic: p.data.topic,
    topicLabel: TOPICS[p.data.topic][lang],
    date: formatDate(p.data.date, lang),
    iso: p.data.date.toISOString().slice(0, 10),
  };
}

export async function getCards(limit = Infinity, lang: Lang = 'en'): Promise<{ cards: Card[]; count: number }> {
  const posts = await getPosts(lang);
  return { cards: posts.map((p) => toCard(p, lang)).slice(0, limit), count: posts.length };
}

/** Up to `n` other posts for the end of an article: same topic first, then
 *  the newest of the rest. Never the post itself. */
export async function getRelated(post: Post, n = 3): Promise<Card[]> {
  const lang = postLang(post);
  const others = (await getPosts(lang)).filter((p) => p.id !== post.id);
  const same = others.filter((p) => p.data.topic === post.data.topic);
  const rest = others.filter((p) => p.data.topic !== post.data.topic);
  return [...same, ...rest].slice(0, n).map((p) => toCard(p, lang));
}
