/**
 * Paleta complementar (azul ↔ laranja), pensada como temperatura:
 * o azul é a água fria e a noite, o laranja é o sol e a água quente.
 * 60% fundo escuro, 30% azul/superfícies, 10% laranja para o que importa.
 */
export type ThemeColors = {
  /** Azul-noite: base escura de todo o site. */
  fundo: string;
  /** Branco quente: texto. */
  texto: string;
  /** Laranja solar: botões e destaques. */
  sol: string;
  /** Âmbar: segunda cor quente, usada nos gradientes. */
  ouro: string;
  /** Azul vivo: água e brilhos frios. */
  agua: string;
};

export type Tone = keyof ThemeColors;

export const TONES: Tone[] = ["fundo", "texto", "sol", "ouro", "agua"];

export const DEFAULT_THEME: ThemeColors = {
  fundo: "#060B16",
  texto: "#FBF4EA",
  sol: "#FF5A1F",
  ouro: "#FFB627",
  agua: "#2B6BFF",
};

const INK_DARK = DEFAULT_THEME.fundo;
const INK_LIGHT = DEFAULT_THEME.texto;

export function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Tinta (texto) de maior contraste sobre a cor de fundo dada. */
export function inkOn(bg: string): string {
  if (!isHex(bg)) return INK_DARK;
  return contrast(bg, INK_DARK) >= contrast(bg, INK_LIGHT) ? INK_DARK : INK_LIGHT;
}

/** Variáveis CSS da paleta. Cor inválida ou ausente cai no padrão. */
export function themeVars(colors?: Partial<ThemeColors> | null): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const tone of TONES) {
    const candidate = colors?.[tone];
    const color = isHex(candidate) ? candidate : DEFAULT_THEME[tone];
    vars[`--c-${tone}`] = color;
    vars[`--ink-on-${tone}`] = inkOn(color);
  }

  return vars;
}
