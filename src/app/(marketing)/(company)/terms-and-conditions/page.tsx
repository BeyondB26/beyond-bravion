import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";
import { terms } from "@/features/legal/documents";

export const metadata: Metadata = {
  title: `${terms.label} | BeyondBravion`,
  description: terms.description,
};

export default function TermsPage() {
  return <LegalPage document={terms} />;
}
