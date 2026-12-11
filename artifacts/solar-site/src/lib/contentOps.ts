/** Operações puras sobre o conteúdo do site, usadas pelo /admin. Nada aqui altera o original. */

export const PENDING_IMAGE_PREFIX = "__pending_upload__:";

export type ChangeItem = { path: string; before: string; after: string };

const IMAGE_KEYS = new Set(["src", "image", "background", "logo", "favicon", "ogImage"]);

export function isImageKey(key: string): boolean {
  return IMAGE_KEYS.has(key);
}

export function isPendingImage(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(PENDING_IMAGE_PREFIX);
}

function child(node: any, key: string) {
  if (node == null) return undefined;
  return Array.isArray(node) ? node[Number(key)] : node[key];
}

export function getAt(source: unknown, path: string[]): any {
  return path.reduce<any>((current, key) => child(current, key), source);
}

export function setAt<T>(source: T, path: string[], value: unknown): T {
  const next: any = structuredClone(source);
  let current = next;

  path.slice(0, -1).forEach((key) => {
    if (child(current, key) == null || typeof child(current, key) !== "object") {
      current[key] = {};
    }
    current = child(current, key);
  });

  const last = path[path.length - 1];
  if (Array.isArray(current)) current[Number(last)] = value;
  else current[last] = value;

  return next;
}

function editList<T>(source: T, path: string[], edit: (list: any[]) => void): T {
  const next = structuredClone(source);
  const list = getAt(next, path);
  if (Array.isArray(list)) edit(list);
  return next;
}

export function addItem<T>(source: T, path: string[], template: unknown): T {
  return editList(source, path, (list) => list.push(structuredClone(template)));
}

export function removeItem<T>(source: T, path: string[], index: number): T {
  return editList(source, path, (list) => list.splice(index, 1));
}

export function moveItem<T>(source: T, path: string[], from: number, to: number): T {
  return editList(source, path, (list) => {
    if (from < 0 || to < 0 || from >= list.length || to >= list.length) return;
    list.splice(to, 0, ...list.splice(from, 1));
  });
}

function blank(value: any): any {
  if (typeof value === "number") return 0;
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, blank(inner)]));
  }
  return "";
}

/**
 * Item novo, em branco, com o mesmo formato do primeiro item da lista.
 * Se a lista foi esvaziada, usa o formato de uma lista de referência (a versão publicada).
 */
export function blankLike(list: unknown[], reference: unknown[] = []): any {
  const model = list.length ? list[0] : reference[0];
  return model === undefined ? "" : blank(model);
}

/** Troca cada marcador de imagem pendente pelo caminho do arquivo já enviado, onde quer que o campo esteja agora. */
export function publishPendingImages<T>(content: T, uploaded: Record<string, string>): T {
  const walk = (value: any): any => {
    if (isPendingImage(value)) return uploaded[value.slice(PENDING_IMAGE_PREFIX.length)] ?? value;
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, walk(inner)]));
    }
    return value;
  };

  return walk(content);
}

/** Ainda existe algum marcador de imagem pendente no conteúdo? */
export function hasPendingImage(content: unknown): boolean {
  if (isPendingImage(content)) return true;
  if (content && typeof content === "object") return Object.values(content).some(hasPendingImage);
  return false;
}

function describe(value: unknown): string {
  if (isPendingImage(value)) return "Nova imagem (enviada ao salvar)";
  if (typeof value === "string") return value.length > 80 ? `${value.slice(0, 80)}…` : value;
  if (value === undefined) return "Campo novo";
  if (value === null) return "Vazio";
  return JSON.stringify(value).slice(0, 80);
}

export function collectChanges(before: any, after: any, basePath: string[] = []): ChangeItem[] {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];

  const bothObjects = before && after && typeof before === "object" && typeof after === "object";

  if (!bothObjects || Array.isArray(before) !== Array.isArray(after)) {
    return [{ path: basePath.join(".") || "conteúdo", before: describe(before), after: describe(after) }];
  }

  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].flatMap((key) => collectChanges(before[key], after[key], [...basePath, key]));
}

/** Cópia do rascunho com as imagens ainda não enviadas trocadas pela prévia local. */
export function resolvePendingImages<T>(content: T, previews: Record<string, string>): T {
  const walk = (value: any): any => {
    if (isPendingImage(value)) return previews[value.slice(PENDING_IMAGE_PREFIX.length)] || "";
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, walk(inner)]));
    }
    return value;
  };

  return walk(content);
}
