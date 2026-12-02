/** Locale-independent facts about the project. */
export const SITE = {
  origin: 'https://mandacaru.app',
  name: 'Mandacaru',
  repo: 'https://github.com/jvsena42/mandacaru',
  releases: 'https://github.com/jvsena42/mandacaru/releases/latest',
  siteRepo: 'https://github.com/jvsena42/mandacaru.app',
  packageId: 'com.github.jvsena42.mandacaru',
  author: { name: 'João Victor Sena', url: 'https://github.com/jvsena42' },
  lightning: 'jvsena42@blink.sv',
  floresta: 'https://github.com/vinteumorg/Floresta',
  florestaWallet: 'https://github.com/jvsena42/floresta_app',
  utreexo: 'https://dci.mit.edu/utreexo',
  obtainium: 'https://github.com/ImranR98/Obtainium',
  themeColor: '#140e07',
} as const;

/** Obtainium "add app" deep link, routed through Obtainium's official redirect page
 * so it also works when clicked from a desktop browser. */
export function obtainiumUrl(): string {
  const app = {
    id: SITE.packageId,
    url: SITE.repo,
    author: 'jvsena42',
    name: SITE.name,
  };
  const deepLink = `obtainium://app/${encodeURIComponent(JSON.stringify(app))}`;
  return `https://apps.obtainium.imranr.dev/redirect?r=${deepLink}`;
}
