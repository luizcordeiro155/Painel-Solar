import { describe, expect, it } from "vitest";
import { parseCounter, splitAccent } from "./text";

describe("parseCounter", () => {
  it("separa prefixo, número e sufixo", () => {
    expect(parseCounter("500+")).toEqual({ prefix: "", number: 500, suffix: "+" });
    expect(parseCounter("R$ 1.200")).toEqual({ prefix: "R$ ", number: 1200, suffix: "" });
    expect(parseCounter("10 anos")).toEqual({ prefix: "", number: 10, suffix: " anos" });
    expect(parseCounter("100%")).toEqual({ prefix: "", number: 100, suffix: "%" });
  });
  it("texto sem número fica como está", () => {
    expect(parseCounter("Sempre")).toEqual({ prefix: "", number: null, suffix: "Sempre" });
    expect(parseCounter("")).toEqual({ prefix: "", number: null, suffix: "" });
  });
  it("valor que não é texto não quebra", () => {
    expect(parseCounter(undefined as unknown as string)).toEqual({ prefix: "", number: null, suffix: "" });
    expect(parseCounter(620 as unknown as string)).toEqual({ prefix: "", number: 620, suffix: "" });
  });
});

describe("splitAccent", () => {
  it("destaca a última palavra", () => {
    expect(splitAccent("Sistemas e Serviços Completos")).toEqual(["Sistemas e Serviços", "Completos"]);
    expect(splitAccent("Como Funciona")).toEqual(["Como", "Funciona"]);
  });
  it("leva junto uma palavra curta de ligação", () => {
    expect(splitAccent("Especialistas com tecnologia de ponta")).toEqual(["Especialistas com tecnologia", "de ponta"]);
  });
  it("título de uma palavra ou vazio não tem destaque", () => {
    expect(splitAccent("Contato")).toEqual(["Contato", ""]);
    expect(splitAccent("")).toEqual(["", ""]);
    expect(splitAccent(undefined as unknown as string)).toEqual(["", ""]);
  });
  it("não deixa a primeira linha vazia", () => {
    expect(splitAccent("De ponta")).toEqual(["De", "ponta"]);
  });
});
