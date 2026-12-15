import { describe, expect, it } from "vitest";
import { symbolFor } from "./symbols";

describe("symbolFor", () => {
  it("reconhece cada sistema pelo nome, com ou sem acento", () => {
    expect(symbolFor("system", "Sistema Convencional", 0)).toBe("convencional");
    expect(symbolFor("system", "Sistema a Vácuo", 1)).toBe("vacuo");
    expect(symbolFor("system", "SISTEMA A VACUO", 0)).toBe("vacuo");
    expect(symbolFor("system", "Aquecimento de Piscinas", 2)).toBe("piscina");
  });

  it("o nome vale mais que a posição: reordenar no painel não troca os desenhos", () => {
    expect(symbolFor("system", "Aquecimento de Piscinas", 0)).toBe("piscina");
    expect(symbolFor("system", "Sistema Convencional", 2)).toBe("convencional");
  });

  it("sistema com nome desconhecido ganha o desenho genérico, nunca o de outro sistema", () => {
    expect(symbolFor("system", "Linha Premium", 1)).toBe("solar");
    expect(symbolFor("system", undefined, 0)).toBe("solar");
  });

  it("nos demais grupos, nome desconhecido usa o símbolo da posição e nunca fica sem símbolo", () => {
    expect(symbolFor("benefit", "Outro motivo", 1)).toBe("valorizacao");
    expect(symbolFor("benefit", "", 40)).toBeTruthy();
    expect(symbolFor("step", undefined, 9)).toBeTruthy();
  });

  it("segmentos atendidos", () => {
    expect(symbolFor("segment", "Residencial", 0)).toBe("casa");
    expect(symbolFor("segment", "Comercial", 1)).toBe("comercio");
    expect(symbolFor("segment", "Condomínios", 2)).toBe("predios");
    expect(symbolFor("segment", "Industrial", 0)).toBe("industria");
  });

  it("serviços especializados", () => {
    expect(symbolFor("service", "Instalação Profissional", 0)).toBe("instalacao");
    expect(symbolFor("service", "Manutenção Preventiva e Corretiva", 1)).toBe("manutencao");
    expect(symbolFor("service", "Consultoria Técnica Personalizada", 2)).toBe("consultoria");
  });

  it("benefícios", () => {
    expect(symbolFor("benefit", "Economia na Conta de Energia", 0)).toBe("economia");
    expect(symbolFor("benefit", "Valorização do Imóvel", 1)).toBe("valorizacao");
    expect(symbolFor("benefit", "Sustentabilidade Real", 2)).toBe("sustentavel");
    expect(symbolFor("benefit", "Conforto o Ano Todo", 3)).toBe("conforto");
    expect(symbolFor("benefit", "Baixa Manutenção", 4)).toBe("duravel");
    expect(symbolFor("benefit", "Equipamentos Garantidos", 5)).toBe("garantia");
  });

  it("passos do atendimento", () => {
    expect(symbolFor("step", "Fale Conosco", 0)).toBe("conversa");
    expect(symbolFor("step", "Consultoria e Orçamento", 1)).toBe("consultoria");
    expect(symbolFor("step", "Instalação Profissional", 2)).toBe("instalacao");
    expect(symbolFor("step", "Água Quente Garantida", 3)).toBe("agua-quente");
  });
});
