import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Glow from "./Glow";
import Section from "./Section";
import SectionHead from "./SectionHead";
import Reveal from "./motion/Reveal";

type Testimonial = { name?: string; role?: string; content?: string; initials?: string };

export default function Testimonials() {
  const { testimonials } = useSiteContent();
  const items: Testimonial[] = Array.isArray(testimonials?.items) ? testimonials.items : [];

  if (!testimonials || !items.length) return null;

  return (
    <Section tone="sol" edit="testimonials">
      <Glow strength={0.18} className="left-1/2 top-[20%] h-[100vmin] w-[150vmin] -translate-x-1/2" />

      <div className="shell flex flex-col gap-14">
        <SectionHead
          base="testimonials"
          eyebrow={testimonials.eyebrow}
          title={testimonials.title}
          description={testimonials.description}
          align="center"
        />

        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" {...editAttr("testimonials.items")}>
          {items.map((item, index) => (
            <Reveal as="li" key={index} delay={index * 100} className="panel spot flex flex-col justify-between gap-8">
              <blockquote
                className="text-[1.1rem] leading-relaxed text-texto/90"
                {...editAttr(`testimonials.items.${index}.content`)}
              >
                “{item?.content}”
              </blockquote>
              <footer className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="display flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[image:var(--grad-sol)] text-[0.95rem] text-[var(--ink-on-sol)]"
                >
                  {item?.initials || item?.name?.slice(0, 1)}
                </span>
                <span className="flex min-w-0 flex-col">
                  <cite className="font-semibold not-italic" {...editAttr(`testimonials.items.${index}.name`)}>
                    {item?.name}
                  </cite>
                  <span className="text-sm text-suave" {...editAttr(`testimonials.items.${index}.role`)}>
                    {item?.role}
                  </span>
                </span>
              </footer>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
