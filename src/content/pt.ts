import type { Content } from './types';

export const pt: Content = {
  lang: 'pt-BR',
  ogLocale: 'pt_BR',
  path: '/pt/',
  meta: {
    title: 'Mandacaru — Seu nó Bitcoin no celular',
    description:
      'Mandacaru é um nó validador de Bitcoin gratuito e de código aberto para Android. Com Utreexo e Floresta, ocupa cerca de 260 MB, sincroniza em minutos e traz um servidor Electrum embutido para a sua carteira.',
    keywords:
      'nó bitcoin android, rodar nó bitcoin no celular, full node bitcoin celular, nó completo bitcoin, utreexo, floresta, servidor electrum android, autocustódia, soberania bitcoin, validar transações bitcoin, bitcoin brasil, código aberto',
    ogImageAlt: 'Mandacaru — seu nó Bitcoin no celular. Um cacto feito de blocos.',
  },
  nav: {
    skip: 'Pular para o conteúdo',
    features: 'Recursos',
    how: 'Como funciona',
    screens: 'Telas',
    download: 'Baixar',
    faq: 'Perguntas',
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    primaryLabel: 'Principal',
    switchLabel: 'Read in English',
    switchShort: 'EN',
  },
  hero: {
    eyebrow: 'Código aberto · Android · Utreexo',
    titleA: 'Seu nó Bitcoin.',
    titleB: 'No seu bolso.',
    lead: 'O Mandacaru valida blocos e transações de Bitcoin direto no seu celular. Sem servidores de confiança, sem dezenas de gigabytes — só o seu próprio nó, resistindo em cerca de 260 MB como o cacto que resiste no sertão.',
    ctaPrimary: 'Baixar para Android',
    ctaSecondary: 'Ver no GitHub',
    note: 'Gratuito e de código aberto (MIT). Android 10+.',
    canvasLabel:
      'Ilustração 3D animada: um cacto mandacaru montado com blocos de Bitcoin, flutuando sobre um sertão estrelado.',
    versionLabel: 'Versão mais recente',
  },
  statsLabel: 'Mandacaru em números',
  stats: [
    { value: 260, prefix: '~', suffix: ' MB', label: 'de estado da blockchain na mainnet, graças ao Utreexo' },
    { value: 5, label: 'redes Bitcoin: Mainnet, Testnet, Testnet4, Signet e Regtest' },
    { value: 0, label: 'servidores de terceiros para verificar suas moedas' },
    { value: 100, suffix: '%', label: 'código aberto, licença MIT' },
  ],
  features: {
    title: 'Uma caixa de ferramentas completa, não só uma barra de sincronização',
    lead: 'Tudo para verificar, explorar e transmitir — rodando localmente no aparelho que você já tem.',
    items: [
      {
        icon: 'bolt',
        title: 'Leve',
        text: 'O Utreexo troca o conjunto de UTXOs de vários gigabytes por um acumulador compacto, e um nó validador cabe no celular.',
      },
      {
        icon: 'shield',
        title: 'Soberania',
        text: 'Valide você mesmo cada novo bloco e transação. Não confie, verifique — do seu próprio aparelho.',
      },
      {
        icon: 'plug',
        title: 'Servidor Electrum embutido',
        text: 'Conecte sua carteira ao seu próprio nó em vez do servidor de outra pessoa e mantenha seus endereços privados.',
      },
      {
        icon: 'wallet',
        title: 'Descritores de carteira',
        text: 'Carregue descritores de saída para acompanhar seus endereços e reescanear a blockchain atrás das suas transações.',
      },
      {
        icon: 'search',
        title: 'Transações e transmissão',
        text: 'Busque qualquer transação pelo txid, inspecione entradas e saídas e transmita transações brutas.',
      },
      {
        icon: 'cube',
        title: 'Explorador de blocos',
        text: 'Busque blocos por altura ou hash, leia cabeçalhos e acompanhe o estado da cadeia em tempo real.',
      },
      {
        icon: 'peers',
        title: 'Rede P2P',
        text: 'Veja seus pares com bandeiras geolocalizadas no próprio aparelho, conecte-se a nós específicos, desconecte ou faça ping.',
      },
      {
        icon: 'globe',
        title: 'Várias redes',
        text: 'Alterne entre Mainnet, Testnet, Testnet4, Signet e Regtest — ótimo para desenvolvedores e para quem está aprendendo.',
      },
      {
        icon: 'pulse',
        title: 'Diagnóstico',
        text: 'Acompanhe o progresso da sincronização, o tempo ativo e o uso de memória enquanto o nó roda em segundo plano.',
      },
    ],
  },
  how: {
    title: 'Como um nó cabe no seu bolso',
    lead: 'O Mandacaru é construído sobre o Floresta, um nó Bitcoin em Rust, e o Utreexo, um acumulador baseado em hashes criado por Tadge Dryja.',
    steps: [
      {
        title: 'Parte de um snapshot',
        text: 'Com o <code>assumeutreexo</code>, o nó começa de um estado conhecido do acumulador e fica pronto em minutos, não em dias.',
      },
      {
        title: 'Valida tudo o que é novo',
        text: 'A partir dessa altura, cada bloco, assinatura e regra de consenso é verificado no seu aparelho — sem terceiros de confiança.',
      },
      {
        title: 'Prova cada moeda',
        text: 'Cada entrada gasta chega com uma prova de inclusão contra o acumulador. Prova inválida significa bloco rejeitado.',
      },
      {
        title: 'Atende sua carteira',
        text: 'O servidor Electrum embutido deixa sua carteira favorita consultar o seu próprio nó pelo localhost.',
      },
    ],
    trustTitle: 'Transparente sobre confiança',
    trustText:
      'Assim como o <code>assumeutxo</code> do Bitcoin Core, o <code>assumeutreexo</code> confia em um snapshot fixo do histórico. Mas um snapshot errado não engana você em silêncio: as provas de inclusão vindas de pares honestos falhariam e o Mandacaru recusaria a cadeia. O pior caso é um nó que para, nunca um que aceita histórico inválido.',
  },
  screens: {
    title: 'Feito para pessoas',
    lead: 'Uma interface Material 3 limpa, com temas claro e escuro. Deslize pelas quatro telas principais.',
    light: 'Claro',
    dark: 'Escuro',
    themeLabel: 'Tema das capturas de tela',
    items: [
      {
        key: 'node',
        title: 'Nó',
        alt: 'Tela do nó mostrando a sincronização em 78%, informações da rede e pares conectados.',
      },
      {
        key: 'transactions',
        title: 'Transações',
        alt: 'Tela de transações com campo de busca por txid e opção de transmissão.',
      },
      {
        key: 'blockchain',
        title: 'Blockchain',
        alt: 'Tela da blockchain com busca de blocos, estado da cadeia e detalhes do cabeçalho.',
      },
      {
        key: 'settings',
        title: 'Configurações',
        alt: 'Tela de configurações com o endereço Electrum, descritores, seleção de rede e seção sobre.',
      },
    ],
  },
  pubky: {
    title: 'Sua sincronização vai com você',
    lead: 'Entre com o Pubky Ring e o Mandacaru guarda o acumulador do seu nó na sua própria conta Pubky. Assim, o próximo aparelho não começa do zero.',
    points: [
      'Continue em um celular novo',
      'Recupere o atraso a partir dos seus outros aparelhos',
      'Aproveite o progresso de quem você segue, se quiser',
      'Sua carteira nunca é enviada',
    ],
    note: 'Opcional, para a mainnet. Não tem conta? Crie uma em <a href="https://pubky.app">pubky.app</a> e depois exporte sua chave para o <a href="https://pubkyring.app">Pubky Ring</a>.',
    shots: [
      {
        key: 'signed_out',
        title: 'Entrar',
        alt: 'Cartão “Sync with Pubky” nas configurações, com os benefícios acima do botão “Sign in with Pubky Ring”.',
      },
      {
        key: 'signed_in',
        title: 'Progresso salvo',
        alt: 'Cartão “Sync with Pubky” depois de entrar, salvo no bloco 981.444, com opções para compartilhar e para usar acumuladores de amigos.',
      },
    ],
  },
  start: {
    title: 'Funcionando em três passos',
    lead: 'Sem terminal, sem arquivos de configuração.',
    steps: [
      {
        title: 'Instale e permita notificações',
        text: 'O nó roda como serviço em primeiro plano, então continua sincronizando depois que você sai do app.',
      },
      {
        title: 'Adicione seu descritor',
        text: 'Em <strong>Configurações › Descritores</strong>, cole o descritor de saída da sua carteira para acompanhar seus endereços.',
      },
      {
        title: 'Conecte sua carteira',
        text: 'Copie o endereço do servidor Electrum em <strong>Configurações</strong> e use-o em qualquer carteira que aceite um servidor Electrum personalizado.',
      },
    ],
  },
  download: {
    title: 'Baixe o Mandacaru',
    lead: 'Distribuído direto pelo GitHub — sem precisar de conta em loja de apps.',
    apk: {
      title: 'APK no GitHub',
      text: 'Versões para celulares ARM de 64 bits e emuladores x86_64.',
      cta: 'Baixar o APK mais recente',
    },
    obtainium: {
      title: 'Obtainium',
      text: 'Instale uma vez e receba atualizações automáticas direto das versões do GitHub.',
      cta: 'Adicionar ao Obtainium',
    },
    source: {
      title: 'Compile do código-fonte',
      text: 'Kotlin, Jetpack Compose e Rust. Clone, leia, compile.',
      cta: 'Ver o código',
    },
    requirementsTitle: 'Requisitos',
    requirements: [
      'Android 10 (API 29) ou mais recente',
      'Aparelho ARM de 64 bits (arm64-v8a) ou emulador x86_64',
      'Conexão com a internet — Wi-Fi recomendado na primeira sincronização',
    ],
    iosTitle: 'Por que não tem iOS?',
    iosText:
      'Um nó precisa continuar rodando em segundo plano para manter a conexão com os pares. O Android permite isso com um serviço em primeiro plano; o iOS suspende os apps segundos depois que saem da tela.',
  },
  name: {
    title: 'Por que “Mandacaru”?',
    text: 'O mandacaru é o cacto do sertão brasileiro. Fica verde durante as longas secas e floresce onde quase nada sobrevive — um símbolo de resistência. Como ele, este nó faz muito com muito pouco.',
  },
  faq: {
    title: 'Perguntas frequentes',
    items: [
      {
        q: 'O Mandacaru é uma carteira de Bitcoin?',
        a: 'Não. O Mandacaru é um <strong>nó</strong>: ele verifica a blockchain. Você continua usando sua carteira favorita e a conecta ao servidor Electrum embutido do Mandacaru, para que ela consulte o <em>seu</em> nó em vez de um servidor de terceiros.',
      },
      {
        q: 'É mesmo um nó completo?',
        a: 'É um nó totalmente validador a partir do snapshot inicial: cada novo bloco, transação, assinatura e regra de consenso é verificado no seu celular. Por padrão ele usa o <code>assumeutreexo</code> para não revalidar o histórico antigo, o mesmo tipo de troca do <code>assumeutxo</code> do Bitcoin Core.',
      },
      {
        q: 'Quanto espaço ele ocupa?',
        a: 'Graças ao Utreexo, o nó não guarda o conjunto de UTXOs, então o estado da cadeia fica em torno de 260 MB na mainnet, em vez de dezenas de gigabytes.',
      },
      {
        q: 'O que é Utreexo?',
        a: 'Utreexo é um acumulador dinâmico baseado em hashes. Em vez de guardar cada saída não gasta, o nó mantém algumas raízes de Merkle, e cada transação traz uma prova de que as moedas que ela gasta existem.',
      },
      {
        q: 'Para que serve a sincronização com o Pubky?',
        a: 'Ela salva o acumulador do seu nó, um pequeno resumo das moedas que existem, na sua conta Pubky. Um celular novo ou outro aparelho conectado à mesma conta pode continuar dali. O backup é privado, a menos que você ative o compartilhamento, e sua carteira nunca é enviada. Se você escolher usar os acumuladores de amigos, seu nó confia no ponto de partida deles e continua validando cada bloco seguinte.',
      },
      {
        q: 'É gratuito? É código aberto?',
        a: 'Sim, os dois. O Mandacaru tem licença MIT e todo o código está no GitHub. Ele é mantido por um único desenvolvedor no tempo livre; doações via Lightning são bem-vindas.',
      },
      {
        q: 'Está na Google Play ou no F-Droid?',
        a: 'As versões são publicadas no GitHub. Use o Obtainium para instalar e atualizar automaticamente a partir delas.',
      },
      {
        q: 'Posso usar na testnet ou na signet?',
        a: 'Sim. Mainnet, Testnet, Testnet4, Signet e Regtest são suportadas e podem ser trocadas nas Configurações.',
      },
    ],
  },
  footer: {
    tagline: 'Seu nó Bitcoin no celular.',
    donate: 'Apoie o desenvolvimento via Lightning',
    copy: 'Copiar',
    copied: 'Copiado!',
    related: 'Projetos relacionados',
    license: 'Licença MIT',
    privacy: 'Este site não usa cookies, rastreadores nem requisições a terceiros.',
    builtOn: 'Construído com',
  },
  banner: {
    text: 'This page is available in English.',
    accept: 'View in English',
    dismiss: 'Fechar',
  },
};
