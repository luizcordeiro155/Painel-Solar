import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const VIRTUAL_ID = "virtual:site-content";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

/**
 * Embute public/site-content.json no bundle (o site nasce com conteúdo, sem
 * esperar uma requisição) e pré-carrega a imagem do topo no index.html.
 * Cada "Salvar" do admin gera um commit e um novo build, então o conteúdo
 * embutido acompanha o que o dono salvou.
 */
export function siteContentPlugin(root: string): Plugin {
  const contentPath = path.join(root, "public", "site-content.json");
  const manifestPath = path.join(root, "src", "generated", "image-manifest.json");

  const readJson = (file: string) => {
    try {
      return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
    } catch {
      return {};
    }
  };

  return {
    name: "wm-site-content",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      this.addWatchFile(contentPath);
      return `export default ${JSON.stringify(readJson(contentPath))};`;
    },
    transformIndexHtml() {
      const hero: unknown = readJson(contentPath)?.hero?.background;
      if (typeof hero !== "string" || !hero.startsWith("/")) return [];

      const entry = readJson(manifestPath)[hero.split(/[?#]/)[0]];
      const variants: { w: number; src: string }[] = entry?.avif ?? [];

      const attrs: Record<string, string> = variants.length
        ? {
            rel: "preload",
            as: "image",
            type: "image/avif",
            imagesrcset: variants.map((v) => `${v.src} ${v.w}w`).join(", "),
            imagesizes: "(min-width: 1024px) 50vw, 100vw",
            fetchpriority: "high",
          }
        : { rel: "preload", as: "image", href: hero, fetchpriority: "high" };

      return [{ tag: "link", attrs, injectTo: "head" }];
    },
  };
}
