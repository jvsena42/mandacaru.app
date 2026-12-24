import { icon, logo } from './icons';
import { SITE, obtainiumUrl } from './site';
import type { Content } from './types';

export interface RenderOptions {
  /** Latest app release tag (e.g. "v0.17.0"), fetched at build time. */
  version?: string;
  /** All locales, used for hreflang alternates and the language switcher. */
  locales: Content[];
}

const ATTR_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape text for use in HTML text nodes and attribute values. */
export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ATTR_ESCAPES[ch] ?? ch);
}

/** Remove tags from trusted HTML snippets (for JSON-LD and llms.txt). */
export function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '');
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE.origin).toString();
}

/** Relative href from one locale's page to another's (pages live at "/" and "/xx/"). */
export function relativeHref(from: string, to: string): string {
  const depth = from.split('/').filter(Boolean).length;
  const up = depth === 0 ? './' : '../'.repeat(depth);
  const target = to.replace(/^\//, '');
  return up + target;
}

export function formatStat(value: number, prefix = '', suffix = ''): string {
  return `${prefix}${value}${suffix}`;
}

export function structuredData(c: Content, opts: RenderOptions): object[] {
  const url = absoluteUrl(c.path);
  const app: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: SITE.name,
    alternateName: c.hero.titleA + ' ' + c.hero.titleB,
    description: c.meta.description,
    url,
    inLanguage: c.lang,
    operatingSystem: 'Android 10+',
    applicationCategory: 'FinanceApplication',
    applicationSubCategory: 'Bitcoin node',
    downloadUrl: SITE.releases,
    installUrl: SITE.releases,
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    image: absoluteUrl('/og-image.png'),
    screenshot: c.screens.items.map((s) => absoluteUrl(`/screenshots/${s.key}_dark_720.webp`)),
    featureList: c.features.items.map((f) => f.title),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: SITE.author.name, url: SITE.author.url },
    codeRepository: SITE.repo,
    sameAs: [SITE.repo],
  };
  if (opts.version) app.softwareVersion = opts.version.replace(/^v/, '');

  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: c.lang,
    mainEntity: c.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: stripTags(item.a) },
    })),
  };

  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: absoluteUrl('/'),
    inLanguage: opts.locales.map((l) => l.lang),
  };

  return [app, faq, site];
}

/** JSON for a <script type="application/ld+json"> block; "<" is escaped so the
 * payload can never close the script element. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function head(c: Content, opts: RenderOptions): string {
  const url = absoluteUrl(c.path);
  const alternates = opts.locales
    .map((l) => `<link rel="alternate" hreflang="${l.lang}" href="${absoluteUrl(l.path)}">`)
    .join('\n    ');
  const ogAlternates = opts.locales
    .filter((l) => l.lang !== c.lang)
    .map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">`)
    .join('\n    ');
  const ld = structuredData(c, opts)
    .map((d) => `<script type="application/ld+json">${jsonLd(d)}</script>`)
    .join('\n    ');
  const ogImage = absoluteUrl('/og-image.png');

  return `<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <title>${esc(c.meta.title)}</title>
    <meta name="description" content="${esc(c.meta.description)}">
    <meta name="keywords" content="${esc(c.meta.keywords)}">
    <meta name="author" content="${esc(SITE.author.name)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="${SITE.themeColor}">
    <meta name="color-scheme" content="dark">
    <link rel="canonical" href="${url}">
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${absoluteUrl('/')}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <link rel="help" href="/llms.txt" type="text/plain" title="LLM-friendly summary">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${SITE.name}">
    <meta property="og:title" content="${esc(c.meta.title)}">
    <meta property="og:description" content="${esc(c.meta.description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(c.meta.ogImageAlt)}">
    <meta property="og:locale" content="${c.ogLocale}">
    ${ogAlternates}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(c.meta.title)}">
    <meta name="twitter:description" content="${esc(c.meta.description)}">
    <meta name="twitter:image" content="${ogImage}">
    <meta name="twitter:image:alt" content="${esc(c.meta.ogImageAlt)}">
    ${ld}
  </head>`;
}

function header(c: Content, other: Content): string {
  const links: [string, string][] = [
    ['#features', c.nav.features],
    ['#how', c.nav.how],
    ['#screens', c.nav.screens],
    ['#download', c.nav.download],
    ['#faq', c.nav.faq],
  ];
  return `<a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <header class="site-header" data-header>
    <div class="container site-header__inner">
      <a class="brand" href="./" aria-label="${SITE.name} — ${esc(c.footer.tagline)}">
        ${logo('brand__logo')}<span class="brand__name">${SITE.name}</span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-toggle data-label-open="${esc(c.nav.menuOpen)}" data-label-close="${esc(c.nav.menuClose)}">
        <span class="visually-hidden" data-menu-label>${esc(c.nav.menuOpen)}</span>
        <span class="menu-toggle__bar" aria-hidden="true"></span>
      </button>
      <nav class="site-nav" id="site-nav" aria-label="${esc(c.nav.primaryLabel)}" data-nav>
        <ul class="site-nav__list">
          ${links.map(([href, label]) => `<li><a class="site-nav__link" href="${href}">${esc(label)}</a></li>`).join('\n          ')}
        </ul>
        <a class="lang-switch" href="${relativeHref(c.path, other.path)}" hreflang="${other.lang}" lang="${other.lang}" data-lang-switch="${other.lang}">
          ${icon('globe')}
          <span class="lang-switch__short" aria-hidden="true">${esc(c.nav.switchShort)}</span><span class="visually-hidden">${esc(c.nav.switchLabel)}</span>
        </a>
      </nav>
    </div>
  </header>`;
}

function hero(c: Content, opts: RenderOptions): string {
  const version = opts.version
    ? `<a class="release-pill" href="${SITE.releases}" data-reveal><span class="release-pill__dot" aria-hidden="true"></span>${esc(c.hero.versionLabel)}: <strong>${esc(opts.version)}</strong></a>`
    : '';
  return `<section class="hero" aria-labelledby="hero-title">
      <div class="hero__scene" role="img" aria-label="${esc(c.hero.canvasLabel)}" data-scene>
        <div class="hero__fallback" aria-hidden="true">${logo('hero__fallback-logo')}</div>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          ${version}
          <p class="eyebrow" data-reveal>${esc(c.hero.eyebrow)}</p>
          <h1 class="hero__title" id="hero-title">
            <span class="hero__line" data-reveal>${esc(c.hero.titleA)}</span>
            <span class="hero__line hero__line--accent" data-reveal>${esc(c.hero.titleB)}</span>
          </h1>
          <p class="hero__lead" data-reveal>${esc(c.hero.lead)}</p>
          <div class="hero__actions" data-reveal>
            <a class="btn btn--primary" href="${SITE.releases}" data-magnetic>${icon('download')}<span>${esc(c.hero.ctaPrimary)}</span></a>
            <a class="btn btn--ghost" href="${SITE.repo}" data-magnetic>${icon('github')}<span>${esc(c.hero.ctaSecondary)}</span></a>
          </div>
          <p class="hero__note" data-reveal>${esc(c.hero.note)}</p>
        </div>
      </div>
      <div class="hero__scroll" aria-hidden="true"><span></span></div>
    </section>`;
}

function stats(c: Content): string {
  return `<section class="stats" aria-label="${esc(c.statsLabel)}">
      <div class="container">
        <ul class="stats__list" role="list">
          ${c.stats
            .map(
              (s) => `<li class="stat" data-reveal>
            <span class="stat__value" aria-hidden="true" data-count="${s.value}" data-prefix="${esc(s.prefix ?? '')}" data-suffix="${esc(s.suffix ?? '')}">${esc(formatStat(s.value, s.prefix, s.suffix))}</span>
            <span class="visually-hidden">${esc(formatStat(s.value, s.prefix, s.suffix))}</span>
            <span class="stat__label">${esc(s.label)}</span>
          </li>`,
            )
            .join('\n          ')}
        </ul>
      </div>
    </section>`;
}

function features(c: Content): string {
  return `<section class="section" id="features" aria-labelledby="features-title">
      <div class="container">
        <div class="section__header" data-reveal>
          <h2 class="section__title" id="features-title">${esc(c.features.title)}</h2>
          <p class="section__lead">${esc(c.features.lead)}</p>
        </div>
        <ul class="features" role="list">
          ${c.features.items
            .map(
              (f) => `<li class="feature card" data-reveal data-tilt>
            <span class="feature__icon">${icon(f.icon)}</span>
            <h3 class="feature__title">${esc(f.title)}</h3>
            <p class="feature__text">${esc(f.text)}</p>
          </li>`,
            )
            .join('\n          ')}
        </ul>
      </div>
    </section>`;
}

function how(c: Content): string {
  return `<section class="section section--alt" id="how" aria-labelledby="how-title">
      <div class="container">
        <div class="section__header" data-reveal>
          <h2 class="section__title" id="how-title">${esc(c.how.title)}</h2>
          <p class="section__lead">${esc(c.how.lead)}</p>
        </div>
        <ol class="chain">
          ${c.how.steps
            .map(
              (s, i) => `<li class="chain__block" data-reveal>
            <span class="chain__height" aria-hidden="true">#${String(i + 1).padStart(2, '0')}</span>
            <h3 class="chain__title">${esc(s.title)}</h3>
            <p class="chain__text">${s.text}</p>
          </li>`,
            )
            .join('\n          ')}
        </ol>
        <aside class="trust card" data-reveal aria-labelledby="trust-title">
          <span class="trust__icon">${icon('shield')}</span>
          <div>
            <h3 class="trust__title" id="trust-title">${esc(c.how.trustTitle)}</h3>
            <p>${c.how.trustText}</p>
          </div>
        </aside>
      </div>
    </section>`;
}

function screens(c: Content): string {
  return `<section class="section" id="screens" aria-labelledby="screens-title">
      <div class="container">
        <div class="section__header section__header--row" data-reveal>
          <div>
            <h2 class="section__title" id="screens-title">${esc(c.screens.title)}</h2>
            <p class="section__lead">${esc(c.screens.lead)}</p>
          </div>
          <div class="segmented" role="group" aria-label="${esc(c.screens.themeLabel)}" data-theme-switch>
            <button type="button" class="segmented__btn" aria-pressed="true" data-theme-value="dark">${esc(c.screens.dark)}</button>
            <button type="button" class="segmented__btn" aria-pressed="false" data-theme-value="light">${esc(c.screens.light)}</button>
          </div>
        </div>
      </div>
      <ul class="phones" role="list" tabindex="0" aria-label="${esc(c.screens.title)}" data-phones>
        ${c.screens.items
          .map(
            (s) => `<li class="phone-item" data-reveal>
          <figure class="phone" data-tilt>
            <div class="phone__frame">
              <img class="phone__screen" data-screen="${s.key}" src="/screenshots/${s.key}_dark_360.webp" srcset="/screenshots/${s.key}_dark_360.webp 360w, /screenshots/${s.key}_dark_720.webp 720w" sizes="(max-width: 600px) 62vw, 250px" width="360" height="780" loading="lazy" decoding="async" alt="${esc(s.alt)}">
            </div>
            <figcaption class="phone__caption">${esc(s.title)}</figcaption>
          </figure>
        </li>`,
          )
          .join('\n        ')}
      </ul>
    </section>`;
}

function pubky(c: Content): string {
  const p = c.pubky;
  return `<section class="section section--alt" id="pubky" aria-labelledby="pubky-title">
      <div class="container pubky">
        <div class="pubky__copy" data-reveal>
          <h2 class="section__title" id="pubky-title">${esc(p.title)}</h2>
          <p class="section__lead">${esc(p.lead)}</p>
          <ul class="checklist" role="list">
            ${p.points.map((t) => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('\n            ')}
          </ul>
          <p class="pubky__note">${p.note}</p>
        </div>
        <ul class="pubky__shots" role="list">
          ${p.shots
            .map(
              (s) => `<li class="phone-item" data-reveal>
            <figure class="phone" data-tilt>
              <div class="phone__frame">
                <img class="phone__screen" src="/screenshots/pubky_${s.key}_360.webp" srcset="/screenshots/pubky_${s.key}_360.webp 360w, /screenshots/pubky_${s.key}_720.webp 720w" sizes="250px" width="360" height="780" alt="${esc(s.alt)}" loading="lazy" decoding="async">
              </div>
              <figcaption class="phone__caption">${esc(s.title)}</figcaption>
            </figure>
          </li>`,
            )
            .join('\n          ')}
        </ul>
      </div>
    </section>`;
}

function start(c: Content): string {
  return `<section class="section" aria-labelledby="start-title">
      <div class="container">
        <div class="section__header" data-reveal>
          <h2 class="section__title" id="start-title">${esc(c.start.title)}</h2>
          <p class="section__lead">${esc(c.start.lead)}</p>
        </div>
        <ol class="steps">
          ${c.start.steps
            .map(
              (s, i) => `<li class="step" data-reveal>
            <span class="step__num" aria-hidden="true">${i + 1}</span>
            <h3 class="step__title">${esc(s.title)}</h3>
            <p class="step__text">${s.text}</p>
          </li>`,
            )
            .join('\n          ')}
        </ol>
      </div>
    </section>`;
}

function download(c: Content): string {
  const d = c.download;
  const option = (o: typeof d.apk, href: string, ic: 'download' | 'android' | 'code', primary = false) =>
    `<li class="dl card${primary ? ' dl--primary' : ''}" data-reveal data-tilt>
            <span class="dl__icon">${icon(ic)}</span>
            <h3 class="dl__title">${esc(o.title)}</h3>
            <p class="dl__text">${esc(o.text)}</p>
            <a class="btn ${primary ? 'btn--primary' : 'btn--ghost'} dl__cta" href="${esc(href)}">${esc(o.cta)}${icon('arrow')}</a>
          </li>`;
  return `<section class="section download" id="download" aria-labelledby="download-title">
      <div class="container">
        <div class="section__header" data-reveal>
          <h2 class="section__title" id="download-title">${esc(d.title)}</h2>
          <p class="section__lead">${esc(d.lead)}</p>
        </div>
        <ul class="dl-grid" role="list">
          ${option(d.apk, SITE.releases, 'download', true)}
          ${option(d.obtainium, obtainiumUrl(), 'android')}
          ${option(d.source, SITE.repo, 'code')}
        </ul>
        <div class="dl-info">
          <div class="dl-info__col" data-reveal>
            <h3 class="dl-info__title">${esc(d.requirementsTitle)}</h3>
            <ul class="checklist" role="list">
              ${d.requirements.map((r) => `<li>${icon('check')}<span>${esc(r)}</span></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="dl-info__col" data-reveal>
            <h3 class="dl-info__title">${esc(d.iosTitle)}</h3>
            <p>${esc(d.iosText)}</p>
          </div>
        </div>
      </div>
    </section>`;
}

function nameStory(c: Content): string {
  return `<section class="section name-story" aria-labelledby="name-title">
      <div class="container name-story__inner" data-reveal>
        ${logo('name-story__logo')}
        <div>
          <h2 class="section__title" id="name-title">${esc(c.name.title)}</h2>
          <p class="section__lead">${esc(c.name.text)}</p>
        </div>
      </div>
    </section>`;
}

function faq(c: Content): string {
  return `<section class="section section--alt" id="faq" aria-labelledby="faq-title">
      <div class="container container--narrow">
        <div class="section__header" data-reveal>
          <h2 class="section__title" id="faq-title">${esc(c.faq.title)}</h2>
        </div>
        <div class="faq">
          ${c.faq.items
            .map(
              (item) => `<details class="faq__item" data-reveal>
            <summary class="faq__q">${esc(item.q)}</summary>
            <div class="faq__a"><p>${item.a}</p></div>
          </details>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`;
}

function footer(c: Content): string {
  return `<footer class="site-footer">
    <div class="container site-footer__inner">
      <div class="site-footer__brand">
        <a class="brand" href="./">${logo('brand__logo')}<span class="brand__name">${SITE.name}</span></a>
        <p>${esc(c.footer.tagline)}</p>
        <p class="site-footer__privacy">${esc(c.footer.privacy)}</p>
      </div>
      <div class="site-footer__donate">
        <h2 class="site-footer__heading">${esc(c.footer.donate)}</h2>
        <div class="copy-field">
          <code class="copy-field__value" id="ln-address">${SITE.lightning}</code>
          <button class="copy-field__btn" type="button" data-copy="${SITE.lightning}" data-copied-label="${esc(c.footer.copied)}" aria-describedby="ln-address">${esc(c.footer.copy)}</button>
        </div>
        <p class="visually-hidden" role="status" aria-live="polite" data-copy-status></p>
      </div>
      <div class="site-footer__links">
        <h2 class="site-footer__heading">${esc(c.footer.related)}</h2>
        <ul role="list">
          <li><a href="${SITE.repo}">Mandacaru · GitHub</a></li>
          <li><a href="${SITE.floresta}">Floresta</a></li>
          <li><a href="${SITE.florestaWallet}">Floresta Wallet</a></li>
          <li><a href="${SITE.utreexo}">Utreexo</a></li>
          <li><a href="${SITE.siteRepo}">mandacaru.app · source</a></li>
        </ul>
      </div>
    </div>
    <div class="container site-footer__bottom">
      <p>© ${new Date().getFullYear()} ${esc(SITE.author.name)} · <a href="${SITE.repo}/blob/master/LICENSE">${esc(c.footer.license)}</a></p>
      <p>${esc(c.footer.builtOn)} <a href="${SITE.floresta}">Floresta</a> &amp; <a href="${SITE.utreexo}">Utreexo</a></p>
    </div>
  </footer>`;
}

function banner(c: Content, other: Content): string {
  return `<section class="lang-banner" aria-label="${esc(c.banner.accept)}" lang="${other.lang}" data-lang-banner hidden>
    <p>${esc(c.banner.text)}</p>
    <div class="lang-banner__actions">
      <a class="btn btn--primary btn--small" href="${relativeHref(c.path, other.path)}" hreflang="${other.lang}" data-lang-switch="${other.lang}">${esc(c.banner.accept)}</a>
      <button class="btn btn--ghost btn--small" type="button" data-lang-dismiss lang="${c.lang}">${esc(c.banner.dismiss)}</button>
    </div>
  </section>`;
}

/** Render a complete, static HTML page for one locale. */
export function renderPage(c: Content, opts: RenderOptions): string {
  const other = opts.locales.find((l) => l.lang !== c.lang);
  if (!other) throw new Error('renderPage needs at least two locales');
  return `<!DOCTYPE html>
<html lang="${c.lang}" dir="ltr">
  ${head(c, opts)}
  <body>
  ${header(c, other)}
  <main id="main" tabindex="-1">
    ${hero(c, opts)}
    ${stats(c)}
    ${features(c)}
    ${how(c)}
    ${screens(c)}
    ${pubky(c)}
    ${start(c)}
    ${download(c)}
    ${nameStory(c)}
    ${faq(c)}
  </main>
  ${footer(c)}
  ${banner(c, other)}
  <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}
