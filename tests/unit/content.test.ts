import { describe, expect, it } from 'vitest';
import { ICON_NAMES } from '../../src/content/icons';
import { LOCALES, en, pt } from '../../src/content/locales';

/** Structural signature: same keys and same array lengths, values ignored. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, shape((value as Record<string, unknown>)[k])]),
    );
  }
  return typeof value;
}

function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}

describe('locale content', () => {
  it('EN and PT have identical structure', () => {
    expect(shape(pt)).toEqual(shape(en));
  });

  it.each(LOCALES)('$lang has no empty strings', (locale) => {
    const empty = strings(locale).filter(([, v]) => v.trim() === '');
    expect(empty).toEqual([]);
  });

  it.each(LOCALES)('$lang SEO title and description fit search snippets', (locale) => {
    expect(locale.meta.title.length).toBeLessThanOrEqual(70);
    expect(locale.meta.description.length).toBeGreaterThanOrEqual(110);
    expect(locale.meta.description.length).toBeLessThanOrEqual(240);
  });

  it.each(LOCALES)('$lang features use known icons', (locale) => {
    for (const f of locale.features.items) expect(ICON_NAMES).toContain(f.icon);
  });

  it('PT is actually translated (not copied from EN)', () => {
    const enStrings = new Map(strings(en));
    const same = strings(pt).filter(([k, v]) => enStrings.get(k) === v && v.length > 20);
    expect(same).toEqual([]);
  });

  it('locales have distinct paths and languages', () => {
    expect(new Set(LOCALES.map((l) => l.path)).size).toBe(LOCALES.length);
    expect(new Set(LOCALES.map((l) => l.lang)).size).toBe(LOCALES.length);
  });

  it('screenshot keys match between locales', () => {
    expect(pt.screens.items.map((s) => s.key)).toEqual(en.screens.items.map((s) => s.key));
  });
});
