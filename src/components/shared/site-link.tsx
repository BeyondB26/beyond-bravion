import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";

type SiteLinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

export function SiteLink({ href, ...props }: SiteLinkProps) {
  // A document navigation replaces the full metadata head on service changes in WebKit.
  if (href === "/services" || href.startsWith("/services/")) {
    return <a href={href} {...props} />;
  }
  return <Link href={href} {...props} />;
}
