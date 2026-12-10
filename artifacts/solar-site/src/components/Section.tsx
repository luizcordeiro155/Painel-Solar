import type { ReactNode } from "react";
import type { Tone } from "@/lib/theme";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  tone: Tone;
  /** Chave da seção no site-content.json (liga a prévia ao admin). */
  edit?: string;
  /** Primeira seção da página: sem cantos arredondados nem sobreposição. */
  flat?: boolean;
  as?: "section" | "footer" | "main" | "header";
  className?: string;
  children: ReactNode;
};

/** Bloco colorido que "sobe" sobre o anterior. A cor do texto vem do contraste com o fundo. */
export default function Section({ id, tone, edit, flat, as: Tag = "section", className, children }: SectionProps) {
  return (
    <Tag id={id} data-section={edit} className={cn("tone sec", `tone-${tone}`, flat && "sec-flat", className)}>
      {children}
    </Tag>
  );
}
