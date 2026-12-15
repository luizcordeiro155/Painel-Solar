import { lazy, Suspense, useRef, useState, type CSSProperties } from "react";
import { PREVIEW_MODE, editAttr } from "@/lib/previewBridge";
import { useScrollScene } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import { symbolFor, systemKind } from "@/lib/symbols";
import Glow from "./Glow";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Symbol, { SymbolGlyph } from "./Symbol";
import Reveal from "./motion/Reveal";
import type { ExplainContent } from "./systems/SystemExplainer";
import SystemScene from "./systems/SystemScene";

// A explicação animada só é baixada quando alguém demonstra interesse no botão.
const loadExplainer = () => import("./systems/SystemExplainer");
const SystemExplainer = lazy(loadExplainer);

type System = { title?: string; description?: string; tag?: string; button?: string; explain?: ExplainContent };
type Specialized = { title?: string; description?: string };

/** Cada sistema ganha o seu próprio mundo de cor, sempre dentro da paleta. */
const WORLDS = [
  "var(--c-sol)",
  "var(--c-agua)",
  "color-mix(in oklab, var(--c-agua) 40%, #1fd6c4)",
  "var(--c-ouro)",
];

export default function Services() {
  const { services, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const sceneRef = useRef<HTMLDivElement>(null);
  const [explaining, setExplaining] = useState<number | null>(null);

  const segments: string[] = Array.isArray(services?.segments) ? services.segments.filter(Boolean) : [];
  const systems: System[] = Array.isArray(services?.systems) ? services.systems : [];
  const specialized: Specialized[] = Array.isArray(services?.specialized) ? services.specialized : [];

  const quoteLink = (system: System | undefined) =>
    whatsapp(`${contact?.whatsappMessageServices || ""} ${system?.title ? `(${system.title})` : ""}`.trim());
  const explained = explaining === null ? undefined : systems[explaining];
  const explainedKind = systemKind(explained?.title);

  // Em telas largas a rolagem vertical vira horizontal: os sistemas passam um a um.
  useScrollScene(
    sceneRef,
    ({ gsap, ScrollTrigger }, root) => {
      const media = gsap.matchMedia();

      media.add("(min-width: 1024px)", () => {
        const track = root.querySelector<HTMLElement>(".rail");
        if (!track) return;

        const overflow = () => Math.max(0, track.scrollWidth - window.innerWidth);

        // A cena dura exatamente o que falta rolar para o lado; se tudo já cabe, não prende.
        const measure = () => root.style.setProperty("--scene-h", `calc(100svh + ${overflow()}px)`);
        measure();
        ScrollTrigger.addEventListener("refreshInit", measure);

        gsap.to(track, {
          x: () => -overflow(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", measure);
          root.style.removeProperty("--scene-h");
        };
      });

      return () => media.revert();
    },
    [systems.length],
  );

  return (
    <Section id="servicos" edit="services" className="!pb-0">
      <Glow color="var(--c-agua)" strength={0.16} className="-right-[30vmin] top-0 h-[120vmin] w-[120vmin]" />

      <div className="shell flex flex-col gap-8">
        <SectionHead
          base="services"
          eyebrow={services?.eyebrow}
          title={services?.title}
          description={services?.description}
        />
        {segments.length > 0 && (
          <Reveal as="ul" delay={200} className="flex flex-wrap gap-2" {...editAttr("services.segments")}>
            {segments.map((segment, index) => (
              <li key={`${segment}-${index}`} className="chip gap-2 !pl-3">
                <SymbolGlyph name={symbolFor("segment", segment, index)} size={1.3} />
                {segment}
              </li>
            ))}
          </Reveal>
        )}
      </div>

      {systems.length > 0 && (
        <div
          ref={sceneRef}
          data-pin="lg"
          className="scene mt-12 lg:mt-0"
        >
          <div className="scene-pin rail-scope flex !min-h-0 flex-col justify-center gap-8 lg:gap-10">
            {services?.systemsTitle && (
              <h3 className="shell display t-lg" {...editAttr("services.systemsTitle")}>
                {services.systemsTitle}
              </h3>
            )}

            <ul className="rail" {...editAttr("services.systems")}>
              {systems.map((system, index) => {
                const kind = systemKind(system?.title);
                return (
                <li
                  key={index}
                  className="relative flex min-h-[26rem] w-[min(86vw,46rem)] flex-col justify-between gap-10 overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] border border-linha p-[clamp(1.5rem,3vw,3rem)] lg:h-[min(62svh,36rem)] lg:w-[min(64vw,60rem)]"
                  style={
                    {
                      "--world": WORLDS[index % WORLDS.length],
                      background:
                        "radial-gradient(120% 130% at 100% 0%, color-mix(in oklab, var(--world) 62%, var(--c-fundo)), color-mix(in oklab, var(--world) 20%, var(--c-fundo)) 46%, var(--s1) 82%)",
                    } as CSSProperties
                  }
                >
                  {/* Astro do mundo: uma esfera de luz na cor do sistema */}
                  <div
                    aria-hidden="true"
                    className="float-slow pointer-events-none absolute -right-[8%] -top-[18%] aspect-square w-[52%] rounded-full"
                    style={{
                      animationDelay: `${index * -3}s`,
                      background:
                        "radial-gradient(circle at 35% 30%, color-mix(in oklab, var(--world) 40%, white), var(--world) 48%, color-mix(in oklab, var(--world) 55%, black))",
                      boxShadow: "0 0 120px 30px color-mix(in oklab, var(--world) 45%, transparent)",
                    }}
                  />

                  {/* O equipamento do sistema, desenhado diante do seu sol */}
                  {kind && <SystemScene kind={kind} variant="poster" className="sys-art" />}

                  <div className={kind ? "sys-top" : undefined}>
                    {system?.tag && (
                      <p className="chip relative w-fit" {...editAttr(`services.systems.${index}.tag`)}>
                        {system.tag}
                      </p>
                    )}
                  </div>

                  <div className={`relative flex max-w-[34rem] flex-col gap-4 ${kind ? "sm:max-w-[min(34rem,54%)]" : ""}`}>
                    <h4
                      className={`display text-[clamp(2rem,4.2vw,4.25rem)] ${kind ? "sm:text-[clamp(2rem,3.9vw,3.5rem)]" : ""}`}
                      {...editAttr(`services.systems.${index}.title`)}
                    >
                      {system?.title}
                    </h4>
                    <p
                      className="text-[1.05rem] leading-relaxed text-texto/85"
                      {...editAttr(`services.systems.${index}.description`)}
                    >
                      {system?.description}
                    </p>
                    {system?.button &&
                      (kind && !PREVIEW_MODE ? (
                        // Sistema conhecido: o botão abre a explicação animada, que termina no WhatsApp.
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          className="btn btn-ghost mt-2 w-fit !bg-fundo/40"
                          onPointerEnter={loadExplainer}
                          onFocus={loadExplainer}
                          onClick={() => setExplaining(index)}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M8 5.5l11 6.5-11 6.5z" />
                          </svg>
                          {system.button}
                        </button>
                      ) : (
                        <a
                          href={quoteLink(system)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost mt-2 w-fit !bg-fundo/40"
                          {...editAttr(`services.systems.${index}.button`)}
                        >
                          {system.button}
                        </a>
                      ))}
                  </div>
                </li>
                );
              })}
            </ul>
            {systems.length > 1 && (
              <div className="rail-bar -mt-4 lg:-mt-5" aria-hidden="true">
                <span />
              </div>
            )}
          </div>
        </div>
      )}

      {explaining !== null && explained && explainedKind && (
        <Suspense fallback={null}>
          <SystemExplainer
            kind={explainedKind}
            title={explained.title || ""}
            explain={explained.explain}
            href={quoteLink(explained)}
            world={WORLDS[explaining % WORLDS.length]}
            onClose={() => setExplaining(null)}
          />
        </Suspense>
      )}

      {specialized.length > 0 && (
        <div className="shell flex flex-col gap-10 py-[var(--sec-pad)]">
          {services?.specializedTitle && (
            <Reveal as="h3" className="display t-lg" {...editAttr("services.specializedTitle")}>
              {services.specializedTitle}
            </Reveal>
          )}
          <ul className="grid gap-4 md:grid-cols-3" {...editAttr("services.specialized")}>
            {specialized.map((item, index) => (
              <Reveal as="li" key={index} delay={index * 90} className="panel spot flex flex-col gap-3">
                <Symbol name={symbolFor("service", item?.title, index)} className="mb-2" />
                <h4 className="display t-md" {...editAttr(`services.specialized.${index}.title`)}>
                  {item?.title}
                </h4>
                <p className="text-suave" {...editAttr(`services.specialized.${index}.description`)}>
                  {item?.description}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
