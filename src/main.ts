import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './styles/main.css';
import { initCopy } from './lib/copy';
import { initCounters } from './lib/counter';
import { initLanguage } from './lib/lang';
import { prefersReducedMotion } from './lib/motion';
import { initNav } from './lib/nav';
import { initReveal } from './lib/reveal';
import { initScreens } from './lib/screens';
import { initTilt } from './lib/tilt';
import { hasWebGL, prefersSaveData } from './lib/webgl';

document.documentElement.classList.add('js');

initNav();
initReveal();
initCounters();
initTilt();
initScreens();
initCopy();
initLanguage();

async function initScene(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-scene]');
  if (!container || !hasWebGL() || prefersSaveData()) return;
  const lowPower = window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency ?? 8) <= 4;
  try {
    const { createHeroScene } = await import('./scene/scene');
    createHeroScene(container, { reducedMotion: prefersReducedMotion(), lowPower });
  } catch (err) {
    // The static logo fallback stays visible; the page is fully usable without 3D.
    console.warn('3D scene unavailable', err);
  }
}

// Let the page paint and become interactive before pulling in three.js.
const idle = (cb: () => void): void => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(cb, { timeout: 1200 });
  else setTimeout(cb, 200);
};
idle(() => void initScene());
