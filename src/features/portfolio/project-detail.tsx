import Image from "next/image";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SiteLink } from "@/components/shared/site-link";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { services as approvedServices } from "@/config/navigation";
import { kindLabel, type CaseStudy } from "./model";
export function ProjectDetail({ project }: { project: CaseStudy }) {
  const { cover, additionalImages: rest } = project;
  const services = project.services.filter((s) =>
    approvedServices.some((a) => a.href === "/services/" + s.slug),
  );
  return (
    <article className="agency-home case-study">
      <header className="case-header">
        <Container>
          <nav className="editorial-crumb" aria-label="Breadcrumb">
            <SiteLink className="bb-focus" href="/">
              Home
            </SiteLink>
            <ChevronRight aria-hidden size={14} />
            <SiteLink className="bb-focus" href="/portfolio">
              Portfolio
            </SiteLink>
            <ChevronRight aria-hidden size={14} />
            <span aria-current="page">{project.title}</span>
          </nav>
          <p className="home-kicker">
            {kindLabel(project.kind)} · {project.category.title}
          </p>
          <h1 className="hero-title">
            <span>{project.title}</span>
          </h1>
          <div className="case-cover">
            <Image
              {...cover}
              alt={cover.alt}
              preload
              sizes="(min-width: 1280px) 1200px, 95vw"
            />
          </div>
        </Container>
      </header>
      <Container className="case-body">
        <div className="case-narrative">
          <section data-arrival="">
            <h2>The brief</h2>
            <p>{project.brief}</p>
          </section>
          <section data-arrival="">
            <h2>What we delivered</h2>
            <p>{project.solution}</p>
          </section>
          {project.verifiedOutcome && (
            <section data-arrival="">
              <h2>Outcome</h2>
              <p>{project.verifiedOutcome}</p>
            </section>
          )}
        </div>
        <aside aria-label="Project links">
          <h2>Project links</h2>
          {project.externalUrl && (
            <a className="home-text-link bb-focus" href={project.externalUrl}>
              Visit live website <ArrowUpRight size={18} aria-hidden />
            </a>
          )}
          {services.map((s) => (
            <SiteLink
              key={s.slug}
              className="home-text-link bb-focus"
              href={"/services/" + s.slug}
            >
              {s.title}
            </SiteLink>
          ))}
          <SiteLink className="home-text-link bb-focus" href="/portfolio">
            All projects
          </SiteLink>
        </aside>
      </Container>
      {rest.length > 0 && (
        <Container className="case-gallery">
          <h2 className="home-heading">Project gallery</h2>
          {rest.map((media, i) => (
            <Image
              key={media.src + i}
              {...media}
              alt={media.alt}
              data-arrival=""
              sizes="(min-width: 1280px) 1200px, 95vw"
            />
          ))}
        </Container>
      )}
      <section className="home-contact" aria-labelledby="case-contact">
        <Container className="contact-layout">
          <h2 id="case-contact" className="home-heading">
            Discuss a similar project
          </h2>
          <SiteLink href="/get-a-quote" className="home-button bb-focus">
            Get a Quote
          </SiteLink>
        </Container>
      </section>
      <EditorialMotion />
    </article>
  );
}
