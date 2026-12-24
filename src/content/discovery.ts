/**
 * Builders for machine-readable discovery files: sitemap.xml, robots.txt,
 * llms.txt (https://llmstxt.org) and llms-full.txt.
 */
import { absoluteUrl, stripTags } from './render';
import { SITE, obtainiumUrl } from './site';
import type { Content } from './types';

export function buildSitemap(locales: Content[], lastmod: string): string {
  const urls = locales
    .map((c) => {
      const links = locales
        .map((l) => `    <xhtml:link rel="alternate" hreflang="${l.lang}" href="${absoluteUrl(l.path)}"/>`)
        .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl('/')}"/>`)
        .join('\n');
      return `  <url>
    <loc>${absoluteUrl(c.path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${c.path === '/' ? '1.0' : '0.9'}</priority>
${links}
  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

export function buildRobots(): string {
  return `# Everyone is welcome, humans and machines alike.
User-agent: *
Allow: /

Sitemap: ${absoluteUrl('/sitemap.xml')}

# LLM-friendly summaries: ${absoluteUrl('/llms.txt')} and ${absoluteUrl('/llms-full.txt')}
`;
}

/** Concise llms.txt following the llmstxt.org proposal: H1, blockquote summary, link lists. */
export function buildLlmsTxt(en: Content, pt: Content, version?: string): string {
  return `# ${SITE.name}

> ${en.meta.description}

Mandacaru is an Android app (package \`${SITE.packageId}\`) that runs a lightweight, validating Bitcoin node on the phone. It is built on Floresta (a Rust Bitcoin node) and Utreexo (a hash-based accumulator), uses \`assumeutreexo\` by default for fast startup, and exposes a local Electrum server so wallets can query the user's own node. MIT licensed, maintained by ${SITE.author.name}.${version ? ` Latest release: ${version}.` : ''}

Key facts:
- Platform: Android 10 (API 29)+, arm64-v8a devices and x86_64 emulators. No iOS (background execution limits).
- Storage: about 260 MB of chain state on mainnet thanks to Utreexo.
- Networks: Mainnet, Testnet, Testnet4, Signet, Regtest.
- Sync with Pubky (optional, mainnet, since v0.18.0): signing in with Pubky Ring backs up the node's Utreexo accumulator to the user's own Pubky account, so a new phone or another device can continue from there. The backup is private by default. Users can opt in to sharing it publicly or to catching up from the people they follow. Wallet data is never uploaded.
- Distribution: GitHub releases and Obtainium; not on Google Play or F-Droid.
- It is a node, not a wallet. Pair a wallet through the built-in Electrum server.

## Website
- [Home (English)](${absoluteUrl(en.path)}): product overview, features, FAQ
- [Início (Português)](${absoluteUrl(pt.path)}): visão geral em português do Brasil
- [Full text for LLMs](${absoluteUrl('/llms-full.txt')}): all site content in plain text, both languages

## Download
- [Latest APK release](${SITE.releases})
- [Add to Obtainium](${obtainiumUrl()})

## Source
- [Mandacaru on GitHub](${SITE.repo}): Kotlin/Jetpack Compose app, README with trust-model notes
- [Floresta](${SITE.floresta}): underlying Rust Bitcoin node
- [Utreexo](${SITE.utreexo}): accumulator research by Tadge Dryja (MIT DCI)

## Optional
- [Pubky](https://pubky.app): where to create the account used by Sync with Pubky
- [Pubky Ring](https://pubkyring.app): key manager app used to sign in
- [Floresta Wallet](${SITE.florestaWallet}): companion wallet client running Floresta
- [Website source](${SITE.siteRepo})
`;
}

function section(c: Content, version?: string): string {
  const lines: string[] = [];
  lines.push(`# ${c.meta.title}`, '', c.meta.description, '', `URL: ${absoluteUrl(c.path)}`);
  if (version) lines.push(`${c.hero.versionLabel}: ${version}`);
  lines.push('', `## ${c.hero.titleA} ${c.hero.titleB}`, '', c.hero.lead, '', c.hero.note, '');
  lines.push(...c.stats.map((s) => `- ${s.prefix ?? ''}${s.value}${s.suffix ?? ''} ${s.label}`), '');
  lines.push(`## ${c.features.title}`, '', c.features.lead, '');
  lines.push(...c.features.items.map((f) => `- **${f.title}**: ${f.text}`), '');
  lines.push(`## ${c.how.title}`, '', c.how.lead, '');
  lines.push(...c.how.steps.map((s, i) => `${i + 1}. **${s.title}**: ${stripTags(s.text)}`), '');
  lines.push(`### ${c.how.trustTitle}`, '', stripTags(c.how.trustText), '');
  lines.push(`## ${c.pubky.title}`, '', c.pubky.lead, '', ...c.pubky.points.map((p) => `- ${p}`), '');
  lines.push(stripTags(c.pubky.note), '');
  lines.push(`## ${c.start.title}`, '');
  lines.push(...c.start.steps.map((s, i) => `${i + 1}. **${s.title}**: ${stripTags(s.text)}`), '');
  lines.push(`## ${c.download.title}`, '', c.download.lead, '');
  lines.push(`- ${c.download.apk.title}: ${c.download.apk.text} ${SITE.releases}`);
  lines.push(`- ${c.download.obtainium.title}: ${c.download.obtainium.text} ${obtainiumUrl()}`);
  lines.push(`- ${c.download.source.title}: ${c.download.source.text} ${SITE.repo}`, '');
  lines.push(`### ${c.download.requirementsTitle}`, '', ...c.download.requirements.map((r) => `- ${r}`), '');
  lines.push(`### ${c.download.iosTitle}`, '', c.download.iosText, '');
  lines.push(`## ${c.name.title}`, '', c.name.text, '');
  lines.push(`## ${c.faq.title}`, '');
  for (const item of c.faq.items) lines.push(`### ${item.q}`, '', stripTags(item.a), '');
  lines.push(`## ${c.footer.donate}`, '', `Lightning: ${SITE.lightning}`, '');
  return lines.join('\n');
}

export function buildLlmsFullTxt(locales: Content[], version?: string): string {
  return locales.map((c) => section(c, version)).join('\n---\n\n');
}

export function buildManifest(c: Content): string {
  return (
    JSON.stringify(
      {
        name: SITE.name,
        short_name: SITE.name,
        description: c.meta.description,
        lang: c.lang,
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: SITE.themeColor,
        theme_color: SITE.themeColor,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      null,
      2,
    ) + '\n'
  );
}
