import type { LegalEdition } from "./documents";

function CalendarDate({ value }: { value: string }) {
  const date = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"));
  return <time dateTime={value}>{date}</time>;
}

export function LegalText({ edition }: { edition: LegalEdition }) {
  return (
    <article className="legal-text" aria-label="Published document">
      <p className="legal-date">
        Effective <CalendarDate value={edition.effectiveDate} />
      </p>
      {edition.sections.map(({ heading, paragraphs }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </section>
      ))}
      {edition.revisions.length > 0 && (
        <section>
          <h2>Revision history</h2>
          <ul>
            {edition.revisions.map(({ date, summary }) => (
              <li key={date + summary}>
                <CalendarDate value={date} /> — {summary}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
