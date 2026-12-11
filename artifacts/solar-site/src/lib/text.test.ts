import { describe, expect, it } from "vitest";
import { parseCounter } from "./text";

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
