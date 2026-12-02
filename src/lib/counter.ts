import { easeOutCubic, prefersReducedMotion } from './motion';

/** Value shown at a given animation progress (0..1), always an integer. */
export function countValueAt(target: number, progress: number): number {
  return Math.round(target * easeOutCubic(progress));
}

export function formatCount(value: number, prefix = '', suffix = ''): string {
  return `${prefix}${value}${suffix}`;
}

/** Animates `[data-count]` elements from 0 to their target when first visible. */
export function initCounters(root: ParentNode = document, duration = 1600): void {
  const els = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'));
  if (!els.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const run = (el: HTMLElement): void => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const start = performance.now();
    const tick = (now: number): void => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = formatCount(countValueAt(target, p), prefix, suffix);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
}
