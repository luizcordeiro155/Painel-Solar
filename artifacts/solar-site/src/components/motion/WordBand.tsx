import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type WordBandProps = {
  words: string[];
  /** Segundos para uma volta completa. */
  duration?: number;
  reverse?: boolean;
  className?: string;
};

/**
 * Faixa de palavras gigantes correndo sem parar, alternando letra cheia e
 * letra só de contorno. Decorativa: o mesmo texto já existe na página.
 */
export default function WordBand({ words, duration = 100, reverse = false, className }: WordBandProps) {
  const list = words.map((word) => word?.trim()).filter(Boolean);
  if (!list.length) return null;

  // Repete até a fileira ficar mais larga que qualquer tela.
  const row = Array.from({ length: Math.max(2, Math.ceil(10 / list.length)) }, () => list).flat();

  const track = (hidden: boolean) => (
    <div className="wordband-track" aria-hidden={hidden || undefined}>
      {row.map((word, index) => (
        <span key={index} className={cn("wordband-word display", index % 2 === 1 && "is-outline")}>
          {word}
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={cn("wordband", reverse && "is-reverse", className)}
      style={{ "--band-duration": `${duration}s` } as CSSProperties}
    >
      {track(false)}
      {track(true)}
    </div>
  );
}
