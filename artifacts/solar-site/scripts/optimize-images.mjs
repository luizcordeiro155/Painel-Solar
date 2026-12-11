// Gera variantes AVIF/WebP das imagens de public/ e um manifesto para o
// componente Picture. Roda antes do dev e do build.
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");
const outDir = path.join(publicDir, "_img");
const manifestPath = path.join(root, "src", "generated", "image-manifest.json");

const WIDTHS = [480, 960, 1600];
const SOURCE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);
// Usadas por redes sociais e pelo navegador no formato original.
const SKIP = [/^\/favicon\./, /^\/og-image\./, /^\/opengraph\./];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full !== outDir) files.push(...(await walk(full)));
    } else if (SOURCE_EXT.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }

  return files;
}

async function isFresh(dest, sourceMtime) {
  try {
    return (await stat(dest)).mtimeMs >= sourceMtime;
  } catch {
    return false;
  }
}

async function processImage(file) {
  const publicPath = "/" + path.relative(publicDir, file).split(path.sep).join("/");
  if (SKIP.some((pattern) => pattern.test(publicPath))) return null;

  const meta = await sharp(file).metadata();
  if (!meta.width || !meta.height) return null;

  const sourceMtime = (await stat(file)).mtimeMs;
  const slug = publicPath.slice(1).replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, meta.width)))];
  const entry = { width: meta.width, height: meta.height, avif: [], webp: [] };

  for (const w of widths) {
    for (const format of ["avif", "webp"]) {
      const name = `${slug}-${w}.${format}`;
      const dest = path.join(outDir, name);

      if (!(await isFresh(dest, sourceMtime))) {
        const pipeline = sharp(file).rotate().resize({ width: w, withoutEnlargement: true });
        if (format === "avif") await pipeline.avif({ quality: 50, effort: 4 }).toFile(dest);
        else await pipeline.webp({ quality: 72, effort: 4 }).toFile(dest);
      }

      entry[format].push({ w, src: `/_img/${name}` });
    }
  }

  return [publicPath, entry];
}

const started = Date.now();
await mkdir(outDir, { recursive: true });
await mkdir(path.dirname(manifestPath), { recursive: true });

const files = await walk(publicDir);
const manifest = {};
const queue = [...files];

await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const file = queue.shift();
      try {
        const result = await processImage(file);
        if (result) manifest[result[0]] = result[1];
      } catch (error) {
        // Uma imagem corrompida não pode derrubar o build: ela fica no original.
        console.warn(`[images] ignorada: ${file} (${error.message})`);
      }
    }
  }),
);

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(manifestPath, JSON.stringify(sorted, null, 2) + "\n");

console.log(
  `[images] ${Object.keys(sorted).length} imagens, variantes em public/_img (${((Date.now() - started) / 1000).toFixed(1)}s)`,
);
