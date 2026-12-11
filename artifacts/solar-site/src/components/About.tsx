import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Glow from "./Glow";
import Picture from "./Picture";
import Section from "./Section";
import SectionHead from "./SectionHead";
import ReadText from "./motion/ReadText";
import Reveal from "./motion/Reveal";

export default function About() {
  const { about, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const diferenciais: string[] = Array.isArray(about?.diferenciais) ? about.diferenciais.filter(Boolean) : [];

  if (!about) return null;

  return (
    <Section tone="ceu" id="sobre" edit="about">
      <Glow color="var(--c-agua)" strength={0.2} className="-left-[30vmin] top-[5%] h-[110vmin] w-[110vmin]" />

      <div className="shell grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <Reveal className="reveal-clip relative lg:col-span-5">
          <Picture
            src={about.image}
            alt={about.imageAlt}
            sizes="(min-width: 1024px) 40vw, 92vw"
            ratio="4/5"
            className="rounded-[clamp(1.5rem,3vw,2.75rem)] border border-linha"
            imgClassName="parallax"
            {...editAttr("about.image")}
          />
          {(about.badgeNumber || about.badgeText) && (
            <div className="absolute -bottom-6 right-3 flex max-w-[15rem] flex-col gap-1 rounded-3xl border border-linha bg-s2 p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] sm:-right-6">
              <span className="display grad-text text-5xl leading-none" {...editAttr("about.badgeNumber")}>
                {about.badgeNumber}
              </span>
              <span className="text-sm text-suave" {...editAttr("about.badgeText")}>
                {about.badgeText}
              </span>
            </div>
          )}
        </Reveal>

        <div className="flex flex-col gap-7 lg:col-span-7">
          <SectionHead base="about" eyebrow={about.eyebrow} title={about.title} size="t-lg" />

          <ReadText text={about.paragraph1} {...editAttr("about.paragraph1")} />

          {about.paragraph2 && (
            <Reveal delay={120} as="p" className="text-[1.05rem] text-suave" {...editAttr("about.paragraph2")}>
              {about.paragraph2}
            </Reveal>
          )}

          {diferenciais.length > 0 && (
            <Reveal
              as="ul"
              delay={200}
              className="check-list grid gap-x-8 gap-y-3.5 sm:grid-cols-2"
              {...editAttr("about.diferenciais")}
            >
              {diferenciais.map((item, index) => (
                <li key={`${item}-${index}`}>
                  <span>{item}</span>
                </li>
              ))}
            </Reveal>
          )}

          {about.button && (
            <Reveal delay={260}>
              <a
                href={whatsapp(contact?.whatsappMessageSpecialist)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost w-full sm:w-auto"
                {...editAttr("about.button")}
              >
                {about.button}
              </a>
            </Reveal>
          )}
        </div>
      </div>
    </Section>
  );
}
