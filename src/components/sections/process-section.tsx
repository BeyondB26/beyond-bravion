import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";

/** Numbered studio or service delivery steps. */
export function ProcessSection({
  id,
  headingId,
  className,
  title,
  items,
}: {
  id?: string;
  headingId: string;
  className: string;
  title: string;
  items: ReadonlyArray<readonly [string, string]>;
}) {
  return (
    <section id={id} className={className} aria-labelledby={headingId}>
      <Container>
        <SectionHeading id={headingId} className="home-heading">
          {title}
        </SectionHeading>
        <ol className="home-process">
          {items.map(([stepTitle, copy], i) => (
            <li key={stepTitle} data-arrival="">
              <span className="process-step" aria-hidden>
                0{i + 1}
              </span>
              <h3>{stepTitle}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
