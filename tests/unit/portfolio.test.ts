import { describe, it, expect } from "vitest";
import { parse, evaluate } from "groq-js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PROJECT_LIST_QUERY,
  PROJECT_QUERY,
} from "../../src/sanity/lib/queries";
import {
  caseStudy,
  categories,
  projectEntries,
} from "../../src/features/portfolio/model";
import { ProjectDetail } from "../../src/features/portfolio/project-detail";

const datasetId = { projectId: "offlinefixture", dataset: "staging" };
const category = {
  _id: "category-example",
  _type: "category",
  title: "Design",
  slug: { current: "design" },
};
const gallery = [
  { asset: { _ref: "image-abc-960x640-png" }, alt: "An example layout" },
  { asset: { _ref: "image-def-480x320-jpg" }, decorative: true },
];
const doc = {
  _id: "project-example",
  _type: "project",
  slug: { current: "sample" },
  title: "Example",
  category: { _ref: category._id },
  kind: "concept",
  brief: "Example brief.",
  solution: "Example delivery.",
  gallery,
  services: [{ _ref: "missing-service" }],
};
async function query(source: string, slug = "sample") {
  return (
    await evaluate(parse(source), {
      dataset: [category, doc],
      params: { slug },
    })
  ).get();
}
describe("portfolio publication", () => {
  it("resolves category references and links a published summary to its detail", async () => {
    const items = projectEntries(await query(PROJECT_LIST_QUERY), datasetId);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      href: "/portfolio/sample",
      category: { title: "Design", slug: "design" },
      kind: "concept",
    });
    expect(categories([...items, ...items])).toEqual([
      { title: "Design", slug: "design" },
    ]);
    expect(await query(PROJECT_QUERY, "unknown")).toBeNull();
  });
  it("renders concept labeling, both gallery images, accessible descriptions and the quote link", async () => {
    const item = caseStudy(await query(PROJECT_QUERY), datasetId);
    expect(item?.services).toEqual([]);
    expect(item?.cover).toEqual({
      src: "https://cdn.sanity.io/images/offlinefixture/staging/abc-960x640.png",
      width: 960,
      height: 640,
      alt: "An example layout",
    });
    const html = renderToStaticMarkup(
      createElement(ProjectDetail, { project: item! }),
    );
    for (const value of [
      "Concept project",
      "Example brief.",
      "Example delivery.",
      'alt="An example layout"',
      'alt=""',
      'href="/get-a-quote"',
      "Project gallery",
    ])
      expect(html).toContain(value);
    expect(html).not.toContain(">Outcome<");
    const approved = renderToStaticMarkup(
      createElement(ProjectDetail, {
        project: { ...item!, verifiedOutcome: "Approved result." },
      }),
    );
    expect(approved).toContain("Approved result.");
  });
  it("rejects incomplete content, unsafe asset references and external link schemes", async () => {
    const record = await query(PROJECT_QUERY);
    for (const override of [
      { kind: "unknown" },
      { solution: "" },
      { gallery: [] },
      { category: null },
      { externalUrl: "javascript:void(0)" },
      { gallery: [{ ref: "image-abc-960x640-png", alt: " " }] },
      {
        gallery: [{ ref: "https://example.test/image.png", alt: "Something" }],
      },
    ]) {
      expect(caseStudy({ ...record, ...override }, datasetId)).toBeNull();
    }
  });
});
