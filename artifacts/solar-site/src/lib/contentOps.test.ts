import { describe, expect, it } from "vitest";
import {
  PENDING_IMAGE_PREFIX,
  addItem,
  blankLike,
  collectChanges,
  getAt,
  isImageKey,
  moveItem,
  removeItem,
  resolvePendingImages,
  setAt,
} from "./contentOps";

const base = () => ({
  hero: { title: "Sol", background: "/hero.png" },
  faq: { items: [{ question: "A?", answer: "a" }, { question: "B?", answer: "b" }] },
  numbers: [{ value: "500+", label: "Clientes" }],
});

describe("getAt / setAt", () => {
  it("lê um valor dentro de objetos e listas", () => {
    expect(getAt(base(), ["faq", "items", "1", "question"])).toBe("B?");
    expect(getAt(base(), ["nada", "aqui"])).toBeUndefined();
  });

  it("grava sem alterar o original", () => {
    const original = base();
    const next = setAt(original, ["faq", "items", "0", "answer"], "novo");
    expect(next.faq.items[0].answer).toBe("novo");
    expect(original.faq.items[0].answer).toBe("a");
  });

  it("cria o caminho quando a seção ainda não existe", () => {
    const next = setAt(base() as Record<string, any>, ["heat", "title"], "Quente");
    expect(next.heat.title).toBe("Quente");
  });
});

describe("listas", () => {
  it("adiciona, remove e move itens sem alterar o original", () => {
    const original = base();
    const added = addItem(original, ["faq", "items"], { question: "", answer: "" });
    expect(added.faq.items).toHaveLength(3);
    expect(original.faq.items).toHaveLength(2);

    expect(removeItem(original, ["faq", "items"], 0).faq.items[0].question).toBe("B?");
    expect(moveItem(original, ["faq", "items"], 0, 1).faq.items.map((i) => i.question)).toEqual(["B?", "A?"]);
  });

  it("ignora movimentos para fora da lista", () => {
    const original = base();
    expect(moveItem(original, ["faq", "items"], 0, -1)).toEqual(original);
    expect(moveItem(original, ["faq", "items"], 1, 2)).toEqual(original);
  });

  it("cria um item em branco com o mesmo formato do primeiro", () => {
    expect(blankLike([{ question: "A?", answer: "a", order: 3 }])).toEqual({ question: "", answer: "", order: 0 });
    expect(blankLike(["Residencial"])).toBe("");
    expect(blankLike([])).toBe("");
  });
});

describe("collectChanges", () => {
  it("lista só os campos alterados, com caminho", () => {
    const after = setAt(base(), ["hero", "title"], "Lua");
    expect(collectChanges(base(), after)).toEqual([{ path: "hero.title", before: "Sol", after: "Lua" }]);
  });

  it("não lista nada quando nada mudou", () => {
    expect(collectChanges(base(), base())).toEqual([]);
  });

  it("descreve imagem pendente sem mostrar o marcador interno", () => {
    const after = setAt(base(), ["hero", "background"], `${PENDING_IMAGE_PREFIX}abc`);
    expect(collectChanges(base(), after)[0].after).toBe("Nova imagem (enviada ao salvar)");
  });
});

describe("resolvePendingImages", () => {
  it("troca o marcador pela prévia local, em qualquer profundidade", () => {
    const draft = setAt(base(), ["hero", "background"], `${PENDING_IMAGE_PREFIX}abc`);
    const resolved = resolvePendingImages(draft, { abc: "data:image/webp;base64,AAA" });
    expect(resolved.hero.background).toBe("data:image/webp;base64,AAA");
    expect(draft.hero.background).toBe(`${PENDING_IMAGE_PREFIX}abc`);
  });

  it("deixa vazio quando a prévia não existe mais", () => {
    const draft = setAt(base(), ["hero", "background"], `${PENDING_IMAGE_PREFIX}sumiu`);
    expect(resolvePendingImages(draft, {}).hero.background).toBe("");
  });
});

describe("isImageKey", () => {
  it("reconhece os campos de imagem", () => {
    expect(["src", "image", "background", "logo", "favicon", "ogImage"].every(isImageKey)).toBe(true);
    expect(isImageKey("title")).toBe(false);
  });
});
