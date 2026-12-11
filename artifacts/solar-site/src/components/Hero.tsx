import { useRef, type CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { useScrollScene } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Glow from "./Glow";
import HeroLogo from "./HeroLogo";
import Picture from "./Picture";
import SplitTitle from "./motion/SplitTitle";
import WordBand from "./motion/WordBand";

/**
 * Cena de abertura: a logo oficial da WM Solares ao lado do título. Ao rolar,
 * ela cresce e some, e a foto de uma instalação real sobe por trás, inclinada,
 * até assentar.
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
    // Distância da logo até o centro do palco (recalculada a cada redimensionamento).
    const toCenter = (axis: "x" | "y") => () => {
      if (!logo || !stage) return 0;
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
      if (!logo || !stage || !logo.offsetWidth) return 1.22 * extra;
      const target = Math.min(stage.clientWidth * 0.6, stage.clientHeight * 0.42);
      return Math.max(1.22, target / logo.offsetWidth) * extra;
    };

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      })
      .to(q(".hero-copy"), { yPercent: -10, autoAlpha: 0, duration: 0.16 }, 0.02)
      .to(q(".hero-horizon"), { yPercent: -28, scale: 1.25, duration: 0.6 }, 0)
      // A logo vai para o centro e cresce; os letreiros passam por trás em sentidos opostos.
      .to(q(".hero-logo-image"), { x: toCenter("x"), y: toCenter("y"), scale: grown(), ease: "power2.inOut", duration: 0.3 }, 0.03)
      .to(q(".hero-words"), { opacity: 1, duration: 0.1 }, 0.22)
      .fromTo(q(".hero-words-a"), { xPercent: 6 }, { xPercent: -42, duration: 0.6 }, 0.06)
      .fromTo(q(".hero-words-b"), { xPercent: -48 }, { xPercent: 0, duration: 0.6 }, 0.06)
      .fromTo(
        q(".hero-photo"),
        { yPercent: 118, rotateX: 34, scale: 0.72 },
        { yPercent: 0, rotateX: 0, scale: 1, ease: "power2.out", duration: 0.42 },
        0.42,
      )
      .to(q(".hero-logo-image"), { scale: grown(1.55), autoAlpha: 0, ease: "power1.in", duration: 0.16 }, 0.5)
      .to(q(".hero-words"), { opacity: 0, duration: 0.14 }, 0.56)
      .fromTo(q(".hero-photo-img"), { scale: 1.25 }, { scale: 1, duration: 0.46 }, 0.42)
      .fromTo(q(".hero-photo-caption > *"), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.04, duration: 0.12 }, 0.8);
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
      className="scene"
      style={{ "--scene-h": "330svh" } as CSSProperties}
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
          <div className="hero-photo absolute inset-x-[max(0.75rem,2.5vw)] bottom-[max(0.75rem,2.5vh)] top-[5.25rem] overflow-hidden rounded-[clamp(1.25rem,2.6vw,2.75rem)] border border-linha shadow-[0_-30px_120px_-30px_color-mix(in_oklab,var(--c-sol)_55%,transparent)]">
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
