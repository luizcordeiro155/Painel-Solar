import { useEffect, useRef } from "react";
import { motionTier } from "@/lib/motionTier";
import { editAttr } from "@/lib/previewBridge";
import Picture from "./Picture";

/**
 * A logo oficial da WM Solares no topo, do jeito que ela é (brand.logo).
 * O movimento fica em volta dela: entra crescendo, flutua, inclina de leve
 * acompanhando o ponteiro, tem raios de luz girando por trás e um brilho
 * que passa por cima de tempos em tempos.
 */
export default function HeroLogo({ logo, alt }: { logo?: string; alt?: string }) {
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tilt = tiltRef.current;
    if (!tilt || motionTier !== "full" || !window.matchMedia?.("(hover: hover)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      tilt.style.setProperty("--tilt-x", `${(-y * 9).toFixed(2)}deg`);
      tilt.style.setProperty("--tilt-y", `${(x * 13).toFixed(2)}deg`);
    };

    const onMove = (event: PointerEvent) => {
      x = (event.clientX / window.innerWidth) * 2 - 1;
      y = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  if (!logo) return null;

  return (
    <div className="hero-logo pointer-events-none absolute inset-0">
      <div className="hero-logo-image">
        <div className="hero-logo-rays" aria-hidden="true" />
        <div ref={tiltRef} className="hero-logo-tilt">
          <Picture
            src={logo}
            alt={alt || ""}
            sizes="(min-width: 1024px) 42vw, 70vw"
            priority
            className="hero-logo-picture"
            imgClassName="object-contain"
            {...editAttr("brand.logo")}
          />
          <span className="hero-logo-sheen" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
