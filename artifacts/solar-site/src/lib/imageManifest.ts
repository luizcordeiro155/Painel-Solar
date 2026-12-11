import type { ImageManifest } from "./images";

// Gerado por scripts/optimize-images.mjs antes do dev/build. Se ainda não
// existir, o site funciona com as imagens originais.
const modules = import.meta.glob<ImageManifest>("../generated/image-manifest.json", {
  eager: true,
  import: "default",
});

export const imageManifest: ImageManifest = Object.values(modules)[0] ?? {};
