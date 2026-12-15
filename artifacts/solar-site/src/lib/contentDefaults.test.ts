import { describe, expect, it } from "vitest";
import { withDefaults } from "./contentDefaults";
import { EXPLAINERS } from "./explainer";
import { DEFAULT_THEME } from "./theme";

describe("withDefaults", () => {
  it("preenche o tema quando não há conteúdo", () => {
    expect(withDefaults(null).theme.colors).toEqual(DEFAULT_THEME);
  });
  it("o conteúdo salvo vence os padrões, chave a chave", () => {
    expect(
      withDefaults({ theme: { colors: { sol: "#000000" } } }).theme.colors,
    ).toEqual({ ...DEFAULT_THEME, sol: "#000000" });
  });
  it("não mescla listas: a lista salva vence", () => {
    expect(withDefaults({ numbers: [] as unknown[] }).numbers).toEqual([]);
  });
  it("preserva chaves existentes", () => {
    expect(withDefaults({ hero: { titleLine1: "X" } }).hero.titleLine1).toBe("X");
  });
  it("não muta a entrada", () => {
    const input = { hero: { titleLine1: "X" } };
    withDefaults(input);
    expect(input).toEqual({ hero: { titleLine1: "X" } });
  });

  describe("fotos da galeria", () => {
    const project = (extra: Record<string, unknown>) =>
      withDefaults({ gallery: { projects: [{ src: "/a.jpg", alt: "", label: "", ...extra }] } }).gallery.projects[0];

    it("cada foto ganha os campos de sistema, local e descrição do serviço", () => {
      expect(project({ label: "Obra" })).toEqual({
        src: "/a.jpg",
        alt: "",
        label: "Obra",
        system: "",
        place: "",
        story: "",
      });
    });

    it("quando a legenda diz qual é o sistema, o nome e a descrição já vêm preenchidos", () => {
      const filled = project({ label: "Sistema a Vácuo— Residencial" });
      expect(filled.system).toBe("Sistema a Vácuo");
      expect(filled.story).toBe(EXPLAINERS.vacuo.summary);
    });

    it("sem pista na legenda, usa a descrição da imagem para reconhecer o sistema", () => {
      const filled = project({ label: "Sistema Solar — Comercial", alt: "Aquecimento solar de piscina com coletores" });
      expect(filled.system).toBe("Aquecimento de Piscina");
      expect(filled.story).toBe(EXPLAINERS.piscina.summary);
    });

    it("o que foi salvo no painel vence, inclusive um campo deixado em branco", () => {
      const saved = project({ label: "Sistema Convencional", system: "Boiler de 400 litros", story: "" });
      expect(saved.system).toBe("Boiler de 400 litros");
      expect(saved.story).toBe("");
    });
  });

  describe("explicação animada dos sistemas", () => {
    const system = (extra: Record<string, unknown>) =>
      withDefaults({ services: { systems: [{ title: "", description: "", ...extra }] } }).services.systems[0];

    it("sistema reconhecido pelo nome ganha os textos da explicação para editar", () => {
      const explain = system({ title: "Sistema Convencional" }).explain;
      expect(explain.steps).toEqual(EXPLAINERS.convencional.steps);
      expect(explain.endTitle).toBe(EXPLAINERS.convencional.closing.title);
      expect(explain.endText).toBe(EXPLAINERS.convencional.closing.text);
      expect(explain.whatsappButton).toBe("Pedir orçamento pelo WhatsApp");
    });

    it("sistema com nome desconhecido fica sem explicação", () => {
      expect(system({ title: "Linha Premium" })).not.toHaveProperty("explain");
    });

    it("textos já editados no painel são mantidos", () => {
      const edited = { steps: [{ title: "Meu passo", text: "Meu texto" }], endTitle: "Fim", endText: "", whatsappButton: "Chamar" };
      expect(system({ title: "Sistema a Vácuo", explain: edited }).explain).toEqual(edited);
    });

    it("os padrões entregues são cópias: editar um não altera o outro", () => {
      const first = system({ title: "Sistema a Vácuo" });
      first.explain.steps[0].title = "alterado";
      expect(system({ title: "Sistema a Vácuo" }).explain.steps[0].title).toBe(EXPLAINERS.vacuo.steps[0].title);
    });
  });

  it("a galeria ganha o botão de orçamento que aparece ao abrir uma foto", () => {
    expect(withDefaults({ gallery: { title: "Trabalhos" } }).gallery.projectButton).toBe("Quero um projeto assim");
  });

  it("botão da galeria apagado no painel continua apagado", () => {
    expect(withDefaults({ gallery: { projectButton: "" } }).gallery.projectButton).toBe("");
  });

  it("listas com itens que não são objetos continuam intactas", () => {
    const content = withDefaults({ gallery: { projects: ["solto", null] as unknown[] }, services: { systems: [null] as unknown[] } });
    expect(content.gallery.projects).toEqual(["solto", null]);
    expect(content.services.systems).toEqual([null]);
  });
});
