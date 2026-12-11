import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, inkOn, isHex, themeVars } from "./theme";

describe("isHex", () => {
  it("aceita só #RRGGBB", () => {
    expect(isHex("#FF5A1F")).toBe(true);
    expect(isHex("#12")).toBe(false);
    expect(isHex(12)).toBe(false);
  });
});

describe("inkOn", () => {
  it("escolhe a tinta de maior contraste", () => {
    expect(inkOn(DEFAULT_THEME.fundo)).toBe(DEFAULT_THEME.texto);
    expect(inkOn("#FFB627")).toBe(DEFAULT_THEME.fundo);
    expect(inkOn("#FF5A1F")).toBe(DEFAULT_THEME.fundo);
    expect(inkOn("#FBF4EA")).toBe(DEFAULT_THEME.fundo);
  });
});

describe("themeVars", () => {
  it("cai no padrão quando a cor é inválida", () => {
    expect(themeVars({ sol: "#12" })["--c-sol"]).toBe(DEFAULT_THEME.sol);
  });
  it("calcula a tinta sobre a cor de destaque escolhida", () => {
    expect(themeVars({ sol: "#000000" })["--ink-on-sol"]).toBe(DEFAULT_THEME.texto);
  });
  it("usa a paleta padrão sem argumentos", () => {
    const vars = themeVars();
    expect(vars["--c-fundo"]).toBe("#0B1018");
    expect(vars["--c-texto"]).toBe("#F6F3EC");
    expect(vars["--c-agua"]).toBe("#2E7CF6");
    expect(vars["--c-ouro"]).toBe("#FFC42E");
    expect(vars["--c-sol"]).toBe("#FF6B1A");
  });
  it("inclui o verde de economia e sustentabilidade, com tinta escura por cima", () => {
    const vars = themeVars();
    expect(vars["--c-eco"]).toBe("#35D07F");
    expect(vars["--ink-on-eco"]).toBe(DEFAULT_THEME.fundo);
  });
  it("ignora chaves da paleta antiga", () => {
    expect(Object.keys(themeVars({ piscina: "#123456" } as never))).not.toContain("--c-piscina");
  });
});
