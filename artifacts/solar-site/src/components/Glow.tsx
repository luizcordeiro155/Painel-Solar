import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type GlowProps = {
  /** Cor do brilho (variável CSS ou hex). */
  color?: string;
  /** Intensidade de 0 a 1. */
  strength?: number;
  className?: string;
  style?: CSSProperties;
};

/** Mancha de luz radial atrás do conteúdo. Posição e tamanho vêm de className. */
export default function Glow({ color = "var(--c-sol)", strength = 0.22, className, style }: GlowProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("glow", className)}
      style={{ "--glow": color, "--glow-a": strength, ...style } as CSSProperties}
    />
  );
}
