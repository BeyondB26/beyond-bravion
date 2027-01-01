import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { Container } from "@/components/shared/container";
import { SiteLink } from "@/components/shared/site-link";
import { SectionHeading } from "@/components/shared/section-heading";
import { categories, type Entry } from "./model";
import { ProjectCards } from "./project-cards";
export function PortfolioIndex({
  entries,
  selected,
}: {
  entries: Entry[];
  selected?: Entry["category"];
}) {
  const options = categories(entries);
  const visible = selected
    ? entries.filter((entry) => entry.category.slug === selected.slug)
    : entries;
  const cover = visible.find((entry) => entry.cover)?.cover;
  return (
    <div className="agency-home portfolio-index">
      <EditorialHero
        motif="web-development"
        title={selected?.title ?? "Portfolio"}
        parent={
          selected ? { href: "/portfolio", label: "Portfolio" } : undefined
        }
        intro="Explore the websites and digital experiences in our studio’s portfolio."
        image={cover?.src ?? "/portfolio/presentation.webp"}
        width={cover?.width}
        height={cover?.height}
        action={{ href: "#projects", label: "Explore the work" }}
      />
      <section
        className="home-block work-collection"
        id="projects"
        aria-labelledby="projects-title"
      >
        <Container>
          <div className="portfolio-section-head">
            <SectionHeading className="home-heading" id="projects-title">
              Selected projects
            </SectionHeading>
            {options.length > 0 && (
              <nav className="work-filters" aria-label="Project categories">
                {[
                  {
                    title: "All projects",
                    href: "/portfolio",
                    active: !selected,
                  },
                  ...options.map((c) => ({
                    title: c.title,
                    href: "/portfolio/category/" + c.slug,
                    active: c.slug === selected?.slug,
                  })),
                ].map((f) => (
                  <SiteLink
                    className="bb-focus"
                    href={f.href + "#projects"}
                    key={f.href}
                    aria-current={f.active ? "page" : undefined}
                  >
                    {f.title}
                  </SiteLink>
                ))}
              </nav>
            )}
          </div>
          {visible.length ? (
            <ProjectCards entries={visible} />
          ) : (
            <p>New projects will appear here as they are published.</p>
          )}
        </Container>
      </section>
      <section className="home-contact" aria-labelledby="portfolio-contact">
        <Container className="contact-layout">
          <SectionHeading id="portfolio-contact" className="home-heading">
            Have a project in mind?
          </SectionHeading>
          <SiteLink className="home-button bb-focus" href="/get-a-quote">
            Discuss your project
          </SiteLink>
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
