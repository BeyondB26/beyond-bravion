import { expect, it } from "vitest";
import { evaluate, parse } from "groq-js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ARTICLE_CATEGORIES_QUERY,
  ARTICLE_PAGE_QUERY,
  ARTICLE_QUERY,
} from "../../src/sanity/lib/queries";
import {
  articleRecord,
  parseFilters,
  archiveHref,
  pageSize,
  articleLink,
} from "../../src/features/blog/model";
import { ArticleDetail } from "../../src/features/blog/article-detail";
const cms = { projectId: "sample", dataset: "staging" };
const ref = (_ref: string) => ({ _ref, _type: "reference" });
const topic = {
  _type: "category",
  _id: "c",
  title: "Planning",
  slug: { current: "planning" },
};
const author = { _type: "author", _id: "a", name: "Example author" };
const cover = {
  _type: "accessibleImage",
  _key: "img",
  asset: ref("image-abc-900x600-png"),
  alt: "Example spread",
};
const body = [
  {
    _type: "block",
    _key: "b",
    style: "normal",
    children: [{ _type: "span", _key: "s", text: "Read more", marks: ["l"] }],
    markDefs: [{ _type: "link", _key: "l", href: "/services" }],
  },
  cover,
];
const makePost = (i: number) => ({
  _type: "post",
  _id: "p" + i,
  title: "Website brief " + i,
  slug: { current: "article-" + i },
  excerpt: "Planning a site",
  author: ref("a"),
  category: ref("c"),
  cover,
  publishedAt: "2025-02-01T00:00:00Z",
  body,
});
const dataset = [
  topic,
  author,
  ...Array.from({ length: 8 }, (_, i) => makePost(i)),
  { ...makePost(9), _id: "drafts.p9" },
  { ...makePost(10), _id: "versions.sale.p10" },
  { ...makePost(11), publishedAt: "2099-01-01T00:00:00Z" },
  { ...makePost(12), author: ref("gone") },
];
async function query(q: string, params: Record<string, unknown>) {
  return (await evaluate(parse(q, { params }), { dataset, params })).get();
}
const options = {
  q: "",
  category: "",
  exclude: "",
  start: 0,
  end: pageSize + 1,
};
it("uses stable pages and omits future, draft, release and missing-author posts", async () => {
  const rows = await query(ARTICLE_PAGE_QUERY, options);
  expect(rows.map((r: { slug: string }) => r.slug)).toEqual(
    Array.from({ length: 7 }, (_, i) => "article-" + i),
  );
  expect(
    (await query(ARTICLE_PAGE_QUERY, { ...options, start: 6, end: 13 })).map(
      (r: { slug: string }) => r.slug,
    ),
  ).toEqual(["article-6", "article-7"]);
  expect(await query(ARTICLE_CATEGORIES_QUERY, {})).toEqual([
    { title: "Planning", slug: "planning" },
  ]);
});
it("combines literal search, category and related-article exclusion", async () => {
  expect(
    await query(ARTICLE_PAGE_QUERY, {
      ...options,
      q: "brief 3",
      category: "planning",
    }),
  ).toMatchObject([{ slug: "article-3" }]);
  for (const filter of [
    { q: "*" },
    { category: "missing" },
    { q: "brief 3", exclude: "article-3" },
  ])
    expect(await query(ARTICLE_PAGE_QUERY, { ...options, ...filter })).toEqual(
      [],
    );
});
it("enforces the publication clock on public detail and preserves the private scheduled preview", async () => {
  for (const slug of ["article-9", "article-10", "article-11", "unknown"])
    expect(await query(ARTICLE_QUERY, { slug, preview: false })).toBeNull();
  expect(
    await query(ARTICLE_QUERY, { slug: "article-11", preview: true }),
  ).toMatchObject({ slug: "article-11" });
});
it("renders a projected article with byline, UTC date, safe inline links and accessible image", async () => {
  const row = await query(ARTICLE_QUERY, { slug: "article-1", preview: false });
  const article = articleRecord(row, cms)!;
  const html = renderToStaticMarkup(createElement(ArticleDetail, { article }));
  for (const text of [
    "By Example author",
    "1 February 2025",
    "Read more",
    'href="/services"',
    'alt="Example spread"',
    'href="/get-a-quote"',
  ])
    expect(html).toContain(text);
  expect(articleRecord({ ...row, body: [] }, cms)).toBeNull();
  expect(
    articleRecord(
      { ...row, cover: { ref: "https://other.test/upload", alt: "image" } },
      cms,
    ),
  ).toBeNull();
  for (const href of [
    "javascript:alert(1)",
    "data:text/html,content",
    "file:///private",
  ])
    expect(articleLink(href)).toBeNull();
});
it("preserves search and category across ordinary pagination URLs and rejects invalid input", () => {
  expect(archiveHref({ q: "paper & ink", category: "planning", page: 2 })).toBe(
    "/blog/archive/results?q=paper+%26+ink&category=planning&page=2#articles",
  );
  expect(parseFilters({ q: "  paper  ", page: "2" })).toEqual({
    q: "paper",
    category: "",
    page: 2,
  });
  for (const params of [
    { page: "0" },
    { page: "2.1" },
    { page: "900000000" },
    { q: ["a", "b"] },
    { q: "x".repeat(121) },
    { category: "/unsafe" },
  ])
    expect(parseFilters(params)).toBeNull();
});
