import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import Link from "next/link";
import { ArrowDown, ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/container";

type HeroLink = { href: string; label: string };
type HeroProps = {
  title: string;
  intro: string;
  image: string;
  action?: HeroLink;
  parent?: HeroLink;
  secondaryAction?: HeroLink;
};

export function EditorialHero({
  title,
  intro,
  image,
  action,
  parent,
  secondaryAction,
}: HeroProps) {
  return (
    <section className="home-hero editorial-hero" aria-labelledby="page-title">
      <Container className="hero-grid">
        <div className="hero-copy">
          <nav aria-label="Breadcrumb" className="editorial-crumb">
            <Link className="bb-focus" href="/">
              Home
            </Link>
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
              <Link className="home-button bb-focus" href={action.href}>
                {action.label}
              </Link>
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
        <div className="hero-art" aria-hidden="true">
          <div className="hero-glass">
            <Image
              src={image}
              width={1280}
              height={853}
              alt=""
              preload
              sizes="(min-width: 800px) 55vw, 100vw"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
