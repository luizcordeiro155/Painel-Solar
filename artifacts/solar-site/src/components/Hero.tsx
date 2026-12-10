import type { CSSProperties } from "react";
import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Arrow from "./Arrow";
import Picture from "./Picture";
import Section from "./Section";
import SunMark from "./SunMark";
import SplitTitle from "./motion/SplitTitle";

const STICKER_SPOTS = [
  "left-[-4%] top-[10%] [--tilt:-8deg]",
  "right-[-3%] top-[46%] [--tilt:6deg]",
  "left-[6%] bottom-[-3%] [--tilt:4deg]",
];

export default function Hero() {
  const { hero, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const badges: string[] = Array.isArray(hero?.badges) ? hero.badges.filter(Boolean) : [];

  return (
    <Section id="inicio" tone="sol" edit="hero" flat className="overflow-hidden">
      <div className="shell grid min-h-[100svh] items-center gap-x-12 gap-y-12 pb-10 pt-28 lg:grid-cols-12 lg:pt-24">
        <div className="flex flex-col gap-5 lg:col-span-7">
          {hero?.socialProof && (
            <p className="eyebrow pop-in" {...editAttr("hero.socialProof")}>
              {hero.socialProof}
            </p>
          )}

          <SplitTitle
            as="h1"
            size="t-hero"
            line1={hero?.titleLine1}
            line2={hero?.titleLine2}
            edit1="hero.titleLine1"
            edit2="hero.titleLine2"
          />

          {hero?.description && (
            <p className="lead pop-in" style={{ "--pop-delay": "250ms" } as CSSProperties} {...editAttr("hero.description")}>
              {hero.description}
            </p>
          )}

          <div className="pop-in flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ "--pop-delay": "350ms" } as CSSProperties}>
            {hero?.primaryButton && (
              <a
                id="hero-cta-primary"
                href={whatsapp(contact?.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-solid"
                {...editAttr("hero.primaryButton")}
              >
                {hero.primaryButton}
                <Arrow />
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

          {hero?.highlight && (
            <p className="text-sm font-semibold tracking-wide" {...editAttr("hero.highlight")}>
              {hero.highlight}
            </p>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[34rem] lg:col-span-5 lg:max-w-none">
          <SunMark className="spin-slow absolute -right-[14%] -top-[16%] w-[62%] text-ambar" />

          <Picture
            src={hero?.background}
            alt={hero?.backgroundAlt}
            sizes="(min-width: 1024px) 40vw, 92vw"
            priority
            className="relative aspect-[4/3] rotate-[1.5deg] rounded-[clamp(1.5rem,3vw,2.75rem)] border-2 border-ink bg-carvao lg:aspect-[4/5] lg:max-h-[68svh]"
            imgClassName="parallax"
            {...editAttr("hero.background")}
          />

          {badges.slice(0, STICKER_SPOTS.length).map((badge, index) => (
            <span
              key={`${badge}-${index}`}
              className={`sticker pop-in absolute shadow-[4px_4px_0_0_var(--ink)] ${STICKER_SPOTS[index]}`}
              style={{ "--pop-delay": `${500 + index * 120}ms` } as CSSProperties}
              {...editAttr("hero.badges")}
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
    </Section>
  );
}
