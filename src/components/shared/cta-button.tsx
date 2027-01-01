import { ArrowRight } from "lucide-react";
import { SiteLink } from "@/components/shared/site-link";
import { cn } from "@/lib/utils";

/** Pill CTA button with circular arrow badge shared across editorial pages. */
export function CtaButton({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <SiteLink className={cn("home-button bb-focus", className)} href={href}>
      <span>{label}</span>
      <span className="btn-badge" aria-hidden="true">
        <ArrowRight size={15} />
      </span>
    </SiteLink>
  );
}
