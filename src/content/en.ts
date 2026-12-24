import type { Content } from './types';

export const en: Content = {
  lang: 'en',
  ogLocale: 'en_US',
  path: '/',
  meta: {
    title: 'Mandacaru — Your mobile Bitcoin node',
    description:
      'Mandacaru is a free, open-source Bitcoin validating node for Android. Powered by Utreexo and Floresta, it needs about 260 MB of storage, syncs in minutes and ships a built-in Electrum server for your wallet.',
    keywords:
      'bitcoin node android, run bitcoin node on phone, mobile bitcoin full node, utreexo, floresta, electrum server android, self-custody, sovereign bitcoin, validate bitcoin transactions, bitcoin node app, open source bitcoin',
    ogImageAlt: 'Mandacaru — your mobile Bitcoin node. A cactus made of blocks.',
  },
  nav: {
    skip: 'Skip to content',
    features: 'Features',
    how: 'How it works',
    screens: 'Screenshots',
    download: 'Download',
    faq: 'FAQ',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    primaryLabel: 'Primary',
    switchLabel: 'Ler em português',
    switchShort: 'PT',
  },
  hero: {
    eyebrow: 'Open source · Android · Utreexo',
    titleA: 'Your Bitcoin node.',
    titleB: 'In your pocket.',
    lead: 'Mandacaru validates Bitcoin blocks and transactions directly on your phone. No trusted servers, no tens of gigabytes — just your own node, thriving in about 260 MB like the cactus that thrives in the sertão.',
    ctaPrimary: 'Download for Android',
    ctaSecondary: 'View on GitHub',
    note: 'Free & open source (MIT). Android 10+.',
    canvasLabel:
      'Animated 3D illustration: a mandacaru cactus assembled from Bitcoin blocks, floating over a starry desert.',
    versionLabel: 'Latest release',
  },
  statsLabel: 'Mandacaru in numbers',
  stats: [
    { value: 260, prefix: '~', suffix: ' MB', label: 'of chain state on mainnet, thanks to Utreexo' },
    { value: 5, label: 'Bitcoin networks: Mainnet, Testnet, Testnet4, Signet, Regtest' },
    { value: 0, label: 'third-party servers needed to verify your coins' },
    { value: 100, suffix: '%', label: 'open source, MIT licensed' },
  ],
  features: {
    title: 'A full toolbox, not just a sync bar',
    lead: 'Everything you need to verify, explore and broadcast — running locally on hardware you already own.',
    items: [
      {
        icon: 'bolt',
        title: 'Lightweight',
        text: 'Utreexo replaces the multi-gigabyte UTXO set with a compact accumulator, so a validating node fits on a phone.',
      },
      {
        icon: 'shield',
        title: 'Self-sovereign',
        text: 'Validate every new block and transaction yourself. Don’t trust, verify — from your own device.',
      },
      {
        icon: 'plug',
        title: 'Built-in Electrum server',
        text: 'Point your wallet at your own node instead of someone else’s server and keep your addresses private.',
      },
      {
        icon: 'wallet',
        title: 'Wallet descriptors',
        text: 'Load output descriptors to track your addresses and rescan the chain for your transactions.',
      },
      {
        icon: 'search',
        title: 'Transactions & broadcast',
        text: 'Look up any transaction by txid, inspect inputs and outputs, and broadcast raw transactions.',
      },
      {
        icon: 'cube',
        title: 'Blockchain explorer',
        text: 'Search blocks by height or hash, read headers and watch the chain status in real time.',
      },
      {
        icon: 'peers',
        title: 'P2P networking',
        text: 'See your peers with on-device geolocation flags, connect to specific nodes, disconnect or ping them.',
      },
      {
        icon: 'globe',
        title: 'Multi-network',
        text: 'Switch between Mainnet, Testnet, Testnet4, Signet and Regtest — great for developers and learners.',
      },
      {
        icon: 'pulse',
        title: 'Diagnostics',
        text: 'Track sync progress, uptime and memory usage while the node keeps running in the background.',
      },
    ],
  },
  how: {
    title: 'How a node fits in your pocket',
    lead: 'Mandacaru is built on Floresta, a Rust Bitcoin node, and Utreexo, a hash-based accumulator invented by Tadge Dryja.',
    steps: [
      {
        title: 'Start from a snapshot',
        text: 'With <code>assumeutreexo</code>, the node starts from a known accumulator state and is usable in minutes instead of days.',
      },
      {
        title: 'Validate everything new',
        text: 'From that height on, every block, signature and consensus rule is checked on your device — no trusted third party.',
      },
      {
        title: 'Prove every coin',
        text: 'Each spent input arrives with an inclusion proof against the accumulator. A bad proof means a rejected block.',
      },
      {
        title: 'Serve your wallet',
        text: 'The built-in Electrum server lets your favourite wallet query your own node over localhost.',
      },
    ],
    trustTitle: 'Honest about trust',
    trustText:
      'Like Bitcoin Core’s <code>assumeutxo</code>, <code>assumeutreexo</code> trusts a hardcoded snapshot of history. But a wrong snapshot can’t silently fool you: inclusion proofs from honest peers would fail and Mandacaru would refuse the chain. The worst case is a node that stops, never one that accepts invalid history.',
  },
  screens: {
    title: 'Designed for humans',
    lead: 'A clean Material 3 interface with light and dark themes. Swipe through the four main screens.',
    light: 'Light',
    dark: 'Dark',
    themeLabel: 'Screenshot theme',
    items: [
      {
        key: 'node',
        title: 'Node',
        alt: 'Node screen showing sync progress at 78%, network information and connected peers.',
      },
      {
        key: 'transactions',
        title: 'Transactions',
        alt: 'Transactions screen with a txid search field and broadcast option.',
      },
      {
        key: 'blockchain',
        title: 'Blockchain',
        alt: 'Blockchain screen with block search, chain status and block header details.',
      },
      {
        key: 'settings',
        title: 'Settings',
        alt: 'Settings screen with the Electrum address, descriptors, network selection and about section.',
      },
    ],
  },
  pubky: {
    title: 'Your sync progress, wherever you go',
    lead: 'Sign in with Pubky Ring and Mandacaru backs up your node’s accumulator to your own Pubky account, so your next device doesn’t start from scratch.',
    points: [
      'Continue on a new phone',
      'Catch up from your other devices',
      'Catch up from the people you follow, if you choose',
      'Your wallet is never uploaded',
    ],
    note: 'Optional, for mainnet. No account? Create one at <a href="https://pubky.app">pubky.app</a>, then export your key to <a href="https://pubkyring.app">Pubky Ring</a>.',
    shots: [
      {
        key: 'signed_out',
        title: 'Sign in',
        alt: 'Sync with Pubky card in Settings, listing its benefits above a “Sign in with Pubky Ring” button.',
      },
      {
        key: 'signed_in',
        title: 'Backed up',
        alt: 'Sync with Pubky card after signing in, saved at block 981,444, with switches to share publicly and to use friends’ accumulators.',
      },
    ],
  },
  start: {
    title: 'Up and running in three steps',
    lead: 'No terminal, no config files.',
    steps: [
      {
        title: 'Install & allow notifications',
        text: 'The node runs as a foreground service so it keeps syncing after you leave the app.',
      },
      {
        title: 'Add your descriptor',
        text: 'In <strong>Settings › Descriptors</strong>, paste your wallet’s output descriptor to track your addresses.',
      },
      {
        title: 'Pair your wallet',
        text: 'Copy the Electrum server address from <strong>Settings</strong> and set it as the server in any wallet that supports a custom Electrum server.',
      },
    ],
  },
  download: {
    title: 'Get Mandacaru',
    lead: 'Distributed directly from GitHub — no app store account required.',
    apk: {
      title: 'APK from GitHub',
      text: 'Release builds for 64-bit ARM phones and x86_64 emulators.',
      cta: 'Download latest APK',
    },
    obtainium: {
      title: 'Obtainium',
      text: 'Install once and receive automatic updates straight from GitHub releases.',
      cta: 'Add to Obtainium',
    },
    source: {
      title: 'Build from source',
      text: 'Kotlin, Jetpack Compose and Rust. Clone it, read it, build it.',
      cta: 'Browse the code',
    },
    requirementsTitle: 'Requirements',
    requirements: [
      'Android 10 (API 29) or newer',
      '64-bit ARM device (arm64-v8a) or x86_64 emulator',
      'Internet connection — Wi-Fi recommended for the first sync',
    ],
    iosTitle: 'Why no iOS?',
    iosText:
      'A node must keep running in the background to stay connected to peers. Android allows this with a foreground service; iOS suspends apps seconds after they leave the screen.',
  },
  name: {
    title: 'Why “Mandacaru”?',
    text: 'The mandacaru is a cactus from the Brazilian sertão. It stays green through long droughts and blooms where little else survives — a symbol of resilience. Like it, this node does a lot with very little.',
  },
  faq: {
    title: 'Frequently asked questions',
    items: [
      {
        q: 'Is Mandacaru a Bitcoin wallet?',
        a: 'No. Mandacaru is a <strong>node</strong>: it verifies the blockchain. You keep using your favourite wallet and connect it to Mandacaru’s built-in Electrum server, so your wallet asks <em>your</em> node instead of a third-party server.',
      },
      {
        q: 'Is it really a full node?',
        a: 'It is a fully validating node from its starting snapshot onward: every new block, transaction, signature and consensus rule is checked on your phone. By default it uses <code>assumeutreexo</code> to skip re-validating ancient history, the same kind of trade-off as Bitcoin Core’s <code>assumeutxo</code>.',
      },
      {
        q: 'How much storage does it need?',
        a: 'Thanks to Utreexo the node doesn’t keep the UTXO set, so chain state stays around 260 MB on mainnet instead of tens of gigabytes.',
      },
      {
        q: 'What is Utreexo?',
        a: 'Utreexo is a dynamic hash-based accumulator. Instead of storing every unspent output, the node keeps a handful of Merkle roots, and each transaction carries a proof that the coins it spends exist.',
      },
      {
        q: 'What does syncing with Pubky do?',
        a: 'It saves your node’s accumulator, a small summary of the coins that exist, to your Pubky account. A new phone or another device signed in to the same account can continue from there. The backup is private unless you turn on sharing, and your wallet is never uploaded. If you choose to use friends’ accumulators, your node trusts their starting point and still validates every block after it.',
      },
      {
        q: 'Is it free? Is it open source?',
        a: 'Yes, both. Mandacaru is MIT licensed and the full source code is on GitHub. It is maintained by one developer in their free time; donations over Lightning are welcome.',
      },
      {
        q: 'Is it on Google Play or F-Droid?',
        a: 'Releases are published on GitHub. Use Obtainium to install and auto-update directly from those releases.',
      },
      {
        q: 'Can I use it on testnet or signet?',
        a: 'Yes. Mainnet, Testnet, Testnet4, Signet and Regtest are all supported and can be switched in Settings.',
      },
    ],
  },
  footer: {
    tagline: 'Your mobile Bitcoin node.',
    donate: 'Support development over Lightning',
    copy: 'Copy',
    copied: 'Copied!',
    related: 'Related projects',
    license: 'MIT License',
    privacy: 'This site uses no cookies, no trackers and no third-party requests.',
    builtOn: 'Built on',
  },
  banner: {
    text: 'Esta página está disponível em português.',
    accept: 'Ver em português',
    dismiss: 'Dismiss',
  },
};
