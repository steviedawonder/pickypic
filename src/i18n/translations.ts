import ko from './locales/ko';
import en from './locales/en';
import jp from './locales/jp';

export type Lang = 'ko' | 'en' | 'jp';

// Build-time view of all three languages (serverT, skincode). The browser
// script (i18n.ts) loads one language file at a time instead of this module.
export const translations: Record<Lang, Record<string, string>> = { ko, en, jp };

export function t(key: string, lang: Lang = 'ko'): string {
  return translations[lang]?.[key] ?? translations['ko'][key] ?? key;
}
