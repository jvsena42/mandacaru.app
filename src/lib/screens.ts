export type ShotTheme = 'light' | 'dark';

/** "/screenshots/node_dark_360.webp" → "/screenshots/node_light_360.webp" */
export function swapTheme(url: string, theme: ShotTheme): string {
  return url.replace(/_(light|dark)_(\d+)\.webp/g, `_${theme}_$2.webp`);
}

export function initScreens(doc: Document = document): void {
  const group = doc.querySelector<HTMLElement>('[data-theme-switch]');
  if (!group) return;
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-theme-value]'));
  const imgs = Array.from(doc.querySelectorAll<HTMLImageElement>('[data-screen]'));
  const phones = doc.querySelector<HTMLElement>('[data-phones]');

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      const theme = btn.dataset.themeValue as ShotTheme;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      phones?.setAttribute('data-shot-theme', theme);
      imgs.forEach((img) => {
        img.srcset = swapTheme(img.srcset, theme);
        img.src = swapTheme(img.src, theme);
      });
    }),
  );
}
