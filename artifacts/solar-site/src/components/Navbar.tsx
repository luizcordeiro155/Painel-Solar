import { useEffect, useRef, useState } from "react";
import { editAttr } from "@/lib/previewBridge";
import { lockScroll } from "@/lib/scroll";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import { cn } from "@/lib/utils";
import Picture from "./Picture";

export default function Navbar() {
  const content = useSiteContent();
  const whatsapp = useWhatsApp();
  const { brand, navbar } = content;
  const links: { name: string; href: string }[] = Array.isArray(navbar?.links) ? navbar.links : [];

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  const hrefs = links.map((link) => link.href).join("|");

  // Menu-guia: marca a seção em que a pessoa está e mostra o quanto da página já passou.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.42;
      let current = "";

      for (const href of hrefs.split("|")) {
        if (!href.startsWith("#") || href.length < 2) continue;
        const target = document.getElementById(href.slice(1));
        if (target && target.getBoundingClientRect().top <= line) current = href;
      }

      const max = document.documentElement.scrollHeight - window.innerHeight;
      navRef.current?.style.setProperty("--nav-p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // As seções de baixo chegam depois (carregamento sob demanda).
    const late = window.setInterval(onScroll, 1500);

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(late);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [hrefs]);

  // Ganha fundo depois de 40 px de rolagem, sem ouvir o evento de scroll.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Menu de tela cheia: trava a rolagem, fecha com Esc e mantém o foco dentro.
  useEffect(() => {
    if (!open) return;

    lockScroll(true);
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [
        toggleRef.current,
        ...(menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []),
      ].filter(Boolean) as HTMLElement[];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      lockScroll(false);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-10 w-px" />

      <header
        data-section="navbar"
        className="fixed inset-x-0 top-0 z-[80] px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5"
      >
        <nav
          ref={navRef}
          aria-label="Principal"
          className={cn(
            "relative mx-auto flex max-w-[1560px] items-center justify-between gap-3 rounded-full border py-2 pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-500",
            scrolled || open
              ? "border-linha bg-[color-mix(in_oklab,var(--c-fundo)_86%,transparent)] shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md"
              : "border-transparent bg-transparent",
          )}
        >
          <a href="#inicio" className="flex min-h-11 items-center gap-2.5 rounded-full pr-2" aria-label={brand?.name}>
            {brand?.logo && (
              <Picture
                src={brand.logo}
                alt=""
                sizes="44px"
                priority
                className="h-10 w-10 shrink-0 rounded-full"
                imgClassName="object-contain"
                {...editAttr("brand.logo")}
              />
            )}
            <span className="display whitespace-nowrap text-[1.15rem] leading-none">
              <span {...editAttr("brand.namePart1")}>{brand?.namePart1}</span>{" "}
              <span className="grad-text" {...editAttr("brand.namePart2")}>
                {brand?.namePart2}
              </span>
            </span>
          </a>

          {links.length > 0 && (
            <ul className="hidden items-center gap-1 lg:flex" {...editAttr("navbar.links")}>
              {links.map((link, index) => (
                <li key={`${link.href}-${index}`}>
                  <a
                    href={link.href}
                    aria-current={active === link.href ? "location" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-300 hover:text-texto",
                      active === link.href ? "bg-white/10 text-texto" : "text-suave hover:bg-white/5",
                    )}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2">
            {navbar?.button && (
              <a
                href={whatsapp()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary hidden !min-h-11 !px-5 !py-2 text-[0.92rem] sm:inline-flex"
                data-testid="navbar-cta"
                {...editAttr("navbar.button")}
              >
                {navbar.button}
              </a>
            )}

            <button
              ref={toggleRef}
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-linha bg-white/5 lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Fechar menu" : navbar?.menuLabel || "Menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="relative block h-3.5 w-5" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-0.5 w-5 rounded bg-current transition-transform duration-300",
                    open && "translate-y-[6px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-0.5 w-5 rounded bg-current transition-transform duration-300",
                    open && "-translate-y-[6px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
          <span aria-hidden="true" className="nav-progress" />
        </nav>
      </header>

      <div
        id="menu-mobile"
        ref={menuRef}
        hidden={!open}
        data-lenis-prevent
        className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-fundo px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-28 lg:hidden"
      >
        <div
          aria-hidden="true"
          className="glow -bottom-[30vh] left-1/2 h-[90vh] w-[90vh] -translate-x-1/2"
          style={{ ["--glow-a" as string]: 0.35 }}
        />
        <ul className="relative flex flex-col">
          {links.map((link, index) => (
            <li key={`${link.href}-${index}`} className="border-b border-linha">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={active === link.href ? "location" : undefined}
                className={cn(
                  "display flex min-h-16 items-center py-4 text-[clamp(2rem,9vw,3.25rem)]",
                  active === link.href && "grad-text",
                )}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>

        {(navbar?.mobileButton || navbar?.button) && (
          <a
            href={whatsapp()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="btn btn-primary relative mt-10 w-full"
            {...editAttr("navbar.mobileButton")}
          >
            {navbar.mobileButton || navbar.button}
          </a>
        )}
      </div>
    </>
  );
}
