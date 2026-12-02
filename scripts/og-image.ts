/**
 * Renders public/og-image.png (1200×630) from the live hero using Playwright.
 * Run after `npm run build` with `npm run og`. The result is committed.
 */
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const server = spawn('node_modules/.bin/vite', ['preview', '--port', '4180', '--strictPort'], { stdio: 'ignore' });
try {
  await sleep(1500);
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4180/');
  await page.addStyleTag({
    content: `.site-header,.hero__scroll,.hero__actions,.hero__note,.stats,.lang-banner,.release-pill{display:none!important}
      .hero__lead{visibility:hidden}
      .hero__copy::after{content:"mandacaru.app";display:block;margin-top:-90px;font:600 26px var(--font-mono);color:var(--muted)}
      .hero{min-height:630px!important;padding:0!important}
      .hero__title{font-size:76px!important;margin-bottom:20px!important}
      .hero__lead{font-size:22px!important;max-width:30ch!important;margin:0!important;height:100px;overflow:hidden}
      .hero__copy{max-width:600px!important}
      .eyebrow{font-size:18px!important}`,
  });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: 'public/og-image.png' });
  await browser.close();
} finally {
  server.kill();
}
