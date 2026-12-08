/** Production origin, for canonical URLs and structured data. */
export const SITE = 'https://www.cellove.com.my';

/** Google Analytics 4 measurement ID ("G-XXXXXXXXXX"). Empty means analytics
 *  and the consent banner are switched off entirely. When set, nothing loads
 *  from Google until the visitor opts in (see components/Consent.astro), as
 *  the Cookie Policy promises. */
export const GA4_ID = '';

/** Google Search Console HTML-tag verification token: the `content` value of
 *  the meta tag GSC offers. Not needed if the domain is verified by DNS. */
export const GSC_VERIFICATION = '';

/** Single source of truth for the conversation entry point.
 *  The brief (section 25) requires the pre-filled message to open on
 *  understanding rather than on price. */
export const WHATSAPP_NUMBER = '601145331349';
export const WHATSAPP_MESSAGE =
  'Hi Cellove, I would like to learn more about your approach to cellular wellness.';
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

/** The same opening line in Simplified Chinese, for pages under /zh/. */
export const WHATSAPP_MESSAGE_ZH = '您好 Cellove，我想进一步了解你们的细胞健康理念。';

/** WhatsApp link with the pre-filled message in the page's language. */
export function whatsappHref(lang: 'en' | 'zh' = 'en'): string {
  const msg = lang === 'zh' ? WHATSAPP_MESSAGE_ZH : WHATSAPP_MESSAGE;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
