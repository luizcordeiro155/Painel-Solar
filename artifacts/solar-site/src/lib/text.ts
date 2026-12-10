export type ParsedCounter = { prefix: string; number: number | null; suffix: string };

/** Separa "500+" em { prefix: "", number: 500, suffix: "+" } para animar a contagem. */
export function parseCounter(value: string): ParsedCounter {
  const text = value == null ? "" : String(value);
  const match = text.match(/^(\D*)(\d[\d.]*\d|\d)(.*)$/s);

  // Decimais ("4,9") não são contados: o texto aparece como foi escrito.
  if (!match || /^[,]\d/.test(match[3])) return { prefix: "", number: null, suffix: text };

  return { prefix: match[1], number: Number(match[2].replace(/\./g, "")), suffix: match[3] };
}

const CONNECTORS = new Set(["de", "da", "do", "das", "dos", "e", "o", "a", "os", "as", "em", "com", "no", "na", "à", "ao"]);

/**
 * Divide um título em [bloco pesado, destaque em itálico]: a última palavra vira
 * destaque, levando junto uma palavra de ligação ("de ponta").
 */
export function splitAccent(title: string): [string, string] {
  const words = (title == null ? "" : String(title)).trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return [words.join(" "), ""];

  let take = 1;
  if (words.length > 2 && CONNECTORS.has(words[words.length - 2].toLowerCase())) take = 2;

  return [words.slice(0, -take).join(" "), words.slice(-take).join(" ")];
}
