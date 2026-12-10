import { describe, expect, it } from "vitest";
import { inkOn, isHex, themeVars } from "./theme";

describe("isHex", () => {
  it("aceita só #RRGGBB", () => {
    expect(isHex("#FF5A1F")).toBe(true);
    expect(isHex("#12")).toBe(false);
    expect(isHex(12)).toBe(false);
  });
});

describe("inkOn", () => {
  it("escolhe a tinta de maior contraste", () => {
    expect(inkOn("#17120E")).toBe("#F5EFE4");
    expect(inkOn("#FFC531")).toBe("#17120E");
    expect(inkOn("#F5EFE4")).toBe("#17120E");
  });
});

describe("themeVars", () => {
  it("cai no padrão quando a cor é inválida", () => {
    expect(themeVars({ sol: "#12" })["--c-sol"]).toBe("#FF5A1F");
  });
  it("calcula a tinta sobre a cor escolhida", () => {
    expect(themeVars({ sol: "#000000" })["--ink-on-sol"]).toBe("#F5EFE4");
  });
  it("usa a paleta padrão sem argumentos", () => {
    expect(themeVars()["--c-piscina"]).toBe("#1557FF");
  });
});
