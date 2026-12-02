import { SiteLink } from "@/components/shared/site-link";
import Link from "next/link";

import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Accordion } from "@/components/ui/accordion";
import { EditorialMotion } from "@/components/sections/editorial-motion";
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
        parent={{ href: "/services", label: "Services" }}
        secondaryAction={{ href: "#deliverables", label: "Explore the scope" }}
        title={service.label}
        intro={service.summary}
        image={service.image}
        action={action}
      />
      <section
        id="deliverables"
        className="home-block"
        aria-labelledby="scope-title"
      >
        <Container className="services-layout">
          <div className="home-section-intro" data-arrival="">
            <SectionHeading id="scope-title" className="home-heading">
              What’s included
            </SectionHeading>
            <p>{service.overview}</p>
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
      <section
        className="home-block service-process"
        aria-labelledby="process-title"
      >
        <Container>
          <SectionHeading id="process-title" className="home-heading">
            How we work
          </SectionHeading>
          <ol className="home-process">
            {service.process.map(([title, description], i) => (
              <li key={title} data-arrival="">
                <span className="process-step" aria-hidden>
                  0{i + 1}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      {service.faqs.length > 0 && (
        <section className="home-block" aria-labelledby="faq-title">
          <Container className="services-layout">
            <SectionHeading id="faq-title" className="home-heading">
              Project questions
            </SectionHeading>
            <div className="home-faq" data-arrival="">
              {service.faqs.map(([question, answer]) => (
                <Accordion key={question} title={question}>
                  <p>{answer}</p>
                </Accordion>
              ))}
            </div>
          </Container>
        </section>
      )}
      <section className="home-contact" aria-labelledby="contact-title">
        <Container className="contact-layout" data-arrival="">
          <div>
            <SectionHeading id="contact-title" className="home-heading">
              Tell us about your project.
            </SectionHeading>
            {related && (
              <SiteLink
                className="home-text-link service-related bb-focus"
                href={related.href}
              >
                Explore {related.label}
                <ArrowRight aria-hidden size={16} />
              </SiteLink>
            )}
          </div>
          <Link href={action.href} className="home-button bb-focus">
            {action.label}
          </Link>
        </Container>
      </section>
      <EditorialMotion key={service.slug} />
    </div>
  );
}
