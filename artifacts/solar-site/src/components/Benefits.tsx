import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

export default function Benefits() {
  const { benefits } = useSiteContent();
  const items: { title?: string; description?: string }[] = Array.isArray(benefits?.items) ? benefits.items : [];

  if (!benefits) return null;

  return (
    <Section id="beneficios" edit="benefits">
      <div className="hairline absolute inset-x-0 top-0" />

      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHead
            base="benefits"
            eyebrow={benefits.eyebrow}
            title={benefits.title}
            description={benefits.description}
            size="t-lg"
            className="lg:sticky lg:top-32"
          />
        </div>

        <ul className="flex flex-col lg:col-span-7" {...editAttr("benefits.items")}>
          {items.map((item, index) => (
            <Reveal
              as="li"
              key={index}
              className="group grid gap-2 border-t border-linha py-7 last:border-b sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8"
            >
              <h3
                className="display t-md transition-colors duration-500 group-hover:text-ouro"
                {...editAttr(`benefits.items.${index}.title`)}
              >
                {item?.title}
              </h3>
              <p className="text-suave" {...editAttr(`benefits.items.${index}.description`)}>
                {item?.description}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
