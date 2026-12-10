import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Arrow from "./Arrow";
import Picture from "./Picture";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

export default function About() {
  const { about, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const diferenciais: string[] = Array.isArray(about?.diferenciais) ? about.diferenciais.filter(Boolean) : [];

  if (!about) return null;

  return (
    // Mesma cor de Benefícios: continua o bloco, sem "subir" sobre ele.
    <Section id="sobre" tone="creme" edit="about" flat>
      <div className="shell grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="relative mx-auto w-full max-w-[32rem] lg:col-span-5 lg:max-w-none">
          <Picture
            src={about.image}
            alt={about.imageAlt}
            ratio="4/5"
            sizes="(min-width: 1024px) 38vw, 90vw"
            className="-rotate-2 rounded-[clamp(1.5rem,3vw,2.75rem)] border-2 border-ink bg-carvao"
            imgClassName="parallax"
            {...editAttr("about.image")}
          />

          {(about.badgeNumber || about.badgeText) && (
            <div className="tone tone-sol absolute -bottom-6 -right-2 flex max-w-[14rem] rotate-3 flex-col gap-1 rounded-3xl border-2 border-carvao p-5 shadow-[6px_6px_0_0_var(--c-carvao)] sm:-right-6">
              <span className="display text-5xl" {...editAttr("about.badgeNumber")}>
                {about.badgeNumber}
              </span>
              <span className="text-sm font-semibold leading-snug" {...editAttr("about.badgeText")}>
                {about.badgeText}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-7 lg:col-span-7">
          <SectionHead base="about" eyebrow={about.eyebrow} title={about.title} size="t-lg" />

          <div className="flex flex-col gap-4">
            {about.paragraph1 && (
              <Reveal as="p" className="lead" {...editAttr("about.paragraph1")}>
                {about.paragraph1}
              </Reveal>
            )}
            {about.paragraph2 && (
              <Reveal as="p" className="lead" delay={80} {...editAttr("about.paragraph2")}>
                {about.paragraph2}
              </Reveal>
            )}
          </div>

          {diferenciais.length > 0 && (
            <ul className="check-list grid gap-x-8 gap-y-3 font-medium sm:grid-cols-2" {...editAttr("about.diferenciais")}>
              {diferenciais.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          )}

          {about.button && (
            <a
              href={whatsapp(contact?.whatsappMessageSpecialist)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-solid"
              {...editAttr("about.button")}
            >
              {about.button}
              <Arrow />
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}
