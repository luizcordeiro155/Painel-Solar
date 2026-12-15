import { describe, expect, it } from "vitest";
import { EXPLAINERS, explainerReducer, initialExplainer, type ExplainerState } from "./explainer";

const TOTAL = 4;
const at = (step: number, playing = true): ExplainerState => ({ step, playing });
const run = (state: ExplainerState, type: Parameters<typeof explainerReducer>[1]) =>
  explainerReducer(state, type, TOTAL);

describe("explainerReducer", () => {
  it("começa no primeiro passo, tocando", () => {
    expect(initialExplainer).toEqual({ step: 0, playing: true });
  });

  it("avança um passo por vez", () => {
    expect(run(at(0), { type: "next" })).toEqual(at(1));
    expect(run(at(2), { type: "next" })).toEqual(at(3));
  });

  it("depois do último passo chega ao encerramento e para de tocar", () => {
    expect(run(at(3), { type: "next" })).toEqual(at(4, false));
    expect(run(at(4, false), { type: "next" })).toEqual(at(4, false));
  });

  it("o fim do tempo de um passo só avança se estiver tocando", () => {
    expect(run(at(1), { type: "tick" })).toEqual(at(2));
    expect(run(at(1, false), { type: "tick" })).toEqual(at(1, false));
  });

  it("voltar não passa do primeiro passo e volta a tocar a partir do encerramento", () => {
    expect(run(at(0), { type: "prev" })).toEqual(at(0));
    expect(run(at(2, false), { type: "prev" })).toEqual(at(1, false));
    expect(run(at(4, false), { type: "prev" })).toEqual(at(3, true));
  });

  it("ir direto a um passo toca aquele passo, sem sair da lista", () => {
    expect(run(at(4, false), { type: "goto", step: 1 })).toEqual(at(1));
    expect(run(at(0), { type: "goto", step: 99 })).toEqual(at(3));
    expect(run(at(2), { type: "goto", step: -5 })).toEqual(at(0));
  });

  it("pausar e continuar não muda o passo; no encerramento não há o que tocar", () => {
    expect(run(at(2), { type: "toggle" })).toEqual(at(2, false));
    expect(run(at(2, false), { type: "toggle" })).toEqual(at(2));
    expect(run(at(4, false), { type: "toggle" })).toEqual(at(4, false));
  });

  it("ver de novo recomeça do primeiro passo", () => {
    expect(run(at(4, false), { type: "restart" })).toEqual(at(0));
  });
});

describe("EXPLAINERS", () => {
  it("cada sistema tem quatro passos com título, texto e encerramento", () => {
    for (const kind of ["convencional", "vacuo", "piscina"] as const) {
      const explainer = EXPLAINERS[kind];
      expect(explainer.steps).toHaveLength(4);
      for (const step of explainer.steps) {
        expect(step.title.trim().length).toBeGreaterThan(5);
        expect(step.text.trim().length).toBeGreaterThan(40);
      }
      expect(explainer.closing.title.trim().length).toBeGreaterThan(5);
      expect(explainer.closing.text.trim().length).toBeGreaterThan(20);
    }
  });
});

describe("sceneStage", () => {
  it("com quatro passos, cada passo tem a sua etapa do desenho e o encerramento mostra tudo", async () => {
    const { sceneStage } = await import("./explainer");
    expect([0, 1, 2, 3, 4].map((step) => sceneStage(step, 4))).toEqual([0, 1, 2, 3, 4]);
  });

  it("com mais ou menos passos, o desenho começa na primeira etapa e termina na última", async () => {
    const { sceneStage } = await import("./explainer");
    expect([0, 1, 2].map((step) => sceneStage(step, 2))).toEqual([0, 3, 4]);
    expect([0, 1, 2, 3, 4, 5, 6].map((step) => sceneStage(step, 6))).toEqual([0, 1, 1, 2, 2, 3, 4]);
    expect(sceneStage(0, 1)).toBe(3);
  });
});
