import { legalLinks } from "../../config/navigation.ts";

type LegalSection = {
  heading: string;
  paragraphs: readonly [string, ...string[]];
};

export type LegalEdition = {
  effectiveDate: string;
  sections: readonly [LegalSection, ...LegalSection[]];
  revisions: readonly { date: string; summary: string }[];
};

type LegalDocument = (typeof legalLinks)[number] & {
  image: string;
  description: string;
  approvedEdition: LegalEdition | null;
};

export const privacy: LegalDocument = {
  ...legalLinks[0],
  image: "/company/privacy.webp",
  description:
    "Publication information for the BeyondBravion website privacy policy.",
  approvedEdition: null,
};

export const terms: LegalDocument = {
  ...legalLinks[1],
  image: "/company/terms.webp",
  description:
    "Publication information for the BeyondBravion website terms and conditions.",
  approvedEdition: null,
};

export type { LegalDocument };
