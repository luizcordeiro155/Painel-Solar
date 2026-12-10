import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Arrow from "./Arrow";
import Section from "./Section";
import SectionHead from "./SectionHead";
import SunMark from "./SunMark";
import Reveal from "./motion/Reveal";

export default function Offer() {
  const { offer, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const included: string[] = Array.isArray(offer?.included) ? offer.included.filter(Boolean) : [];

  if (!offer) return null;

  return (
    <Section id="oferta" tone="sol" edit="offer" className="overflow-hidden">
      <SunMark className="spin-slow absolute -left-[8rem] top-[4rem] w-[22rem] text-ambar opacity-70 max-lg:hidden" />

      <div className="shell relative grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col items-start gap-7 lg:col-span-7">
          <SectionHead
            base="offer"
            eyebrow={offer.eyebrow}
            title={offer.titleStart}
            titleKey="titleStart"
            highlight={offer.titleHighlight || ""}
            highlightKey="titleHighlight"
            description={offer.description}
          />

          {offer.button && (
            <a
              id="offer-cta-button"
              href={whatsapp(contact?.whatsappMessageOffer)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-solid"
              {...editAttr("offer.button")}
            >
              {offer.button}
              <Arrow />
            </a>
          )}

          {offer.note && (
            <p className="text-sm font-semibold tracking-wide" {...editAttr("offer.note")}>
              {offer.note}
            </p>
          )}
        </div>

        {(offer.cardTitle || included.length > 0) && (
          <Reveal className="tone tone-carvao -rotate-1 rounded-[clamp(1.5rem,3vw,2.75rem)] p-[clamp(1.5rem,3vw,3rem)] shadow-[8px_8px_0_0_var(--c-ambar)] lg:col-span-5">
            {offer.cardTitle && (
              <h3 className="display t-md mb-6 text-ambar" {...editAttr("offer.cardTitle")}>
                {offer.cardTitle}
              </h3>
            )}
            <ul className="check-list flex flex-col gap-3.5" {...editAttr("offer.included")}>
              {included.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </Section>
  );
}
