import { editAttr } from "@/lib/previewBridge";
import { telUrl, useSiteContent, useWhatsApp } from "@/lib/siteContent";
import Picture from "./Picture";

const DEVELOPER_CREDIT = {
  prefix: "Desenvolvido por",
  name: "LHCDS",
  services: "Criação de Websites e Automações",
  href: "https://github.com/luizcordeiro155",
};

const OFFICIAL_INSTAGRAM = "https://www.instagram.com/wm__solares/";

type FooterLink = { name?: string; href?: string };

const LINK = "inline-flex min-h-9 items-center text-suave transition-colors hover:text-texto";

function LinkColumn({ title, links, edit }: { title?: string; links: FooterLink[]; edit: string }) {
  if (!links.length) return null;

  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      {title && (
        <h2 className="font-sans text-sm font-semibold text-texto" {...editAttr(`footer.${edit}Title`)}>
          {title}
        </h2>
      )}
      <ul className="flex flex-col" {...editAttr(`footer.${edit === "nav" ? "navLinks" : "solutions"}`)}>
        {links.map((link, index) => (
          <li key={`${link?.href}-${index}`}>
            <a href={link?.href || "#"} className={LINK}>
              {link?.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { brand, contact, footer } = useSiteContent();
  const whatsapp = useWhatsApp();
  const navLinks: FooterLink[] = Array.isArray(footer?.navLinks) ? footer.navLinks : [];
  const solutions: FooterLink[] = Array.isArray(footer?.solutions) ? footer.solutions : [];

  return (
    <footer data-section="footer" className="relative overflow-hidden border-t border-linha bg-fundo pt-[clamp(4rem,7vw,7rem)]">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <a href="#inicio" className="flex items-center gap-3" aria-label={brand?.name}>
            {brand?.logo && (
              <Picture src={brand.logo} alt="" sizes="48px" className="h-12 w-12 rounded-full" imgClassName="object-contain" />
            )}
            <span className="display text-2xl">
              {brand?.namePart1} <span className="grad-text">{brand?.namePart2}</span>
            </span>
          </a>
          {footer?.description && (
            <p className="max-w-[30em] text-suave" {...editAttr("footer.description")}>
              {footer.description}
            </p>
          )}
          {footer?.whatsappButton && (
            <a
              href={whatsapp(contact?.whatsappMessageOffer || contact?.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              data-testid="footer-whatsapp-button"
              {...editAttr("footer.whatsappButton")}
            >
              {footer.whatsappButton}
            </a>
          )}
        </div>

        <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
          <LinkColumn title={footer?.navTitle} links={navLinks} edit="nav" />
          <LinkColumn title={footer?.solutionTitle} links={solutions} edit="solution" />

          <div className="flex flex-col gap-3">
            {footer?.contactTitle && (
              <h2 className="font-sans text-sm font-semibold text-texto" {...editAttr("footer.contactTitle")}>
                {footer.contactTitle}
              </h2>
            )}
            <ul className="flex flex-col">
              {contact?.phone && (
                <li>
                  <a href={telUrl(contact.phoneRaw || contact.phone)} className={LINK} {...editAttr("contact.phone")}>
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact?.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${LINK} break-all`} {...editAttr("contact.email")}>
                    {contact.email}
                  </a>
                </li>
              )}
              <li>
                <a href={OFFICIAL_INSTAGRAM} target="_blank" rel="noopener noreferrer" className={LINK}>
                  Instagram
                </a>
              </li>
              {(contact?.city || contact?.region) && (
                <li className="pt-2 text-suave">
                  <span {...editAttr("contact.city")}>{contact?.city}</span>{" "}
                  <span {...editAttr("contact.region")}>{contact?.region}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="shell mt-16 flex flex-col gap-5 border-t border-linha py-7 text-sm text-suave lg:flex-row lg:items-center lg:justify-between">
        <p>
          © {new Date().getFullYear()} <span {...editAttr("footer.copyright")}>{footer?.copyright}</span>{" "}
          <span {...editAttr("footer.rights")}>{footer?.rights}</span>
        </p>

        <a
          id="lhcds-developer-credit"
          href={DEVELOPER_CREDIT.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${DEVELOPER_CREDIT.prefix} ${DEVELOPER_CREDIT.name} — ${DEVELOPER_CREDIT.services}`}
          className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-linha px-4 transition-colors hover:border-ouro hover:text-texto"
          data-testid="lhcds-developer-credit"
        >
          <span>{DEVELOPER_CREDIT.prefix}</span>
          <strong className="font-semibold text-texto">{DEVELOPER_CREDIT.name}</strong>
          <span className="hidden sm:inline">{DEVELOPER_CREDIT.services}</span>
        </a>

        <div className="flex gap-6">
          <a href="/termos-de-uso" className={LINK} {...editAttr("footer.termsLabel")}>
            {footer?.termsLabel}
          </a>
          <a href="/politica-de-privacidade" className={LINK} {...editAttr("footer.privacyLabel")}>
            {footer?.privacyLabel}
          </a>
        </div>
      </div>

      {/* Assinatura: o nome da marca nascendo no horizonte */}
      {brand?.name && (
        <p
          aria-hidden="true"
          className="display pointer-events-none -mb-[0.2em] select-none whitespace-nowrap text-center text-[clamp(4rem,19vw,26rem)] leading-[0.8]"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--c-ouro) 90%, transparent), color-mix(in oklab, var(--c-sol) 55%, transparent) 45%, transparent 88%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {brand.name}
        </p>
      )}
    </footer>
  );
}
