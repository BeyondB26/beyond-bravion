import { HeroArtwork } from "@/components/sections/hero-artwork";
import { SiteLink } from "@/components/shared/site-link";
import { ArrowDown, ArrowRight, ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/container";

type HeroLink = { href: string; label: string };
type HeroProps = {
  motif?: string;
  title: string;
  intro: string;
  image: string;
  width?: number;
  height?: number;
  action?: HeroLink;
  parent?: HeroLink;
  secondaryAction?: HeroLink;
};

export function EditorialHero({
  motif = "orbit",
  title,
  intro,
  image,
  width = 1280,
  height = 853,
  action,
  parent,
  secondaryAction,
}: HeroProps) {
  return (
    <section className="home-hero editorial-hero" aria-labelledby="page-title">
      <div className="editorial-type" aria-hidden="true">
        {parent?.label ?? title}
      </div>
      <Container className="hero-grid">
        <div className="hero-copy">
          <nav aria-label="Breadcrumb" className="editorial-crumb">
            <SiteLink className="bb-focus" href="/">
              Home
            </SiteLink>
            <ChevronRight aria-hidden size={14} />
            {parent && (
              <>
                <SiteLink className="bb-focus" href={parent.href}>
                  {parent.label}
                </SiteLink>
                <ChevronRight aria-hidden size={14} />
              </>
            )}
            <span aria-current="page">{title}</span>
          </nav>
          <h1 id="page-title" className="hero-title">
            <span>{title}</span>
          </h1>
          <p className="hero-intro">{intro}</p>
          {action && (
            <div className="home-actions">
              <SiteLink className="home-button bb-focus" href={action.href}>
                <span>{action.label}</span>
                <span className="btn-badge" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </SiteLink>
              {secondaryAction && (
                <a
                  className="home-text-link bb-focus"
                  href={secondaryAction.href}
                >
                  {secondaryAction.label} <ArrowDown aria-hidden size={15} />
                </a>
              )}
            </div>
          )}
        </div>
        <HeroArtwork src={image} width={width} height={height} motif={motif} />
      </Container>
    </section>
  );
}
