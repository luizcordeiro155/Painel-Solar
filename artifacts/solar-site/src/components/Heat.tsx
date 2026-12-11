import { useRef, type CSSProperties } from "react";
import { motionTier } from "@/lib/motionTier";
import { editAttr } from "@/lib/previewBridge";
import { useScrollScene } from "@/lib/scroll";
import { useSiteContent } from "@/lib/siteContent";

function toNumber(value: unknown, fallback: number) {
  const parsed = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Cena "do frio ao quente": a temperatura sobe com a rolagem e a página
 * passa do azul da água fria para o laranja da água aquecida pelo sol.
 */
export default function Heat() {
  const { heat } = useSiteContent();
  const sceneRef = useRef<HTMLElement>(null);
  const from = toNumber(heat?.from, 18);
  const to = toNumber(heat?.to, 60);
  const animated = motionTier === "full";

  useScrollScene(
    sceneRef,
    ({ gsap }, root) => {
      const q = gsap.utils.selector(root);
      const number = q(".heat-number")[0];
      const state = { value: from };

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
        })
        .to(
          state,
          {
            value: to,
            duration: 0.8,
            onUpdate: () => {
              if (number) number.textContent = String(Math.round(state.value));
            },
          },
          0.08,
        )
        .to(q(".heat-hot"), { opacity: 1, duration: 0.8 }, 0.08)
        .to(q(".heat-fill"), { scaleX: 1, duration: 0.8 }, 0.08)
        .to(q(".heat-cold-label"), { autoAlpha: 0, y: -16, duration: 0.2 }, 0.38)
        .fromTo(q(".heat-hot-label"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.5)
        .fromTo(q(".heat-glow"), { scale: 0.6 }, { scale: 1.25, duration: 0.8 }, 0.08);
    },
    [from, to],
  );

  if (!heat) return null;

  return (
    <section ref={sceneRef} data-section="heat" data-pin="" className="scene" style={{ "--scene-h": "280svh" } as CSSProperties}>
      <div className="scene-pin flex items-center overflow-hidden py-24">
        {/* Frio */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-[2]"
          style={{
            background:
              "radial-gradient(120% 85% at 50% 105%, color-mix(in oklab, var(--c-agua) 62%, var(--c-fundo)), color-mix(in oklab, var(--c-agua) 16%, var(--c-fundo)) 52%, var(--c-fundo) 82%)",
          }}
        />
        {/* Quente */}
        <div
          aria-hidden="true"
          className="heat-hot absolute inset-0 -z-[2]"
          style={{
            opacity: animated ? 0 : 1,
            background:
              "radial-gradient(120% 85% at 50% 105%, var(--c-ouro), var(--c-sol) 30%, color-mix(in oklab, var(--c-sol) 30%, var(--c-fundo)) 62%, var(--c-fundo) 88%)",
          }}
        />
        <div className="dots" />

        <div className="shell grid items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            {heat.title && (
              <h2 className="display t-xl" {...editAttr("heat.title")}>
                {heat.title}
              </h2>
            )}
            {heat.text && (
              <p className="lead !text-texto/85" {...editAttr("heat.text")}>
                {heat.text}
              </p>
            )}
          </div>

          <div className="relative flex flex-col items-center lg:col-span-7">
            <div
              aria-hidden="true"
              className="heat-glow absolute left-1/2 top-1/2 -z-[1] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(closest-side, rgb(255 255 255 / 0.22), transparent 70%)" }}
            />

            <p className="display flex items-start leading-[0.82]" aria-label={`${to}${heat.unit || ""}`}>
              <span className="heat-number tabular-nums text-[clamp(8rem,34vmin,26rem)]" {...editAttr("heat.to")}>
                {animated ? from : to}
              </span>
              <span className="mt-[0.35em] text-[clamp(2rem,8vmin,6rem)] opacity-80" {...editAttr("heat.unit")}>
                {heat.unit}
              </span>
            </p>

            <div className="relative mt-6 grid w-full max-w-[30rem] place-items-center text-center text-lg font-medium">
              {animated && (
                <span className="heat-cold-label col-start-1 row-start-1" {...editAttr("heat.coldLabel")}>
                  {heat.coldLabel}
                </span>
              )}
              <span
                className="heat-hot-label col-start-1 row-start-1"
                style={animated ? { visibility: "hidden" } : undefined}
                {...editAttr("heat.hotLabel")}
              >
                {heat.hotLabel}
              </span>
            </div>

            <div aria-hidden="true" className="mt-6 h-1.5 w-full max-w-[30rem] overflow-hidden rounded-full bg-white/15">
              <div
                className="heat-fill h-full origin-left rounded-full bg-texto"
                style={{ transform: animated ? "scaleX(0.04)" : "scaleX(1)" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
