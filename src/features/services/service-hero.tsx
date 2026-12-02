import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import Link from "next/link";
import { ArrowDown, ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/container";

type HeroProps = {
  title: string;
  intro: string;
  image: string;
  action: { href: string; label: string };
  detail?: boolean;
};

export function ServiceHero({
  title,
  intro,
  image,
  action,
  detail,
}: HeroProps) {
  return (
    <section className="home-hero service-hero" aria-labelledby="service-title">
      <Container className="hero-grid">
        <div className="hero-copy">
          <nav aria-label="Breadcrumb" className="service-crumb">
            <Link className="bb-focus" href="/">
              Home
            </Link>
            <ChevronRight aria-hidden size={14} />
            {detail ? (
              <>
                <SiteLink className="bb-focus" href="/services">
                  Services
                </SiteLink>
                <ChevronRight aria-hidden size={14} />
                <span aria-current="page">{title}</span>
              </>
            ) : (
              <span aria-current="page">Services</span>
            )}
          </nav>
          <h1 id="service-title" className="hero-title">
            <span>{title}</span>
          </h1>
          <p className="hero-intro">{intro}</p>
          <div className="home-actions">
            <Link className="home-button bb-focus" href={action.href}>
              {action.label}
            </Link>
            {detail && (
              <a className="home-text-link bb-focus" href="#deliverables">
                Explore the scope <ArrowDown aria-hidden size={15} />
              </a>
            )}
          </div>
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
