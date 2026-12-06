import type { Article } from "../../src/features/blog/model";
export const sampleArticle: Article = {
  title: "Planning a studio website",
  slug: "studio-website",
  excerpt: "A sample article about deciding what a website needs to do.",
  author: "Sample author",
  publishedAt: "2025-02-01T00:00:00Z",
  category: { title: "Website planning", slug: "websites" },
  cover: {
    src: "/blog/journal.webp",
    alt: "An open purple journal with a gold bookmark",
    width: 1280,
    height: 853,
  },
  body: [
    {
      _type: "block",
      _key: "h",
      style: "h2",
      listItem: undefined,
      level: undefined,
      children: [
        {
          _type: "span",
          _key: "s",
          text: "Choose a starting point",
          marks: [],
        },
      ],
      markDefs: [],
    },
    {
      _type: "block",
      _key: "p",
      style: "normal",
      listItem: undefined,
      level: undefined,
      children: [
        {
          _type: "span",
          _key: "s",
          text: "Identify who will read the page and what they need to do next.",
          marks: [],
        },
      ],
      markDefs: [],
    },
  ],
  seo: null,
};
