/**
 * Shape of every translatable string on the site. Both locales must satisfy it,
 * and a unit test checks that list lengths match between them.
 *
 * Fields documented as "HTML" may contain trusted inline markup (<strong>, <code>, <a>).
 * Everything else is plain text and is escaped by the renderer.
 */
export type LocaleCode = 'en' | 'pt-BR';

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

export interface Step {
  title: string;
  /** HTML */
  text: string;
}

export interface Screen {
  key: 'node' | 'transactions' | 'blockchain' | 'settings';
  title: string;
  alt: string;
}

export interface PubkyShot {
  key: 'signed_out' | 'signed_in';
  title: string;
  alt: string;
}

export interface FaqItem {
  q: string;
  /** HTML */
  a: string;
}

export interface DownloadOption {
  title: string;
  text: string;
  cta: string;
}

export type IconName =
  | 'bolt'
  | 'shield'
  | 'globe'
  | 'search'
  | 'cube'
  | 'peers'
  | 'wallet'
  | 'plug'
  | 'chart'
  | 'pulse'
  | 'palette'
  | 'android'
  | 'github'
  | 'code'
  | 'download'
  | 'arrow'
  | 'check';

export interface Content {
  lang: LocaleCode;
  ogLocale: string;
  /** Path of this locale relative to the site root, e.g. "/" or "/pt/". */
  path: string;
  meta: {
    title: string;
    description: string;
    keywords: string;
    ogImageAlt: string;
  };
  nav: {
    skip: string;
    features: string;
    how: string;
    screens: string;
    download: string;
    faq: string;
    menuOpen: string;
    menuClose: string;
    primaryLabel: string;
    /** Name of the *other* language, shown on the switcher. */
    switchLabel: string;
    switchShort: string;
  };
  hero: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    note: string;
    canvasLabel: string;
    versionLabel: string;
  };
  statsLabel: string;
  stats: Stat[];
  features: { title: string; lead: string; items: Feature[] };
  how: {
    title: string;
    lead: string;
    steps: Step[];
    trustTitle: string;
    /** HTML */
    trustText: string;
  };
  screens: {
    title: string;
    lead: string;
    light: string;
    dark: string;
    themeLabel: string;
    items: Screen[];
  };
  pubky: {
    title: string;
    lead: string;
    points: string[];
    /** HTML */
    note: string;
    shots: PubkyShot[];
  };
  start: { title: string; lead: string; steps: Step[] };
  download: {
    title: string;
    lead: string;
    apk: DownloadOption;
    obtainium: DownloadOption;
    source: DownloadOption;
    requirementsTitle: string;
    requirements: string[];
    iosTitle: string;
    iosText: string;
  };
  name: { title: string; text: string };
  faq: { title: string; items: FaqItem[] };
  footer: {
    tagline: string;
    donate: string;
    copy: string;
    copied: string;
    related: string;
    license: string;
    privacy: string;
    builtOn: string;
  };
  banner: { text: string; accept: string; dismiss: string };
}
