import { editAttr } from "@/lib/previewBridge";
import { splitAccent } from "@/lib/text";
import { cn } from "@/lib/utils";
import Reveal from "./motion/Reveal";
import SplitTitle from "./motion/SplitTitle";

type SectionHeadProps = {
  /** Chave da seção, ex.: "services". Os campos são <base>.eyebrow, .title, .description. */
  base: string;
  eyebrow?: string;
  title?: string;
  /** Segunda linha vinda de um campo próprio (titleHighlight). Sem ela, a última palavra do título vira o destaque. */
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
  const [line1, line2] = highlight !== undefined ? [title || "", highlight] : splitAccent(title || "");
  const titlePath = `${base}.${titleKey}`;

  return (
    <header className={cn("flex flex-col gap-5", align === "center" && "items-center text-center", className)}>
      {eyebrow && (
        <Reveal as="p" className="eyebrow" {...editAttr(`${base}.eyebrow`)}>
          {eyebrow}
        </Reveal>
      )}
      <SplitTitle
        line1={line1}
        line2={line2}
        size={size}
        edit1={titlePath}
        edit2={highlightKey ? `${base}.${highlightKey}` : titlePath}
      />
      {description && (
        <Reveal as="p" delay={120} className="lead" {...editAttr(`${base}.description`)}>
          {description}
        </Reveal>
      )}
    </header>
  );
}
