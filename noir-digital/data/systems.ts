/**
 * The systems NOIR builds and runs, each with a page at `/sistemas/<slug>`.
 * Only what the product already does goes here: no client counts, results or prices that are not live.
 * Words are few on purpose. A title has up to seven, a line up to eighteen, and a picture says the rest.
 * Phones take a copy of each picture, cut around its focus. After changing either, run
 * `node scripts/stage-phone-pictures.mjs`.
 */

import type { SpectralTone } from "@/components/filament/FilamentPaths";
import type { Figure } from "@/components/stage/Lineup";
import type { MomentContent } from "@/components/stage/Moment";
import type { Picture } from "@/components/stage/Picture";

export type SystemSlug = "mizeo" | "clareza" | "taste";

export interface SystemOpening {
  /** One entry for each line of the title on a computer. */
  readonly title: readonly string[];
  readonly line: string;
  /** Who stands on the stage: the wide screen with a phone in front, or a phone among four people. */
  readonly cast:
    | { readonly wide: Picture; readonly phone: Picture }
    | { readonly phone: Picture; readonly figures: readonly [Figure, Figure, Figure, Figure] };
  /** A second way in, said as a plain link beside the button. */
  readonly link?: { readonly label: string; readonly href: string };
}

export interface SystemScene {
  readonly title: string;
  readonly line: string;
  readonly photo: Picture;
  readonly focus?: string;
  /** What comes out of the photo: a phone with the result, or a piece of the product. */
  readonly phone?: Picture;
  readonly piece?: Picture;
}

export interface SystemClosing {
  readonly title: string;
  readonly line: string;
  readonly action: string;
  /** Where the main action goes; the contact page when left out. */
  readonly href?: string;
  /** The world the product belongs to, large and lit. */
  readonly photo: Picture;
  readonly focus?: string;
}

export interface SystemProduct {
  readonly slug: SystemSlug;
  /** Product names stay the same in every language. */
  readonly name: string;
  /** The colour of its light, on the icon and on the stage. */
  readonly tone: SpectralTone;
  readonly category: string;
  readonly seoDescription: string;
  readonly opening: SystemOpening;
  readonly tour: {
    readonly title: string;
    readonly line: string;
    readonly moments: readonly MomentContent[];
  };
  readonly scene?: SystemScene;
  readonly closing: SystemClosing;
  /** What is sample data and which pictures are not of the product. */
  readonly note: string;
}

export const systems: readonly SystemProduct[] = [
  {
    slug: "mizeo",
    name: "Mizeo",
    tone: "orange",
    category: "Operação de restaurantes",
    seoDescription:
      "Mizeo, sistema para restaurantes criado pela NOIR Digital: cardápio digital com QR, tela da cozinha, ficha técnica e CMV, compras e contagem de estoque por foto.",
    opening: {
      title: ["Do pedido ao estoque,", "num só lugar"],
      line: "O sistema que liga o cardápio, a cozinha, a compra e o estoque do seu restaurante.",
      cast: {
        wide: {
          src: "/systems/mizeo-tela-cozinha.webp",
          alt: "Tela da cozinha do Mizeo com pedidos nas colunas Novos, Em preparo e Prontos",
          width: 1800,
          height: 1203,
        },
        phone: {
          src: "/systems/mizeo-cardapio.webp",
          alt: "Cardápio digital do Mizeo no celular, com os pratos da casa e o botão para ver o pedido",
          width: 600,
          height: 1281,
        },
      },
      link: { label: "Abrir a demonstração", href: "https://mizeo.noirdigital.com.br/demo" },
    },
    tour: {
      title: "Siga um risoto",
      line: "Um pedido só move a cozinha, o estoque e a compra.",
      moments: [
        {
          title: "Pedido",
          line: "O cliente lê o QR da mesa e pede pelo celular.",
          photo: { src: "/systems/mizeo-foto-mesa.webp", alt: "", width: 1400, height: 933 },
          focus: "0% 50%",
          piece: {
            src: "/systems/mizeo-pedido.webp",
            alt: "Risoto de cogumelos no cardápio do Mizeo, com foto, preço e botão de adicionar",
            width: 900,
            height: 1372,
          },
          place: "beside",
          size: "wide",
        },
        {
          title: "Cozinha",
          line: "O pedido aparece na tela na hora.",
          photo: { src: "/systems/mizeo-foto-cozinha.webp", alt: "", width: 1400, height: 933 },
          focus: "9% 50%",
          piece: {
            src: "/systems/mizeo-comanda.webp",
            alt: "Pedido da mesa 4 na tela da cozinha, com dois risotos de cogumelos",
            width: 900,
            height: 727,
          },
          place: "low",
          size: "narrow",
        },
        {
          title: "Estoque",
          line: "Prato pronto, os ingredientes saem do estoque.",
          photo: { src: "/systems/mizeo-foto-ficha.webp", alt: "", width: 1120, height: 1400 },
          focus: "50% 100%",
          piece: {
            src: "/systems/mizeo-ficha.webp",
            alt: "Ficha técnica do risoto com a quantidade de cada ingrediente e o custo por porção",
            width: 1500,
            height: 494,
          },
          place: "bleed",
          size: "narrow",
        },
        {
          title: "Compra",
          line: "O que está acabando já entra na sugestão de compra.",
          photo: { src: "/systems/mizeo-foto-compra.webp", alt: "", width: 1280, height: 1056 },
          focus: "0% 50%",
          piece: {
            src: "/systems/mizeo-compra.webp",
            alt: "Sugestão de compra do Mizeo, com cogumelo paris abaixo do ideal",
            width: 900,
            height: 675,
          },
          place: "beside",
          size: "wide",
        },
      ],
    },
    scene: {
      title: "A foto da folha vira estoque",
      line: "A equipe continua contando no papel. O Mizeo lê a foto e você confere.",
      photo: { src: "/systems/mizeo-foto-folha.webp", alt: "", width: 1122, height: 1402 },
      phone: {
        src: "/systems/mizeo-contagem.webp",
        alt: "Contagem de estoque do Mizeo no celular, com o botão para fotografar a folha",
        width: 780,
        height: 1688,
      },
    },
    closing: {
      title: "Seu restaurante pode entrar no piloto",
      line: "Nossa equipe implanta e acompanha a primeira contagem.",
      action: "Quero participar do piloto",
      photo: { src: "/systems/mizeo-foto-prato.webp", alt: "", width: 1120, height: 1400 },
      focus: "50% 82%",
    },
    note: "Telas reais do Mizeo, com pedidos fictícios. Fotos ilustrativas.",
  },
  {
    slug: "clareza",
    name: "Clareza",
    tone: "yellow",
    category: "Projetos com agentes de IA",
    seoDescription:
      "Clareza, gerenciador de projetos com agentes de IA criado pela NOIR Digital: veja o que cada agente fez, responda às decisões e continue de onde parou.",
    opening: {
      title: ["Retome de", "onde parou"],
      line: "Um painel só para o trabalho dos seus agentes no Codex, no Claude Code e no ChatGPT.",
      cast: {
        wide: {
          src: "/systems/clareza-painel.webp",
          alt: "Visão geral do Clareza no computador, com os projetos, uma decisão pendente e a atividade recente dos agentes",
          width: 1800,
          height: 1125,
        },
        phone: {
          src: "/systems/clareza-para-voce.webp",
          alt: "Tela Para você do Clareza no celular, com um pedido do agente e três respostas prontas",
          width: 780,
          height: 1688,
        },
      },
      link: { label: "Conhecer o site do Clareza", href: "https://useclareza.com/" },
    },
    tour: {
      title: "Siga um projeto",
      line: "Os agentes trabalham. Você acompanha e decide.",
      moments: [
        {
          title: "Veja",
          line: "O andamento de cada projeto, numa tela só.",
          photo: { src: "/systems/clareza-ceu-manha.webp", alt: "", width: 1500, height: 844 },
          focus: "92% 50%",
          piece: {
            src: "/systems/clareza-projetos.webp",
            alt: "Lista de projetos do Clareza com o agente e o percentual concluído de cada um",
            width: 900,
            height: 977,
          },
          place: "beside",
          size: "wide",
        },
        {
          title: "Decida",
          line: "O agente pergunta e você responde com um toque.",
          photo: { src: "/systems/clareza-ceu-dia.webp", alt: "", width: 1500, height: 844 },
          focus: "82% 50%",
          piece: {
            src: "/systems/clareza-pedido.webp",
            alt: "Pedido de um agente no Clareza com três respostas prontas para o frete da loja",
            width: 900,
            height: 789,
          },
          place: "low",
          size: "narrow",
        },
        {
          title: "Aprove",
          line: "Cada entrega passa por você, ou volta com ajuste.",
          photo: { src: "/systems/clareza-ceu-tarde.webp", alt: "", width: 1500, height: 844 },
          focus: "44% 50%",
          piece: {
            src: "/systems/clareza-entrega.webp",
            alt: "Entrega concluída por um agente no Clareza, com os botões Aprovar e Pedir ajuste",
            width: 900,
            height: 630,
          },
          place: "low",
          size: "narrow",
        },
        {
          title: "Retome",
          line: "A próxima conversa já sabe o que falta.",
          photo: { src: "/systems/clareza-ceu-noite.webp", alt: "", width: 1500, height: 844 },
          focus: "36% 50%",
          piece: {
            src: "/systems/clareza-retomar.webp",
            alt: "Resumo de um projeto no Clareza, com o prazo e o que falta primeiro",
            width: 900,
            height: 737,
          },
          place: "beside",
          size: "wide",
        },
      ],
    },
    closing: {
      title: "Comece de graça",
      line: "Três projetos e duas conexões de agentes, sem cartão.",
      action: "Criar conta grátis",
      href: "https://app.useclareza.com/",
      photo: { src: "/systems/clareza-ceu-dourada.webp", alt: "", width: 1800, height: 1012 },
      focus: "50% 60%",
    },
    note: "Telas reais do Clareza, com projetos de exemplo.",
  },
  {
    slug: "taste",
    name: "TASTE",
    tone: "violet",
    category: "Moda com IA",
    seoDescription:
      "TASTE, app de moda criado pela NOIR Digital: envie uma foto, escolha a ocasião e veja três looks montados em você, com peças reais para comprar.",
    opening: {
      title: ["Uma foto.", "Três looks em você."],
      line: "O app que veste você com peças reais e mostra onde comprar cada uma.",
      cast: {
        phone: {
          src: "/systems/taste-abertura.webp",
          alt: "Tela de boas-vindas do TASTE com a frase Uma foto. Três looks em você.",
          width: 600,
          height: 1298,
        },
        figures: [
          {
            src: "/systems/taste-foto.webp",
            alt: "Mulher de regata branca e calça jeans, na foto de partida",
            width: 840,
            height: 1260,
            label: "Sua foto",
          },
          {
            src: "/systems/taste-look-1.webp",
            alt: "A mesma mulher com um vestido longo de cetim vinho",
            width: 840,
            height: 1260,
          },
          {
            src: "/systems/taste-look-2.webp",
            alt: "A mesma mulher com blusa e calça de cetim claro",
            width: 840,
            height: 1260,
          },
          {
            src: "/systems/taste-look-3.webp",
            alt: "A mesma mulher com um conjunto de alfaiataria preto",
            width: 840,
            height: 1260,
          },
        ],
      },
    },
    tour: {
      title: "Para onde você vai?",
      line: "Escolha a ocasião. O look aparece em você em cerca de um minuto.",
      moments: [
        {
          title: "Trabalho",
          photo: {
            src: "/systems/taste-trabalho.webp",
            alt: "Look de trabalho com blazer e calça claros",
            width: 840,
            height: 1260,
          },
          piece: {
            src: "/systems/taste-trabalho-antes.webp",
            alt: "Foto enviada, de camiseta e jeans",
            width: 300,
            height: 450,
          },
          place: "corner",
          size: "quarter",
        },
        {
          title: "Jantar",
          photo: {
            src: "/systems/taste-jantar.webp",
            alt: "Look de jantar com vestido de cetim verde",
            width: 840,
            height: 1260,
          },
          piece: {
            src: "/systems/taste-jantar-antes.webp",
            alt: "Foto enviada, de regata e jeans",
            width: 300,
            height: 450,
          },
          place: "corner",
          size: "quarter",
        },
        {
          title: "Festa",
          photo: {
            src: "/systems/taste-festa.webp",
            alt: "Look de festa com vestido curto de paetê",
            width: 840,
            height: 1260,
          },
          piece: {
            src: "/systems/taste-festa-antes.webp",
            alt: "Foto enviada, de camiseta preta e jeans",
            width: 300,
            height: 450,
          },
          place: "corner",
          size: "quarter",
        },
        {
          title: "Dia a dia",
          photo: {
            src: "/systems/taste-dia-a-dia.webp",
            alt: "Look do dia a dia com blusa rosa e bermuda",
            width: 840,
            height: 1260,
          },
          piece: {
            src: "/systems/taste-dia-a-dia-antes.webp",
            alt: "Foto enviada, de camiseta cinza e jeans",
            width: 300,
            height: 450,
          },
          place: "corner",
          size: "quarter",
        },
      ],
    },
    scene: {
      title: "Gostou? Compre a peça",
      line: "No app, cada peça é de uma loja de verdade e abre o anúncio dela.",
      photo: {
        src: "/systems/taste-look-2.webp",
        alt: "",
        width: 840,
        height: 1260,
      },
      focus: "50% 24%",
      piece: {
        src: "/systems/taste-pecas.webp",
        alt: "As quatro peças do look: blusa, calça, bolsa e sandália",
        width: 900,
        height: 1080,
      },
    },
    closing: {
      title: "Quer experimentar o TASTE?",
      line: "O app está em teste com um grupo pequeno. Fale com a gente para entrar.",
      action: "Pedir acesso ao teste",
      photo: { src: "/systems/taste-cetim.webp", alt: "", width: 1500, height: 1091 },
      focus: "50% 0%",
    },
    note: "App em teste. Pessoas, looks e peças desta página foram criados por IA.",
  },
];

export function getSystem(slug: string): SystemProduct | undefined {
  return systems.find((system) => system.slug === slug);
}
