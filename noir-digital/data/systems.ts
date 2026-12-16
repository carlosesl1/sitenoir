/**
 * The systems NOIR builds and runs, each with a page at `/sistemas/<slug>`.
 * Only what the product already does goes here: no client counts, results or prices that are not live.
 */

import type { SpectralTone } from "@/components/filament/FilamentPaths";

export type SystemSlug = "mizeo" | "clareza" | "taste";

export interface SystemFeature {
  readonly title: string;
  readonly body: string;
}

export interface SystemStep {
  readonly title: string;
  readonly body: string;
}

export interface SystemScreen {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  /** Phone screens stand narrow beside the wide ones, all at one height. */
  readonly device: "desktop" | "phone";
}

export interface SystemProduct {
  readonly slug: SystemSlug;
  /** Product names stay the same in every language. */
  readonly name: string;
  /** The colour its icon lights up with, on the card and on its page. */
  readonly tone: SpectralTone;
  readonly category: string;
  /** Where the product stands today, in two or three words. */
  readonly status: string;
  /** One sentence for the card. */
  readonly summary: string;
  readonly headline: string;
  readonly description: string;
  readonly seoDescription: string;
  readonly audience: string;
  readonly problem: string;
  readonly features: readonly SystemFeature[];
  readonly steps: readonly SystemStep[];
  readonly platforms: readonly string[];
  /** Real screens of the product, from its own app or its public demo. */
  readonly screens: readonly SystemScreen[];
  /** Said under the screens: what is sample data, what was made by AI. */
  readonly screensNote: string;
  readonly closing: {
    readonly title: string;
    readonly body: string;
    readonly action: string;
    /** Where the main action goes; the contact page when left out. */
    readonly href?: string;
  };
  /** The product's own site, when it has one in the air. */
  readonly website?: {
    readonly href: string;
    readonly domain: string;
    readonly label: string;
  };
}

export const systems: readonly SystemProduct[] = [
  {
    slug: "mizeo",
    name: "Mizeo",
    tone: "orange",
    category: "Operação de restaurantes",
    status: "Piloto aberto",
    summary:
      "Cardápio digital, cozinha, ficha técnica, compras e estoque do restaurante num sistema só.",
    headline: "Do pedido na mesa ao estoque, tudo num lugar só.",
    description:
      "O Mizeo junta cardápio digital com QR, tela da cozinha, ficha técnica com CMV, compras com fornecedores e contagem de estoque por foto. Cada parte alimenta a próxima, a partir de um cadastro só.",
    seoDescription:
      "Mizeo, sistema para restaurantes criado pela NOIR Digital: cardápio digital com QR, tela da cozinha, ficha técnica e CMV, compras e contagem de estoque por foto.",
    audience:
      "Restaurantes que ainda recebem pedidos no papel ou no WhatsApp, contam o estoque em folha e não sabem quanto custa cada prato. Também atende quem compra e controla o estoque de mais de uma unidade.",
    problem:
      "Ele nasceu numa operação em que a contagem semanal de estoque era digitada folha por folha, durante dias. A equipe continua contando no papel: o Mizeo lê a foto da folha e a digitação some.",
    features: [
      {
        title: "Cardápio digital e pedidos",
        body: "Cardápio com a marca da casa, QR por mesa, pedidos para retirada e entrega e botão de esgotado com um toque. O cliente não precisa baixar app.",
      },
      {
        title: "Tela da cozinha",
        body: "Pedidos em colunas de novos, em preparo e prontos, com o tempo de cada um, aviso de atraso, comanda impressa e mensagem de pedido pronto no WhatsApp.",
      },
      {
        title: "Ficha técnica e CMV",
        body: "Ficha por porção, com o custo calculado pelo último preço pago. Quando o prato sai da cozinha, os insumos saem do estoque.",
      },
      {
        title: "Compras e fornecedores",
        body: "Um pedido ao fornecedor dividido entre as unidades, com mensagem pronta no WhatsApp e acompanhamento até o recebimento, que já entra no estoque.",
      },
      {
        title: "Estoque por foto",
        body: "A equipe fotografa a folha de contagem e o sistema lê as quantidades no próprio celular. Nada é salvo sem conferência, e o esperado aparece ao lado do contado.",
      },
      {
        title: "Painel do gestor",
        body: "Pratos mais vendidos, progresso de cada unidade e divergências de estoque, com histórico e exportação para Excel.",
      },
    ],
    steps: [
      {
        title: "Um cadastro só",
        body: "Na implantação, a nossa equipe monta produtos, pratos e unidades a partir da planilha que o restaurante já usa.",
      },
      {
        title: "Pedido e cozinha",
        body: "O cliente pede pelo QR ou o balcão lança o pedido. A cozinha vê na tela e marca o que ficou pronto.",
      },
      {
        title: "Compra e estoque",
        body: "Cada venda baixa os insumos, cada compra recebida entra no estoque e o preço pago vira custo.",
      },
      {
        title: "Contagem conferida",
        body: "Na contagem, a foto da folha vira números e o gestor confere só as diferenças.",
      },
    ],
    platforms: ["Celular", "Tablet", "Computador", "TV da cozinha"],
    screens: [
      {
        src: "/systems/mizeo-cozinha.webp",
        alt: "Tela da cozinha do Mizeo com pedidos nas colunas Novos, Em preparo e Prontos",
        width: 1600,
        height: 804,
        device: "desktop",
      },
      {
        src: "/systems/mizeo-cardapio.webp",
        alt: "Cardápio digital do Mizeo no celular, com os pratos da casa e o botão para ver o pedido",
        width: 600,
        height: 1281,
        device: "phone",
      },
    ],
    screensNote: "Demonstração com pedidos e pratos fictícios.",
    closing: {
      title: "Seu restaurante pode entrar no piloto.",
      body: "Estamos abrindo o Mizeo para os primeiros restaurantes, com implantação feita pela nossa equipe e acompanhamento da primeira contagem.",
      action: "Quero participar do piloto",
    },
  },
  {
    slug: "clareza",
    name: "Clareza",
    tone: "yellow",
    category: "Projetos com agentes de IA",
    status: "Cadastro aberto",
    summary:
      "Um painel para ver o que seus agentes de IA fizeram, decidir o que depende de você e continuar de onde parou.",
    headline: "Retome de onde parou.",
    description:
      "O Clareza reúne os projetos que você toca com agentes de IA. Cada agente registra o que fez, os pedidos de decisão chegam num lugar só e a próxima conversa já começa sabendo o que foi feito, o que foi decidido e o que falta.",
    seoDescription:
      "Clareza, gerenciador de projetos com agentes de IA criado pela NOIR Digital: veja o que cada agente fez, responda às decisões e continue de onde parou.",
    audience:
      "Quem toca mais de um projeto com IA ao mesmo tempo: desenvolver um produto, entregar trabalhos para clientes ou melhorar a operação da empresa.",
    problem:
      "Com vários agentes, a atualização fica numa conversa e a decisão pendente em outra. O Clareza não é outra IA: os agentes seguem nas ferramentas de sempre e registram o progresso num painel só.",
    features: [
      {
        title: "Visão geral",
        body: "Andamento, percentual concluído e próximo passo de cada projeto, numa tela só.",
      },
      {
        title: "Decisões num lugar só",
        body: "Os pedidos dos agentes chegam com o motivo e até quatro respostas prontas, respondidas com um toque.",
      },
      {
        title: "Resumo para continuar",
        body: "Feito, decidido e falta: o próximo agente retoma dali, sem você contar a história de novo.",
      },
      {
        title: "Plano e entregas aprovados",
        body: "Você aprova as tarefas que os agentes propõem e revisa cada entrega, ou pede ajuste.",
      },
      {
        title: "Página para clientes",
        body: "Um link de acompanhamento que pode ser revogado, sem mostrar agentes, pedidos ou notas internas.",
      },
      {
        title: "Permissões e avisos",
        body: "Cada conexão tem acesso por projeto e com validade. Os avisos chegam no navegador e por e-mail, com horário de silêncio.",
      },
    ],
    steps: [
      {
        title: "Conecte seus agentes",
        body: "Codex, Claude Code, ChatGPT e outras ferramentas compatíveis com MCP entram com login e permissão por projeto.",
      },
      {
        title: "Os agentes registram",
        body: "Enquanto trabalham, eles anotam o que fizeram, o que decidiram e o que precisa de você.",
      },
      {
        title: "Você decide",
        body: "Responda aos pedidos no painel, no celular ou na própria conversa com o agente.",
      },
      {
        title: "A próxima conversa continua",
        body: "Outro agente, ou o mesmo numa conversa nova, começa pelo resumo e segue do ponto certo.",
      },
    ],
    platforms: ["Navegador", "Celular", "Codex", "Claude Code", "ChatGPT", "Agentes com MCP"],
    screens: [
      {
        src: "/systems/clareza-visao-geral.webp",
        alt: "Visão geral do Clareza no computador, com os projetos, uma decisão pendente e a atividade recente dos agentes",
        width: 1600,
        height: 1000,
        device: "desktop",
      },
      {
        src: "/systems/clareza-decisoes.webp",
        alt: "Tela Para você do Clareza no celular, com um pedido do agente e três respostas prontas",
        width: 600,
        height: 1298,
        device: "phone",
      },
    ],
    screensNote: "Projetos de exemplo.",
    closing: {
      title: "Comece com o plano gratuito.",
      body: "O plano gratuito tem três projetos ativos e duas conexões de agentes, sem cartão e sem convite.",
      action: "Criar conta grátis",
      href: "https://app.useclareza.com/",
    },
    website: {
      href: "https://useclareza.com/",
      domain: "useclareza.com",
      label: "Conhecer o site do Clareza",
    },
  },
  {
    slug: "taste",
    name: "TASTE",
    tone: "violet",
    category: "Moda com IA",
    status: "Em teste",
    summary:
      "Uma foto de corpo inteiro vira três looks na própria pessoa, com peças reais e o link de onde comprar cada uma.",
    headline: "Uma foto. Três looks em você.",
    description:
      "No TASTE, a pessoa envia uma foto de corpo inteiro e escolhe a ocasião. Em cerca de um minuto, a IA monta três looks na própria foto, com peças que existem de verdade e o link da loja de cada uma.",
    seoDescription:
      "TASTE, app de moda criado pela NOIR Digital: envie uma foto, escolha a ocasião e veja três looks montados em você, com peças reais para comprar.",
    audience:
      "Mulheres que gostam de descobrir looks novos e compram roupa pela internet, mas querem saber como a peça fica antes de pagar.",
    problem:
      "Na loja, a peça aparece sozinha ou numa modelo, e fica difícil imaginar como ela fica no próprio corpo. O TASTE mostra a combinação pronta em você e diz onde comprar cada parte.",
    features: [
      {
        title: "Três looks em você",
        body: "Dia a dia, trabalho, jantar ou o que a pessoa descrever, com o clima do dia. Os looks aparecem na própria foto em menos de um minuto.",
      },
      {
        title: "Peça por peça, com link",
        body: "Cada peça do look leva ao anúncio da loja, para comprar só o que fizer sentido.",
      },
      {
        title: "Comparar e trocar",
        body: "Look em tela cheia, troca com um gesto e comparação lado a lado com a foto original.",
      },
      {
        title: "A peça em outra cor",
        body: "A mesma peça em outra cor, vista no próprio corpo, antes de decidir.",
      },
      {
        title: "Armário",
        body: "A pessoa fotografa as roupas que já tem e o app reconhece cada peça para montar looks com elas.",
      },
      {
        title: "Favoritos e opinião",
        body: "Salvar os looks preferidos, pedir novas combinações e compartilhar a imagem, sempre com o aviso de que foi criada por IA.",
      },
    ],
    steps: [
      {
        title: "Uma foto",
        body: "A pessoa envia uma foto de corpo inteiro, ou experimenta o app com uma pessoa de exemplo.",
      },
      {
        title: "A ocasião",
        body: "Escolhe para onde vai e como está o tempo.",
      },
      {
        title: "Três looks",
        body: "A IA monta três combinações com peças reais do catálogo, na própria foto.",
      },
      {
        title: "A compra",
        body: "Cada peça abre a loja. A foto enviada é apagada em sete dias.",
      },
    ],
    platforms: ["Celular", "Computador", "Android em teste"],
    screens: [
      {
        src: "/systems/taste-boas-vindas.webp",
        alt: "Tela de boas-vindas do TASTE com a frase Uma foto. Três looks em você.",
        width: 600,
        height: 1298,
        device: "phone",
      },
      {
        src: "/systems/taste-looks-prontos.webp",
        alt: "Tela do TASTE com os três looks prontos para a ocasião Trabalho",
        width: 600,
        height: 1298,
        device: "phone",
      },
      {
        src: "/systems/taste-comparar.webp",
        alt: "Tela do TASTE comparando os três looks lado a lado",
        width: 600,
        height: 1298,
        device: "phone",
      },
    ],
    screensNote: "Telas do app em teste. Pessoas e looks criados por IA.",
    closing: {
      title: "Quer experimentar o TASTE?",
      body: "O TASTE está em teste com um grupo pequeno de pessoas. Fale com a gente para entrar na próxima rodada.",
      action: "Pedir acesso ao teste",
    },
  },
];

export function getSystem(slug: string): SystemProduct | undefined {
  return systems.find((system) => system.slug === slug);
}
