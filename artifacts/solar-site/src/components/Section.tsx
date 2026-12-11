import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  /** Chave da seção no site-content.json (liga a prévia ao admin). */
  edit?: string;
  as?: "section" | "footer";
  /** Atmosfera de cor da seção: céu (azul), sol (quente), eco (verde) ou chumbo (neutra). */
  tone?: "ceu" | "sol" | "eco" | "chumbo";
  className?: string;
  children: ReactNode;
};

export default function Section({ id, edit, as: Tag = "section", tone, className, children }: SectionProps) {
  return (
    <Tag id={id} data-section={edit} data-tone={tone} className={cn("sec", className)}>
      {children}
    </Tag>
  );
}
