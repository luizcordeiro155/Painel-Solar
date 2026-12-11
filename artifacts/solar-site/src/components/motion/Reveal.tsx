import type { CSSProperties, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useInView } from "./useInView";

type RevealProps = {
  children: ReactNode;
  /** Atraso em ms (para entradas em sequência). */
  delay?: number;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
} & Record<string, unknown>;

/** Aparece uma vez ao entrar na tela. No modo leve, só opacidade (ver index.css). */
export default function Reveal({ children, delay = 0, as: Tag = "div", className, style, ...rest }: RevealProps) {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={cn(className, inView && "is-in")}
      style={{ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}
