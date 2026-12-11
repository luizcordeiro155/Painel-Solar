import { editAttr } from "@/lib/previewBridge";
import { cn } from "@/lib/utils";
import { useInView } from "./motion/useInView";

const RAYS = [-60, -30, 0, 30, 60];

/**
 * Assinatura do rodapé: o nome escrito do jeito da logo. Primeira parte em branco
 * com relevo azul, segunda em dourado, o sol com raios nascendo por cima, a placa
 * solar como base e o arco dourado por baixo.
 */
export default function BrandMark({ part1, part2 }: { part1?: string; part2?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>("0px");

  if (!part1 && !part2) return null;

  return (
    <div ref={ref} className={cn("brandmark", inView && "is-in")}>
      <svg className="brandmark-sun" viewBox="0 0 200 110" aria-hidden="true">
        <defs>
          <linearGradient id="bm-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF1B0" />
            <stop offset="0.45" stopColor="var(--c-ouro)" />
            <stop offset="1" stopColor="var(--c-sol)" />
          </linearGradient>
        </defs>
        <g className="brandmark-rays">
          {RAYS.map((angle) => (
            <path key={angle} d="M100 2 L107 34 L93 34 Z" fill="url(#bm-gold)" transform={`rotate(${angle} 100 108)`} />
          ))}
        </g>
        <path d="M38 108 A62 62 0 0 1 162 108 L150 108 A50 50 0 0 0 50 108 Z" fill="url(#bm-gold)" />
      </svg>

      <p className="brandmark-word display">
        {part1 && (
          <span className="brandmark-a" {...editAttr("brand.namePart1")}>
            {part1}
          </span>
        )}
        {part2 && (
          <span className="brandmark-b" {...editAttr("brand.namePart2")}>
            {part2}
          </span>
        )}
      </p>

      <div className="brandmark-panel" aria-hidden="true" />

      <svg className="brandmark-swoosh" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 C180 70 620 92 1000 22 C640 70 220 62 0 6 Z" fill="url(#bm-gold)" />
      </svg>
    </div>
  );
}
