import { ArrowUpRight } from "lucide-react";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { SiteLink } from "@/components/shared/site-link";
import { legalLinks } from "@/config/navigation";
import type { LegalDocument } from "./documents";
import { LegalText } from "./legal-text";

export function LegalPage({ document }: { document: LegalDocument }) {
  const { approvedEdition, href, image, label } = document;
  const related = legalLinks.filter((link) => link.href !== href);
  return (
    <div className="agency-home legal-page">
      <EditorialHero
        title={label}
        intro={
          approvedEdition
            ? "The published document and its effective date are below."
            : `The ${label} for BeyondBravion’s website will be available here once approved.`
        }
        image={image}
      />
      <Container className="legal-reading">
        {approvedEdition && <LegalText edition={approvedEdition} />}
        <nav className="document-links" aria-labelledby="related-title">
          <div className="document-links-head">
            <p className="home-kicker">Also explore</p>
            <SectionHeading id="related-title">Related pages</SectionHeading>
          </div>
          {[...related, { href: "/about", label: "About BeyondBravion" }].map(
            (link) => (
              <SiteLink className="bb-focus" href={link.href} key={link.href}>
                <span>{link.label}</span>
                <span className="document-arrow" aria-hidden="true">
                  <ArrowUpRight size={17} />
                </span>
              </SiteLink>
            ),
          )}
        </nav>
      </Container>
      <EditorialMotion />
    </div>
  );
}
