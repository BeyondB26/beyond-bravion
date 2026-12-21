import { HeroArtwork } from "@/components/sections/hero-artwork";
import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { getArticlePage } from "@/sanity/lib/articles";
import { ArticleCards } from "@/features/blog/article-cards";
import "./blog/blog.css";
import { getProjects } from "@/sanity/lib/projects";
import { ProjectCards } from "@/features/portfolio/project-cards";
import "./portfolio/portfolio.css";
import { initialFaqs } from "@/features/company/home-faqs";
import { getServices, getSettings } from "@/sanity/lib/read";
import { sanityConfig } from "@/sanity/lib/config";
import { studioProcess } from "@/features/company/approach";
import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import {
  ArrowDown,
  ArrowRight,
  Compass,
  Orbit,
  ArrowUpRight,
  Code2,
  Fingerprint,
  Layers3,
  Search,
  Wrench,
} from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { FaqSection } from "@/components/sections/faq-section";
import { ProcessSection } from "@/components/sections/process-section";
import { quoteLink } from "@/config/navigation";
import "./editorial.css";

export async function generateMetadata() {
  return pageMetadata("/");
}

const serviceDetails = {
  "/services/web-development": {
    icon: Code2,
    copy: "Responsive business websites, landing pages and online stores.",
  },
  "/services/branding": {
    icon: Fingerprint,
    copy: "Logos, color palettes and typography that give your business a recognizable identity.",
  },
  "/services/social-media-design": {
    icon: Layers3,
    copy: "Campaign artwork, carousels and reusable templates for your social channels.",
  },
  "/services/seo": {
    icon: Search,
    copy: "Technical audits, on-page improvements and clearer paths to your content.",
  },
  "/services/website-maintenance": {
    icon: Wrench,
    copy: "Updates, fixes and ongoing care for the site you already have.",
  },
};

const studioHighlights = [
  [Compass, "Strategy First", "Goals guide every project"],
  [Layers3, "5 Core Services", "Web, brand, social, SEO & care"],
  [Orbit, "360° Digital Craft", "Cohesive identity across screens"],
] as const;

export default async function HomePage() {
  const [services, settings, projects, latest] = await Promise.all([
    getServices(),
    getSettings(),
    getProjects(),
    getArticlePage(),
  ]);
  const faqs = sanityConfig()
    ? (settings?.faqs ?? []).filter((f) => f !== null)
    : initialFaqs;
  return (
    <div className="agency-home">
      <PageData path={"/"} />
      <section className="home-hero" aria-labelledby="home-title">
        <Container className="hero-grid">
          <div className="hero-copy">
            <p className="home-kicker">Digital growth &amp; creative studio</p>
            <h1 id="home-title" className="hero-title">
              <span>Brand identity.</span> <span>Web design.</span>
            </h1>
            <p className="hero-intro">
              Bring your identity, website and marketing together. BeyondBravion
              designs the visual details and builds the digital experiences
              behind them.
            </p>
            <div className="home-actions">
              <SiteLink className="home-button bb-focus" href={quoteLink.href}>
                <span>Discuss your project</span>
                <span className="btn-badge" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </SiteLink>
              <a className="home-text-link bb-focus" href="#services">
                Explore services <ArrowDown size={16} aria-hidden />
              </a>
            </div>
          </div>
          <div className="hero-showcase">
            <div className="hero-orbit" aria-hidden="true">
              <span className="hero-orb hero-orb-1" />
              <span className="hero-orb hero-orb-2" />
            </div>
            <div className="hero-sticker" aria-hidden="true">
              <Image
                src="/home/idea-sticker.webp"
                alt=""
                width={225}
                height={132}
                sizes="(max-width: 42rem) 32vw, 176px"
              />
            </div>
            <HeroArtwork
              src="/home/founder-hero.webp"
              width={900}
              height={928}
              sizes="(min-width: 80rem) 536px, (min-width: 42rem) 40vw, (min-width: 32rem) 432px, 83vw"
            />
            <div className="hero-expertise-badge" aria-hidden="true">
              <Image
                src="/home/expertise-card.webp"
                alt=""
                width={332}
                height={222}
                sizes="(max-width: 42rem) 44vw, (max-width: 72rem) 20vw, 248px"
              />
            </div>
          </div>
        </Container>
        <Container>
          <ul className="highlight-strip" aria-label="Studio principles">
            {studioHighlights.map(([Icon, title, note]) => (
              <li key={title}>
                <Icon aria-hidden size={34} strokeWidth={1.45} />
                <strong>{title}</strong>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        id="services"
        aria-labelledby="services-title"
        className="home-block services-block"
      >
        <Container>
          <div data-arrival="" className="services-head">
            <p className="home-kicker home-kicker-center">What we do</p>
            <SectionHeading id="services-title" className="home-heading">
              Our services
            </SectionHeading>
            <p className="services-subtitle">
              Start with the part of your business that needs attention. Each
              service can stand alone or work alongside the others.
            </p>
            <SiteLink className="home-text-link bb-focus" href="/services">
              View all services
            </SiteLink>
          </div>
          <ul className="service-index">
            {services.map(({ href, label, summary }) => {
              const { icon: Icon, copy } = serviceDetails[href];
              return (
                <li key={href}>
                  <SiteLink
                    data-arrival=""
                    className="service-entry bb-focus"
                    href={href}
                  >
                    <span className="service-icon">
                      <Icon aria-hidden size={24} strokeWidth={1.7} />
                    </span>
                    <div className="service-entry-body">
                      <h3>{label}</h3>
                      <p>{sanityConfig() ? summary : copy}</p>
                    </div>
                    <span className="service-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="studio-block" aria-labelledby="studio-title">
        <Container className="studio-layout">
          <div data-arrival="" className="studio-copy">
            <p className="home-kicker">Why BeyondBravion</p>
            <SectionHeading id="studio-title" className="home-heading">
              One identity, across every touchpoint.
            </SectionHeading>
            <p>
              A customer might find you through search, see a post and then
              visit your site. We design those encounters together, from the
              type on a social graphic to the layout of a service page.
            </p>
            <p>
              For web projects, we pair that design work with responsive React
              and Next.js development so the experience carries through to
              smaller screens.
            </p>
            <SiteLink className="home-text-link bb-focus" href="/about">
              About BeyondBravion
            </SiteLink>
          </div>
          <div className="studio-visual-wrap" data-arrival="">
            <div className="studio-ring" aria-hidden="true" />
            <div className="studio-visual">
              <Image
                src="/home/studio-materials.webp"
                alt=""
                width={1280}
                height={853}
                sizes="(min-width: 800px) 48vw, 100vw"
              />
            </div>
            <div className="approach-card" aria-hidden="true">
              <p className="approach-card-title">Our Approach</p>
              <div className="approach-item">
                <span className="approach-num">1</span>
                <div>
                  <strong>Strategy First</strong>
                  <span>Goals guide every project.</span>
                </div>
              </div>
              <div className="approach-item">
                <span className="approach-num">2</span>
                <div>
                  <strong>Creative By Design</strong>
                  <span>Cohesive across every screen.</span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <ProcessSection
        className="home-block process-block"
        headingId="process-title"
        title="From brief to launch"
        items={studioProcess}
      />

      {projects.length > 0 && (
        <section
          className="home-block portfolio-band"
          aria-labelledby="work-title"
        >
          <Container>
            <div className="portfolio-section-head" data-arrival="">
              <div>
                <p className="home-kicker home-kicker-light">Our portfolio</p>
                <SectionHeading id="work-title" className="home-heading">
                  Selected work
                </SectionHeading>
              </div>
              <SiteLink
                href="/portfolio"
                className="home-text-link home-text-link-light bb-focus"
              >
                View portfolio
              </SiteLink>
            </div>
            <ProjectCards entries={projects.slice(0, 2)} />
          </Container>
        </section>
      )}

      {latest.articles.length > 0 && (
        <section className="home-block" aria-labelledby="insights-title">
          <Container>
            <div className="portfolio-section-head">
              <div>
                <p className="home-kicker">Our blog</p>
                <SectionHeading className="home-heading" id="insights-title">
                  Latest insights
                </SectionHeading>
              </div>
              <SiteLink className="home-text-link bb-focus" href="/blog">
                View all articles
              </SiteLink>
            </div>
            <ArticleCards articles={latest.articles.slice(0, 3)} />
          </Container>
        </section>
      )}

      <FaqSection className="home-block faq-block" items={faqs} />

      <section className="home-contact-band" aria-labelledby="contact-title">
        <Container>
          <div className="home-contact">
            <div data-arrival="" className="contact-layout">
              <div>
                <p className="home-kicker">Contact us</p>
                <SectionHeading id="contact-title" className="home-heading">
                  What are you working on?
                </SectionHeading>
                <p>Tell us what you want to launch, redesign or improve.</p>
              </div>
              <SiteLink className="home-button bb-focus" href={quoteLink.href}>
                <span>{quoteLink.label}</span>
                <span className="btn-badge" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </SiteLink>
            </div>
          </div>
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
