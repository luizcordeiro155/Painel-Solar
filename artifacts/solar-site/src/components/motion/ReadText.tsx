import { useRef } from "react";
import { useScrollScene } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/**
 * Texto que "acende" palavra por palavra conforme a página rola.
 * No modo leve e na prévia do admin é um parágrafo comum.
 */
export default function ReadText({
  text,
  className,
  ...rest
}: { text?: string; className?: string } & Record<`data-${string}`, string | undefined>) {
  const ref = useRef<HTMLParagraphElement>(null);

  useScrollScene(
    ref,
    ({ gsap }, root) => {
      gsap.fromTo(
        root.querySelectorAll(".read-word"),
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: root, start: "top 86%", end: "bottom 52%", scrub: true },
        },
      );
    },
    [text],
  );

  if (!text) return null;

  return (
    <p ref={ref} className={cn("read-text", className)} {...rest}>
      {text.split(/\s+/).map((word, index) => (
        <span key={`${word}-${index}`} className="read-word">
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
