/** Protocolo entre o /admin e a prévia do site (iframe em /?preview=1). */
export type PreviewMessage =
  | { type: "wm-preview:content"; content: Record<string, any> }
  | { type: "wm-preview:focus"; section: string }
  | { type: "wm-preview:ready" }
  | { type: "wm-preview:edit"; path: string };

export function isPreviewMode(search: string): boolean {
  return new URLSearchParams(search).get("preview") === "1";
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Valida uma mensagem recebida. Outra origem ou formato inesperado: null. */
export function parsePreviewMessage(
  event: { origin: string; data: unknown },
  selfOrigin: string,
): PreviewMessage | null {
  if (event.origin !== selfOrigin) return null;

  const data = event.data;
  if (!isPlainObject(data)) return null;

  switch (data.type) {
    case "wm-preview:content":
      return isPlainObject(data.content) ? { type: data.type, content: data.content } : null;
    case "wm-preview:focus":
      return typeof data.section === "string" && data.section
        ? { type: data.type, section: data.section }
        : null;
    case "wm-preview:edit":
      return typeof data.path === "string" && data.path ? { type: data.type, path: data.path } : null;
    case "wm-preview:ready":
      return { type: data.type };
    default:
      return null;
  }
}

export const PREVIEW_MODE =
  typeof window !== "undefined" && window.self !== window.top && isPreviewMode(window.location.search);

/** Atributo que liga um trecho do site ao campo do admin. Só existe na prévia. */
export function editAttr(path: string): { "data-edit"?: string } {
  return PREVIEW_MODE ? { "data-edit": path } : {};
}
