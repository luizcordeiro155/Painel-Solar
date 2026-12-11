export type ParsedCounter = { prefix: string; number: number | null; suffix: string };

/** Separa "500+" em { prefix: "", number: 500, suffix: "+" } para animar a contagem. */
export function parseCounter(value: string): ParsedCounter {
  const text = value == null ? "" : String(value);
  const match = text.match(/^(\D*)(\d[\d.]*\d|\d)(.*)$/s);

  // Decimais ("4,9") não são contados: o texto aparece como foi escrito.
  if (!match || /^[,]\d/.test(match[3])) return { prefix: "", number: null, suffix: text };

  return { prefix: match[1], number: Number(match[2].replace(/\./g, "")), suffix: match[3] };
}
