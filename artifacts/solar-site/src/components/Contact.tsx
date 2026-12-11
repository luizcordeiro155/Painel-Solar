import { editAttr } from "@/lib/previewBridge";
import { telUrl, useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Picture from "./Picture";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

/** Fecho do dia: o sol se põe atrás do convite para conversar. */
export default function Contact() {
  const { contactSection, contact } = useSiteContent();
  const whatsapp = useWhatsApp();

  if (!contactSection) return null;

  return (
    <Section id="contato" edit="contactSection" className="overflow-hidden !py-[clamp(7rem,14vw,13rem)]">
      {contactSection.background && (
        <Picture
          src={contactSection.background}
          alt={contactSection.backgroundAlt}
          sizes="100vw"
          className="absolute inset-0 -z-[3] h-full w-full opacity-35"
          imgClassName="parallax"
          {...editAttr("contactSection.background")}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-[2]"
        style={{
          background:
            "radial-gradient(110% 80% at 50% 118%, var(--c-ouro), var(--c-sol) 24%, color-mix(in oklab, var(--c-sol) 32%, var(--c-fundo)) 52%, color-mix(in oklab, var(--c-fundo) 88%, transparent) 78%), linear-gradient(180deg, var(--c-fundo), transparent 30%)",
        }}
      />

      <div className="shell flex flex-col items-center gap-9 text-center">
        <SectionHead
          base="contactSection"
          eyebrow={contactSection.eyebrow}
          title={contactSection.titleStart}
          titleKey="titleStart"
          highlight={contactSection.titleHighlight}
          highlightKey="titleHighlight"
          description={contactSection.description}
          align="center"
        />

        <Reveal delay={200} className="flex flex-col items-center gap-5">
          {contactSection.button && (
            <a
              href={whatsapp(contact?.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn w-full bg-texto !px-9 text-fundo shadow-[0_24px_70px_-20px_rgba(0,0,0,0.7)] sm:w-auto"
              data-testid="contact-whatsapp-button"
              {...editAttr("contactSection.button")}
            >
              {contactSection.button}
            </a>
          )}
          {contactSection.highlight && (
            <p className="max-w-[34em] font-medium" {...editAttr("contactSection.highlight")}>
              {contactSection.highlight}
            </p>
          )}
          {contact?.phone && (
            <p>
              <span {...editAttr("contactSection.phonePrefix")}>{contactSection.phonePrefix}</span>{" "}
              <a
                href={telUrl(contact.phoneRaw || contact.phone)}
                className="font-semibold underline underline-offset-4"
                {...editAttr("contact.phone")}
              >
                {contact.phone}
              </a>
            </p>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
