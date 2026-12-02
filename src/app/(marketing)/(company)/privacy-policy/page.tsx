import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";
import { privacy } from "@/features/legal/documents";

export const metadata: Metadata = {
  title: `${privacy.label} | BeyondBravion`,
  description: privacy.description,
};

export default function PrivacyPage() {
  return <LegalPage document={privacy} />;
}
