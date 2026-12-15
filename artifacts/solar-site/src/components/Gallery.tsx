import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { keepFocusInside } from "@/lib/dialog";
import { PREVIEW_MODE, editAttr } from "@/lib/previewBridge";
import { lockScroll } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import { symbolFor } from "@/lib/symbols";
import Picture from "./Picture";
import Section from "./Section";
import SectionHead from "./SectionHead";
import { SymbolGlyph } from "./Symbol";
import Reveal from "./motion/Reveal";

type Project = {
  src?: string;
  alt?: string;
  label?: string;
  /** Sistema instalado naquele trabalho. */
  system?: string;
  /** Bairro ou cidade. */
  place?: string;
  /** Como é o sistema e como o serviço foi feito. */
  story?: string;
};

/** Fotos locais usadas quando um link externo da galeria sai do ar. */
function localFallback(index: number) {
  return `/gallery-${(index % 6) + 1}.png`;
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={flip ? "rotate-180" : undefined}
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function Pin() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-[0.2em] flex-none">
      <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.500 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.3" />
    </svg>
  );
}

const ROUND_BUTTON =
  "flex h-12 w-12 items-center justify-center rounded-full border border-linha bg-white/5 transition-colors hover:bg-white/15";

/** Símbolo do sistema daquele trabalho (ou o genérico, se o nome não disser qual é). */
const systemSymbol = (project: Project) => symbolFor("system", project.system || project.label, 0);

export default function Gallery() {
  const { gallery, contact } = useSiteContent();
  const whatsapp = useWhatsApp();
  const projects: Project[] = Array.isArray(gallery?.projects)
    ? gallery.projects.filter((project: Project) => project?.src)
    : [];
  const railRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const isOpen = open !== null;

  const step = useCallback(
    (delta: number) =>
      setOpen((current) => (current === null ? current : (current + delta + projects.length) % projects.length)),
    [projects.length],
  );

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement as HTMLElement | null;
    lockScroll(true);
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else keepFocusInside(event, dialogRef.current);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      lockScroll(false);
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, [isOpen, step]);

  function slide(direction: number) {
    const rail = railRef.current;
    rail?.scrollBy({ left: direction * rail.clientWidth * 0.7, behavior: "smooth" });
  }

  // No celular, arrastar a foto para o lado troca de trabalho.
  function onTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || projects.length < 2) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  }

  if (!gallery || !projects.length) return null;

  const current = open !== null ? projects[open] : null;
  const title = current?.label || current?.alt || "";

  return (
    <Section tone="chumbo" id="galeria" edit="gallery">
      <div className="hairline absolute inset-x-0 top-0" />

      <div className="shell mb-12 flex flex-wrap items-end justify-between gap-8">
        <SectionHead base="gallery" eyebrow={gallery.eyebrow} title={gallery.title} description={gallery.description} />
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={ROUND_BUTTON} aria-label={gallery.prevLabel || "Anterior"} onClick={() => slide(-1)}>
            <Chevron flip />
          </button>
          <button type="button" className={ROUND_BUTTON} aria-label={gallery.nextLabel || "Próximo"} onClick={() => slide(1)}>
            <Chevron />
          </button>
        </div>
      </div>

      <Reveal className="rail-scope">
        <ul ref={railRef} className="rail" {...editAttr("gallery.projects")}>
          {projects.map((project, index) => (
            <li key={index} className="w-[min(78vw,26rem)] lg:w-[clamp(22rem,27vw,32rem)]">
              <button
                type="button"
                onClick={() => setOpen(index)}
                className="photo-card group relative block w-full overflow-hidden rounded-[clamp(1.25rem,2vw,2rem)] border border-linha text-left"
                aria-haspopup="dialog"
                aria-label={`${gallery.imageLabelPrefix || "Imagem"} ${index + 1}: ${project.label || project.alt || ""}`}
              >
                <Picture
                  src={project.src}
                  fallbackSrc={localFallback(index)}
                  alt={project.alt}
                  sizes="(min-width: 1024px) 27vw, 78vw"
                  ratio="4/5"
                  imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--c-fundo)_45%,transparent),transparent_26%,transparent_45%,color-mix(in_oklab,var(--c-fundo)_92%,transparent))]" />

                {/* Qual sistema é, e o convite para abrir os detalhes */}
                <span className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
                  {project.system ? (
                    <span className="chip min-w-0 gap-2 !whitespace-normal !bg-fundo/70 !pl-3 text-[0.85rem]">
                      <SymbolGlyph name={systemSymbol(project)} size={1.2} />
                      <span className="truncate">{project.system}</span>
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="photo-open" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </span>

                {project.label && (
                  <span className="absolute inset-x-5 bottom-5 text-[1.05rem] font-semibold leading-snug">
                    {project.label}
                  </span>
                )}
              </button>

              {/* Só na prévia do painel: os textos que no site aparecem ao abrir a foto */}
              {PREVIEW_MODE && (
                <div className="mt-3 flex flex-col gap-1.5 rounded-2xl border border-dashed border-linha p-3 text-sm">
                  <p className="text-suave">Ao abrir a foto:</p>
                  <p className="font-semibold" {...editAttr(`gallery.projects.${index}.system`)}>
                    {project.system || "Sistema instalado"}
                  </p>
                  <p className="text-suave" {...editAttr(`gallery.projects.${index}.place`)}>
                    {project.place || "Local (opcional)"}
                  </p>
                  <p className="whitespace-pre-line text-texto/85" {...editAttr(`gallery.projects.${index}.story`)}>
                    {project.story || "Descrição do serviço"}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
        {projects.length > 1 && (
          <div className="rail-bar mt-5" aria-hidden="true">
            <span />
          </div>
        )}
      </Reveal>

      {current &&
        open !== null &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title || gallery.title}
            data-lenis-prevent
            className="lightbox"
            onClick={(event) => {
              // Clicar fora da foto e do texto fecha.
              if (event.target === event.currentTarget) setOpen(null);
            }}
          >
            <div className="lightbox-top">
              <p className="text-suave">
                {open + 1} / {projects.length}
              </p>
              <button type="button" className="icon-btn" aria-label={gallery.closeLabel || "Fechar"} onClick={() => setOpen(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div
              className="lightbox-body"
              onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(null);
              }}
            >
              <div className="lightbox-photo" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                <Picture
                  key={open}
                  src={current.src}
                  fallbackSrc={localFallback(open)}
                  alt={current.alt}
                  sizes="(min-width: 1024px) 62vw, 100vw"
                  priority
                  className="lightbox-picture !flex justify-center !overflow-visible"
                  imgClassName="!h-auto !w-auto max-h-[52svh] max-w-full rounded-[1.25rem] !object-contain lg:max-h-[calc(100svh-11.5rem)]"
                />

                {projects.length > 1 && (
                  <div className="flex justify-center gap-3">
                    <button type="button" className="icon-btn" aria-label={gallery.prevLabel || "Anterior"} onClick={() => step(-1)}>
                      <Chevron flip />
                    </button>
                    <button type="button" className="icon-btn" aria-label={gallery.nextLabel || "Próximo"} onClick={() => step(1)}>
                      <Chevron />
                    </button>
                  </div>
                )}
              </div>

              {/* O que foi feito naquele trabalho */}
              <div key={open} className="lightbox-info">
                {current.system && (
                  <p className="chip w-fit gap-2 !whitespace-normal !pl-3">
                    <SymbolGlyph name={systemSymbol(current)} size={1.3} />
                    {current.system}
                  </p>
                )}
                {title && <h3 className="display t-md">{title}</h3>}
                {current.place && (
                  <p className="flex gap-2 text-suave">
                    <Pin />
                    {current.place}
                  </p>
                )}
                {current.story && (
                  <p className="whitespace-pre-line text-[1.05rem] leading-relaxed text-texto/85">{current.story}</p>
                )}
                {gallery.projectButton && (
                  <a
                    href={whatsapp(
                      `${contact?.whatsappMessageServices || contact?.whatsappMessage || ""} ${title ? `(${title})` : ""}`.trim(),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary mt-1 w-full sm:w-fit"
                  >
                    {gallery.projectButton}
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </Section>
  );
}
