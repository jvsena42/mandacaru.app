/**
 * Generates the static, fully pre-rendered pages and discovery files from the
 * typed content in src/content. Run before `vite dev` / `vite build`.
 *
 *   index.html, pt/index.html        → Vite entry points (gitignored)
 *   public/sitemap.xml, robots.txt,
 *   llms.txt, llms-full.txt,
 *   site.webmanifest                 → copied verbatim by Vite
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLlmsFullTxt, buildLlmsTxt, buildManifest, buildRobots, buildSitemap } from '../src/content/discovery';
import { LOCALES, en, pt } from '../src/content/locales';
import { renderPage } from '../src/content/render';
import { resolveVersion } from './version';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function write(rel: string, data: string): Promise<void> {
  const file = resolve(root, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data, 'utf8');
  console.log(`  wrote ${rel}`);
}

const version = await resolveVersion();
console.log(`Generating site (app version: ${version ?? 'unknown'})`);

for (const locale of LOCALES) {
  const out = locale.path === '/' ? 'index.html' : `${locale.path.replace(/^\//, '')}index.html`;
  await write(out, renderPage(locale, { locales: LOCALES, version }));
}

const today = new Date().toISOString().slice(0, 10);
await write('public/sitemap.xml', buildSitemap(LOCALES, today));
await write('public/robots.txt', buildRobots());
await write('public/llms.txt', buildLlmsTxt(en, pt, version));
await write('public/llms-full.txt', buildLlmsFullTxt(LOCALES, version));
await write('public/site.webmanifest', buildManifest(en));
