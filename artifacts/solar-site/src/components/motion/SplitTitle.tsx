import type { CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { cn } from "@/lib/utils";
import { useInView } from "./useInView";

type SplitTitleProps = {
  /** Bloco pesado, em caixa alta. */
  line1?: string;
  /** Destaque em itálico serifado. */
  line2?: string;
  as?: "h1" | "h2" | "h3";
  /** Classe de tamanho: t-hero, t-xl, t-lg. */
  size?: string;
  /** Caminhos dos campos no admin (clique na prévia). */
  edit1?: string;
  edit2?: string;
  className?: string;
};

/** Título em duas vozes ("bloco pesado + itálico"), entrando linha a linha. */
export default function SplitTitle({
  line1,
  line2,
  as: Tag = "h2",
  size = "t-xl",
  edit1,
  edit2,
  className,
}: SplitTitleProps) {
  const [ref, inView] = useInView<HTMLHeadingElement>();

  if (!line1 && !line2) return null;

  return (
    <Tag ref={ref} className={cn("split display", size, inView && "is-in", className)}>
      {line1 && (
        <span className="line-mask">
          <span {...(edit1 ? editAttr(edit1) : {})}>{line1}</span>
        </span>
      )}
      {line1 && line2 && " "}
      {line2 && (
        <span className="line-mask">
          <span
            className="accent"
            style={{ "--line-delay": "110ms", fontSize: "1.06em" } as CSSProperties}
            {...(edit2 ? editAttr(edit2) : {})}
          >
            {line2}
          </span>
        </span>
      )}
    </Tag>
  );
}
