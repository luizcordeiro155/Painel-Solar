import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const VIRTUAL_ID = "virtual:site-content";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

/**
 * Embute public/site-content.json no bundle: o site nasce com conteúdo, sem
 * esperar uma requisição.
 * Cada "Salvar" do admin gera um commit e um novo build, então o conteúdo
 * embutido acompanha o que o dono salvou.
 */
export function siteContentPlugin(root: string): Plugin {
  const contentPath = path.join(root, "public", "site-content.json");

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
  };
}
