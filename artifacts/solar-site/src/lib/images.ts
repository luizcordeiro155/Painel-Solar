export type ImageVariant = { w: number; src: string };

export type ImageManifestEntry = {
  width: number;
  height: number;
  avif: ImageVariant[];
  webp: ImageVariant[];
};

export type ImageManifest = Record<string, ImageManifestEntry>;

export type ResolvedImage = {
  fallback: string;
  width?: number;
  height?: number;
  avifSrcSet?: string;
  webpSrcSet?: string;
};

function toSrcSet(variants: ImageVariant[]) {
  return variants.map((variant) => `${variant.src} ${variant.w}w`).join(", ");
}

/**
 * Procura as variantes otimizadas de uma imagem local. Imagens remotas,
 * prévias locais (data URL) e arquivos fora do manifesto caem no original.
 */
export function resolveImage(src: string, manifest: ImageManifest): ResolvedImage {
  const fallback = typeof src === "string" ? src : "";
  if (!fallback.startsWith("/")) return { fallback };

  const entry = manifest[fallback.split(/[?#]/)[0]];
  if (!entry) return { fallback };

  return {
    fallback,
    width: entry.width,
    height: entry.height,
    ...(entry.avif.length ? { avifSrcSet: toSrcSet(entry.avif) } : {}),
    ...(entry.webp.length ? { webpSrcSet: toSrcSet(entry.webp) } : {}),
  };
}
