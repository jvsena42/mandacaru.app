import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/', lang: 'en', other: 'pt-BR', h1: /Your Bitcoin node/ },
  { path: '/pt/', lang: 'pt-BR', other: 'en', h1: /Seu nó Bitcoin/ },
];

for (const page of PAGES) {
  test.describe(`${page.lang} page`, () => {
    test('loads without console errors', async ({ page: p }) => {
      const errors: string[] = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await p.goto(page.path);
      await expect(p.locator('html')).toHaveAttribute('lang', page.lang);
      await expect(p.getByRole('heading', { level: 1 })).toHaveText(page.h1);
      await p.waitForTimeout(1500);
      expect(errors).toEqual([]);
    });

    test('has no detectable WCAG 2.2 AA violations', async ({ page: p }) => {
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.goto(page.path);
      await p.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });

    test('does not scroll horizontally', async ({ page: p }) => {
      await p.goto(page.path);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('links to the other language', async ({ page: p }) => {
      await p.goto(page.path);
      const nav = p.locator(`.lang-switch[hreflang="${page.other}"]`);
      if (await p.locator('[data-menu-toggle]').isVisible()) await p.locator('[data-menu-toggle]').click();
      await nav.click();
      await expect(p.locator('html')).toHaveAttribute('lang', page.other);
    });
  });
}

test('skip link is the first focusable element and moves focus to main', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation is a desktop concern');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('mobile menu opens, traps nothing and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu toggle only exists on small screens');
  await page.goto('/');
  const toggle = page.locator('[data-menu-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'FAQ' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('3D hero scene mounts when WebGL is available', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-scene]')).toHaveClass(/is-live/, { timeout: 15_000 });
  await expect(page.locator('[data-scene] canvas')).toHaveAttribute('aria-hidden', 'true');
});

test('3D scene is skipped without breaking the page when WebGL is missing', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await expect(page.locator('[data-scene] canvas')).toHaveCount(0);
  await expect(page.locator('.hero__fallback-logo')).toBeVisible();
});

test('screenshot theme toggle swaps images', async ({ page }) => {
  await page.goto('/#screens');
  await page.getByRole('button', { name: 'Light' }).click();
  await expect(page.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-screen="node"]')).toHaveAttribute('src', /node_light_360\.webp/);
});

test('FAQ items expand', async ({ page }) => {
  await page.goto('/#faq');
  const item = page.locator('details.faq__item').first();
  await item.locator('summary').click();
  await expect(item).toHaveAttribute('open', '');
});

test('Portuguese browsers get a language suggestion on the English page', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'pt-BR' });
  const page = await ctx.newPage();
  await page.goto('/');
  const banner = page.locator('[data-lang-banner]');
  await expect(banner).toBeVisible();
  await banner.getByRole('button').click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(banner).toBeHidden();
  await ctx.close();
});

for (const file of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/site.webmanifest']) {
  test(`serves ${file}`, async ({ request }) => {
    const res = await request.get(file);
    expect(res.ok()).toBe(true);
    expect((await res.text()).length).toBeGreaterThan(50);
  });
}
