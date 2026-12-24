import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../src/content/locales';
import { esc, jsonLd, relativeHref, renderPage, stripTags, structuredData } from '../../src/content/render';
import { SITE, obtainiumUrl } from '../../src/content/site';

const pages = LOCALES.map((locale) => ({
  locale,
  doc: new JSDOM(renderPage(locale, { locales: LOCALES, version: 'v0.17.0' })).window.document,
}));

describe('helpers', () => {
  it('escapes HTML special characters', () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });

  it('strips tags', () => {
    expect(stripTags('Use <code>assumeutxo</code> <strong>now</strong>')).toBe('Use assumeutxo now');
  });

  it('builds relative hrefs between locale roots', () => {
    expect(relativeHref('/', '/pt/')).toBe('./pt/');
    expect(relativeHref('/pt/', '/')).toBe('../');
    expect(relativeHref('/pt/', '/es/')).toBe('../es/');
  });

  it('JSON-LD cannot break out of its script tag', () => {
    expect(jsonLd({ a: '</script><script>alert(1)</script>' })).not.toContain('</script>');
  });

  it('Obtainium link wraps an encoded deep link', () => {
    const url = new URL(obtainiumUrl());
    const deep = url.searchParams.get('r') ?? '';
    expect(deep.startsWith('obtainium://app/')).toBe(true);
    const app = JSON.parse(decodeURIComponent(deep.replace('obtainium://app/', '')));
    expect(app).toMatchObject({ id: SITE.packageId, url: SITE.repo });
  });
});

describe.each(pages)('rendered page ($locale.lang)', ({ locale, doc }) => {
  it('declares the document language', () => {
    expect(doc.documentElement.lang).toBe(locale.lang);
  });

  it('has a title, description and canonical URL', () => {
    expect(doc.title).toBe(locale.meta.title);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(locale.meta.description);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      new URL(locale.path, SITE.origin).href,
    );
  });

  it('lists hreflang alternates for every locale plus x-default', () => {
    const langs = [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => l.getAttribute('hreflang'));
    expect(langs.sort()).toEqual([...LOCALES.map((l) => l.lang), 'x-default'].sort());
  });

  it('has Open Graph and Twitter cards with absolute image URLs', () => {
    for (const sel of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      expect(doc.querySelector(sel)?.getAttribute('content')).toMatch(/^https:\/\//);
    }
    expect(doc.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe(locale.ogLocale);
  });

  it('has exactly one h1 and no skipped heading levels', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    const levels = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
    levels.reduce((prev, level) => {
      expect(level - prev).toBeLessThanOrEqual(1);
      return level;
    });
  });

  it('gives every image alt text and intrinsic dimensions', () => {
    for (const img of doc.querySelectorAll('img')) {
      expect(img.getAttribute('alt')?.length).toBeGreaterThan(10);
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
    }
  });

  it('has unique ids and in-page links that resolve', () => {
    const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      expect(doc.getElementById(a.getAttribute('href')!.slice(1)), a.outerHTML).not.toBeNull();
    }
  });

  it('only links to https URLs or relative paths', () => {
    for (const a of doc.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href')!;
      expect(href.startsWith('http:'), href).toBe(false);
    }
  });

  it('ARIA references point at existing elements', () => {
    for (const el of doc.querySelectorAll('[aria-labelledby],[aria-controls],[aria-describedby]')) {
      for (const attr of ['aria-labelledby', 'aria-controls', 'aria-describedby']) {
        const ref = el.getAttribute(attr);
        if (ref) expect(doc.getElementById(ref), `${attr}=${ref}`).not.toBeNull();
      }
    }
  });

  it('buttons have accessible names', () => {
    for (const btn of doc.querySelectorAll('button')) {
      const name = btn.textContent?.trim() || btn.getAttribute('aria-label');
      expect(name, btn.outerHTML).toBeTruthy();
    }
  });

  it('includes a language switcher to the other locale', () => {
    const other = LOCALES.find((l) => l.lang !== locale.lang)!;
    const link = doc.querySelector(`.lang-switch[hreflang="${other.lang}"]`);
    expect(link?.getAttribute('href')).toBe(relativeHref(locale.path, other.path));
    expect(link?.getAttribute('lang')).toBe(other.lang);
  });

  it('shows the Pubky screenshots without tying them to the theme switch', () => {
    const imgs = [...doc.querySelectorAll('#pubky img')];
    expect(imgs.map((i) => i.getAttribute('src'))).toEqual([
      '/screenshots/pubky_signed_out_360.webp',
      '/screenshots/pubky_signed_in_360.webp',
    ]);
    for (const img of imgs) expect(img.hasAttribute('data-screen')).toBe(false);
  });

  it('shows the release version', () => {
    expect(doc.querySelector('.release-pill')?.textContent).toContain('v0.17.0');
  });

  it('embeds valid JSON-LD for the app, FAQ and website', () => {
    const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent ?? ''),
    );
    expect(blocks.map((b) => b['@type'])).toEqual(['MobileApplication', 'FAQPage', 'WebSite']);
    const [app, faq] = blocks;
    expect(app.softwareVersion).toBe('0.17.0');
    expect(app.operatingSystem).toContain('Android');
    expect(app.offers.price).toBe('0');
    expect(faq.mainEntity).toHaveLength(locale.faq.items.length);
    expect(JSON.stringify(faq)).not.toMatch(/<\w+>/);
  });

  it('pre-renders all FAQ questions as native disclosure widgets', () => {
    expect(doc.querySelectorAll('details.faq__item summary')).toHaveLength(locale.faq.items.length);
  });

  it('keeps final stat values in the HTML for no-JS and screen readers', () => {
    const hidden = [...doc.querySelectorAll('.stat .visually-hidden')].map((s) => s.textContent);
    expect(hidden).toEqual(locale.stats.map((s) => `${s.prefix ?? ''}${s.value}${s.suffix ?? ''}`));
  });

  it('restricts scripts with a Content-Security-Policy', () => {
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ?? '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
  });
});

describe('structuredData', () => {
  it('omits softwareVersion when the version is unknown', () => {
    const [app] = structuredData(LOCALES[0]!, { locales: LOCALES }) as Record<string, unknown>[];
    expect(app).not.toHaveProperty('softwareVersion');
  });

  it('omits the release pill when the version is unknown', () => {
    const html = renderPage(LOCALES[0]!, { locales: LOCALES });
    expect(html).not.toContain('release-pill');
  });

  it('refuses to render with a single locale', () => {
    expect(() => renderPage(LOCALES[0]!, { locales: [LOCALES[0]!] })).toThrow();
  });
});
