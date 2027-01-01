import { getServices, getSettings } from "@/sanity/lib/read";
import { getArticlePage } from "@/sanity/lib/articles";
import type { ReactNode } from "react";
import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { buttonVariants } from "@/components/ui/button";
import { PrimaryNavigation } from "./primary-navigation";
import { brand } from "@/config/brand";
import { primaryLinks, legalLinks, quoteLink } from "@/config/navigation";
import { privacy, terms } from "@/features/legal/documents";
import { cn } from "@/lib/utils";

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <nav aria-label={`Footer ${title}`}>
      <h2 className="mb-3 font-heading text-lg font-semibold">{title}</h2>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <SiteLink className="footer-link bb-focus" href={href}>
              {label}
            </SiteLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function SiteShell({ children }: { children: ReactNode }) {
  const [list, settings, latest] = await Promise.all([
    getServices(),
    getSettings(),
    getArticlePage("", "", 1),
  ]);
  const services = list.map(({ href, label }) => ({ href, label }));
  // Hide empty Blog and unapproved Legal links in Phase 1 until content/editions are supplied.
  const visiblePrimary = latest.articles.length
    ? primaryLinks
    : primaryLinks.filter((item) => item.href !== "/blog");
  const visibleLegal = legalLinks.filter((item) =>
    item.href === privacy.href
      ? Boolean(privacy.approvedEdition)
      : item.href === terms.href
        ? Boolean(terms.approvedEdition)
        : false,
  );
  return (
    <>
      <a className="skip-link bb-focus" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <Container className="header-inner">
          <SiteLink
            className="brand-link bb-focus"
            aria-label="BeyondBravion home"
            href="/"
          >
            <Image
              src={brand.headerLogo}
              alt=""
              width={861}
              height={229}
              sizes="(max-width: 40rem) 40vw, 224px"
              priority
            />
          </SiteLink>
          <div className="header-pill">
            <PrimaryNavigation services={services} links={visiblePrimary} />
            <SiteLink
              className={cn(
                buttonVariants(),
                "quote-link hover:bg-primary-hover",
              )}
              href={quoteLink.href}
            >
              {quoteLink.label} <ArrowUpRight aria-hidden size={17} />
            </SiteLink>
          </div>
          <PrimaryNavigation
            mobile
            services={services}
            links={visiblePrimary}
          />
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <Container>
          <div className="footer-glass">
            <div className="footer-grid">
              <div>
                <SiteLink
                  className="bb-focus inline-block font-heading text-2xl font-semibold"
                  href="/"
                >
                  {brand.name}
                </SiteLink>
                <p className="mt-3 max-w-[23ch] text-surface">
                  {settings?.tagline ?? brand.tagline}
                </p>
                {settings?.businessEmail && (
                  <a
                    href={`mailto:${settings.businessEmail}`}
                    className="footer-link bb-focus"
                  >
                    {settings.businessEmail}
                  </a>
                )}
                {settings?.phone && <p>{settings.phone}</p>}
                {settings?.whatsapp && (
                  <a
                    className="footer-link bb-focus"
                    data-whatsapp=""
                    href={settings.whatsapp}
                  >
                    WhatsApp
                  </a>
                )}
                {!!settings?.socialLinks?.length && (
                  <ul>
                    {settings.socialLinks.map(({ label, url }) => (
                      <li key={url}>
                        <a className="footer-link bb-focus" href={url}>
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {services.length > 0 && (
                <FooterLinks title="Services" links={services} />
              )}
              <FooterLinks title="Explore" links={visiblePrimary} />
              {visibleLegal.length > 0 && (
                <FooterLinks title="Legal" links={visibleLegal} />
              )}
            </div>
            <div className="footer-signature">
              <span aria-hidden="true">{brand.name}</span>
              <a
                className="bb-focus"
                href="#main-content"
                aria-label="Back to top"
              >
                <ArrowUp aria-hidden />
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </>
  );
}
