import { describe, expect, it } from "vitest";
import { isPreviewMode, parsePreviewMessage } from "./previewBridge";

const origin = "https://www.wmsolares.com.br";

describe("isPreviewMode", () => {
  it("só liga com ?preview=1", () => {
    expect(isPreviewMode("?preview=1")).toBe(true);
    expect(isPreviewMode("?foo=bar&preview=1")).toBe(true);
    expect(isPreviewMode("?preview=0")).toBe(false);
    expect(isPreviewMode("")).toBe(false);
  });
});

describe("parsePreviewMessage", () => {
  it("ignora mensagens de outra origem", () => {
    expect(
      parsePreviewMessage(
        { origin: "https://evil.com", data: { type: "wm-preview:content", content: {} } },
        origin,
      ),
    ).toBeNull();
  });
  it("ignora rascunho que não é objeto", () => {
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:content", content: "x" } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:content", content: [] } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:content", content: null } }, origin)).toBeNull();
  });
  it("ignora tipos desconhecidos e dados que não são objeto", () => {
    expect(parsePreviewMessage({ origin, data: { type: "outro" } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: "wm-preview:ready" }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: null }, origin)).toBeNull();
  });
  it("aceita conteúdo, foco, pronto e edição válidos", () => {
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:content", content: { a: 1 } } }, origin)).toEqual({
      type: "wm-preview:content",
      content: { a: 1 },
    });
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:focus", section: "hero" } }, origin)).toEqual({
      type: "wm-preview:focus",
      section: "hero",
    });
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:ready" } }, origin)).toEqual({
      type: "wm-preview:ready",
    });
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:edit", path: "hero.titleLine1" } }, origin)).toEqual({
      type: "wm-preview:edit",
      path: "hero.titleLine1",
    });
  });
  it("ignora foco e edição sem texto", () => {
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:focus", section: 3 } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: { type: "wm-preview:edit" } }, origin)).toBeNull();
  });
});
