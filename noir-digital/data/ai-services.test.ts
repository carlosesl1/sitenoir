import { describe, expect, it } from "vitest";
import { aiServices } from "./ai-services";

describe("aiServices", () => {
  it("defines the six approved AI offers in their editorial order", () => {
    expect(aiServices).toEqual([
      {
        id: "process-automation",
        label: "Automação de processos",
        code: "AUTOMATION",
        glyph: "automation",
        tone: "red",
        description:
          "Eliminamos tarefas repetitivas e construímos fluxos inteligentes para ganhar tempo, reduzir erros e escalar com eficiência.",
      },
      {
        id: "custom-software",
        label: "Softwares sob medida",
        code: "SOFTWARE",
        glyph: "software",
        tone: "orange",
        description:
          "Soluções inteligentes e personalizadas com IA no core, alinhadas aos seus objetivos, dados e processos.",
      },
      {
        id: "ai-copilots",
        label: "Copilotos de IA",
        code: "COPILOTS",
        glyph: "copilots",
        tone: "yellow",
        description:
          "Assistentes inteligentes que trabalham com seu time, aceleram entregas e elevam a produtividade.",
      },
      {
        id: "ai-agents",
        label: "Agentes de IA",
        code: "AGENTS",
        glyph: "agents",
        tone: "green",
        description:
          "Agentes autônomos que executam, monitoram e otimizam processos com autonomia e consistência.",
      },
      {
        id: "smart-integration",
        label: "Integração inteligente",
        code: "INTEGRATION",
        glyph: "integration",
        tone: "blue",
        description:
          "Conectamos a IA aos seus sistemas, dados e ferramentas para uma operação fluida e centralizada.",
      },
      {
        id: "ai-first-company",
        label: "Empresa AI First",
        code: "AI FIRST",
        glyph: "ai-first",
        tone: "violet",
        description:
          "Transformamos sua cultura, estratégia e operação para colocar a IA no centro das decisões e do crescimento.",
      },
    ]);
  });

  it("keeps service identifiers and technical codes unique", () => {
    expect(new Set(aiServices.map(({ id }) => id))).toHaveLength(aiServices.length);
    expect(new Set(aiServices.map(({ code }) => code))).toHaveLength(aiServices.length);
  });
});
