import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LegalText } from "../../src/features/legal/legal-text";
import type { LegalEdition } from "../../src/features/legal/documents";

const edition: LegalEdition = {
  effectiveDate: "2025-03-01",
  sections: [
    {
      heading: "Example section",
      paragraphs: ["First example paragraph.", "Second example paragraph."],
    },
  ],
  revisions: [],
};

describe("approved legal edition rendering", () => {
  it("preserves paragraphs and displays the effective calendar day in UTC", () => {
    const html = renderToStaticMarkup(createElement(LegalText, { edition }));
    expect(html).toContain('dateTime="2025-03-01">1 March 2025</time>');
    expect(html).toContain(
      "<h2>Example section</h2><p>First example paragraph.</p><p>Second example paragraph.</p>",
    );
    expect(html).not.toContain("Revision history");
  });
  it("renders supplied revisions as text", () => {
    const html = renderToStaticMarkup(
      createElement(LegalText, {
        edition: {
          ...edition,
          revisions: [{ date: "2025-03-02", summary: "Updated <example>." }],
        },
      }),
    );
    expect(html).toContain("Revision history");
    expect(html).toContain('dateTime="2025-03-02">2 March 2025</time>');
    expect(html).toContain("Updated &lt;example&gt;.");
  });
});
