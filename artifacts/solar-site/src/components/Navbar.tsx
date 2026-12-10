import { useEffect, useRef, useState } from "react";
import { editAttr } from "@/lib/previewBridge";
import { useSiteContent, useWhatsApp } from "@/lib/siteContent";
import { cn } from "@/lib/utils";
import Arrow from "./Arrow";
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

  // Encolhe depois de 40 px de rolagem, sem ouvir o evento de scroll.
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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
      document.body.style.overflow = previousOverflow;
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
          aria-label="Principal"
          className={cn(
            "tone tone-carvao mx-auto flex max-w-[1560px] items-center justify-between gap-3 rounded-full border border-white/10 pl-3 pr-2 transition-[padding,box-shadow] duration-500",
            scrolled ? "py-1.5 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]" : "py-2.5",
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
            <span className="display whitespace-nowrap text-[1.05rem] leading-none tracking-tight">
              <span {...editAttr("brand.namePart1")}>{brand?.namePart1}</span>{" "}
              <span className="text-ambar" {...editAttr("brand.namePart2")}>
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
                    className="flex min-h-11 items-center rounded-full px-4 text-sm font-semibold tracking-wide opacity-80 transition-[opacity,background-color] hover:bg-white/10 hover:opacity-100"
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
                className="btn hidden !min-h-11 border-transparent bg-sol !py-2 text-[0.8rem] text-[var(--ink-on-sol)] sm:inline-flex"
                data-testid="navbar-cta"
                {...editAttr("navbar.button")}
              >
                {navbar.button}
                <Arrow />
              </a>
            )}

            <button
              ref={toggleRef}
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 lg:hidden"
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
        </nav>
      </header>

      <div
        id="menu-mobile"
        ref={menuRef}
        hidden={!open}
        className="tone tone-carvao fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-28 lg:hidden"
      >
        <ul className="flex flex-col">
          {links.map((link, index) => (
            <li key={`${link.href}-${index}`} className="border-b border-white/10">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="display flex min-h-16 items-center justify-between py-4 text-[clamp(1.9rem,9vw,3.25rem)]"
              >
                {link.name}
                <span className="accent text-xl opacity-50">0{index + 1}</span>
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
            className="btn mt-10 w-full border-transparent bg-sol text-[var(--ink-on-sol)]"
            {...editAttr("navbar.mobileButton")}
          >
            {navbar.mobileButton || navbar.button}
            <Arrow />
          </a>
        )}
      </div>
    </>
  );
}
