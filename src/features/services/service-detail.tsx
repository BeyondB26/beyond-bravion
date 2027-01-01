import { ContactBand } from "@/components/sections/contact-band";
import { SiteLink } from "@/components/shared/site-link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { FaqSection } from "@/components/sections/faq-section";
import { ProcessSection } from "@/components/sections/process-section";
import type { getService, getServices } from "@/sanity/lib/read";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { quoteLink } from "@/config/navigation";

export function ServiceDetail({
  service,
  services,
}: {
  service: NonNullable<Awaited<ReturnType<typeof getService>>>;
  services: Awaited<ReturnType<typeof getServices>>;
}) {
  const action = {
    href: `${quoteLink.href}?service=${service.slug}`,
    label: service.cta,
  };
  const related = services.find((item) => item.href === service.related);
  return (
    <div className="agency-home service-pages">
      <EditorialHero
        motif={service.slug}
        parent={{ href: "/services", label: "Services" }}
        secondaryAction={{ href: "#deliverables", label: "Explore the scope" }}
        title={service.label}
        intro={service.summary}
        image={service.image}
        width={1536}
        height={1024}
        action={action}
      />
      <section
        id="deliverables"
        className="home-block"
        aria-labelledby="scope-title"
      >
        <Container className="services-layout">
          <div className="home-section-intro" data-arrival="">
            <p className="home-kicker">Deliverables</p>
            <SectionHeading id="scope-title" className="home-heading">
              What’s included
            </SectionHeading>
            <p>{service.overview}</p>
            <div
              className="scope-object"
              aria-hidden="true"
              style={{
                backgroundImage: "url(/studio/" + service.slug + ".webp)",
              }}
            />
          </div>
          <dl className="service-scope">
            {service.deliverables.map(([title, description]) => (
              <div key={title} data-arrival="">
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <ProcessSection
        className="home-block service-process"
        headingId="process-title"
        title="How we work"
        items={service.process}
      />
      <FaqSection items={service.faqs} />
      <ContactBand
        headingId="contact-title"
        kicker="Next step"
        title="Tell us about your project."
        description="Share your goals, timeline, and scope to receive a tailored proposal."
        actionHref={action.href}
        actionLabel={action.label}
        extra={
          related && (
            <SiteLink
              className="home-text-link service-related bb-focus"
              href={related.href}
            >
              Explore {related.label}
              <ArrowRight aria-hidden size={16} />
            </SiteLink>
          )
        }
      />
      <EditorialMotion key={service.slug} />
    </div>
  );
}
