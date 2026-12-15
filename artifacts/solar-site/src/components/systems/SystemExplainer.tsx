import { useCallback, useEffect, useId, useReducer, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { EXPLAIN_BUTTON } from "@/lib/contentDefaults";
import { keepFocusInside } from "@/lib/dialog";
import {
  EXPLAINERS,
  explainerReducer,
  sceneStage,
  type ExplainerAction,
  type ExplainerState,
  type ExplainerStep,
} from "@/lib/explainer";
import { motionTier } from "@/lib/motionTier";
import { lockScroll } from "@/lib/scroll";
import type { SystemKind } from "@/lib/symbols";
import { SymbolGlyph } from "../Symbol";
import SystemScene from "./SystemScene";

export type ExplainContent = {
  steps?: Partial<ExplainerStep>[];
  endTitle?: string;
  endText?: string;
  whatsappButton?: string;
};

type Props = {
  kind: SystemKind;
  title: string;
  /** Textos editados no painel; o que faltar vem do padrão do sistema. */
  explain?: ExplainContent;
  /** Link do WhatsApp já com a mensagem deste sistema. */
  href: string;
  /** Cor do sistema, a mesma do cartão. */
  world: string;
  onClose: () => void;
};

/** Tempo de cada passo: o bastante para ler o texto com calma. */
function readingTime(step: ExplainerStep) {
  const letters = step.title.length + step.text.length;
  return Math.min(17000, Math.max(7000, 3000 + letters * 55));
}

export default function SystemExplainer({ kind, title, explain, href, world, onClose }: Props) {
  const fallback = EXPLAINERS[kind];
  const edited = (explain?.steps ?? [])
    .map((step) => ({ title: step?.title?.trim() ?? "", text: step?.text?.trim() ?? "" }))
    .filter((step) => step.title || step.text);
  const steps = edited.length ? edited : fallback.steps;
  const total = steps.length;
  const endTitle = explain?.endTitle?.trim() || fallback.closing.title;
  const endText = explain?.endText ?? fallback.closing.text;
  const cta = explain?.whatsappButton?.trim() || EXPLAIN_BUTTON;

  const [state, dispatch] = useReducer(
    (current: ExplainerState, action: ExplainerAction) => explainerReducer(current, action, total),
    // No modo leve (movimento reduzido) nada avança sozinho: a pessoa passa os passos.
    { step: 0, playing: motionTier === "full" },
  );
  const [closing, setClosing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const atEnd = state.step >= total;
  const current = atEnd ? null : steps[state.step];

  const close = useCallback(() => setClosing(true), []);

  // Fecha de verdade depois da animação de saída (ou logo, se não houver animação).
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onClose, motionTier === "full" ? 260 : 0);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  useEffect(() => {
    const root = rootRef.current;
    const opener = document.activeElement as HTMLElement | null;

    lockScroll(true);
    root?.querySelector<HTMLElement>(".xp-close")?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowRight") {
        dispatch({ type: "next" });
      } else if (event.key === "ArrowLeft") {
        dispatch({ type: "prev" });
      } else {
        // O foco fica dentro da janela enquanto ela estiver aberta.
        keepFocusInside(event, root);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      lockScroll(false);
      opener?.focus?.({ preventScroll: true });
    };
  }, [close]);

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      data-state={closing ? "closing" : "open"}
      className="xp"
      style={{ "--world": world } as CSSProperties}
    >
      <div className="xp-panel">
        <header className="xp-top">
          <ol className="xp-progress" aria-label="Passos da explicação">
            {steps.map((step, index) => {
              const status = index < state.step ? "done" : index === state.step ? "active" : "todo";
              return (
                <li key={index}>
                  <button
                    type="button"
                    className="xp-seg"
                    data-state={status}
                    aria-label={`Passo ${index + 1}: ${step.title}`}
                    aria-current={status === "active" ? "step" : undefined}
                    onClick={() => dispatch({ type: "goto", step: index })}
                  >
                    <span
                      // A chave reinicia a barra quando o mesmo passo é escolhido de novo.
                      key={status === "active" ? `on-${state.step}` : status}
                      className="xp-seg-fill"
                      style={{
                        animationDuration: `${readingTime(step)}ms`,
                        animationPlayState: state.playing && !closing ? "running" : "paused",
                      }}
                      onAnimationEnd={() => dispatch({ type: "tick" })}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" className="xp-close icon-btn" aria-label="Fechar explicação" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="xp-body">
          <div className="xp-copy">
            <p className="xp-kicker">
              <SymbolGlyph name={kind} size={1.35} />
              Como funciona
            </p>
            <h2 id={titleId} className="display xp-title">
              {title}
            </h2>

            <div key={state.step} className="xp-step" aria-live="polite">
              {current ? (
                <>
                  <p className="xp-count">
                    Passo {state.step + 1} de {total}
                  </p>
                  <h3 className="display xp-step-title">{current.title}</h3>
                  <p className="xp-step-text">{current.text}</p>
                </>
              ) : (
                <>
                  <h3 className="display xp-step-title grad-text">{endTitle}</h3>
                  {endText && <p className="xp-step-text">{endText}</p>}
                </>
              )}
            </div>
          </div>

          <div className="xp-stage">
            <SystemScene kind={kind} stage={sceneStage(state.step, total)} />
          </div>
        </div>

        <footer className="xp-bottom" data-end={atEnd || undefined}>
          <div className="xp-controls">
            <button
              type="button"
              className="icon-btn"
              aria-label="Passo anterior"
              disabled={state.step === 0}
              onClick={() => dispatch({ type: "prev" })}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>

            {atEnd ? (
              <button type="button" className="btn btn-ghost xp-again" onClick={() => dispatch({ type: "restart" })}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" />
                </svg>
                Ver de novo
              </button>
            ) : (
              <>
                {motionTier === "full" && (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={state.playing ? "Pausar" : "Continuar"}
                    aria-pressed={!state.playing}
                    onClick={() => dispatch({ type: "toggle" })}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      {state.playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5l11 7-11 7z" />}
                    </svg>
                  </button>
                )}
                <button type="button" className="btn btn-ghost xp-next" onClick={() => dispatch({ type: "next" })}>
                  {state.step === total - 1 ? "Concluir" : "Próximo"}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn xp-cta ${atEnd ? "btn-primary" : "btn-ghost"}`}
          >
            {cta}
          </a>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
