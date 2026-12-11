import { Consent } from "@/lib/analytics/consent";
import { indexDeployment } from "@/lib/seo/site";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/site-shell";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
  const enabled =
    indexDeployment &&
    process.env.ANALYTICS_CONSENT_MODE === "opt-in" &&
    /^G-[A-Z0-9]+$/.test(id);
  return (
    <>
      <SiteShell>{children}</SiteShell>
      {enabled && <Consent id={id} />}
    </>
  );
}
