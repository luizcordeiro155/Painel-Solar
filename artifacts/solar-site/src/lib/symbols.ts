/**
 * Qual símbolo acompanha cada item do site. Os textos vêm do painel e podem ser
 * reordenados ou reescritos, então o símbolo é escolhido pelo assunto do título;
 * a posição na lista só decide quando o título não diz nada conhecido.
 */
export type SymbolGroup = "system" | "segment" | "service" | "benefit" | "step";

export type SystemKind = "convencional" | "vacuo" | "piscina";

export type SymbolName =
  | SystemKind
  | "solar"
  | "casa"
  | "comercio"
  | "predios"
  | "industria"
  | "instalacao"
  | "manutencao"
  | "consultoria"
  | "economia"
  | "valorizacao"
  | "sustentavel"
  | "conforto"
  | "duravel"
  | "garantia"
  | "conversa"
  | "agua-quente";

type Rule = [pattern: RegExp, symbol: SymbolName];

const RULES: Record<SymbolGroup, { rules: Rule[]; byIndex: SymbolName[] }> = {
  system: {
    rules: [
      [/vacuo|tubo/, "vacuo"],
      [/piscina/, "piscina"],
      [/convencional|placa|coletor|boiler/, "convencional"],
    ],
    // Sistema desconhecido não pode herdar o desenho (e a explicação) de outro.
    byIndex: ["solar"],
  },
  segment: {
    rules: [
      [/resid|casa|famil/, "casa"],
      [/comerc|loja|empres/, "comercio"],
      [/condom|predio|edific/, "predios"],
      [/indust|fabric|rural|hotel|pousada|academia/, "industria"],
    ],
    byIndex: ["casa", "comercio", "predios", "industria"],
  },
  service: {
    rules: [
      [/instal/, "instalacao"],
      [/manuten|reparo|assist/, "manutencao"],
      [/consult|projeto|orcamento|visita/, "consultoria"],
    ],
    byIndex: ["instalacao", "manutencao", "consultoria"],
  },
  benefit: {
    rules: [
      [/econom|conta|poupan/, "economia"],
      [/valoriz|imovel/, "valorizacao"],
      [/sustent|ecolog|limpa|verde|ambient/, "sustentavel"],
      [/confort|ano todo|quente/, "conforto"],
      [/manuten|duravel|durab/, "duravel"],
      [/garant|certific|qualidade/, "garantia"],
    ],
    byIndex: ["economia", "valorizacao", "sustentavel", "conforto", "duravel", "garantia"],
  },
  step: {
    rules: [
      [/fale|contato|whats|convers/, "conversa"],
      [/consult|orcamento|analis|visita/, "consultoria"],
      [/instal/, "instalacao"],
      [/agua|quente|pronto|garant/, "agua-quente"],
    ],
    byIndex: ["conversa", "consultoria", "instalacao", "agua-quente"],
  },
};

/** Minúsculas e sem acento, para comparar títulos escritos de qualquer jeito. */
function plain(text: string | undefined) {
  return (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function symbolFor(group: SymbolGroup, title: string | undefined, index: number): SymbolName {
  const { rules, byIndex } = RULES[group];
  const text = plain(title);
  const match = rules.find(([pattern]) => pattern.test(text));
  return match ? match[1] : byIndex[Math.abs(index) % byIndex.length];
}

/** Só os sistemas que o site sabe explicar passo a passo. */
export function systemKind(title: string | undefined): SystemKind | null {
  const symbol = symbolFor("system", title, 0);
  return symbol === "solar" ? null : (symbol as SystemKind);
}
