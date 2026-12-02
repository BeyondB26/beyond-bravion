import type { Metadata } from "next";
import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import Link from "next/link";
import { Code2, Fingerprint, Layers3, Search, Wrench } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Accordion } from "@/components/ui/accordion";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { quoteLink, services } from "@/config/navigation";
import "./editorial.css";

export const metadata: Metadata = {
  title: "BeyondBravion | Brand Design, Websites & Digital Marketing",
  description:
    "Explore BeyondBravion’s branding, web development, social media design, SEO and website maintenance services.",
};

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

const process = [
  [
    "Define the brief",
    "We start with your audience, the materials you already have and what a visitor should be able to do.",
  ],
  [
    "Design and build",
    "Review the visual direction and page flow, then see those decisions take shape in a working site or design system.",
  ],
  [
    "Prepare for launch",
    "Check the work on real screen sizes, review the content and agree on what needs care after handover.",
  ],
];

const faqs = [
  [
    "Can you work with our existing brand?",
    "Yes. Share your logo, brand guidelines and current website so we can see what to preserve and where the design needs work.",
  ],
  [
    "Do we need a full website project?",
    "You can start with a single service, such as a landing page, a visual identity, social templates or an SEO review.",
  ],
  [
    "What should we include in a project brief?",
    "Tell us about your business, your audience, your goals and any deadlines. A link to your current site or examples you like can help clarify the direction.",
  ],
  [
    "Can you help after the website launches?",
    "Website maintenance covers updates, fixes, content changes and performance improvements. The scope can be agreed around your existing site.",
  ],
];

export default function HomePage() {
  return (
    <div className="agency-home">
      <section className="home-hero" aria-labelledby="home-title">
        <Container className="hero-grid">
          <div className="hero-copy">
            <p className="home-kicker">Digital marketing & design</p>
            <h1 id="home-title" className="hero-title">
              <span>Brand identity.</span> <span>Web design.</span>
            </h1>
            <p className="hero-intro">
              Bring your identity, website and marketing together. BeyondBravion
              designs the visual details and builds the digital experiences
              behind them.
            </p>
            <div className="home-actions">
              <Link className="home-button bb-focus" href={quoteLink.href}>
                Discuss your project
              </Link>
              <a className="home-text-link bb-focus" href="#services">
                Explore services
              </a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-glass">
              <Image
                src="/home/amethyst-fold.webp"
                alt=""
                width={1440}
                height={960}
                sizes="(min-width: 800px) 55vw, 100vw"
                preload
              />
            </div>
          </div>
        </Container>
      </section>

      <section
        id="services"
        aria-labelledby="services-title"
        className="home-block services-block"
      >
        <Container className="services-layout">
          <div data-arrival="" className="home-section-intro">
            <SectionHeading id="services-title" className="home-heading">
              Our services
            </SectionHeading>
            <p>
              Start with the part of your business that needs attention. Each
              service can stand alone or work alongside the others.
            </p>
            <SiteLink className="home-text-link bb-focus" href="/services">
              View all services
            </SiteLink>
          </div>
          <ul className="service-index">
            {services.map(({ href, label }) => {
              const { icon: Icon, copy } = serviceDetails[href];
              return (
                <li key={href}>
                  <SiteLink
                    data-arrival=""
                    className="service-entry bb-focus"
                    href={href}
                  >
                    <span className="service-icon">
                      <Icon aria-hidden size={23} strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3>{label}</h3>
                      <p>{copy}</p>
                    </div>
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="studio-block" aria-labelledby="studio-title">
        <Container className="studio-layout">
          <div className="studio-visual">
            <Image
              src="/home/studio-materials.webp"
              alt=""
              width={1440}
              height={960}
              sizes="(min-width: 800px) 48vw, 100vw"
            />
          </div>
          <div data-arrival="" className="studio-copy">
            <p className="home-kicker">The studio</p>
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
            <Link className="home-text-link bb-focus" href="/about">
              About BeyondBravion
            </Link>
          </div>
        </Container>
      </section>

      <section
        className="home-block process-block"
        aria-labelledby="process-title"
      >
        <Container>
          <SectionHeading className="home-heading" id="process-title">
            From brief to launch
          </SectionHeading>
          <ol className="home-process">
            {process.map(([title, copy], i) => (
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

      <section className="home-block faq-block" aria-labelledby="faq-title">
        <Container className="services-layout">
          <SectionHeading id="faq-title" className="home-heading">
            Project questions
          </SectionHeading>
          <div data-arrival="" className="home-faq">
            {faqs.map(([question, answer]) => (
              <Accordion key={question} title={question}>
                <p>{answer}</p>
              </Accordion>
            ))}
          </div>
        </Container>
      </section>

      <section className="home-contact" aria-labelledby="contact-title">
        <Container data-arrival="" className="contact-layout">
          <div>
            <SectionHeading id="contact-title" className="home-heading">
              What are you working on?
            </SectionHeading>
            <p>Tell us what you want to launch, redesign or improve.</p>
          </div>
          <Link className="home-button bb-focus" href={quoteLink.href}>
            {quoteLink.label}
          </Link>
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
