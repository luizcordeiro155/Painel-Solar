import { describe, expect, it } from "vitest";
import { withDefaults } from "./contentDefaults";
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
});
