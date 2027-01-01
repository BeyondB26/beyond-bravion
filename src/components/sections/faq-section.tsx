import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Accordion } from "@/components/ui/accordion";

/** Accessible FAQ accordion section shared by marketing pages. */
export function FaqSection({
  className = "home-block",
  items,
}: {
  className?: string;
  items: ReadonlyArray<readonly [string, string]>;
}) {
  if (items.length === 0) return null;
  return (
    <section
      className={`${className} questions-section`}
      aria-labelledby="faq-title"
    >
      <Container className="services-layout">
        <div className="questions-intro" data-arrival="">
          <p className="home-kicker">FAQ</p>
          <SectionHeading id="faq-title" className="home-heading">
            Project questions
          </SectionHeading>
          <div aria-hidden className="question-mark" />
        </div>
        <div className="home-faq" data-arrival="">
          {items.map(([question, answer]) => (
            <Accordion key={question} title={question}>
              <p>{answer}</p>
            </Accordion>
          ))}
        </div>
      </Container>
    </section>
  );
}
