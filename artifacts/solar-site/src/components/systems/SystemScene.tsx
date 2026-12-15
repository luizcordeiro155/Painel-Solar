import { useId, type CSSProperties, type ReactNode } from "react";
import type { SystemKind } from "@/lib/symbols";

/**
 * Desenho técnico animado de cada sistema, feito do zero em SVG.
 * `stage` vai de 0 a 3 (uma etapa por passo da explicação) e 4 mostra tudo funcionando.
 * As classes sg-N (da etapa N em diante), so-N (só na etapa N), sl-N (até a etapa N)
 * e sb-12 (etapas 1 e 2) dizem quando cada peça aparece; o CSS cuida das transições.
 */
type Props = {
  kind: SystemKind;
  stage?: number;
  /** "poster": só o equipamento, sem a casa e sem legendas (cartões dos sistemas). */
  variant?: "full" | "poster";
  className?: string;
};

type Tone = "hot" | "cold" | "eco";
/** `start`: o rótulo começa em x em vez de ficar centrado nele (para os que ficam junto à borda). */
type Label = { x: number; y: number; text: string; when: string; tone?: Tone; start?: boolean };

const W = 960;
const H = 640;

const POSTER_BOX: Record<SystemKind, string> = {
  convencional: "286 56 600 324",
  vacuo: "352 84 540 296",
  piscina: "56 104 868 500",
};

const LABELS: Record<SystemKind, Label[]> = {
  convencional: [
    { x: 404, y: 392, text: "Coletor solar plano", when: "so-0" },
    { x: 196, y: 246, text: "Água fria desce", when: "so-1", tone: "cold" },
    { x: 770, y: 214, text: "Água quente sobe", when: "so-1", tone: "hot" },
    { x: 670, y: 58, text: "Boiler: reservatório térmico", when: "so-2" },
    { x: 692, y: 506, text: "Banho quente", when: "sg-3", tone: "hot" },
    { x: 690, y: 200, text: "Apoio elétrico", when: "so-3" },
  ],
  vacuo: [
    { x: 56, y: 404, text: "Tubo em corte: o vácuo isola", when: "sl-1", start: true },
    { x: 620, y: 80, text: "Reservatório térmico", when: "so-2" },
    { x: 318, y: 316, text: "Água quente sobe", when: "so-2", tone: "hot" },
    { x: 692, y: 506, text: "Banho quente", when: "sg-3", tone: "hot" },
  ],
  piscina: [
    { x: 474, y: 356, text: "Bomba e filtro", when: "so-0" },
    { x: 250, y: 104, text: "Coletores de piscina", when: "so-1" },
    { x: 700, y: 392, text: "Volta mais quente", when: "so-2", tone: "hot" },
    { x: 262, y: 364, text: "Controlador", when: "sg-3", tone: "eco" },
  ],
};

/** Um ponto ao longo de um lado inclinado: mistura linear entre dois pontos. */
const mix = (from: [number, number], to: [number, number], t: number): [number, number] => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
];

const pt = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function Pipe({ d, flow, when = "", width = 10 }: { d: string; flow?: "hot" | "cold"; when?: string; width?: number }) {
  return (
    <g>
      <path d={d} className="sc-pipe-edge" strokeWidth={width + 4} />
      <path d={d} className="sc-pipe" strokeWidth={width} />
      {flow && <path d={d} className={`sc-flow ${flow} ${when}`} strokeWidth={width - 5} />}
    </g>
  );
}

function Sun({ x, y, uid, className = "" }: { x: number; y: number; uid: string; className?: string }) {
  return (
    <g className={`sc-sun ${className}`}>
      <circle cx={x} cy={y} r="128" fill={`url(#glow-${uid})`} />
      <g className="sc-rays" style={{ transformOrigin: `${x}px ${y}px` }}>
        {Array.from({ length: 10 }, (_, index) => {
          const angle = (index * Math.PI) / 5;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          return (
            <line
              key={index}
              x1={x + cos * 62}
              y1={y + sin * 62}
              x2={x + cos * (index % 2 ? 80 : 90)}
              y2={y + sin * (index % 2 ? 80 : 90)}
            />
          );
        })}
      </g>
      <circle cx={x} cy={y} r="44" fill={`url(#sun-${uid})`} />
    </g>
  );
}

/** Feixes de luz do sol até o equipamento. */
function Beams({ from, to, when = "" }: { from: [number, number]; to: [number, number][]; when?: string }) {
  return (
    <g className={when}>
      {to.map((target, index) => (
        <line key={index} className="sc-beam" x1={from[0]} y1={from[1]} x2={target[0]} y2={target[1]} />
      ))}
    </g>
  );
}

/** Reservatório térmico: cápsula de parede dupla com a água quente enchendo de cima para baixo. */
function Tank({ x, y, w, h, uid, id }: { x: number; y: number; w: number; h: number; uid: string; id: string }) {
  const inset = 11;
  return (
    <g className="sc-tank">
      <clipPath id={`clip-${id}-${uid}`}>
        <rect x={x + inset} y={y + inset} width={w - inset * 2} height={h - inset * 2} rx={(h - inset * 2) / 2} />
      </clipPath>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} className="sc-shell" />
      <g clipPath={`url(#clip-${id}-${uid})`}>
        <rect x={x} y={y} width={w} height={h} className="sc-water-cold" />
        <rect x={x} y={y} width={w} height={h} fill={`url(#tank-${uid})`} className="sc-water-hot" />
      </g>
      <rect
        x={x + inset}
        y={y + inset}
        width={w - inset * 2}
        height={h - inset * 2}
        rx={(h - inset * 2) / 2}
        className="sc-ln sc-ln-soft"
      />
      {/* Brilho do metal */}
      <path d={`M${x + h / 2} ${y + 7}H${x + w - h / 2}`} className="sc-shine" />
      {/* Isolamento em destaque no passo do reservatório */}
      <rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx={(h + 18) / 2} className="sc-keep so-2" />
    </g>
  );
}

/** Casa em corte com laje, janela e banheiro; o chuveiro recebe a água quente no último passo. */
function House({ outlet }: { outlet: string }) {
  return (
    <g className="sc-house">
      <path d="M40 600H920" className="sc-ln sc-ln-soft" />
      <rect x="230" y="372" width="650" height="228" className="sc-room" />
      <path d="M230 600V372M880 600V372" className="sc-ln" />
      <rect x="204" y="360" width="702" height="14" rx="4" className="sc-slab" />
      {/* Sala: janela e porta */}
      <path d="M560 374V600" className="sc-ln sc-ln-soft" />
      <rect x="296" y="430" width="124" height="92" rx="8" className="sc-window" />
      <path d="M358 430V522M296 476H420" className="sc-ln sc-ln-soft" />
      <path d="M470 600V486H530V600" className="sc-ln sc-ln-soft" />
      {/* Banheiro */}
      <path d="M716 594H872" className="sc-ln sc-ln-soft" />
      <Pipe d={outlet} flow="hot" when="sg-3" />
      <path d="M776 454h48l-10-14h-28z" className="sc-part" />
      <g className="sg-3">
        {[0, 1, 2, 3, 4].map((index) => (
          <line
            key={index}
            className="sc-flow hot sc-spray"
            x1={782 + index * 9}
            y1={458}
            x2={766 + index * 17}
            y2={588}
            style={{ animationDelay: `${index * -0.21}s` }}
          />
        ))}
        {[0, 1, 2].map((index) => (
          <path
            key={index}
            className="sc-steam"
            d={`M${640 + index * 34} 560q-12-16 0-32t0-32`}
            style={{ animationDelay: `${index * -1.1}s` }}
          />
        ))}
      </g>
    </g>
  );
}

function Convencional({ uid, poster }: { uid: string; poster: boolean }) {
  // Coletor em perspectiva: A-B é a borda de cima, D-C a de baixo.
  const A: [number, number] = [430, 214];
  const B: [number, number] = [700, 214];
  const C: [number, number] = [630, 346];
  const D: [number, number] = [360, 346];
  const panel = `M${pt(A)}L${pt(B)}L${pt(C)}L${pt(D)}Z`;
  const risers = Array.from({ length: 8 }, (_, index) => {
    const t = (index + 0.5) / 8;
    const bottom = mix(D, C, t);
    const top = mix(A, B, t);
    return `M${pt(mix(bottom, top, 0.07))}L${pt(mix(bottom, top, 0.93))}`;
  });

  return (
    <>
      {!poster && (
        <>
          <Sun x={130} y={112} uid={uid} className="sc-sun-day" />
          {/* À noite o sol dá lugar à lua: o boiler segue quente */}
          <g className="so-2 sc-moon">
            <path d="M150 70a52 52 0 1 0 34 88a42 42 0 0 1-34-88z" />
            <path d="M250 84h.01M286 150h.01M92 190h.01M214 40h.01" className="sc-stars" />
          </g>
          <Beams from={[176, 138]} to={[[392, 300], [470, 262], [548, 236]]} when="sl-1 sc-beams" />
          <House outlet="M814 132H844Q856 132 856 144V428Q856 440 844 440H808" />
        </>
      )}
      {poster && <rect x="204" y="360" width="702" height="14" rx="4" className="sc-slab" />}

      {/* Suportes */}
      <path d="M372 346V360M620 346V360M704 218V360M764 170V360M806 168V360M764 300L806 250" className="sc-ln sc-ln-soft" />

      {/* Canos: a fria desce pela esquerda, a quente sobe pela direita */}
      <Pipe d="M526 150H326Q314 150 314 162V326Q314 338 326 338H374" flow="cold" when="sg-1" />
      <Pipe d="M672 226V168" flow="hot" when="sg-1" />
      {!poster && <Pipe d="M580 40V96" flow="cold" when="sg-3" width={8} />}

      {/* Coletor plano */}
      <g className="sc-collector">
        <path d={panel} className="sc-glass" fill={`url(#glass-${uid})`} />
        <path d={panel} className="sc-warm" fill={`url(#hot-${uid})`} />
        {risers.map((d, index) => (
          <path key={index} d={d} className="sc-riser" />
        ))}
        {risers.map((d, index) => (
          <path
            key={`f${index}`}
            d={d}
            className="sc-flow hot sg-1 sc-riser-flow"
            style={{ animationDelay: `${index * -0.17}s` }}
          />
        ))}
        <path d="M434 223H688M372 337H626" className="sc-header" />
        <path d={panel} className="sc-frame" />
        <path d="M452 226L400 324" className="sc-glint" />
      </g>

      <Tank x={520} y={92} w={300} h={80} uid={uid} id="boiler" />
      {/* Apoio elétrico dentro do boiler */}
      <path d="M700 148l7-12 7 12 7-12 7 12 7-12 7 12 7-12 7 12" className="sc-heater so-3" />
    </>
  );
}

function Vacuo({ uid, poster }: { uid: string; poster: boolean }) {
  const tubes = Array.from({ length: 11 }, (_, index) => {
    const top: [number, number] = [472 + index * 30, 194];
    const bottom: [number, number] = [top[0] - 78, 340];
    return { top, bottom, d: `M${pt(bottom)}L${pt(top)}` };
  });

  return (
    <>
      {!poster && (
        <>
          <Sun x={312} y={92} uid={uid} />
          <Beams from={[346, 124]} to={[[420, 300], [462, 252], [520, 216]]} when="sl-2 sc-beams" />

          {/* Dia frio: nuvem e vento, e o tubo continua quente */}
          <g className="so-1">
            <g transform="translate(176 -8)">
              <path
                className="sc-cloud"
                d="M120 150a34 34 0 0 1 8-67a46 46 0 0 1 88-10a38 38 0 0 1 20 77z"
              />
            </g>
            <path d="M286 190h118M318 218h92M280 246h72" className="sc-wind" />
          </g>

          <House outlet="M794 159H844Q856 159 856 171V428Q856 440 844 440H808" />
        </>
      )}
      {poster && <rect x="204" y="360" width="702" height="14" rx="4" className="sc-slab" />}

      {/* Estrutura */}
      <path d="M392 346V360M692 346V360M782 196V360M782 300L700 346" className="sc-ln sc-ln-soft" />
      <path d="M384 346H702" className="sc-rail" />
      {!poster && <Pipe d="M500 70V124" flow="cold" when="sg-3" width={8} />}

      {/* Tubos de vidro de parede dupla */}
      <g className="sc-tubes">
        {tubes.map((tube, index) => (
          <g key={index}>
            <path d={tube.d} className="sc-tube-glass" />
            <path d={tube.d} className="sc-tube-gap" />
            <path d={tube.d} className="sc-tube-core" />
            <path
              d={tube.d}
              className="sc-flow hot sg-2 sc-tube-flow"
              style={{ animationDelay: `${index * -0.13}s` }}
            />
          </g>
        ))}
      </g>

      <Tank x={440} y={120} w={360} h={78} uid={uid} id="tank" />

      {/* Lupa: o tubo visto em corte */}
      {!poster && (
        <g className="sl-1 sc-lens">
          <path d="M266 268L440 262" className="sc-leader" />
          <circle cx="448" cy="262" r="9" className="sc-marker" />
          <circle cx="160" cy="270" r="104" className="sc-lens-bg" />
          <circle cx="160" cy="270" r="80" className="sc-lens-vacuum" />
          <circle cx="160" cy="270" r="67" className="sc-lens-gap" />
          <circle cx="160" cy="270" r="80" className="sc-lens-glass" />
          <circle cx="160" cy="270" r="55" className="sc-lens-glass sc-lens-glass-in" />
          <circle cx="160" cy="270" r="43" fill={`url(#tank-${uid})`} className="sc-lens-water" />
          <circle cx="160" cy="270" r="48" className="sc-lens-coat" />
          {/* A luz entra… */}
          <path d="M70 172l46 50M100 152l42 58M48 200l50 42" className="sc-beam" />
          {/* …e o calor bate no vácuo e volta */}
          <path d="M204 238q26-10 18 16M212 292q26 2 8 24M160 322q-2 24-24 12" className="sc-bounce" />
          <circle cx="160" cy="270" r="104" className="sc-lens-ring" />
        </g>
      )}
    </>
  );
}

function Piscina({ uid, poster }: { uid: string; poster: boolean }) {
  const A: [number, number] = [170, 140];
  const B: [number, number] = [410, 140];
  const C: [number, number] = [350, 262];
  const D: [number, number] = [110, 262];
  const panel = `M${pt(A)}L${pt(B)}L${pt(C)}L${pt(D)}Z`;
  const risers = Array.from({ length: 15 }, (_, index) => {
    const t = (index + 0.5) / 15;
    const bottom = mix(D, C, t);
    const top = mix(A, B, t);
    return `M${pt(mix(bottom, top, 0.06))}L${pt(mix(bottom, top, 0.94))}`;
  });

  return (
    <>
      {!poster && <Sun x={806} y={100} uid={uid} />}
      {!poster && <Beams from={[760, 124]} to={[[392, 176], [356, 214], [300, 190]]} when="sb-12 sc-beams" />}

      {/* Casa */}
      <path d="M40 470H560M900 470H920" className="sc-ln sc-ln-soft" />
      <rect x="90" y="286" width="310" height="184" className="sc-room" />
      <path d="M90 470V286M400 470V286" className="sc-ln" />
      <rect x="70" y="276" width="350" height="13" rx="4" className="sc-slab" />
      <rect x="130" y="344" width="92" height="70" rx="8" className="sc-window" />
      <path d="M176 344V414M130 379H222" className="sc-ln sc-ln-soft" />
      <path d="M320 470V376H376V470" className="sc-ln sc-ln-soft" />

      {/* Canos: sucção da piscina, subida ao telhado e retorno aquecido */}
      <Pipe d="M562 560H458Q446 560 446 548V468" flow="cold" when="sg-0" />
      <Pipe d="M464 446H480" />
      <Pipe d="M501 386V268Q501 256 489 256H346" flow="cold" when="sg-0" />
      <Pipe d="M398 148H574Q586 148 586 160V412Q586 424 598 424H628Q640 424 640 436V504" flow="hot" when="sg-2" />

      {/* Suportes e coletores de piscina */}
      <path d="M122 262V276M338 262V276M412 144V276" className="sc-ln sc-ln-soft" />
      <g className="sc-collector">
        <path d={panel} className="sc-glass" fill={`url(#glass-${uid})`} />
        <path d={panel} className="sc-warm sc-warm-late" fill={`url(#hot-${uid})`} />
        {risers.map((d, index) => (
          <path key={index} d={d} className="sc-riser sc-riser-thin" />
        ))}
        {risers
          .filter((_, index) => index % 2 === 0)
          .map((d, index) => (
            <path
              key={`f${index}`}
              d={d}
              className="sc-flow sg-0 sc-riser-flow sc-riser-pool"
              style={{ animationDelay: `${index * -0.15}s` }}
            />
          ))}
        <path d="M176 149H398M122 253H342" className="sc-header" />
        <path d={panel} className="sc-frame" />
        <path d={`M${pt(mix(A, B, 0.5))}L${pt(mix(D, C, 0.5))}`} className="sc-ln sc-ln-soft" />
      </g>

      {/* Bomba e filtro */}
      <g className="sc-pump">
        <circle cx="446" cy="446" r="21" className="sc-part" />
        <g className="sc-impeller" style={{ transformOrigin: "446px 446px" }}>
          <path d="M446 446q2-14 13-10M446 446q10 10 2 18M446 446q-14 2-14-10" />
        </g>
        <rect x="480" y="384" width="44" height="86" rx="22" className="sc-part" />
        <path d="M480 408H524" className="sc-ln sc-ln-soft" />
      </g>

      {/* Piscina */}
      <clipPath id={`pool-${uid}`}>
        <rect x="562" y="472" width="336" height="118" />
      </clipPath>
      <g clipPath={`url(#pool-${uid})`}>
        <path
          className="sc-pool-water"
          fill={`url(#water-${uid})`}
          d="M506 488q14-9 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0V600H506z"
        />
        <ellipse cx="648" cy="530" rx="120" ry="62" fill={`url(#plume-${uid})`} className="sc-pool-warm" />
        <g className="sg-2">
          {[0, 1, 2, 3].map((index) => (
            <circle
              key={index}
              className="sc-bubble"
              cx={634 + index * 7}
              cy={548 - index * 4}
              r={3 + (index % 2)}
              style={{ animationDelay: `${index * -0.5}s` }}
            />
          ))}
        </g>
      </g>
      <path d="M560 470V592H900V470" className="sc-ln" />
      <path d="M806 512V456a10 10 0 0 1 20 0M840 512V456a10 10 0 0 1 20 0M806 484H840" className="sc-ln sc-ln-soft" />

      {/* Termômetro da piscina */}
      {!poster && (
        <g className="sc-thermo">
          <rect x="742" y="392" width="16" height="62" rx="8" className="sc-part" />
          <rect x="746" y="396" width="8" height="54" rx="4" className="sc-thermo-level" fill={`url(#tank-${uid})`} />
        </g>
      )}

      {/* Controlador e sensores */}
      <g className="sg-3">
        <path d="M262 196V300" className="sc-signal" />
        <path d="M606 548C520 620 330 600 288 346" className="sc-signal" />
        <path d="M294 322H426V440" className="sc-signal" />
        <rect x="232" y="300" width="62" height="46" rx="9" className="sc-controller" />
        <path d="M244 316H282" className="sc-controller-line" />
        <circle cx="250" cy="332" r="4" className="sc-led" />
        <circle cx="262" cy="196" r="7" className="sc-sensor" />
        <circle cx="606" cy="548" r="7" className="sc-sensor" />
        <circle cx="262" cy="196" r="7" className="sc-ping" />
        <circle cx="606" cy="548" r="7" className="sc-ping" style={{ animationDelay: "-0.9s" }} />
      </g>
    </>
  );
}

const SCENES: Record<SystemKind, (props: { uid: string; poster: boolean }) => ReactNode> = {
  convencional: Convencional,
  vacuo: Vacuo,
  piscina: Piscina,
};

export default function SystemScene({ kind, stage = 4, variant = "full", className = "" }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const poster = variant === "poster";
  const Drawing = SCENES[kind];

  const gates = [`is-${stage}`];
  for (let step = 0; step <= 4; step += 1) {
    if (stage >= step) gates.push(`ge-${step}`);
    if (stage <= step) gates.push(`le-${step}`);
  }

  return (
    <div
      aria-hidden="true"
      className={`scene-art scene-${kind} ${poster ? "is-poster" : ""} ${gates.join(" ")} ${className}`}
      style={{ "--scene-ratio": poster ? undefined : `${W} / ${H}` } as CSSProperties}
    >
      <svg viewBox={poster ? POSTER_BOX[kind] : `0 0 ${W} ${H}`} fill="none" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className="sc-stop-glass-a" />
            <stop offset="1" className="sc-stop-glass-b" />
          </linearGradient>
          <linearGradient id={`hot-${uid}`} x1="0" y1="1" x2="0.2" y2="0">
            <stop offset="0" className="sc-stop-cold" />
            <stop offset="0.55" className="sc-stop-sol" />
            <stop offset="1" className="sc-stop-ouro" />
          </linearGradient>
          <linearGradient id={`tank-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="sc-stop-ouro" />
            <stop offset="1" className="sc-stop-sol" />
          </linearGradient>
          <linearGradient id={`water-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="sc-stop-ceu" />
            <stop offset="1" className="sc-stop-agua" />
          </linearGradient>
          <radialGradient id={`sun-${uid}`} cx="0.38" cy="0.34" r="0.75">
            <stop offset="0" className="sc-stop-sun-a" />
            <stop offset="0.6" className="sc-stop-ouro" />
            <stop offset="1" className="sc-stop-sol" />
          </radialGradient>
          <radialGradient id={`plume-${uid}`}>
            <stop offset="0" className="sc-stop-plume-a" />
            <stop offset="1" className="sc-stop-plume-b" />
          </radialGradient>
          <radialGradient id={`glow-${uid}`}>
            <stop offset="0.3" className="sc-stop-glow-a" />
            <stop offset="1" className="sc-stop-glow-b" />
          </radialGradient>
        </defs>
        <Drawing uid={uid} poster={poster} />
      </svg>

      {!poster &&
        LABELS[kind].map((label) => (
          <span
            key={label.text}
            className={`scene-label ${label.when} ${label.tone ? `is-${label.tone}` : ""} ${label.start ? "is-start" : ""}`}
            style={{ left: `${(label.x / W) * 100}%`, top: `${(label.y / H) * 100}%` }}
          >
            {label.text}
          </span>
        ))}
    </div>
  );
}
