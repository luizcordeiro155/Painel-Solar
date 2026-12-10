export type ThemeColors = {
  sol: string;
  ambar: string;
  piscina: string;
  creme: string;
  carvao: string;
};

export type Tone = keyof ThemeColors;

export const TONES: Tone[] = ["sol", "ambar", "piscina", "creme", "carvao"];

export const DEFAULT_THEME: ThemeColors = {
  sol: "#FF5A1F",
  ambar: "#FFC531",
  piscina: "#1557FF",
  creme: "#F5EFE4",
  carvao: "#17120E",
};

const INK_DARK = DEFAULT_THEME.carvao;
const INK_LIGHT = DEFAULT_THEME.creme;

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
