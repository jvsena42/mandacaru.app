// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { LOCALES, en, pt } from '../../src/content/locales';
import { renderPage } from '../../src/content/render';
import { BANNER_KEY, LANG_KEY, initLanguage } from '../../src/lib/lang';
import { initNav } from '../../src/lib/nav';
import { initReveal } from '../../src/lib/reveal';
import { initScreens } from '../../src/lib/screens';

function load(locale = en): void {
  const html = renderPage(locale, { locales: LOCALES });
  const body = /<body>([\s\S]*)<\/body>/.exec(html)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
  document.documentElement.lang = locale.lang;
  document.body.innerHTML = body;
}

function setLanguages(langs: string[]): void {
  Object.defineProperty(window.navigator, 'languages', { value: langs, configurable: true });
}

beforeEach(() => {
  localStorage.clear();
  window.matchMedia = ((q: string) => ({ matches: false, media: q })) as unknown as typeof window.matchMedia;
});

describe('mobile navigation', () => {
  it('toggles aria-expanded and label, and closes on Escape', () => {
    load();
    initNav();
    const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')!;
    const label = document.querySelector('[data-menu-label]')!;
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(label.textContent).toBe(en.nav.menuClose);
    expect(document.querySelector('[data-nav]')!.classList.contains('is-open')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('closes when a link is chosen', () => {
    load();
    initNav();
    const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')!;
    toggle.click();
    document.querySelector<HTMLAnchorElement>('.site-nav__link')!.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('screenshot theme switch', () => {
  it('updates aria-pressed and swaps images', () => {
    load();
    initScreens();
    const light = document.querySelector<HTMLButtonElement>('[data-theme-value="light"]')!;
    light.click();
    expect(light.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('[data-theme-value="dark"]')!.getAttribute('aria-pressed')).toBe('false');
    for (const img of document.querySelectorAll<HTMLImageElement>('[data-screen]')) {
      expect(img.getAttribute('src')).toContain('_light_');
      expect(img.getAttribute('srcset')).not.toContain('_dark_');
    }
  });
});

describe('language banner', () => {
  it('appears for Portuguese browsers on the English page and can be dismissed', () => {
    setLanguages(['pt-BR', 'en']);
    load(en);
    initLanguage();
    const banner = document.querySelector<HTMLElement>('[data-lang-banner]')!;
    expect(banner.hidden).toBe(false);
    document.querySelector<HTMLButtonElement>('[data-lang-dismiss]')!.click();
    expect(banner.hidden).toBe(true);
    expect(localStorage.getItem(BANNER_KEY)).toBe('1');
    expect(localStorage.getItem(LANG_KEY)).toBe('en');
  });

  it('stays hidden when the browser matches the page', () => {
    setLanguages(['pt-BR']);
    load(pt);
    initLanguage();
    expect(document.querySelector<HTMLElement>('[data-lang-banner]')!.hidden).toBe(true);
  });

  it('remembers an explicit switch', () => {
    setLanguages(['en']);
    load(en);
    initLanguage();
    document
      .querySelector<HTMLAnchorElement>('.lang-switch')!
      .dispatchEvent(new MouseEvent('click', { cancelable: true }));
    expect(localStorage.getItem(LANG_KEY)).toBe('pt-BR');
  });
});

describe('reveal', () => {
  it('shows everything immediately without IntersectionObserver', () => {
    load();
    initReveal();
    const els = document.querySelectorAll('[data-reveal]');
    expect(els.length).toBeGreaterThan(10);
    for (const el of els) expect(el.classList.contains('is-visible')).toBe(true);
  });
});
