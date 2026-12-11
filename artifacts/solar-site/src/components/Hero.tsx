import { useRef, type CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { useScrollScene } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Glow from "./Glow";
import Picture from "./Picture";
import SplitTitle from "./motion/SplitTitle";

/**
 * Cena de abertura: o sol nasce atrás do título e, conforme a página rola,
 * sobe e se abre como uma janela para a foto de uma instalação real.
 */
export default function Hero() {
  const { hero, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const badges: string[] = Array.isArray(hero?.badges) ? hero.badges.filter(Boolean) : [];
  const sceneRef = useRef<HTMLElement>(null);

  useScrollScene(sceneRef, ({ gsap }, root) => {
    const q = gsap.utils.selector(root);

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
      })
      .to(q(".hero-copy"), { yPercent: -14, autoAlpha: 0, duration: 0.3 }, 0.06)
      .to(q(".hero-sun"), { y: () => -window.innerHeight * 0.36, scale: 1.3, duration: 0.46 }, 0)
      .to(q(".hero-horizon"), { opacity: 0.4, duration: 0.5 }, 0)
      .fromTo(
        q(".hero-portal"),
        { clipPath: "circle(0% at 50% 64%)" },
        { clipPath: "circle(125% at 50% 64%)", ease: "power2.in", duration: 0.5 },
        0.36,
      )
      .fromTo(q(".hero-portal-img"), { scale: 1.3 }, { scale: 1, duration: 0.64 }, 0.36)
      .fromTo(q(".hero-portal-caption"), { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.18 }, 0.78);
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
      style={{ "--scene-h": "250svh" } as CSSProperties}
    >
      <div className="scene-pin flex flex-col overflow-hidden">
        <div className="dots" />
        <Glow color="var(--c-agua)" strength={0.2} className="-left-[20vmin] -top-[30vmin] h-[110vmin] w-[110vmin]" />
        <Glow
          strength={0.55}
          className="hero-horizon pulse-glow -bottom-[95vmin] left-1/2 h-[190vmin] w-[230vmin] -translate-x-1/2"
        />

        {/* O sol */}
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[34vmin] left-1/2 -z-[1] -translate-x-1/2">
          <div
            className="hero-sun h-[62vmin] w-[62vmin] rounded-full"
            style={{
              background:
                "radial-gradient(circle at 50% 32%, color-mix(in oklab, var(--c-ouro) 45%, white), var(--c-ouro) 34%, var(--c-sol) 72%, color-mix(in oklab, var(--c-sol) 70%, black))",
              boxShadow:
                "0 0 90px 20px color-mix(in oklab, var(--c-sol) 55%, transparent), 0 0 240px 90px color-mix(in oklab, var(--c-ouro) 22%, transparent)",
            }}
          />
        </div>

        <div className="hero-copy shell relative z-10 flex flex-1 flex-col items-center justify-center gap-6 pb-[30vmin] pt-28 text-center">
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
            className="max-w-[12em]"
          />

          {hero?.description && (
            <p
              className="lead pop-in max-w-[36em]"
              style={{ "--pop-delay": "350ms" } as CSSProperties}
              {...editAttr("hero.description")}
            >
              {hero.description}
            </p>
          )}

          <div
            className="pop-in flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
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

        {/* A janela: o sol se abre e revela a foto (só no modo completo) */}
        <div className="hero-portal only-full absolute inset-0 z-20" style={{ clipPath: "circle(0% at 50% 64%)" }}>
          <Picture
            src={hero?.background}
            alt={hero?.backgroundAlt}
            sizes="100vw"
            priority
            className="absolute inset-0 h-full w-full"
            imgClassName="hero-portal-img"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--c-fundo)_35%,transparent),transparent_40%,color-mix(in_oklab,var(--c-fundo)_92%,transparent))]" />
          <div className="hero-portal-caption shell absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] flex flex-col gap-5">
            {caption}
          </div>
        </div>
      </div>

      {/* Versão estática da foto (modo leve e prévia do admin) */}
      <div className="only-lite shell relative z-10 -mt-[16vmin] flex flex-col gap-8 pb-16">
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
