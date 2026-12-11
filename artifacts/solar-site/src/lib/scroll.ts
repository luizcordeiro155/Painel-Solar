import { useEffect, type DependencyList, type RefObject } from "react";
import { motionTier } from "./motionTier";

type Gsap = typeof import("gsap").gsap;
type ScrollTriggerStatic = typeof import("gsap/ScrollTrigger").ScrollTrigger;
type LenisInstance = import("lenis").default;

export type ScrollKit = { gsap: Gsap; ScrollTrigger: ScrollTriggerStatic; lenis: LenisInstance };

let kitPromise: Promise<ScrollKit> | null = null;
let lenisInstance: LenisInstance | null = null;

/**
 * Rolagem suave (Lenis) + animações presas à rolagem (GSAP ScrollTrigger).
 * Só é baixado e ligado no modo completo: aparelho fraco, quem pede menos
 * movimento e a prévia do admin ficam com a rolagem nativa e as cenas estáticas.
 */
export function loadScrollKit(): Promise<ScrollKit> | null {
  if (motionTier !== "full" || typeof window === "undefined") return null;

  kitPromise ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(
    ([gsapModule, triggerModule, lenisModule]) => {
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new lenisModule.default({ anchors: true, lerp: 0.11 });
      lenisInstance = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);

      // Recalcula as cenas quando a altura da página muda (imagens, fontes, conteúdo).
      let timer = 0;
      const refresh = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      };
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(refresh).observe(document.body);
      document.fonts?.ready.then(refresh);

      return { gsap, ScrollTrigger, lenis };
    },
  );

  return kitPromise;
}

/** Pausa/retoma a rolagem (ex.: menu de tela cheia ou visualizador abertos). */
export function lockScroll(locked: boolean) {
  if (locked) lenisInstance?.stop();
  else lenisInstance?.start();
  document.body.style.overflow = locked ? "hidden" : "";
}

/**
 * Monta uma cena de rolagem dentro de `ref`. Tudo criado em `setup` é desfeito
 * sozinho ao desmontar. No modo leve o `setup` nunca roda.
 */
export function useScrollScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: (kit: ScrollKit, root: T) => void | (() => void),
  deps: DependencyList = [],
) {
  useEffect(() => {
    const root = ref.current;
    const promise = loadScrollKit();
    if (!root || !promise) return;

    let cancelled = false;
    let context: { revert(): void } | undefined;
    let cleanup: void | (() => void);

    promise.then((kit) => {
      if (cancelled) return;
      context = kit.gsap.context(() => {
        cleanup = setup(kit, root);
      }, root);
    });

    return () => {
      cancelled = true;
      cleanup?.();
      context?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Luz que acompanha o ponteiro nos elementos .spot (um único ouvinte para a página). */
export function initSpotlight() {
  if (typeof window === "undefined" || !window.matchMedia?.("(hover: hover)").matches) return;

  let frame = 0;
  let last: PointerEvent | null = null;

  window.addEventListener(
    "pointermove",
    (event) => {
      last = event;
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = (last?.target as Element | null)?.closest?.<HTMLElement>(".spot");
        if (!target || !last) return;

        const rect = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${last.clientX - rect.left}px`);
        target.style.setProperty("--my", `${last.clientY - rect.top}px`);
      });
    },
    { passive: true },
  );
}
