import { useSiteContent } from "@/lib/siteContent";
import WordBand from "./motion/WordBand";

/** Faixa de transição entre seções, com palavras que já existem no conteúdo do site. */
export default function Band() {
  const { services, hero } = useSiteContent();
  const pick = (list: unknown) => (Array.isArray(list) ? list.filter((item) => typeof item === "string" && item) : []);
  const segments: string[] = pick(services?.segments);
  const badges: string[] = pick(hero?.badges);

  if (!segments.length && !badges.length) return null;

  return (
    <div className="relative flex flex-col gap-2 overflow-hidden border-y border-linha py-[clamp(1.25rem,3vw,2.75rem)]">
      <WordBand words={segments.length ? segments : badges} duration={95} />
      <WordBand words={badges.length ? badges : segments} duration={120} reverse />
    </div>
  );
}
