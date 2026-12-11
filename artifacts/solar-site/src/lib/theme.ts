/**
 * Paleta do setor solar, cada cor com um trabalho só:
 * - chumbo (fundo): base sólida que faz as cores vivas aparecerem — 60% da página;
 * - azul (agua): tecnologia, confiança e céu limpo — 30%, em superfícies e brilhos;
 * - laranja + amarelo (sol, ouro): o sol e a energia — 10%, só no que pede ação;
 * - verde (eco): economia e sustentabilidade — reservado a esses sinais.
 * Azul e laranja são complementares: é o contraste entre a técnica e o calor do sol.
 */
export type ThemeColors = {
  /** Chumbo: base escura de todo o site. */
  fundo: string;
  /** Branco quente: texto. */
  texto: string;
  /** Laranja solar: botões e destaques. */
  sol: string;
  /** Âmbar: segunda cor quente, usada nos gradientes. */
  ouro: string;
  /** Azul vivo: água e brilhos frios. */
  agua: string;
  /** Verde: economia e sustentabilidade. */
  eco: string;
};

export type Tone = keyof ThemeColors;

export const TONES: Tone[] = ["fundo", "texto", "sol", "ouro", "agua", "eco"];

export const DEFAULT_THEME: ThemeColors = {
  fundo: "#0B1018",
  texto: "#F6F3EC",
  sol: "#FF6B1A",
  ouro: "#FFC42E",
  agua: "#2E7CF6",
  eco: "#35D07F",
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
