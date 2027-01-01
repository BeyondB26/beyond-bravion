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
        image="/home/studio-materials.webp"
        action={{ href: "#service-directory", label: "Explore our services" }}
      />
      <section
        id="service-directory"
        className="home-block"
        aria-labelledby="directory-heading"
      >
        <Container>
          <SectionHeading id="directory-heading" className="home-heading">
            What do you need?
          </SectionHeading>
          {catalog.length === 0 && (
            <p>Service details will appear here when published.</p>
          )}
          <ul className="service-directory">
            {catalog.map((service) => (
              <li key={service.href} data-arrival="">
                <SiteLink
                  href={service.href}
                  className="directory-card bb-focus"
                >
                  <div className="directory-art">
                    <Image
                      src={service.image}
                      alt=""
                      width={1280}
                      height={853}
                      sizes="(min-width: 800px) 40vw, 95vw"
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
                    <div>
                      <h3>{service.label}</h3>
                      <p>{service.summary}</p>
                    </div>
                    <ArrowUpRight aria-hidden size={24} />
                  </div>
                </SiteLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
