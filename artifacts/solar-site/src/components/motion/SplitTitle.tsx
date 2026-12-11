import type { CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { cn } from "@/lib/utils";
import { useInView } from "./useInView";

type SplitTitleProps = {
  line1?: string;
  line2?: string;
  as?: "h1" | "h2" | "h3";
  /** Classe de tamanho: t-hero, t-xl, t-lg. */
  size?: string;
  /** Segunda linha com o gradiente solar. */
  grad2?: boolean;
  /** Caminhos dos campos no admin (clique na prévia). */
  edit1?: string;
  edit2?: string;
  className?: string;
};

/** Título que sobe linha a linha ao entrar na tela. */
export default function SplitTitle({
  line1,
  line2,
  as: Tag = "h2",
  size = "t-xl",
  grad2 = false,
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
            className={cn(grad2 && "grad-text")}
            style={{ "--line-delay": "120ms" } as CSSProperties}
            {...(edit2 ? editAttr(edit2) : {})}
          >
            {line2}
          </span>
        </span>
      )}
    </Tag>
  );
}
