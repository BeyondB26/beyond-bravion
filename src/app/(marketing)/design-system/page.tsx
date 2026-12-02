import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { TypeSpecimen } from "@/components/sections/type-specimen";
import { Accordion } from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Design system | BeyondBravion",
  robots: { index: false, follow: false },
};

export default function DesignSystemPreview() {
  return (
    <Container className="grid gap-6 py-12">
      <SectionHeading as="h1">Typography preview</SectionHeading>
      <TypeSpecimen />
      <Accordion title="Typeface and color details">
        <p>
          Headings use Space Grotesk. Body text uses Inter. Preview surfaces
          pair dark text with white or lavender, and white text with midnight.
        </p>
      </Accordion>
    </Container>
  );
}
