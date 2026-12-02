# mandacaru.app

Landing page for [Mandacaru](https://github.com/jvsena42/mandacaru) — a lightweight, validating Bitcoin node for Android powered by Utreexo and Floresta.

English at `/`, Brazilian Portuguese at `/pt/`. Static, pre-rendered HTML with a lazily loaded three.js hero (a cactus of Bitcoin blocks that “syncs” into place).

## Stack

| Concern        | Tooling                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| Build          | Vite, TypeScript, vanilla DOM (no framework)                                                               |
| 3D             | three.js, loaded after first paint; skipped on no-WebGL / Save-Data; static under `prefers-reduced-motion` |
| Content & i18n | Typed dictionaries in `src/content/{en,pt}.ts` rendered to static HTML at build time                       |
| Unit tests     | Vitest + jsdom, coverage thresholds enforced                                                               |
| E2E & a11y     | Playwright (desktop + Pixel 7) with axe-core, WCAG 2.2 AA                                                  |
| Static quality | `tsc --strict`, ESLint (typescript-eslint strict), Stylelint, Prettier, html-validate (a11y preset)        |
| Audits         | Lighthouse CI (a11y, SEO, best practices ≥ 0.95/0.95/0.9)                                                  |
| Deploy         | GitHub Actions → GitHub Pages                                                                              |

## How it works

`scripts/generate.ts` renders everything from `src/content/`:

- `index.html`, `pt/index.html` — full content in the HTML (crawlable, works without JS), hreflang, canonical, Open Graph, Twitter card, JSON-LD (`MobileApplication`, `FAQPage`, `WebSite`)
- `public/sitemap.xml` (with hreflang alternates), `robots.txt`, `site.webmanifest`
- `public/llms.txt` and `public/llms-full.txt` ([llmstxt.org](https://llmstxt.org)) for LLM discoverability

The latest app release tag is fetched from the GitHub API at build time (`APP_VERSION` overrides, `SKIP_VERSION_FETCH=1` disables), so visitors' browsers make **no third-party requests**. CI rebuilds daily to pick up new releases.

## Scripts

```bash
npm ci
npm run dev            # generate + Vite dev server
npm run build          # generate + production build → dist/
npm run check          # typecheck, lint, unit tests, build, HTML validation
npm run test:coverage  # unit tests with coverage
npm run test:e2e       # Playwright + axe (needs `npm run build` and `npx playwright install chromium`)
npm run lhci           # Lighthouse CI against dist/
npm run og             # re-render public/og-image.png from the built hero
```

Edit copy in `src/content/en.ts` and `src/content/pt.ts`; a unit test fails if the two drift apart structurally.

## CI/CD

`.github/workflows/ci.yml` runs on every push and PR:

1. **quality** — typecheck, ESLint/Stylelint/Prettier, unit tests + coverage, build, html-validate
2. **e2e** — Playwright on desktop and mobile, axe accessibility scan of both languages
3. **lighthouse** — Lighthouse CI assertions
4. **deploy** — on `main` only, publishes `dist/` to GitHub Pages

To rebuild immediately after an app release, the app repo can send a `repository_dispatch` of type `mandacaru-release` to this repo.

## Custom domain (mandacaru.app)

The build uses relative asset paths, so it works both at `https://jvsena42.github.io/mandacaru.app/` and at the apex domain. Canonical URLs, sitemap and Open Graph already point to `https://mandacaru.app`.

1. At the registrar, add DNS records for the apex:
   - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` `www` → `jvsena42.github.io`
2. (Recommended) Verify the domain for your account: GitHub → Settings → Pages → _Add a verified domain_ (adds a TXT record), which prevents domain takeover.
3. Repo → Settings → Pages → _Custom domain_ → `mandacaru.app`, wait for the DNS check, then tick **Enforce HTTPS** (`.app` is HSTS-preloaded, so HTTPS is mandatory).
4. Submit `https://mandacaru.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## License

MIT
