import { useEffect, useRef, useState, type RefObject } from "react";
import { motionTier } from "@/lib/motionTier";
import { cn } from "@/lib/utils";
import Picture from "./Picture";

export type HeroProgress = { value: number };

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

/**
 * A logo em 3D do topo. O 3D (three.js) só é baixado no modo completo e depois
 * da primeira pintura; no modo leve, na prévia do admin ou sem WebGL, aparece
 * a imagem da logo no mesmo lugar.
 */
export default function HeroLogo({
  logo,
  progress,
  className,
}: {
  logo?: string;
  progress: RefObject<HeroProgress>;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"wait" | "3d" | "image">(motionTier === "full" ? "wait" : "image");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (motionTier !== "full" || !canvas) return;

    let disposed = false;
    let handle: { setProgress(value: number): void; dispose(): void } | undefined;
    let frame = 0;

    import("@/three/logoScene")
      .then(({ createLogoScene }) => {
        if (disposed) return;
        handle = createLogoScene(canvas, {
          ouro: cssColor("--c-ouro", "#FFB627"),
          sol: cssColor("--c-sol", "#FF5A1F"),
          agua: cssColor("--c-agua", "#2B6BFF"),
          texto: cssColor("--c-texto", "#FBF4EA"),
        });
        setMode("3d");

        const sync = () => {
          handle?.setProgress(progress.current?.value ?? 0);
          frame = requestAnimationFrame(sync);
        };
        sync();
      })
      .catch(() => !disposed && setMode("image"));

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      handle?.dispose();
    };
  }, [progress]);

  return (
    <div aria-hidden="true" className={cn("hero-logo pointer-events-none absolute inset-0", className)}>
      <canvas
        ref={canvasRef}
        className={cn("h-full w-full transition-opacity duration-700", mode === "3d" ? "opacity-100" : "opacity-0")}
      />
      {mode === "image" && logo && (
        <div className="hero-logo-image absolute">
          <Picture src={logo} alt="" sizes="(min-width: 1024px) 40vw, 70vw" priority imgClassName="object-contain" />
        </div>
      )}
    </div>
  );
}
