import { useEffect, useState } from "react";
import { motionTier } from "@/lib/motionTier";
import { PREVIEW_MODE } from "@/lib/previewBridge";
import { parseCounter } from "@/lib/text";
import { useInView } from "./useInView";

const DURATION = 1400;

/** Conta de zero até o número ao entrar na tela. Texto sem número aparece como está. */
export default function Counter({ value }: { value: string }) {
  const { prefix, number, suffix } = parseCounter(value);
  const animate = number !== null && motionTier === "full" && !PREVIEW_MODE;
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [current, setCurrent] = useState(animate ? 0 : number);

  useEffect(() => {
    if (!animate || number === null) {
      setCurrent(number);
      return;
    }
    if (!inView) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION);
      setCurrent(Math.round(number * (1 - Math.pow(1 - progress, 4))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, inView, number]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {current !== null ? current.toLocaleString("pt-BR") : ""}
      {suffix}
    </span>
  );
}
