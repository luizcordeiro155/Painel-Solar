import { DEFAULT_THEME, type ThemeColors } from "./theme";

/**
 * Chaves novas do redesign. Tudo aqui é opcional no site-content.json salvo:
 * o que estiver salvo vence, o que faltar vem daqui.
 */
export const CONTENT_DEFAULTS = {
  theme: {
    colors: DEFAULT_THEME,
  },
};

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeDeep(defaults: any, saved: any): any {
  if (saved === undefined) return structuredClone(defaults);
  if (!isPlainObject(defaults) || !isPlainObject(saved)) return structuredClone(saved);

  const result: Record<string, any> = {};

  for (const key of new Set([...Object.keys(defaults), ...Object.keys(saved)])) {
    result[key] = mergeDeep(defaults[key], saved[key]);
  }

  return result;
}

export function withDefaults<T extends Record<string, any>>(
  content: T | null | undefined,
): T & { theme: { colors: ThemeColors } } {
  return mergeDeep(CONTENT_DEFAULTS, isPlainObject(content) ? content : {});
}
