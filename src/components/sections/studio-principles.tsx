import { Compass, Layers3, Orbit } from "lucide-react";
import { Container } from "@/components/shared/container";

const highlights = [
  [Compass, "Strategy First", "Goals guide every project"],
  [Layers3, "5 Core Services", "Web, brand, social, SEO & care"],
  [Orbit, "360° Digital Craft", "Cohesive identity across screens"],
] as const;

export function StudioPrinciples({ label }: { label: string }) {
  return (
    <div className="studio-principles">
      <Container>
        <ul className="highlight-strip" data-arrival="" aria-label={label}>
          {highlights.map(([Icon, title, note]) => (
            <li key={title}>
              <Icon aria-hidden size={34} strokeWidth={1.45} />
              <strong>{title}</strong>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
