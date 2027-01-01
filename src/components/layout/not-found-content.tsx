import Link from "next/link";
import { CtaButton } from "@/components/shared/cta-button";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import "@/app/(marketing)/editorial.css";

export function NotFoundContent() {
  return (
    <section className="agency-home home-hero editorial-hero py-16 md:py-24">
      <div aria-hidden="true" className="editorial-type">
        404
      </div>
      <Container className="grid justify-items-start gap-6">
        <p className="home-kicker">404</p>
        <SectionHeading as="h1" className="hero-title m-0">
          <span>Page not found</span>
        </SectionHeading>
        <p className="hero-intro">
          The address may have changed. Return to the homepage or visit our
          contact page.
        </p>
        <div className="home-actions mt-2">
          <CtaButton href="/" label="Back to home" />
          <Link href="/contact" className="home-text-link bb-focus">
            Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}
