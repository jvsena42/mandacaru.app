// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initCopy } from '../../src/lib/copy';
import { initCounters } from '../../src/lib/counter';
import { initReveal } from '../../src/lib/reveal';
import { initTilt } from '../../src/lib/tilt';
import { hasWebGL, prefersSaveData } from '../../src/lib/webgl';

type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observers: { cb: IOCallback; targets: Element[] }[] = [];

class FakeIO {
  targets: Element[] = [];
  constructor(cb: IOCallback) {
    observers.push({ cb, targets: this.targets });
  }
  observe(el: Element): void {
    this.targets.push(el);
  }
  unobserve(): void {
    /* not needed by these tests */
  }
  disconnect(): void {
    /* not needed by these tests */
  }
}

/** Fire every observer as if all its targets just became visible. */
function intersectAll(): void {
  for (const o of observers) o.cb(o.targets.map((target) => ({ target, isIntersecting: true })));
}

function media(matches: boolean): void {
  window.matchMedia = ((q: string) => ({ matches, media: q })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  observers = [];
  vi.stubGlobal('IntersectionObserver', FakeIO);
  media(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.documentElement.className = '';
});

describe('reveal with IntersectionObserver', () => {
  it('reveals elements with a staggered delay as they intersect', () => {
    document.body.innerHTML = '<p data-reveal>a</p><p data-reveal>b</p>';
    initReveal();
    expect(document.documentElement.classList.contains('reveal-ready')).toBe(true);
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
    expect(els.every((e) => !e.classList.contains('is-visible'))).toBe(true);
    intersectAll();
    expect(els.every((e) => e.classList.contains('is-visible'))).toBe(true);
    expect(els[1]!.style.getPropertyValue('--reveal-delay')).toBe('80ms');
  });

  it('reveals immediately under reduced motion', () => {
    media(true);
    document.body.innerHTML = '<p data-reveal>a</p>';
    initReveal();
    expect(document.querySelector('[data-reveal]')!.classList.contains('is-visible')).toBe(true);
  });
});

describe('counters', () => {
  it('animate to the final formatted value', () => {
    let now = 0;
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    document.body.innerHTML = '<span data-count="260" data-prefix="~" data-suffix=" MB">~260 MB</span>';
    initCounters(document, 1000);
    intersectAll();
    const el = document.querySelector('span')!;
    frames.shift()!(0);
    expect(el.textContent).toBe('~0 MB');
    now = 1000;
    frames.shift()!(1000);
    expect(el.textContent).toBe('~260 MB');
    expect(frames).toHaveLength(0);
  });

  it('do nothing under reduced motion', () => {
    media(true);
    document.body.innerHTML = '<span data-count="5">5</span>';
    initCounters();
    expect(observers).toHaveLength(0);
  });
});

describe('copy button', () => {
  it('copies, announces, then restores its label', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    document.body.innerHTML =
      '<code>a@b.c</code><button data-copy="a@b.c" data-copied-label="Copied!">Copy</button><p data-copy-status></p>';
    initCopy();
    const btn = document.querySelector('button')!;
    btn.click();
    await vi.waitFor(() => expect(btn.textContent).toBe('Copied!'));
    expect(writeText).toHaveBeenCalledWith('a@b.c');
    expect(document.querySelector('[data-copy-status]')!.textContent).toBe('Copied!');
    vi.advanceTimersByTime(2000);
    expect(btn.textContent).toBe('Copy');
  });

  it('selects the text when the clipboard is blocked', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    });
    document.body.innerHTML = '<code>a@b.c</code><button data-copy="a@b.c">Copy</button>';
    initCopy();
    document.querySelector('button')!.click();
    await vi.waitFor(() => expect(window.getSelection()?.toString()).toBe('a@b.c'));
  });
});

describe('tilt', () => {
  it('sets rotation variables on pointer move and resets on leave', () => {
    media(false);
    window.matchMedia = ((q: string) => ({ matches: q.includes('hover'), media: q })) as typeof window.matchMedia;
    document.body.innerHTML = '<div data-tilt></div><a data-magnetic></a>';
    const el = document.querySelector<HTMLElement>('[data-tilt]')!;
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    const mag = document.querySelector<HTMLElement>('[data-magnetic]')!;
    mag.getBoundingClientRect = el.getBoundingClientRect;
    initTilt();
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 50 }));
    expect(el.style.getPropertyValue('--ry')).toBe('6.00deg');
    el.dispatchEvent(new MouseEvent('pointerleave'));
    expect(el.style.getPropertyValue('--ry')).toBe('0deg');
    mag.dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 50 }));
    // jsdom >= 31 serializes like a browser: `translate(9.0px, 0.0px)` reads back as `translate(9px)`.
    expect(mag.style.transform).toMatch(/^translate\(9(\.0)?px(, 0(\.0)?px)?\)$/);
    mag.dispatchEvent(new MouseEvent('pointerleave'));
    expect(mag.style.transform).toBe('');
  });

  it('is disabled for touch devices', () => {
    document.body.innerHTML = '<div data-tilt></div>';
    initTilt();
    const el = document.querySelector<HTMLElement>('[data-tilt]')!;
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }));
    expect(el.style.getPropertyValue('--rx')).toBe('');
  });
});

describe('webgl detection', () => {
  it('reports false when no context is available (jsdom)', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(hasWebGL()).toBe(false);
  });

  it('reports true when a context exists', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as RenderingContext);
    expect(hasWebGL()).toBe(true);
  });

  it('detects data saver', () => {
    expect(prefersSaveData({ connection: { saveData: true } } as unknown as Navigator)).toBe(true);
    expect(prefersSaveData({} as Navigator)).toBe(false);
  });
});
