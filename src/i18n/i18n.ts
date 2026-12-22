import type { Lang } from './translations';

type Dict = Record<string, string>;

// Each language is its own chunk, fetched only when a visitor picks it. There
// is no Korean file here: the server HTML is already Korean, and switching back
// restores what the page had before (see `originals` below).
const loaders: Record<Exclude<Lang, 'ko'>, () => Promise<{ default: Dict }>> = {
  en: () => import('./locales/en'),
  jp: () => import('./locales/jp'),
};
const dicts: Partial<Record<Lang, Dict>> = {};

async function loadDict(lang: Lang): Promise<Dict | null> {
  if (lang === 'ko') return null;
  return (dicts[lang] ??= (await loaders[lang]()).default);
}

const STORAGE_KEY = 'pickypic-lang';
const GEO_STORAGE_KEY = 'pickypic-geo';
const EN_BANNER_KEY = 'pickypic-en-banner-dismissed';
const VALID_LANGS: Lang[] = ['ko', 'en', 'jp'];
const WHITELISTED_IPS = ['221.138.56.243'];
let isOverseas: boolean | null = null;

// Only these markets get sent to the /en/ route when EN is pressed. Everywhere
// else — Korea included — EN keeps doing the in-page text swap it always did:
// a Korean visitor pressing EN wants this page in English, not a different site
// written for overseas equipment buyers.
const EN_ROUTE_MARKETS = ['US', 'CA'];
let enRouteMarket = false;

export function getCurrentLang(): Lang {
  if (typeof window === 'undefined') return 'ko';
  const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
  if (stored && VALID_LANGS.includes(stored)) return stored;
  return 'ko';
}

export async function setLang(lang: Lang): Promise<void> {
  localStorage.setItem(STORAGE_KEY, lang);
  updateLangSelector(lang);
  updateShopVisibility(lang);
  document.documentElement.lang = lang === 'jp' ? 'ja' : lang;
  await applyTranslations(lang);
  document.dispatchEvent(new CustomEvent('langChanged', { detail: lang }));
}

// What each element showed before its first translation: the Korean that the
// server rendered. Korean is shown by putting these back, and so is any key
// the chosen language lacks.
const originals = {
  html: new WeakMap<Element, string>(),
  placeholder: new WeakMap<Element, string>(),
  aria: new WeakMap<Element, string | null>(),
};

function swap<V>(
  map: WeakMap<Element, V>,
  el: Element,
  current: V,
  translated: string | undefined,
  show: (v: string) => void,
  restore: (v: V) => void,
): void {
  if (translated) {
    if (!map.has(el)) map.set(el, current);
    show(translated);
  } else if (map.has(el)) {
    restore(map.get(el) as V);
  }
}

let applySeq = 0;

export async function applyTranslations(lang: Lang = getCurrentLang()): Promise<void> {
  const seq = ++applySeq;
  const dict = await loadDict(lang);
  if (seq !== applySeq) return; // a later language pick won the race
  const pick = (el: Element, attr: string) => dict?.[el.getAttribute(attr) ?? ''];

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    swap(
      originals.html, el, el.innerHTML, pick(el, 'data-i18n'),
      (v) => {
        if (v.includes('<br')) el.innerHTML = v;
        else el.textContent = v;
      },
      (v) => { el.innerHTML = v; },
    );
  });

  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
    const write = (v: string) => { el.placeholder = v; };
    swap(originals.placeholder, el, el.placeholder, pick(el, 'data-i18n-placeholder'), write, write);
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    swap(
      originals.aria, el, el.getAttribute('aria-label'), pick(el, 'data-i18n-aria'),
      (v) => el.setAttribute('aria-label', v),
      (v) => (v === null ? el.removeAttribute('aria-label') : el.setAttribute('aria-label', v)),
    );
  });
}

function updateLangSelector(lang: Lang): void {
  // .lang-en-link is the EN anchor: a real link for crawlers, but it still has
  // to show as the active language when the in-page swap put us in English.
  document.querySelectorAll<HTMLElement>('.lang-btn, .lang-en-link').forEach((btn) => {
    const btnLang = btn.getAttribute('data-lang');
    if (btnLang === lang) {
      btn.classList.add('text-black', 'font-bold');
      btn.classList.remove('text-gray-400', 'font-normal');
    } else {
      btn.classList.remove('text-black', 'font-bold');
      btn.classList.add('text-gray-400', 'font-normal');
    }
  });
}

// SHOP shows whenever the in-page language is EN, wherever the visitor is.
// The /en/ landing pages keep their own menu, so it stays hidden there.
function updateShopVisibility(lang?: Lang): void {
  const show = (lang ?? getCurrentLang()) === 'en' && !window.location.pathname.startsWith('/en');
  document.querySelectorAll<HTMLElement>('.shop-nav-item').forEach((el) => {
    el.classList.toggle('hidden', !show);
  });
}

async function detectGeoLocation(): Promise<void> {
  // Check cached result first (valid for 1 hour)
  try {
    const cached = localStorage.getItem(GEO_STORAGE_KEY);
    if (cached) {
      const { country, ip, timestamp } = JSON.parse(cached);
      const ONE_HOUR = 60 * 60 * 1000;
      if (Date.now() - timestamp < ONE_HOUR && ip) {
        isOverseas = country !== 'KR' || WHITELISTED_IPS.includes(ip);
        enRouteMarket = EN_ROUTE_MARKETS.includes(country);
        updateShopVisibility();
        updateEnglishBanner();
        return;
      }
    }
  } catch {
    // ignore parse errors
  }

  try {
    const response = await fetch('https://api.country.is/');
    if (!response.ok) throw new Error('Geo API failed');
    const data = await response.json();
    const country = data.country || 'KR';
    const ip = data.ip || '';
    isOverseas = country !== 'KR' || WHITELISTED_IPS.includes(ip);
    enRouteMarket = EN_ROUTE_MARKETS.includes(country);
    localStorage.setItem(GEO_STORAGE_KEY, JSON.stringify({ country, ip, timestamp: Date.now() }));
  } catch {
    // On error, default to hiding SHOP (assume Korea)
    isOverseas = false;
    enRouteMarket = false;
  }
  updateShopVisibility();
  updateEnglishBanner();
}

// Suggest the English page to overseas visitors — never redirect them.
// Googlebot crawls from US IPs, so auto-switching on geo would serve English
// at Korean URLs and cost us the Korean rankings we already have.
function updateEnglishBanner(): void {
  if (!isOverseas) return;
  if (localStorage.getItem(EN_BANNER_KEY)) return;

  const banner = document.getElementById('en-suggest-banner');
  if (!banner) return;
  banner.classList.remove('hidden');
  // Lifts the floating buttons clear of the bar (see FloatingContactButton).
  document.body.classList.add('has-en-banner');

  banner.querySelector('.en-banner-close')?.addEventListener('click', (e) => {
    e.preventDefault();
    banner.classList.add('hidden');
    document.body.classList.remove('has-en-banner');
    localStorage.setItem(EN_BANNER_KEY, '1');
  });
}

/**
 * The EN control ships as a real <a href="/en"> so crawlers can follow it and
 * so the page works without JS. For visitors outside the English-route markets
 * we cancel that navigation and do the in-page text swap instead — /en/ is
 * written for overseas equipment buyers and would only confuse someone in Korea
 * who pressed EN while reading about rentals.
 *
 * Geo resolves asynchronously; until it does, enRouteMarket is false and the
 * swap wins. That is the safe default here, since US and Canadian traffic
 * arrives on /en/ directly from ads and search rather than via this button.
 */
function wireEnglishSwitch(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-en-switch]').forEach((a) => {
    if (a.dataset.enWired) return;
    a.dataset.enWired = '1';
    a.addEventListener('click', (e) => {
      if (enRouteMarket) return; // let the browser follow the link to /en/
      e.preventDefault();
      void setLang('en');
    });
  });
}

// Auto-initialize
function init() {
  // /en/ routes are served as English HTML, but the shared chrome (Navbar,
  // Footer, contact button) is still data-i18n driven and ships with Korean
  // fallback text. So force 'en' instead of reading localStorage — a stored
  // 'ko' would actively overwrite the English page, and skipping the pass
  // entirely would leave the chrome in Korean. No geo banner, no storage write.
  if (window.location.pathname.startsWith('/en')) {
    void applyTranslations('en');
    updateShopVisibility();
    return;
  }

  wireEnglishSwitch();

  const lang = getCurrentLang();
  document.documentElement.lang = lang === 'jp' ? 'ja' : lang;
  updateLangSelector(lang);
  updateShopVisibility(lang);
  detectGeoLocation();
  // Reveal the page once the translation is in (hides a flash of Korean text).
  // A failed chunk load still reveals it: Korean beats a blank page.
  applyTranslations(lang).finally(() => {
    document.documentElement.style.visibility = '';
  });
}

// Use event delegation for language buttons (works regardless of timing)
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('.lang-btn');
  if (!btn) return;
  const newLang = btn.getAttribute('data-lang') as Lang;
  if (newLang && VALID_LANGS.includes(newLang)) {
    void setLang(newLang);
  }
});

// Run immediately if DOM is already ready, otherwise wait
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('astro:after-swap', init);
