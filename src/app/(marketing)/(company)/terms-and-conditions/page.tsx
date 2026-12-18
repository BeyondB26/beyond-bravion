import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";
import { terms } from "@/features/legal/documents";
import { absolute, metadataFor } from "@/lib/seo/site";

export const metadata: Metadata = metadataFor({
  path: terms.href,
  label: terms.label,
  title: `${terms.label} | BeyondBravion`,
  description: terms.description,
  image: absolute(terms.image),
  noIndex: !terms.approvedEdition,
});

export default function TermsPage() {
  return <LegalPage document={terms} />;
}
