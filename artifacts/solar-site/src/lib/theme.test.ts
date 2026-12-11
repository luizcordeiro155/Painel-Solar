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
    expect(inkOn("#060B16")).toBe(DEFAULT_THEME.texto);
    expect(inkOn("#FFB627")).toBe(DEFAULT_THEME.fundo);
    expect(inkOn("#FF5A1F")).toBe(DEFAULT_THEME.fundo);
    expect(inkOn("#FBF4EA")).toBe(DEFAULT_THEME.fundo);
  });
});

describe("themeVars", () => {
  it("cai no padrão quando a cor é inválida", () => {
    expect(themeVars({ sol: "#12" })["--c-sol"]).toBe("#FF5A1F");
  });
  it("calcula a tinta sobre a cor de destaque escolhida", () => {
    expect(themeVars({ sol: "#000000" })["--ink-on-sol"]).toBe(DEFAULT_THEME.texto);
  });
  it("usa a paleta padrão sem argumentos", () => {
    const vars = themeVars();
    expect(vars["--c-fundo"]).toBe("#060B16");
    expect(vars["--c-texto"]).toBe("#FBF4EA");
    expect(vars["--c-agua"]).toBe("#2B6BFF");
    expect(vars["--c-ouro"]).toBe("#FFB627");
  });
  it("ignora chaves da paleta antiga", () => {
    expect(Object.keys(themeVars({ piscina: "#123456" } as never))).not.toContain("--c-piscina");
  });
});
