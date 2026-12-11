import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  /** Chave da seção no site-content.json (liga a prévia ao admin). */
  edit?: string;
  as?: "section" | "footer";
  className?: string;
  children: ReactNode;
};

export default function Section({ id, edit, as: Tag = "section", className, children }: SectionProps) {
  return (
    <Tag id={id} data-section={edit} className={cn("sec", className)}>
      {children}
    </Tag>
  );
}
