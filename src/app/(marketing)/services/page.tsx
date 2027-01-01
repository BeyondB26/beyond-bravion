import { ContactBand } from "@/components/sections/contact-band";
import { StudioPrinciples } from "@/components/sections/studio-principles";
import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { SiteLink } from "@/components/shared/site-link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { getServices } from "@/sanity/lib/read";

export async function generateMetadata() {
  return pageMetadata("/services");
}

export default async function ServicesPage() {
  const catalog = await getServices();
  return (
    <div className="agency-home service-pages">
      <PageData path={"/services"} />
      <EditorialHero
        motif="social-media-design"
        title="Services"
        intro="From the identity on your first business card to the site your customers use every day, find the right starting point for your project."
        image="/illustrations/services-overview.webp"
        width={1536}
        height={1024}
        action={{ href: "#service-directory", label: "Explore our services" }}
      />
      <StudioPrinciples label="Service principles" />
      <section
        id="service-directory"
        className="home-block services-block"
        aria-labelledby="directory-heading"
      >
        <Container>
          <div className="services-head" data-arrival="">
            <div>
              <p className="home-kicker">What we do</p>
              <SectionHeading id="directory-heading" className="home-heading">
                What do you need?
              </SectionHeading>
            </div>
            <p className="services-subtitle">
              Start with the discipline that moves your business forward. Every
              service can stand alone or work together as one connected system.
            </p>
          </div>
          {catalog.length === 0 && (
            <p>Service details will appear here when published.</p>
          )}
          <ul className="service-directory">
            {catalog.map((service, index) => (
              <li key={service.href} data-arrival="">
                <SiteLink
                  href={service.href}
                  className="directory-card bb-focus"
                >
                  <div className="directory-art">
                    <Image
                      src={service.image}
                      alt=""
                      width={1536}
                      height={1024}
                      quality={90}
                      sizes="(min-width: 88rem) 640px, (min-width: 50rem) 46vw, 92vw"
                    />
                  </div>
                  <div className="directory-copy">
                    <Image
                      className="directory-symbol"
                      alt=""
                      src={`/studio/${service.slug}.webp`}
                      width={384}
                      height={384}
                      unoptimized
                    />
                    <div className="directory-body">
                      <span className="directory-number" aria-hidden>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{service.label}</h3>
                      <p>{service.summary}</p>
                    </div>
                    <span className="directory-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </SiteLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <ContactBand headingId="services-contact" />
      <EditorialMotion />
    </div>
  );
}
