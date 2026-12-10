import type { CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import type { Tone } from "@/lib/theme";
import { cn } from "@/lib/utils";
import Arrow from "./Arrow";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

const CARD_TONES: Tone[] = ["creme", "ambar", "carvao", "sol"];

export default function Services() {
  const { services, contact } = useSiteContent();
  const whatsapp = useWhatsApp();

  const segments: string[] = Array.isArray(services?.segments) ? services.segments.filter(Boolean) : [];
  const systems: any[] = Array.isArray(services?.systems) ? services.systems : [];
  const specialized: any[] = Array.isArray(services?.specialized) ? services.specialized : [];
  const link = whatsapp(contact?.whatsappMessageServices);

  if (!services) return null;

  return (
    <Section id="servicos" tone="piscina" edit="services">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHead
            base="services"
            eyebrow={services.eyebrow}
            title={services.title}
            description={services.description}
            className="lg:col-span-8"
          />

          {segments.length > 0 && (
            <ul className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end" {...editAttr("services.segments")}>
              {segments.map((segment, index) => (
                <li key={`${segment}-${index}`} className="sticker">
                  {segment}
                </li>
              ))}
            </ul>
          )}
        </div>

        {systems.length > 0 && (
          <div className="mt-[clamp(3rem,6vw,6rem)]">
            {services.systemsTitle && (
              <Reveal as="h3" className="eyebrow mb-6" {...editAttr("services.systemsTitle")}>
                {services.systemsTitle}
              </Reveal>
            )}

            <ol className="flex flex-col gap-5">
              {systems.map((system, index) => (
                <li
                  key={index}
                  className={cn(
                    "tone stack-card grid gap-6 rounded-[clamp(1.5rem,3vw,2.75rem)] border-2 border-carvao p-[clamp(1.5rem,3.5vw,3.5rem)] md:min-h-[22rem] md:grid-cols-12 md:items-end",
                    `tone-${CARD_TONES[index % CARD_TONES.length]}`,
                  )}
                  style={{ "--stack-index": index } as CSSProperties}
                >
                  <div className="flex items-start justify-between gap-4 md:col-span-12">
                    <span className="outline-num text-[clamp(3.5rem,8vw,7.5rem)]" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {system?.tag && (
                      <span className="sticker rotate-3" {...editAttr(`services.systems.${index}.tag`)}>
                        {system.tag}
                      </span>
                    )}
                  </div>

                  <h4 className="display t-lg md:col-span-6" {...editAttr(`services.systems.${index}.title`)}>
                    {system?.title}
                  </h4>

                  <div className="flex flex-col items-start gap-5 md:col-span-6">
                    <p className="lead" {...editAttr(`services.systems.${index}.description`)}>
                      {system?.description}
                    </p>
                    {system?.button && (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-solid"
                        {...editAttr(`services.systems.${index}.button`)}
                      >
                        {system.button}
                        <Arrow />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {specialized.length > 0 && (
          <div className="mt-[clamp(3.5rem,7vw,7rem)]">
            {services.specializedTitle && (
              <Reveal as="h3" className="eyebrow mb-6" {...editAttr("services.specializedTitle")}>
                {services.specializedTitle}
              </Reveal>
            )}

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {specialized.map((item, index) => (
                <Reveal as="li" key={index} delay={Math.min(index, 5) * 70} className="card flex flex-col gap-3">
                  <span className="accent text-3xl opacity-70" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h4 className="display t-md" {...editAttr(`services.specialized.${index}.title`)}>
                    {item?.title}
                  </h4>
                  <p className="text-ink-soft" {...editAttr(`services.specialized.${index}.description`)}>
                    {item?.description}
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
}
