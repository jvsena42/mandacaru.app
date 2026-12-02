import { describe, expect, it, vi } from 'vitest';
import { countValueAt, formatCount } from '../../src/lib/counter';
import { baseLang, shouldSuggest } from '../../src/lib/lang';
import { clamp, easeOutBack, easeOutCubic, lerp, prefersReducedMotion } from '../../src/lib/motion';
import { swapTheme } from '../../src/lib/screens';
import { tiltFor } from '../../src/lib/tilt';
import { normalizeTag, resolveVersion } from '../../scripts/version';

describe('motion', () => {
  it('clamps', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('lerps', () => {
    expect(lerp(0, 10, 0.25)).toBe(2.5);
  });

  it('easings start at 0 and end at 1', () => {
    for (const ease of [easeOutCubic, (t: number) => easeOutBack(t)]) {
      expect(ease(0)).toBeCloseTo(0);
      expect(ease(1)).toBeCloseTo(1);
    }
  });

  it('easeOutBack overshoots before settling', () => {
    const peak = Math.max(...Array.from({ length: 100 }, (_, i) => easeOutBack(i / 100)));
    expect(peak).toBeGreaterThan(1);
  });

  it('reads prefers-reduced-motion', () => {
    expect(prefersReducedMotion({ matchMedia: () => ({ matches: true }) as MediaQueryList })).toBe(true);
    expect(prefersReducedMotion({ matchMedia: () => ({ matches: false }) as MediaQueryList })).toBe(false);
  });
});

describe('counter', () => {
  it('counts from 0 to the target', () => {
    expect(countValueAt(260, 0)).toBe(0);
    expect(countValueAt(260, 1)).toBe(260);
    expect(countValueAt(260, 0.5)).toBeGreaterThan(130); // ease-out front-loads progress
  });

  it('formats with prefix and suffix', () => {
    expect(formatCount(260, '~', ' MB')).toBe('~260 MB');
    expect(formatCount(5)).toBe('5');
  });
});

describe('language suggestion', () => {
  const base = { pageLang: 'en', otherLang: 'pt-BR', stored: null, dismissed: false };

  it('extracts the primary subtag', () => {
    expect(baseLang('pt-BR')).toBe('pt');
    expect(baseLang('EN')).toBe('en');
  });

  it('suggests PT to a Portuguese browser on the EN page', () => {
    expect(shouldSuggest({ ...base, preferred: ['pt-BR', 'en'] })).toBe(true);
    expect(shouldSuggest({ ...base, preferred: ['pt-PT'] })).toBe(true);
  });

  it('does not suggest when the browser already prefers the page language', () => {
    expect(shouldSuggest({ ...base, preferred: ['en-US', 'pt-BR'] })).toBe(false);
    expect(shouldSuggest({ ...base, preferred: [] })).toBe(false);
  });

  it('respects a stored choice and a dismissal', () => {
    expect(shouldSuggest({ ...base, preferred: ['pt-BR'], stored: 'en' })).toBe(false);
    expect(shouldSuggest({ ...base, preferred: ['en'], stored: 'pt-BR' })).toBe(true);
    expect(shouldSuggest({ ...base, preferred: ['pt-BR'], dismissed: true })).toBe(false);
  });
});

describe('tilt', () => {
  it('is neutral at the centre and bounded at the edges', () => {
    expect(tiltFor(50, 50, 100, 100)).toEqual({ rx: -0, ry: 0 });
    expect(tiltFor(100, 0, 100, 100, 8)).toEqual({ rx: 8, ry: 8 });
    expect(tiltFor(500, 500, 100, 100, 8)).toEqual({ rx: -8, ry: 8 });
  });

  it('handles zero-size boxes', () => {
    expect(tiltFor(1, 1, 0, 0)).toEqual({ rx: 0, ry: 0 });
  });
});

describe('screenshot theme swap', () => {
  it('swaps src and srcset URLs', () => {
    expect(swapTheme('../screenshots/node_dark_360.webp', 'light')).toBe('../screenshots/node_light_360.webp');
    expect(swapTheme('a_light_360.webp 360w, a_light_720.webp 720w', 'dark')).toBe(
      'a_dark_360.webp 360w, a_dark_720.webp 720w',
    );
  });

  it('leaves unrelated URLs alone', () => {
    expect(swapTheme('/favicon.svg', 'light')).toBe('/favicon.svg');
  });
});

describe('build-time version', () => {
  it('normalizes release tags', () => {
    expect(normalizeTag('v0.17.0')).toBe('v0.17.0');
    expect(normalizeTag('1.2.3')).toBe('v1.2.3');
    expect(normalizeTag('v1.0.0-rc.1')).toBe('v1.0.0-rc.1');
    expect(normalizeTag('latest')).toBeUndefined();
    expect(normalizeTag('<script>')).toBeUndefined();
    expect(normalizeTag(42)).toBeUndefined();
  });

  it('prefers APP_VERSION', async () => {
    const fetchImpl = vi.fn();
    expect(await resolveVersion({ APP_VERSION: '2.0.0' }, fetchImpl)).toBe('v2.0.0');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('can skip the network', async () => {
    const fetchImpl = vi.fn();
    expect(await resolveVersion({ SKIP_VERSION_FETCH: '1' }, fetchImpl)).toBeUndefined();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('reads the latest release from the GitHub API, sending the token', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ tag_name: 'v0.18.0' })));
    expect(await resolveVersion({ GITHUB_TOKEN: 't0k' }, fetchImpl)).toBe('v0.18.0');
    expect(fetchImpl.mock.calls[0]![1].headers.Authorization).toBe('Bearer t0k');
  });

  it('falls back to undefined on HTTP or network errors', async () => {
    expect(await resolveVersion({}, vi.fn().mockResolvedValue(new Response('', { status: 403 })))).toBeUndefined();
    expect(await resolveVersion({}, vi.fn().mockRejectedValue(new Error('offline')))).toBeUndefined();
  });
});
