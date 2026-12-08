/**
 * Two languages: English at the root, Simplified Chinese under /zh/.
 *
 * Copy lives next to the markup that uses it: each component keeps an
 * `{ en, zh }` object and picks one with `getLang(Astro.url)`. This file only
 * holds what every component needs: which language a URL is in, and how to
 * build a link that stays in that language.
 *
 * The legal pages (privacy, terms, cookies) are English only until the English
 * drafts are signed off. Chinese pages link to the English versions, and the
 * language switcher on a legal page has nowhere to go but the Chinese homepage.
 *
 * MEDICAL AND LEGAL REVIEW REQUIRED for the Chinese copy, as for the English:
 * a translation is a separate advertisement under Malaysian rules, and it needs
 * a native speaker's read as well as the medical reviewer's sign-off.
 */
export const LANGS = ['en', 'zh'] as const;
export type Lang = (typeof LANGS)[number];

/** BCP 47 tags for <html lang>, hreflang and schema.org inLanguage. */
export const HTML_LANG: Record<Lang, string> = { en: 'en-MY', zh: 'zh-Hans-MY' };
export const OG_LOCALE: Record<Lang, string> = { en: 'en_MY', zh: 'zh_CN' };

/** Routes that exist in English only. */
const EN_ONLY = ['/privacy', '/terms', '/cookies'];

export function getLang(url: URL): Lang {
  return /^\/zh(\/|$)/.test(url.pathname) ? 'zh' : 'en';
}

/** Strip the language prefix and trailing slash: "/zh/about/" -> "/about". */
export function basePath(url: URL): string {
  const p = url.pathname.replace(/^\/zh(?=\/|$)/, '').replace(/\/+$/, '');
  return p || '/';
}

/**
 * Localise an internal link. Anchors, external URLs and English-only routes
 * pass through untouched. "/#why-us" becomes "/zh#why-us", not "/zh/#why-us",
 * to match the slashless canonical URLs.
 */
export function href(lang: Lang, to: string): string {
  if (lang === 'en' || !to.startsWith('/') || to.startsWith('//')) return to;
  const [path, hash = ''] = to.split('#');
  if (EN_ONLY.includes(path)) return to;
  if (path.startsWith('/media/')) return to;
  const local = path === '/' || path === '' ? '/zh' : `/zh${path}`;
  return hash ? `${local}#${hash}` : local;
}

/** Whether this page has a counterpart in the other language. */
export function hasTwin(url: URL): boolean {
  return !EN_ONLY.includes(basePath(url));
}

/** The same page in the given language, or that language's homepage. */
export function twinPath(url: URL, lang: Lang): string {
  const base = basePath(url);
  if (!hasTwin(url)) return lang === 'en' ? '/' : '/zh';
  return href(lang, base);
}
