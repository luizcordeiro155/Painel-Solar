import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  items: string[];
  separator?: ReactNode;
  className?: string;
  /** Segundos por volta. */
  duration?: number;
};

/** Faixa de texto correndo, em CSS puro. No modo leve fica parada. */
export default function Marquee({ items, separator, className, duration = 28 }: MarqueeProps) {
  const clean = (items || []).filter((item) => typeof item === "string" && item.trim());
  if (!clean.length) return null;

  // Repete até ter itens suficientes para cobrir telas largas.
  const repeated = Array.from({ length: Math.max(2, Math.ceil(8 / clean.length)) }, () => clean).flat();

  const track = (hidden: boolean) => (
    <div className="marquee-track" aria-hidden={hidden || undefined}>
      {repeated.map((item, index) => (
        <span key={index} className="inline-flex items-center gap-10 whitespace-nowrap">
          {item}
          {separator}
        </span>
      ))}
    </div>
  );

  return (
    <div className={cn("marquee", className)} style={{ ["--marquee-duration" as string]: `${duration}s` }}>
      {track(false)}
      {track(true)}
    </div>
  );
}
