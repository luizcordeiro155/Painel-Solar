import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Glow from "./Glow";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

export default function Offer() {
  const { offer, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const included: string[] = Array.isArray(offer?.included) ? offer.included.filter(Boolean) : [];

  if (!offer) return null;

  return (
    <Section tone="sol" id="oferta" edit="offer">
      <div className="hairline absolute inset-x-0 top-0" />
      <Glow strength={0.3} className="-left-[35vmin] top-[10%] h-[120vmin] w-[120vmin]" />

      <div className="shell grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-8 lg:col-span-7">
          <SectionHead
            base="offer"
            eyebrow={offer.eyebrow}
            title={offer.titleStart}
            titleKey="titleStart"
            highlight={offer.titleHighlight}
            highlightKey="titleHighlight"
            description={offer.description}
          />
          <Reveal delay={220} className="flex flex-col items-start gap-3">
            {offer.button && (
              <a
                id="offer-cta-button"
                href={whatsapp(contact?.whatsappMessageOffer)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full sm:w-auto"
                {...editAttr("offer.button")}
              >
                {offer.button}
              </a>
            )}
            {offer.note && (
              <p className="text-sm text-suave" {...editAttr("offer.note")}>
                {offer.note}
              </p>
            )}
          </Reveal>
        </div>

        {(offer.cardTitle || included.length > 0) && (
          <Reveal delay={120} className="lg:col-span-5">
            <div
              className="rounded-[clamp(1.5rem,2.4vw,2.25rem)] p-px"
              style={{
                background:
                  "linear-gradient(150deg, color-mix(in oklab, var(--c-ouro) 80%, transparent), color-mix(in oklab, var(--c-sol) 35%, transparent) 38%, var(--linha) 70%)",
              }}
            >
              <div className="flex flex-col gap-6 rounded-[inherit] bg-s1 p-[clamp(1.5rem,2.6vw,2.5rem)]">
                {offer.cardTitle && (
                  <h3 className="display t-md" {...editAttr("offer.cardTitle")}>
                    {offer.cardTitle}
                  </h3>
                )}
                <ul className="check-list flex flex-col gap-3.5" {...editAttr("offer.included")}>
                  {included.map((item, index) => (
                    <li key={`${item}-${index}`}>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </Section>
  );
}
