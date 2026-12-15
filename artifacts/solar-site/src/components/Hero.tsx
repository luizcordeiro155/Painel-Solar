import { useRef, type CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { isNavigating, jumpTo, useScrollScene } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Glow from "./Glow";
import HeroLogo from "./HeroLogo";
import Picture from "./Picture";
import SplitTitle from "./motion/SplitTitle";
import WordBand from "./motion/WordBand";

/** Quanto a página precisa andar para a apresentação entender que a pessoa quer seguir. */
const EDGE = 10;
const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

/**
 * Cena de abertura: a logo oficial da WM Solares ao lado do título. Ao primeiro
 * gesto de rolagem a apresentação toca sozinha — a logo vai ao centro, os
 * letreiros cruzam por trás, a foto de uma instalação real sobe e assenta — e a
 * página já fica pronta para seguir. Rolar de volta para cima desfaz a cena.
 */
export default function Hero() {
  const { hero, contact, brand } = useSiteContent();
  const whatsapp = useWhatsApp();
  const badges: string[] = Array.isArray(hero?.badges) ? hero.badges.filter(Boolean) : [];
  const sceneRef = useRef<HTMLElement>(null);

  useScrollScene(sceneRef, ({ gsap }, root) => {
    const q = gsap.utils.selector(root);

    const logo = root.querySelector<HTMLElement>(".hero-logo-image");
    const stage = root.querySelector<HTMLElement>(".hero-stage");
    if (!stage) return;

    // Distância da logo até o centro do palco (recalculada a cada apresentação).
    const toCenter = (axis: "x" | "y") => () => {
      if (!logo) return 0;
      // Posição dentro do palco pelo layout (sem contar o transform que a própria animação aplica).
      let left = 0;
      let top = 0;
      for (let node: HTMLElement | null = logo; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
        left += node.offsetLeft;
        top += node.offsetTop;
      }
      return axis === "x"
        ? stage.clientWidth / 2 - (left + logo.offsetWidth / 2)
        : stage.clientHeight / 2 - (top + logo.offsetHeight / 2);
    };

    // No centro a logo ocupa uma fatia fixa do palco, seja qual for o tamanho em que começou.
    const grown = (extra = 1) => () => {
      if (!logo || !logo.offsetWidth) return 1.22 * extra;
      const target = Math.min(stage.clientWidth * 0.6, stage.clientHeight * 0.42);
      return Math.max(1.22, target / logo.offsetWidth) * extra;
    };

    // A apresentação, em segundos: não depende de quanto a pessoa rola.
    const show = gsap
      .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
      .to(q(".hero-copy"), { yPercent: -8, autoAlpha: 0, ease: "power2.in", duration: 0.4 }, 0)
      .to(q(".hero-horizon"), { yPercent: -28, scale: 1.25, duration: 1.7 }, 0)
      // A logo vai para o centro e cresce; os letreiros passam por trás em sentidos opostos.
      .to(q(".hero-logo-image"), { x: toCenter("x"), y: toCenter("y"), scale: grown(), ease: "power3.inOut", duration: 0.85 }, 0.05)
      .to(q(".hero-words"), { opacity: 1, ease: "none", duration: 0.35 }, 0.45)
      .fromTo(q(".hero-words-a"), { xPercent: 4 }, { xPercent: -24, ease: "none", duration: 1.75 }, 0.3)
      .fromTo(q(".hero-words-b"), { xPercent: -30 }, { xPercent: -2, ease: "none", duration: 1.75 }, 0.3)
      .fromTo(
        q(".hero-photo"),
        { yPercent: 118, rotateX: 34, scale: 0.72 },
        { yPercent: 0, rotateX: 0, scale: 1, ease: "power3.out", duration: 1.05 },
        1.3,
      )
      .to(q(".hero-logo-image"), { scale: grown(1.55), autoAlpha: 0, ease: "power2.in", duration: 0.42 }, 1.32)
      .to(q(".hero-words"), { opacity: 0, ease: "none", duration: 0.3 }, 1.5)
      .fromTo(q(".hero-photo-img"), { scale: 1.25 }, { scale: 1, ease: "power2.out", duration: 1.15 }, 1.3)
      .fromTo(
        q(".hero-photo-caption > *"),
        { y: 40, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, ease: "power3.out", stagger: 0.08, duration: 0.5 },
        1.9,
      );

    type Rest = "intro" | "photo";
    let mode: Rest | "playing" = "intro";
    let finish: (() => void) | null = null;
    const settle = () => {
      finish?.();
      finish = null;
    };
    show.eventCallback("onComplete", settle).eventCallback("onReverseComplete", settle);

    // Trecho em que o palco fica preso: só o bastante para perceber a intenção de rolar.
    const travel = () => root.offsetHeight - stage.offsetHeight;

    // Enquanto a apresentação toca, a rolagem espera (roda do mouse, toque e teclado).
    const swallow = (event: Event) => {
      if (event.cancelable) event.preventDefault();
      event.stopImmediatePropagation();
    };
    const swallowKeys = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) event.preventDefault();
    };
    const hold = (held: boolean) => {
      const method = held ? "addEventListener" : "removeEventListener";
      window[method]("wheel", swallow, { capture: true, passive: false } as AddEventListenerOptions);
      window[method]("touchmove", swallow, { capture: true, passive: false } as AddEventListenerOptions);
      window[method]("keydown", swallowKeys as EventListener, true);
      stage.classList.toggle("is-playing", held);
      document.documentElement.classList.toggle("show-lock", held);
    };

    /** Toca a apresentação inteira com o palco fixo na tela e entrega a página no ponto certo. */
    const play = (to: Rest) => {
      mode = "playing";
      hold(true);
      finish = () => {
        jumpTo(to === "photo" ? travel() : 0);
        hold(false);
        mode = to;
      };
      if (to === "photo") {
        // Do começo, as medidas são refeitas (a tela pode ter mudado de tamanho desde a última vez).
        if (show.time() === 0) show.invalidate();
        show.timeScale(1).play();
      } else {
        show.timeScale(1.7).reverse();
      }
    };

    /** Acerta a cena depressa, sem segurar a rolagem (link do menu ou salto grande na página). */
    const sync = (to: Rest) => {
      mode = to;
      finish = null;
      if (to === "photo") show.timeScale(4).play();
      else show.timeScale(4).reverse();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const end = travel();

      if (mode === "playing") {
        // A página saiu do trecho da abertura no meio da apresentação (barra de rolagem, link do
        // menu, foco pelo teclado): solta o palco e acerta a cena, sem puxar a pessoa de volta.
        if (isNavigating() || y > end + EDGE) {
          hold(false);
          sync(y > EDGE ? "photo" : "intro");
        }
        return;
      }

      if (mode === "intro" && y > EDGE) {
        if (isNavigating() || y > end) sync("photo");
        else play("photo");
      } else if (mode === "photo" && y < end - EDGE) {
        if (isNavigating()) sync("intro");
        else play("intro");
      }
    };

    // A página pode abrir já rolada (voltar do navegador, link para uma seção).
    if (window.scrollY > travel() - EDGE) {
      show.progress(1);
      mode = "photo";
    } else {
      onScroll();
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      hold(false);
      show.kill();
    };
  });

  const caption = (
    <>
      {hero?.highlight && (
        <p className="display t-lg max-w-[18em]" {...editAttr("hero.highlight")}>
          {hero.highlight}
        </p>
      )}
      {badges.length > 0 && (
        <ul className="flex flex-wrap gap-2" {...editAttr("hero.badges")}>
          {badges.map((badge, index) => (
            <li key={`${badge}-${index}`} className="chip">
              {badge}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  return (
    <section
      ref={sceneRef}
      id="inicio"
      data-section="hero"
      data-pin=""
      className="scene hero-scene"
    >
      <div className="scene-pin hero-stage flex flex-col overflow-hidden">
        <div className="dots" />
        <Glow color="var(--c-agua)" strength={0.22} className="-left-[25vmin] -top-[35vmin] h-[120vmin] w-[120vmin]" />
        <Glow
          strength={0.42}
          className="hero-horizon pulse-glow -bottom-[70vmin] left-[62%] h-[150vmin] w-[190vmin] -translate-x-1/2"
        />

        {/* Letreiros gigantes que cruzam o palco por trás da logo (só no modo completo) */}
        <div className="hero-words only-full" aria-hidden="true">
          <WordBand words={[hero?.titleLine1, hero?.titleLine1].filter(Boolean) as string[]} className="hero-words-a" />
          <WordBand words={[hero?.titleLine2, hero?.titleLine2].filter(Boolean) as string[]} className="hero-words-b" />
        </div>

        <HeroLogo logo={brand?.logo} alt={brand?.name} />

        <div className="hero-copy shell relative z-10 flex flex-none flex-col items-center justify-end gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-center sm:gap-5 lg:flex-1 lg:pt-24 lg:items-start lg:justify-center lg:pb-10 lg:text-left">
          {hero?.socialProof && (
            <p className="tag pop-in" {...editAttr("hero.socialProof")}>
              {hero.socialProof}
            </p>
          )}

          <SplitTitle
            as="h1"
            size="t-hero"
            line1={hero?.titleLine1}
            line2={hero?.titleLine2}
            grad2
            edit1="hero.titleLine1"
            edit2="hero.titleLine2"
            className="max-w-[11em] lg:max-w-[min(11.5em,56vw)]"
          />

          {hero?.description && (
            <p
              className="hero-desc lead pop-in max-w-[34em] lg:max-w-[min(34em,46vw)]"
              style={{ "--pop-delay": "350ms" } as CSSProperties}
              {...editAttr("hero.description")}
            >
              {hero.description}
            </p>
          )}

          <div
            className="pop-in flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start"
            style={{ "--pop-delay": "480ms" } as CSSProperties}
          >
            {hero?.primaryButton && (
              <a
                id="hero-cta-primary"
                href={whatsapp(contact?.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                {...editAttr("hero.primaryButton")}
              >
                {hero.primaryButton}
              </a>
            )}
            {hero?.secondaryButton && (
              <a
                id="hero-cta-secondary"
                href={whatsapp(contact?.whatsappMessageSpecialist)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                {...editAttr("hero.secondaryButton")}
              >
                {hero.secondaryButton}
              </a>
            )}
          </div>
        </div>

        {/* A foto sobe inclinada e assenta (só no modo completo) */}
        <div className="hero-photo-wrap only-full pointer-events-none absolute inset-0 z-20">
          <div className="hero-photo absolute inset-x-[max(0.75rem,2.5vw)] top-[5.25rem] overflow-hidden rounded-[clamp(1.25rem,2.6vw,2.75rem)] border border-linha shadow-[0_-30px_120px_-30px_color-mix(in_oklab,var(--c-sol)_55%,transparent)]">
            <Picture
              src={hero?.background}
              alt={hero?.backgroundAlt}
              sizes="100vw"
              className="absolute inset-0 h-full w-full"
              imgClassName="hero-photo-img"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--c-fundo)_20%,transparent),transparent_38%,color-mix(in_oklab,var(--c-fundo)_94%,transparent))]" />
            <div className="hero-photo-caption absolute inset-x-0 bottom-0 flex flex-col gap-5 p-[clamp(1.25rem,4vw,3.5rem)]">
              {caption}
            </div>
          </div>
        </div>
      </div>

      {/* Versão estática da foto (modo leve e prévia do admin) */}
      <div className="only-lite shell relative z-10 flex flex-col gap-8 pb-16 pt-6">
        <Picture
          src={hero?.background}
          alt={hero?.backgroundAlt}
          sizes="(min-width: 1024px) 80vw, 92vw"
          ratio="16/10"
          className="rounded-[clamp(1.25rem,3vw,2.5rem)] border border-linha shadow-[0_40px_120px_-40px_color-mix(in_oklab,var(--c-sol)_60%,transparent)]"
          {...editAttr("hero.background")}
        />
        <div className="flex flex-col gap-5">{caption}</div>
      </div>
    </section>
  );
}
