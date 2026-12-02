import type { ReactNode } from "react";
import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { buttonVariants } from "@/components/ui/button";
import { PrimaryNavigation } from "./primary-navigation";
import { brand } from "@/config/brand";
import {
  primaryLinks,
  services,
  legalLinks,
  quoteLink,
} from "@/config/navigation";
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

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link bb-focus" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <Container className="header-inner">
          <Link
            className="brand-link bb-focus"
            aria-label="BeyondBravion home"
            href="/"
          >
            <Image
              src={brand.logo}
              alt=""
              width={48}
              height={48}
              sizes="48px"
            />
            <span>{brand.name}</span>
          </Link>
          <PrimaryNavigation />
          <Link
            className={cn(
              buttonVariants(),
              "quote-link hover:bg-primary-hover",
            )}
            href={quoteLink.href}
          >
            {quoteLink.label}
          </Link>
          <PrimaryNavigation mobile />
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <Container className="footer-grid">
          <div>
            <Link
              className="bb-focus inline-block font-heading text-2xl font-semibold"
              href="/"
            >
              {brand.name}
            </Link>
            <p className="mt-3 max-w-[23ch] text-surface">{brand.tagline}</p>
          </div>
          <FooterLinks title="Services" links={services} />
          <FooterLinks title="Explore" links={primaryLinks} />
          <FooterLinks title="Legal" links={legalLinks} />
        </Container>
      </footer>
    </>
  );
}
