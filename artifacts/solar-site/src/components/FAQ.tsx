import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

export default function FAQ() {
  const { faq } = useSiteContent();
  const items: { question?: string; answer?: string }[] = Array.isArray(faq?.items) ? faq.items : [];

  if (!faq || !items.length) return null;

  return (
    <Section tone="chumbo" id="faq" edit="faq">
      <div className="hairline absolute inset-x-0 top-0" />

      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHead
            base="faq"
            eyebrow={faq.eyebrow}
            title={faq.title}
            description={faq.description}
            size="t-lg"
            className="lg:sticky lg:top-32"
          />
        </div>

        <div className="flex flex-col lg:col-span-7" {...editAttr("faq.items")}>
          {items.map((item, index) => (
            <Reveal key={index} delay={index * 50} className="row-line">
              <details className="faq-item group" name="faq">
                <summary className="flex min-h-16 items-center justify-between gap-6 py-5">
                  <span className="display t-md" {...editAttr(`faq.items.${index}.question`)}>
                    {item?.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="faq-plus flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-linha text-xl leading-none group-open:border-transparent group-open:bg-[image:var(--grad-sol)] group-open:text-[var(--ink-on-sol)]"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[46em] pb-7 text-suave" {...editAttr(`faq.items.${index}.answer`)}>
                  {item?.answer}
                </p>
              </details>
            </Reveal>
          ))}
          <div className="border-t border-linha" />
        </div>
      </div>
    </Section>
  );
}
