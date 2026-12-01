import Image from "next/image";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { TypeSpecimen } from "@/components/sections/type-specimen";
import { Accordion } from "@/components/ui/accordion";
import { brand } from "@/config/brand";

export default function DevelopmentPage() {
  return (
    <main>
      <div className="preview">
        <Container className="preview-inner">
          <div>
            <p className="preview-label">Development preview</p>
            <SectionHeading as="h1" className="my-5 text-display leading-none">
              {brand.tagline}
            </SectionHeading>
            <p className="max-w-[44ch] text-base leading-relaxed text-surface md:text-xl">
              The official {brand.name} digital marketing and web development
              website is in development.
            </p>
          </div>
          <div className="preview-mark">
            <Image
              src={brand.logo}
              alt={brand.name}
              width={1254}
              height={1254}
              sizes="(min-width: 800px) 352px, 288px"
              preload
            />
          </div>
        </Container>
      </div>
      <section
        className="bg-surface py-12 sm:py-20"
        aria-labelledby="type-preview"
      >
        <Container className="grid gap-6">
          <SectionHeading id="type-preview">Typography preview</SectionHeading>
          <TypeSpecimen />
          <Accordion title="Typeface and color details">
            <p>
              Headings use Space Grotesk. Body text uses Inter. Preview surfaces
              pair dark text with white or lavender, and white text with
              midnight. Purple identifies actions and gold accents the brand.
            </p>
          </Accordion>
        </Container>
      </section>
    </main>
  );
}
