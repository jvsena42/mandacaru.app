export const LANG_KEY = 'mandacaru:lang';
export const BANNER_KEY = 'mandacaru:lang-banner-dismissed';

/** Primary subtag, lower-cased: "pt-BR" → "pt". */
export const baseLang = (tag: string): string => tag.toLowerCase().split('-')[0] ?? '';

/**
 * Whether to suggest the other locale. We never auto-redirect (bad for SEO and
 * for people who chose a language on purpose); we only offer a banner when the
 * browser's preferred language matches the other page and the visitor hasn't
 * already picked or dismissed.
 */
export function shouldSuggest(opts: {
  pageLang: string;
  otherLang: string;
  preferred: readonly string[];
  stored: string | null;
  dismissed: boolean;
}): boolean {
  if (opts.dismissed) return false;
  if (opts.stored)
    return baseLang(opts.stored) === baseLang(opts.otherLang) && baseLang(opts.stored) !== baseLang(opts.pageLang);
  const first = opts.preferred[0];
  if (!first) return false;
  return baseLang(first) === baseLang(opts.otherLang) && baseLang(first) !== baseLang(opts.pageLang);
}

export function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode) — preference just isn't remembered */
  }
}

export function initLanguage(doc: Document = document): void {
  const pageLang = doc.documentElement.lang;
  doc.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]').forEach((a) => {
    a.addEventListener('click', () => safeSet(LANG_KEY, a.dataset.langSwitch ?? ''));
  });

  const banner = doc.querySelector<HTMLElement>('[data-lang-banner]');
  if (!banner) return;
  const otherLang = banner.getAttribute('lang') ?? '';
  const show = shouldSuggest({
    pageLang,
    otherLang,
    preferred: navigator.languages?.length ? navigator.languages : [navigator.language],
    stored: safeGet(LANG_KEY),
    dismissed: safeGet(BANNER_KEY) === '1',
  });
  if (!show) return;
  banner.hidden = false;
  requestAnimationFrame(() => banner.classList.add('is-open'));
  banner.querySelector('[data-lang-dismiss]')?.addEventListener('click', () => {
    safeSet(BANNER_KEY, '1');
    safeSet(LANG_KEY, pageLang);
    banner.classList.remove('is-open');
    banner.hidden = true;
  });
}
