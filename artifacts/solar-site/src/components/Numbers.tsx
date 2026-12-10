import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Section from "./Section";
import SunMark from "./SunMark";
import Counter from "./motion/Counter";
import Marquee from "./motion/Marquee";
import Reveal from "./motion/Reveal";

export default function Numbers() {
  const { numbers, hero, contact } = useSiteContent();
  const items: { label?: string; value?: string }[] = Array.isArray(numbers) ? numbers : [];
  const ticker = [...(Array.isArray(hero?.badges) ? hero.badges : []), contact?.city].filter(Boolean) as string[];

  if (!items.length && !ticker.length) return null;

  return (
    <Section tone="ambar" edit="numbers" className="!pt-0">
      {ticker.length > 0 && (
        <Marquee
          items={ticker}
          separator={<SunMark className="h-[0.7em] w-[0.7em] shrink-0" />}
          className="display border-b-2 border-ink py-5 text-[clamp(1.5rem,3.4vw,3rem)]"
        />
      )}

      {items.length > 0 && (
        <dl className="shell grid grid-cols-2 gap-x-6 gap-y-10 pt-[clamp(3rem,6vw,6rem)] lg:grid-cols-4">
          {items.map((item, index) => (
            <Reveal key={index} delay={index * 80} className="flex flex-col-reverse gap-2 border-l-2 border-ink pl-4 sm:pl-6">
              <dt className="text-sm font-semibold uppercase tracking-[0.12em]" {...editAttr(`numbers.${index}.label`)}>
                {item?.label}
              </dt>
              <dd className="display text-[clamp(2.75rem,7vw,7rem)] leading-[0.85]" {...editAttr(`numbers.${index}.value`)}>
                <Counter value={item?.value ?? ""} />
              </dd>
            </Reveal>
          ))}
        </dl>
      )}
    </Section>
  );
}
