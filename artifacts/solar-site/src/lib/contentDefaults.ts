import { EXPLAINERS } from "./explainer";
import { systemKind, type SystemKind } from "./symbols";
import { DEFAULT_THEME, type ThemeColors } from "./theme";

/**
 * Chaves novas do redesign. Tudo aqui é opcional no site-content.json salvo:
 * o que estiver salvo vence, o que faltar vem daqui.
 */
export const CONTENT_DEFAULTS = {
  theme: {
    colors: DEFAULT_THEME,
  },
  // Galeria: botão que aparece junto da descrição ao abrir uma foto.
  gallery: {
    projectButton: "Quero um projeto assim",
  },
  // Cena "do frio ao quente": o número sobe enquanto a página esquenta.
  heat: {
    title: "Do frio ao banho quente, só com o sol",
    text: "Os coletores captam o calor do sol e o reservatório térmico guarda a água quente para o banho, a cozinha e a piscina.",
    coldLabel: "Água fria da rede",
    hotLabel: "Água aquecida pelo sol",
    from: "18",
    to: "60",
    unit: "°C",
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

const SYSTEM_NAMES: Record<SystemKind, string> = {
  convencional: "Sistema Convencional",
  vacuo: "Sistema a Vácuo",
  piscina: "Aquecimento de Piscina",
};

export const EXPLAIN_BUTTON = "Pedir orçamento pelo WhatsApp";

/** Dá a cada item da lista os campos que ainda não existem nele. O que já está salvo fica como está. */
function completeItems(list: unknown, defaultsFor: (item: Record<string, any>) => Record<string, unknown>) {
  if (!Array.isArray(list)) return;

  for (const item of list) {
    if (!isPlainObject(item)) continue;
    for (const [key, value] of Object.entries(defaultsFor(item))) {
      if (item[key] === undefined) item[key] = structuredClone(value);
    }
  }
}

/**
 * Campos novos dentro de listas (as listas salvas não são mescladas com os padrões).
 * Assim eles aparecem no painel para editar e são gravados no próximo salvar.
 */
function completeLists(content: Record<string, any>) {
  // Fotos: o que aparece ao abrir cada trabalho.
  if (isPlainObject(content.gallery)) {
    completeItems(content.gallery.projects, (project) => {
      const kind = systemKind(project.label) ?? systemKind(project.alt);
      return {
        system: kind ? SYSTEM_NAMES[kind] : "",
        place: "",
        story: kind ? EXPLAINERS[kind].summary : "",
      };
    });
  }

  // Sistemas: os textos da explicação animada do "Saiba mais".
  if (isPlainObject(content.services)) {
    completeItems(content.services.systems, (system) => {
      const kind = systemKind(system.title);
      if (!kind) return {};

      const { steps, closing } = EXPLAINERS[kind];
      return {
        explain: { steps, endTitle: closing.title, endText: closing.text, whatsappButton: EXPLAIN_BUTTON },
      };
    });
  }
}

export function withDefaults<T extends Record<string, any>>(
  content: T | null | undefined,
): T & { theme: { colors: ThemeColors } } {
  const merged = mergeDeep(CONTENT_DEFAULTS, isPlainObject(content) ? content : {});
  completeLists(merged);
  return merged;
}
