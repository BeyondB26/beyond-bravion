import { ContactBand } from "@/components/sections/contact-band";
import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import Image from "next/image";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { ProcessSection } from "@/components/sections/process-section";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { SiteLink } from "@/components/shared/site-link";
import { studioProcess } from "@/features/company/approach";
import { brand } from "@/config/brand";

export async function generateMetadata() {
  return pageMetadata("/about");
}

export default function AboutPage() {
  return (
    <div className="agency-home about-page">
      <PageData path={"/about"} />
      <EditorialHero
        motif="branding"
        title="About BeyondBravion"
        intro="Bring your identity, website and marketing together. BeyondBravion designs the visual details and builds the digital experiences behind them."
        image="/company/about.webp"
        width={960}
        height={800}
        action={{ href: "#approach", label: "See how we work" }}
      />
      <section className="home-block" aria-labelledby="studio-heading">
        <Container className="studio-layout">
          <div className="studio-copy" data-arrival="">
            <p className="home-kicker">The studio</p>
            <SectionHeading id="studio-heading" className="home-heading">
              One identity, across every touchpoint.
            </SectionHeading>
            <p>
              A customer might find you through search, see a post and then
              visit your site. We design those encounters together, from the
              type on a social graphic to the layout of a service page.
            </p>
            <SiteLink className="home-text-link bb-focus" href="/services">
              Explore our services
            </SiteLink>
          </div>
          <div className="about-studio-wrap" data-arrival="">
            <div className="about-studio-ring" aria-hidden="true" />
            <div className="studio-visual">
              <Image
                src="/illustrations/studio-identity.webp"
                alt=""
                width={1536}
                height={1024}
                quality={90}
                sizes="(min-width: 88rem) 768px, (min-width: 50rem) 55vw, 115vw"
              />
            </div>
          </div>
        </Container>
      </section>
      <ProcessSection
        id="approach"
        className="home-block company-approach"
        headingId="approach-title"
        title="From brief to launch"
        items={studioProcess}
      />
      <ContactBand
        headingId="project-title"
        kicker="Elevating brands"
        title={brand.tagline}
        description="Tell us what you want to launch, redesign or improve across brand and web."
        actionLabel="Discuss your project"
      />
      <EditorialMotion />
    </div>
  );
}
