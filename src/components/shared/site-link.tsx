import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";
import { legalLinks } from "@/config/navigation";

type SiteLinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

export function SiteLink({ href, ...props }: SiteLinkProps) {
  // A document navigation replaces the full metadata head on editorial page changes in WebKit.
  if (
    href === "/" ||
    href.startsWith("#") ||
    href === "/about" ||
    href === "/contact" ||
    href === "/get-a-quote" ||
    href.startsWith("/get-a-quote?") ||
    href === "/blog" ||
    href.startsWith("/blog#") ||
    href.startsWith("/blog/") ||
    href === "/portfolio" ||
    href.startsWith("/portfolio#") ||
    href.startsWith("/portfolio/") ||
    legalLinks.some((link) => link.href === href) ||
    href === "/services" ||
    href.startsWith("/services/")
  ) {
    return <a href={href} {...props} />;
  }
  return <Link href={href} {...props} />;
}
