import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { buildLlmsFullTxt, buildLlmsTxt, buildManifest, buildRobots, buildSitemap } from '../../src/content/discovery';
import { LOCALES, en, pt } from '../../src/content/locales';
import { stripTags } from '../../src/content/render';

describe('sitemap.xml', () => {
  const xml = buildSitemap(LOCALES, '2026-12-02');
  const doc = new JSDOM(xml, { contentType: 'text/xml' }).window.document;

  it('is well-formed XML', () => {
    expect(doc.querySelector('parsererror')).toBeNull();
  });

  it('lists every locale with hreflang alternates', () => {
    const locs = [...doc.getElementsByTagName('loc')].map((l) => l.textContent);
    expect(locs).toEqual(['https://mandacaru.app/', 'https://mandacaru.app/pt/']);
    expect(doc.getElementsByTagName('xhtml:link')).toHaveLength(LOCALES.length * (LOCALES.length + 1));
    expect(xml).toContain('<lastmod>2026-12-02</lastmod>');
  });
});

describe('robots.txt', () => {
  it('allows crawling and points to the sitemap', () => {
    const robots = buildRobots();
    expect(robots).toMatch(/User-agent: \*\nAllow: \//);
    expect(robots).toContain('Sitemap: https://mandacaru.app/sitemap.xml');
  });
});

describe('llms.txt', () => {
  const txt = buildLlmsTxt(en, pt, 'v0.17.0');

  it('follows the llmstxt.org structure', () => {
    const lines = txt.split('\n');
    expect(lines[0]).toBe('# Mandacaru');
    expect(lines.find((l) => l.startsWith('> '))).toBeTruthy();
    expect(txt).toMatch(/^## /m);
    expect(txt).toMatch(/^## Optional$/m);
  });

  it('uses markdown links with absolute URLs', () => {
    const links = [...txt.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) expect(link).toMatch(/^https:\/\//);
  });

  it('mentions syncing with Pubky', () => {
    expect(txt).toContain('Sync with Pubky');
  });

  it('mentions the version and both language versions', () => {
    expect(txt).toContain('v0.17.0');
    expect(txt).toContain('https://mandacaru.app/pt/');
  });
});

describe('llms-full.txt', () => {
  const full = buildLlmsFullTxt(LOCALES, 'v0.17.0');

  it('describes syncing with Pubky in both languages', () => {
    for (const locale of LOCALES) {
      expect(full).toContain(`## ${locale.pubky.title}`);
      for (const point of locale.pubky.points) expect(full).toContain(`- ${point}`);
    }
  });

  it('contains every FAQ in both languages, without HTML', () => {
    for (const locale of LOCALES) {
      for (const item of locale.faq.items) {
        expect(full).toContain(item.q);
        expect(full).toContain(stripTags(item.a));
      }
    }
    expect(full).not.toMatch(/<(code|strong|em)>/);
  });
});

describe('site.webmanifest', () => {
  it('is valid JSON with installable icons', () => {
    const manifest = JSON.parse(buildManifest(en));
    expect(manifest.name).toBe('Mandacaru');
    expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512']),
    );
  });
});
