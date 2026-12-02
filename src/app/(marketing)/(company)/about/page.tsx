import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { SiteLink } from "@/components/shared/site-link";
import { studioProcess } from "@/features/company/approach";
import { brand } from "@/config/brand";
import { quoteLink } from "@/config/navigation";

export const metadata: Metadata = {
  title: "About the Studio | BeyondBravion",
  description:
    "Explore how BeyondBravion brings brand identity, web design and digital marketing together, from a project brief to handover.",
};

export default function AboutPage() {
  return (
    <div className="agency-home about-page">
      <EditorialHero
        title="About BeyondBravion"
        intro="Bring your identity, website and marketing together. BeyondBravion designs the visual details and builds the digital experiences behind them."
        image="/company/about.webp"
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
          <div className="studio-visual">
            <Image
              src="/home/studio-materials.webp"
              alt=""
              width={1440}
              height={960}
              sizes="(min-width: 800px) 45vw, 100vw"
            />
          </div>
        </Container>
      </section>
      <section
        id="approach"
        className="home-block company-approach"
        aria-labelledby="approach-title"
      >
        <Container>
          <SectionHeading id="approach-title" className="home-heading">
            From brief to launch
          </SectionHeading>
          <ol className="home-process">
            {studioProcess.map(([title, copy], i) => (
              <li key={title} data-arrival="">
                <span className="process-step" aria-hidden>
                  0{i + 1}
                </span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="home-contact" aria-labelledby="project-title">
        <Container className="contact-layout" data-arrival="">
          <SectionHeading id="project-title" className="home-heading">
            {brand.tagline}
          </SectionHeading>
          <SiteLink
            href={quoteLink.href}
            className="home-button bb-focus company-quote"
          >
            Discuss your project <ArrowRight aria-hidden size={18} />
          </SiteLink>
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
