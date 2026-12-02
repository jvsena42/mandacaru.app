export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

/** Overshoots slightly before settling — used for blocks "landing" in the chain. */
export function easeOutBack(t: number, s = 1.70158): number {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

export function prefersReducedMotion(win: Pick<Window, 'matchMedia'> = window): boolean {
  return typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
