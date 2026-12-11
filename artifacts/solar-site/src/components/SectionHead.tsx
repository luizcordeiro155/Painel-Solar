import { editAttr } from "@/lib/previewBridge";
import { cn } from "@/lib/utils";
import Reveal from "./motion/Reveal";
import SplitTitle from "./motion/SplitTitle";

type SectionHeadProps = {
  /** Chave da seção, ex.: "services". Os campos são <base>.eyebrow, .title, .description. */
  base: string;
  eyebrow?: string;
  title?: string;
  /** Segunda linha vinda de um campo próprio (ex.: titleHighlight), em gradiente. */
  highlight?: string;
  titleKey?: string;
  highlightKey?: string;
  description?: string;
  size?: string;
  align?: "left" | "center";
  className?: string;
};

export default function SectionHead({
  base,
  eyebrow,
  title,
  highlight,
  titleKey = "title",
  highlightKey,
  description,
  size = "t-xl",
  align = "left",
  className,
}: SectionHeadProps) {
  return (
    <header className={cn("flex flex-col gap-6", align === "center" && "items-center text-center", className)}>
      {eyebrow && (
        <Reveal as="p" className="tag" {...editAttr(`${base}.eyebrow`)}>
          {eyebrow}
        </Reveal>
      )}
      <SplitTitle
        line1={title}
        line2={highlight}
        grad2
        size={size}
        edit1={`${base}.${titleKey}`}
        edit2={highlightKey ? `${base}.${highlightKey}` : undefined}
      />
      {description && (
        <Reveal as="p" delay={140} className="lead" {...editAttr(`${base}.description`)}>
          {description}
        </Reveal>
      )}
    </header>
  );
}
