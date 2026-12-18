import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";
import { privacy } from "@/features/legal/documents";
import { absolute, metadataFor } from "@/lib/seo/site";

export const metadata: Metadata = metadataFor({
  path: privacy.href,
  label: privacy.label,
  title: `${privacy.label} | BeyondBravion`,
  description: privacy.description,
  image: absolute(privacy.image),
  noIndex: !privacy.approvedEdition,
});

export default function PrivacyPage() {
  return <LegalPage document={privacy} />;
}
