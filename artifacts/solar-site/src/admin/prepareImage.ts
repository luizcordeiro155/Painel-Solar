const MAX_SIDE = 1920;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];

/** Imagens de identidade vão como estão: redes sociais e navegadores esperam PNG/JPG nelas. */
const KEEP_ORIGINAL = new Set(["logo", "favicon", "ogImage"]);

export type PreparedImage = { fileName: string; dataUrl: string };

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}

function dataUrlBytes(dataUrl: string) {
  return Math.ceil(((dataUrl.split(",")[1] || "").length * 3) / 4);
}

/**
 * Prepara a imagem escolhida para envio: reduz fotos grandes para no máximo
 * 1920 px e converte para WebP, para o site continuar leve.
 */
export async function prepareImage(file: File, fieldKey: string): Promise<PreparedImage> {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error("Use uma imagem PNG, JPG ou WebP.");
  }

  let prepared: PreparedImage = { fileName: file.name, dataUrl: "" };

  if (!KEEP_ORIGINAL.has(fieldKey) && typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      const dataUrl = canvas.toDataURL("image/webp", 0.86);
      if (dataUrl.startsWith("data:image/webp")) {
        prepared = { fileName: file.name.replace(/\.[^.]+$/, "") + ".webp", dataUrl };
      }
    } catch {
      // navegador não conseguiu converter: segue com o arquivo original
    }
  }

  if (!prepared.dataUrl) prepared.dataUrl = await readAsDataUrl(file);

  if (dataUrlBytes(prepared.dataUrl) > MAX_BYTES) {
    throw new Error("A imagem passa de 5 MB. Escolha uma imagem menor.");
  }

  return prepared;
}
