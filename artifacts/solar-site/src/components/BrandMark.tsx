import { editAttr } from "@/lib/previewBridge";
import { cn } from "@/lib/utils";
import Picture from "./Picture";
import { useInView } from "./motion/useInView";

/**
 * Assinatura do rodapé: a logo oficial junto com o nome escrito no estilo dela.
 * Primeira parte em branco com relevo azul, segunda em dourado com relevo
 * laranja (as cores das letras da logo) e o arco dourado por baixo.
 */
export default function BrandMark({ logo, part1, part2 }: { logo?: string; part1?: string; part2?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>("0px");

  if (!part1 && !part2) return null;

  return (
    <div ref={ref} className={cn("brandmark", inView && "is-in")}>
      {logo && (
        <Picture
          src={logo}
          alt=""
          sizes="(min-width: 1024px) 26vw, 34vw"
          className="brandmark-logo"
          imgClassName="object-contain"
        />
      )}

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
        <svg className="brandmark-swoosh" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="bm-gold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--c-sol)" />
              <stop offset="0.5" stopColor="var(--c-ouro)" />
              <stop offset="1" stopColor="#FFF1B0" />
            </linearGradient>
          </defs>
          <path d="M0 8 C200 74 640 90 1000 18 C640 66 220 60 0 8 Z" fill="url(#bm-gold)" />
        </svg>
      </p>
    </div>
  );
}
