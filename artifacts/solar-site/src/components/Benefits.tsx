import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import { symbolFor } from "@/lib/symbols";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Symbol from "./Symbol";
import Reveal from "./motion/Reveal";

export default function Benefits() {
  const { benefits } = useSiteContent();
  const items: { title?: string; description?: string }[] = Array.isArray(benefits?.items) ? benefits.items : [];

  if (!benefits) return null;

  return (
    <Section tone="eco" id="beneficios" edit="benefits">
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
              className="row-line group grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 py-7 sm:grid-cols-[auto_minmax(0,5fr)_minmax(0,7fr)] sm:gap-x-6"
            >
              <Symbol
                name={symbolFor("benefit", item?.title, index)}
                className="row-span-2 [--acc:var(--c-eco)] sm:row-span-1"
              />
              <h3
                className="display t-md self-center transition-colors duration-500 group-hover:text-eco sm:self-start"
                {...editAttr(`benefits.items.${index}.title`)}
              >
                {item?.title}
              </h3>
              <p className="col-start-2 text-suave sm:col-start-3" {...editAttr(`benefits.items.${index}.description`)}>
                {item?.description}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
