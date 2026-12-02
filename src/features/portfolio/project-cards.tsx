import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SiteLink } from "@/components/shared/site-link";
import { kindLabel, type Entry } from "./model";

export function ProjectCards({ entries }: { entries: Entry[] }) {
  return (
    <ul className="work-grid">
      {entries.map((entry) => {
        const external = !entry.href.startsWith("/");
        const Link = external ? "a" : SiteLink;
        return (
          <li data-arrival="" key={entry.slug}>
            <Link className="work-card bb-focus" href={entry.href}>
              {entry.cover && (
                <div className="work-cover">
                  <Image
                    {...entry.cover}
                    alt={entry.cover.alt}
                    sizes="(min-width: 800px) 45vw, 100vw"
                  />
                </div>
              )}
              <div className="work-card-body">
                <p className="work-meta">
                  {kindLabel(entry.kind)} <span aria-hidden>·</span>{" "}
                  {entry.category.title}
                </p>
                <h3>{entry.title}</h3>
                {entry.description && (
                  <p className="work-description">{entry.description}</p>
                )}
                <span className="work-destination">
                  {external ? new URL(entry.href).hostname : "Read case study"}{" "}
                  <ArrowUpRight size={20} aria-hidden />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
