import { describe, expect, it } from "vitest";
import { resolveImage, type ImageManifest } from "./images";

const manifest: ImageManifest = {
  "/a.png": {
    width: 1600,
    height: 900,
    avif: [
      { w: 480, src: "/_img/a-480.avif" },
      { w: 960, src: "/_img/a-960.avif" },
    ],
    webp: [{ w: 480, src: "/_img/a-480.webp" }],
  },
};

describe("resolveImage", () => {
  it("monta srcset e dimensões para imagem local conhecida", () => {
    const image = resolveImage("/a.png", manifest);
    expect(image.avifSrcSet).toBe("/_img/a-480.avif 480w, /_img/a-960.avif 960w");
    expect(image.webpSrcSet).toBe("/_img/a-480.webp 480w");
    expect(image.width).toBe(1600);
    expect(image.height).toBe(900);
    expect(image.fallback).toBe("/a.png");
  });
  it("imagem remota cai no original", () => {
    expect(resolveImage("https://x.com/b.jpg", manifest)).toEqual({ fallback: "https://x.com/b.jpg" });
  });
  it("prévia local (data URL) cai no original", () => {
    expect(resolveImage("data:image/webp;base64,AAA", manifest)).toEqual({
      fallback: "data:image/webp;base64,AAA",
    });
  });
  it("caminho vazio não quebra", () => {
    expect(resolveImage("", manifest)).toEqual({ fallback: "" });
  });
  it("ignora querystring ao procurar no manifesto", () => {
    expect(resolveImage("/a.png?v=2", manifest).width).toBe(1600);
  });
});
