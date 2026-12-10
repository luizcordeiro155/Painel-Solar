import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

export default function Benefits() {
  const { benefits } = useSiteContent();
  const items: any[] = Array.isArray(benefits?.items) ? benefits.items : [];

  if (!benefits) return null;

  return (
    <Section id="beneficios" tone="creme" edit="benefits">
      <div className="shell">
        <SectionHead base="benefits" eyebrow={benefits.eyebrow} title={benefits.title} description={benefits.description} />

        {items.length > 0 && (
          <ul className="mt-[clamp(2.5rem,5vw,5rem)] grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <Reveal
                as="li"
                key={index}
                delay={Math.min(index, 6) * 60}
                className="card group flex flex-col gap-4 bg-white/50 transition-colors duration-300 hover:bg-ambar"
              >
                <span className="outline-num text-[clamp(2.75rem,5vw,4.5rem)]" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="display t-md" {...editAttr(`benefits.items.${index}.title`)}>
                  {item?.title}
                </h3>
                <p className="text-ink-soft" {...editAttr(`benefits.items.${index}.description`)}>
                  {item?.description}
                </p>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
