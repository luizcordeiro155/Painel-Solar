import { useRef } from "react";
import { motionTier } from "@/lib/motionTier";
import { editAttr } from "@/lib/previewBridge";
import { useScrollScene } from "@/lib/scroll";
import { useSiteContent } from "@/lib/siteContent";
import { symbolFor } from "@/lib/symbols";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Symbol from "./Symbol";
import Reveal from "./motion/Reveal";

export default function HowItWorks() {
  const { howItWorks } = useSiteContent();
  const steps: { title?: string; description?: string }[] = Array.isArray(howItWorks?.steps) ? howItWorks.steps : [];
  const listRef = useRef<HTMLOListElement>(null);

  // A linha do caminho se completa conforme a pessoa passa pelos passos.
  useScrollScene(listRef, ({ gsap }, root) => {
    gsap.fromTo(
      root.querySelectorAll(".how-line"),
      { scaleX: 0, scaleY: 0 },
      {
        scaleX: 1,
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 55%", scrub: true },
      },
    );
  });

  if (!howItWorks) return null;

  return (
    <Section tone="ceu" id="como-funciona" edit="howItWorks">
      <div className="hairline absolute inset-x-0 top-0" />

      <div className="shell flex flex-col gap-14">
        <SectionHead
          base="howItWorks"
          eyebrow={howItWorks.eyebrow}
          title={howItWorks.title}
          description={howItWorks.description}
        />

        {steps.length > 0 && (
          <ol
            ref={listRef}
            className="relative grid gap-10 pl-10 lg:grid-flow-col lg:auto-cols-fr lg:gap-8 lg:pl-0 lg:pt-12"
            {...editAttr("howItWorks.steps")}
          >
            {/* Caminho: vertical no celular, horizontal em telas largas */}
            <span
              aria-hidden="true"
              className="absolute left-[0.6rem] top-2 h-[calc(100%-1rem)] w-px bg-linha lg:left-0 lg:top-[0.6rem] lg:h-px lg:w-full"
            />
            <span
              aria-hidden="true"
              className="how-line absolute left-[0.6rem] top-2 h-[calc(100%-1rem)] w-px origin-top bg-[image:var(--grad-sol)] lg:left-0 lg:top-[0.6rem] lg:h-px lg:w-full lg:origin-left"
              style={motionTier === "full" ? undefined : { transform: "none" }}
            />

            {steps.map((step, index) => (
              <Reveal as="li" key={index} delay={index * 110} className="relative flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className="absolute -left-10 top-1 h-5 w-5 rounded-full border-4 border-fundo bg-[image:var(--grad-sol)] shadow-[0_0_18px_2px_color-mix(in_oklab,var(--c-sol)_70%,transparent)] lg:-top-12 lg:left-0"
                />
                <div className="flex items-center gap-4">
                  <span className="display grad-text w-fit text-[clamp(2.5rem,4vw,4rem)] leading-none">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Symbol name={symbolFor("step", step?.title, index)} className="[--acc:var(--c-sol)]" />
                </div>
                <h3 className="display t-md" {...editAttr(`howItWorks.steps.${index}.title`)}>
                  {step?.title}
                </h3>
                <p className="text-suave" {...editAttr(`howItWorks.steps.${index}.description`)}>
                  {step?.description}
                </p>
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}
