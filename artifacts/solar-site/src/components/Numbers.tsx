import { editAttr } from "@/lib/previewBridge";
import { useSiteContent } from "@/lib/siteContent";
import Section from "./Section";
import Counter from "./motion/Counter";
import Reveal from "./motion/Reveal";

export default function Numbers() {
  const { numbers } = useSiteContent();
  const items: { label?: string; value?: string }[] = Array.isArray(numbers) ? numbers : [];

  if (!items.length) return null;

  return (
    <Section tone="chumbo" edit="numbers" className="!py-[clamp(3.5rem,7vw,7rem)]">
      <dl className="shell grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {items.map((item, index) => (
          <Reveal key={index} delay={index * 90} className="num-bar flex flex-col-reverse gap-3 pl-5 sm:pl-7">
            <dt className="text-[0.95rem] text-suave" {...editAttr(`numbers.${index}.label`)}>
              {item?.label}
            </dt>
            <dd
              className="display grad-text text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.9]"
              {...editAttr(`numbers.${index}.value`)}
            >
              <Counter value={item?.value ?? ""} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}
