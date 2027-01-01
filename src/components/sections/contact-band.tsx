import type { ReactNode } from "react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaButton } from "@/components/shared/cta-button";
import { quoteLink } from "@/config/navigation";

/** Closing editorial call-to-action band shared across marketing pages. */
export function ContactBand({
  headingId,
  kicker = "Start a project",
  title = "What are you working on?",
  description = "Tell us what you want to launch, redesign or improve.",
  actionHref = quoteLink.href,
  actionLabel = quoteLink.label,
  extra,
}: {
  headingId: string;
  kicker?: string;
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <section className="home-contact" aria-labelledby={headingId}>
      <Container className="contact-layout" data-arrival="">
        <div>
          <p className="home-kicker">{kicker}</p>
          <SectionHeading id={headingId} className="home-heading">
            {title}
          </SectionHeading>
          <p>{description}</p>
          {extra}
        </div>
        <CtaButton href={actionHref} label={actionLabel} />
      </Container>
    </section>
  );
}
