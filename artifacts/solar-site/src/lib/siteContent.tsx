import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import builtContent from "virtual:site-content";
import { withDefaults } from "./contentDefaults";
import { PREVIEW_MODE, parsePreviewMessage, type PreviewMessage } from "./previewBridge";
import { themeVars } from "./theme";

export type SiteContent = Record<string, any>;

const INITIAL_CONTENT: SiteContent = withDefaults(builtContent);

const SiteContentContext = createContext<SiteContent>(INITIAL_CONTENT);

const SITE_URL = "https://www.wmsolares.com.br";

function setMeta(name: string, content: string) {
  if (!content || typeof document === "undefined") return;

  const selectors = [
    `meta[name="${name}"]`,
    `meta[property="${name}"]`,
  ];

  let tag = document.querySelector<HTMLMetaElement>(selectors.join(","));

  if (!tag) {
    tag = document.createElement("meta");
    if (name.startsWith("og:")) {
      tag.setAttribute("property", name);
    } else {
      tag.setAttribute("name", name);
    }
    document.head.appendChild(tag);
  }

  tag.setAttribute("content", content);
}

function setCanonical(pathname: string) {
  if (typeof document === "undefined") return;

  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  link.setAttribute("href", `${SITE_URL}${normalizedPath}`);
  setMeta("og:url", `${SITE_URL}${normalizedPath}`);
}

function applyRouteSeo() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const pathname = window.location.pathname;
  setCanonical(pathname);

  if (pathname === "/admin") {
    document.title = "Administração | WM Solares";
    setMeta("description", "Área administrativa da WM Solares.");
    setMeta("robots", "noindex, nofollow, noarchive");
    return;
  }

  if (pathname === "/termos-de-uso") {
    document.title = "Termos de Uso | WM Solares";
    setMeta(
      "description",
      "Consulte os termos de uso do site da WM Solares, empresa especializada em aquecimento solar de água em Belo Horizonte e região.",
    );
    setMeta("robots", "index, follow, max-image-preview:large");
    return;
  }

  if (pathname === "/politica-de-privacidade") {
    document.title = "Política de Privacidade | WM Solares";
    setMeta(
      "description",
      "Saiba como a WM Solares trata dados e informações de contato enviados pelo site e pelos canais de atendimento.",
    );
    setMeta("robots", "index, follow, max-image-preview:large");
    return;
  }

  document.title = "Aquecedor Solar em Belo Horizonte | Banho e Piscina | WM Solares";
  setMeta(
    "description",
    "Instalação e manutenção de aquecedor solar para banho e piscina em Belo Horizonte e região. Sistemas convencionais e a vácuo. Orçamento gratuito.",
  );
  setMeta(
    "robots",
    "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  );
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(INITIAL_CONTENT);

  useEffect(() => {
    applyRouteSeo();
  }, []);

  // Paleta editável: theme.colors vira variáveis CSS.
  useEffect(() => {
    const vars = themeVars(content?.theme?.colors);
    const style = document.documentElement.style;
    Object.entries(vars).forEach(([name, value]) => style.setProperty(name, value));
  }, [content?.theme?.colors]);

  // Site normal: confere em segundo plano se há conteúdo mais novo que o do build.
  useEffect(() => {
    if (PREVIEW_MODE) return;

    let mounted = true;

    fetch(`/site-content.json?v=${Date.now()}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao carregar conteúdo do site");
        return res.json();
      })
      .then((data) => {
        if (!mounted) return;
        const next = withDefaults(data);
        setContent((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
      })
      .catch(console.error);

    return () => {
      mounted = false;
    };
  }, []);

  // Prévia do admin: recebe o rascunho por postMessage e avisa cliques.
  useEffect(() => {
    if (!PREVIEW_MODE) return;

    const origin = window.location.origin;

    function onMessage(event: MessageEvent) {
      const message = parsePreviewMessage(event, origin);
      if (!message) return;

      if (message.type === "wm-preview:content") {
        setContent(withDefaults(message.content));
      } else if (message.type === "wm-preview:focus") {
        document
          .querySelector(`[data-section="${CSS.escape(message.section)}"]`)
          ?.scrollIntoView({ block: "start" });
      }
    }

    function onClick(event: MouseEvent) {
      const target = (event.target as Element | null)?.closest?.("[data-edit]");
      event.preventDefault();
      event.stopPropagation();
      if (!target) return;

      const message: PreviewMessage = {
        type: "wm-preview:edit",
        path: target.getAttribute("data-edit") || "",
      };
      window.parent.postMessage(message, origin);
    }

    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    window.parent.postMessage({ type: "wm-preview:ready" } satisfies PreviewMessage, origin);

    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}

export function whatsappUrl(phoneRaw?: string, message?: string) {
  if (!phoneRaw) return "#";

  return `https://wa.me/${phoneRaw}?text=${encodeURIComponent(message || "")}`;
}

export function telUrl(phoneRaw?: string) {
  if (!phoneRaw) return "#";

  return `tel:+${phoneRaw.replace(/\D/g, "")}`;
}

/** Link de WhatsApp pronto para um <a>: abre a conversa com a mensagem dada. */
export function useWhatsApp() {
  const contact = useSiteContent()?.contact;

  return (message?: string) => whatsappUrl(contact?.phoneRaw, message || contact?.whatsappMessage);
}
