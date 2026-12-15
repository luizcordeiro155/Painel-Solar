import type { ReactNode } from "react";
import type { SymbolName } from "@/lib/symbols";

/**
 * Símbolos próprios do site, desenhados numa grade de 48 com o mesmo traço.
 * O traço segue a cor do texto; as partes com a classe "sym-acc" recebem a cor
 * de destaque do lugar onde o símbolo está (variável --acc).
 */
const DRAWINGS: Record<SymbolName, ReactNode> = {
  convencional: (
    <>
      <rect x="10" y="7" width="28" height="11" rx="5.5" />
      <path d="M8 41l5-17h22l5 17z" />
      <path d="M10.5 32.5h27M24 24v17" />
      <path className="sym-acc" d="M16 18v6M32 18v6" />
    </>
  ),
  vacuo: (
    <>
      <rect x="8" y="7" width="32" height="9" rx="4.5" />
      <rect x="11" y="16" width="5" height="25" rx="2.5" />
      <rect x="25" y="16" width="5" height="25" rx="2.5" />
      <rect className="sym-acc" x="18" y="16" width="5" height="25" rx="2.5" />
      <rect className="sym-acc" x="32" y="16" width="5" height="25" rx="2.5" />
    </>
  ),
  piscina: (
    <>
      <path d="M17 30V13a3.5 3.5 0 0 1 7 0M28 30V13a3.5 3.5 0 0 1 7 0" />
      <path d="M17 19h11M17 25h11" />
      <path d="M6 33q4.5-4 9 0t9 0 9 0 9 0" />
      <path className="sym-acc" d="M6 40q4.5-4 9 0t9 0 9 0 9 0" />
    </>
  ),
  solar: (
    <>
      <circle className="sym-acc" cx="24" cy="14" r="5" />
      <path className="sym-acc" d="M24 4v2M14 14h2M32 14h2M16.9 6.9l1.4 1.4M31.1 6.9l-1.4 1.4" />
      <path d="M9 41l4-14h22l4 14z" />
      <path d="M11 34h26M24 27v14" />
    </>
  ),
  casa: (
    <>
      <path d="M7 23L24 8l17 15" />
      <path d="M12 19.5V40h24V19.5" />
      <path d="M21 40V29h6v11" />
      <path className="sym-acc" d="M28.5 12.5l8 7" strokeWidth="4" />
    </>
  ),
  comercio: (
    <>
      <path d="M9 18l3-9h24l3 9" />
      <path d="M9 18a5 5 0 0 0 10 0 5 5 0 0 0 10 0 5 5 0 0 0 10 0" />
      <path d="M12 23v17h24V23" />
      <path d="M28 40V30h5v10" />
      <rect className="sym-acc" x="15.5" y="29" width="8" height="6" rx="1" />
    </>
  ),
  predios: (
    <>
      <rect x="9" y="8" width="16" height="32" rx="1.5" />
      <path d="M25 19h14v21H25" />
      <path d="M14 15h2M19 15h2M14 21h2M19 21h2M14 27h2M19 27h2M14 33h2M19 33h2" />
      <path className="sym-acc" d="M30 25h4M30 31h4" />
    </>
  ),
  industria: (
    <>
      <path d="M7 40V23l10 6v-6l10 6V11h8v29z" />
      <path className="sym-acc" d="M12 34h4M20 34h4" />
      <path d="M5 40h38" />
    </>
  ),
  instalacao: (
    <>
      <path d="M7 30l6-17h24l-6 17z" />
      <path d="M10 21.5h24M21.5 13l-6 17M29.5 13l-6 17" />
      <path d="M19 30v9M13 39h12" />
      <circle className="sym-acc" cx="37" cy="35" r="6" />
      <path className="sym-acc" d="M34.3 35.2l2 2 3.6-4.2" />
    </>
  ),
  manutencao: (
    <>
      <path d="M30.5 9.5a8 8 0 0 0-9.6 10.3L9.6 31.1a3.2 3.2 0 0 0 4.5 4.5l11.3-11.3a8 8 0 0 0 10.3-9.6l-4.6 4.6-3.8-.9-.9-3.8z" />
      <path className="sym-acc" d="M36 30v10M31 35h10" />
    </>
  ),
  consultoria: (
    <>
      <rect x="11" y="10" width="26" height="31" rx="3" />
      <path d="M19 10V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
      <path d="M17 20h14M17 26h14" />
      <path className="sym-acc" d="M17 33.5l3 3 6.5-7" />
    </>
  ),
  economia: (
    <>
      <circle cx="20" cy="24" r="13" />
      <path d="M22 15l-7 10h6l-2 8 8-11h-6z" />
      <path className="sym-acc" d="M40 14v18M35 27l5 5 5-5" />
    </>
  ),
  valorizacao: (
    <>
      <path d="M6 28l14-12 14 12" />
      <path d="M10 25v15h20V25" />
      <path d="M17 40v-8h6v8" />
      <path className="sym-acc" d="M32 17l9-9M34 8h7v7" />
    </>
  ),
  sustentavel: (
    <>
      <path d="M11 37C11 20 22 10 39 9c0 17-10 28-28 28z" />
      <path className="sym-acc" d="M8 41l20-21" />
      <path className="sym-acc" d="M19 29.5h8M19 29.5v-8" />
    </>
  ),
  conforto: (
    <>
      <path d="M19 11a5 5 0 0 1 10 0v14.5a8.5 8.5 0 1 1-10 0z" />
      <path className="sym-acc" d="M24 30V17" />
      <circle className="sym-acc sym-fill" cx="24" cy="32" r="3.5" />
      <path d="M35 12h4M35 18h4M35 24h4" />
    </>
  ),
  duravel: (
    <>
      <circle cx="24" cy="24" r="15" />
      <path d="M24 14v10l7 4" />
      <path className="sym-acc" d="M41 7v7h-7" />
      <path className="sym-acc" d="M41 14a19 19 0 0 0-6-5.5" />
    </>
  ),
  garantia: (
    <>
      <path d="M24 6l14 5v12c0 8-6 14-14 19-8-5-14-11-14-19V11z" />
      <path className="sym-acc" d="M17.5 23.5l4.5 4.5 8.5-9.5" />
    </>
  ),
  conversa: (
    <>
      <path d="M9 12a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H23l-9 8v-8h-1a4 4 0 0 1-4-4z" />
      <path className="sym-acc" d="M17 19.5h.01M24 19.5h.01M31 19.5h.01" strokeWidth="3.4" />
    </>
  ),
  "agua-quente": (
    <>
      <path d="M24 6S11 20 11 29a13 13 0 0 0 26 0C37 20 24 6 24 6z" />
      <path className="sym-acc" d="M17 31q3.5-3.5 7 0t7 0" />
    </>
  ),
};

type Props = {
  name: SymbolName;
  /** Lado do símbolo em rem. */
  size?: number;
  className?: string;
};

/** Só o desenho, sem moldura. */
export function SymbolGlyph({ name, size = 1.75, className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="48"
      height="48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`sym-glyph ${className}`}
      style={{ width: `${size}rem`, height: `${size}rem` }}
    >
      {DRAWINGS[name]}
    </svg>
  );
}

/** O símbolo dentro da sua moldura iluminada. */
export default function Symbol({ name, size = 1.75, className = "" }: Props) {
  return (
    <span aria-hidden="true" className={`sym ${className}`}>
      <SymbolGlyph name={name} size={size} />
    </span>
  );
}
