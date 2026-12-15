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

      const lenis = new lenisModule.default({ lerp: 0.11 });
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

      document.documentElement.dataset.scrollReady = "";
      return { gsap, ScrollTrigger, lenis };
    },
  );

  // Sem as bibliotecas de animação (rede ruim), a página cai para o modo leve, com tudo visível.
  kitPromise.catch(() => {
    document.documentElement.dataset.motion = "lite";
  });

  return kitPromise;
}

/** Leva a página a uma posição na hora, sem animação (a rolagem suave acompanha). */
export function jumpTo(top: number) {
  if (lenisInstance) lenisInstance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

let navigatingUntil = 0;

/** Verdadeiro enquanto um link do menu está levando a página até uma seção. */
export function isNavigating() {
  return performance.now() < navigatingUntil;
}

/** Pausa/retoma a rolagem (ex.: menu de tela cheia ou visualizador abertos). */
export function lockScroll(locked: boolean) {
  if (locked) lenisInstance?.stop();
  else lenisInstance?.start();
  // Sem o Lenis (modo leve) quem segura a página é esta classe.
  document.documentElement.classList.toggle("scroll-locked", locked);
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
  if (typeof window === "undefined") return;

  // Telas de toque: a luz acende onde o dedo encostou e se apaga sozinha.
  if (!window.matchMedia?.("(hover: hover)").matches) {
    const timers = new WeakMap<HTMLElement, number>();

    window.addEventListener(
      "pointerdown",
      (event) => {
        const target = (event.target as Element | null)?.closest?.<HTMLElement>(".spot");
        if (!target) return;

        const rect = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        target.style.setProperty("--my", `${event.clientY - rect.top}px`);
        target.classList.add("is-touched");
        window.clearTimeout(timers.get(target));
        timers.set(target, window.setTimeout(() => target.classList.remove("is-touched"), 900));
      },
      { passive: true },
    );
    return;
  }

  let frame = 0;
  let last: PointerEvent | null = null;
  let current: HTMLElement | null = null;

  window.addEventListener(
    "pointermove",
    (event) => {
      last = event;
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = (last?.target as Element | null)?.closest?.<HTMLElement>(".spot") ?? null;

        // Saiu do cartão: ele volta a ficar reto.
        if (current && current !== target) {
          current.style.removeProperty("--rx");
          current.style.removeProperty("--ry");
        }
        current = target;
        if (!target || !last) return;

        const rect = target.getBoundingClientRect();
        const x = (last.clientX - rect.left) / rect.width;
        const y = (last.clientY - rect.top) / rect.height;
        target.style.setProperty("--mx", `${last.clientX - rect.left}px`);
        target.style.setProperty("--my", `${last.clientY - rect.top}px`);
        target.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
        target.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
      });
    },
    { passive: true },
  );
}

const ANCHOR_OFFSET = 88;

/**
 * Leva a página até uma seção (#id) e confere a chegada: como as cenas presas
 * mudam a altura da página, corrige o destino se ele tiver se deslocado no caminho.
 */
export function scrollToSection(hash: string, attempt = 0) {
  if (hash.length < 2) return false;
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;

  const top = hash === "#inicio" ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - ANCHOR_OFFSET);

  if (!lenisInstance) {
    window.scrollTo({ top, behavior: motionTier === "full" ? "smooth" : "auto" });
    return true;
  }

  const distance = Math.abs(top - window.scrollY);
  const duration = Math.min(1.8, 0.7 + distance / 9000);
  navigatingUntil = performance.now() + duration * 1000 + 200;
  lenisInstance.scrollTo(top, {
    duration,
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
    force: true,
    onComplete: () => {
      const offBy = hash === "#inicio" ? 0 : target.getBoundingClientRect().top - ANCHOR_OFFSET;
      if (Math.abs(offBy) > 6 && attempt < 2) scrollToSection(hash, attempt + 1);
    },
  });
  return true;
}

/** Todos os links internos (#seção) do site passam por scrollToSection. */
export function initAnchorLinks() {
  if (typeof document === "undefined") return;

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    const hash = link?.getAttribute("href") ?? "";
    if (!link || !scrollToSection(hash)) return;

    event.preventDefault();
    history.replaceState(null, "", hash);
  });
}
