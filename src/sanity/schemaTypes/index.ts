import { defineArrayMember, defineField, defineType } from "sanity";
import { services } from "../../config/navigation";

const requiredString = (name: string) =>
  defineField({ name, type: "string", validation: (r) => r.required() });
const requiredText = (name: string) =>
  defineField({ name, type: "text", rows: 3, validation: (r) => r.required() });
const slug = (source = "title", serviceSlug = false) =>
  defineField({
    name: "slug",
    type: "slug",
    options: { source },
    validation: (r) =>
      r
        .required()
        .custom(
          (v) =>
            !v?.current ||
            (serviceSlug
              ? services.some((s) => s.href === "/services/" + v.current)
              : /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.current)) ||
            (serviceSlug
              ? "Use an approved service slug."
              : "Use lowercase words separated by hyphens."),
        ),
  });
const link = (name: string) =>
  defineField({
    name,
    type: "url",
    validation: (r) => r.uri({ scheme: ["https", "http"] }),
  });
const refs = (name: string, type: string) =>
  defineField({
    name,
    type: "array",
    of: [defineArrayMember({ type: "reference", to: [{ type }] })],
    validation: (r) => r.unique(),
  });
const ref = (name: string, type: string) =>
  defineField({
    name,
    type: "reference",
    to: [{ type }],
    validation: (r) => r.required(),
  });
const seoField = defineField({ name: "seo", type: "seo" });
const textBody = defineField({
  name: "body",
  type: "array",
  of: [
    defineArrayMember({ type: "block" }),
    defineArrayMember({ type: "accessibleImage" }),
  ],
  validation: (r) => r.required().min(1),
});
const topics = (name: string) =>
  defineField({
    name,
    type: "array",
    of: [defineArrayMember({ type: "topic" })],
    validation: (r) => r.required().min(1),
  });

const accessibleImage = defineType({
  name: "accessibleImage",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({ name: "decorative", type: "boolean", initialValue: false }),
    defineField({
      name: "alt",
      type: "string",
      description: "Describe the image, or mark it decorative.",
      validation: (rule) =>
        rule.custom((alt, context) => {
          const image = context.parent as
            { decorative?: boolean; asset?: unknown } | undefined;
          return (
            !image?.asset ||
            image.decorative === true ||
            Boolean(alt?.trim()) ||
            "Provide alt text or mark the image decorative."
          );
        }),
    }),
  ],
  validation: (r) =>
    r.custom(
      (
        value:
          { asset?: unknown; alt?: string; decorative?: boolean } | undefined,
      ) =>
        !value || (value.asset && (value.decorative || value.alt?.trim()))
          ? true
          : "Select an image and provide alt text or mark it decorative.",
    ),
});
const seo = defineType({
  name: "seo",
  type: "object",
  fields: [
    requiredString("title"),
    requiredText("description"),
    defineField({ name: "socialImage", type: "accessibleImage" }),
    link("canonical"),
    defineField({ name: "noIndex", type: "boolean", initialValue: false }),
  ],
});
const topic = defineType({
  name: "topic",
  type: "object",
  fields: [requiredString("title"), requiredText("description")],
});
const faq = defineType({
  name: "faq",
  type: "document",
  fields: [requiredString("question"), requiredText("answer")],
  preview: { select: { title: "question" } },
});
const service = defineType({
  name: "service",
  type: "document",
  fields: [
    requiredString("title"),
    slug("title", true),
    requiredText("summary"),
    requiredText("overview"),
    topics("deliverables"),
    topics("process"),
    refs("faqs", "faq"),
    requiredString("cta"),
    defineField({
      name: "related",
      weak: true,
      type: "reference",
      to: [{ type: "service" }],
    }),
    seoField,
  ],
});
const category = defineType({
  name: "category",
  type: "document",
  fields: [requiredString("title"), slug()],
});
const person = (name: "author" | "teamMember", title: string) =>
  defineType({
    name,
    title,
    type: "document",
    fields: [
      requiredString("name"),
      slug("name"),
      requiredString("role"),
      defineField({ name: "bio", type: "text" }),
      defineField({ name: "photo", type: "accessibleImage" }),
    ],
    preview: { select: { title: "name", subtitle: "role", media: "photo" } },
  });
const post = defineType({
  name: "post",
  type: "document",
  fields: [
    requiredString("title"),
    slug(),
    requiredText("excerpt"),
    textBody,
    ref("author", "author"),
    ref("category", "category"),
    defineField({
      name: "publishedAt",
      type: "datetime",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "cover",
      type: "accessibleImage",
      validation: (r) => r.required(),
    }),
    seoField,
  ],
});
const project = defineType({
  name: "project",
  type: "document",
  fields: [
    requiredString("title"),
    slug(),
    ref("category", "category"),
    defineField({
      name: "kind",
      type: "string",
      options: { list: ["concept", "client"] },
      validation: (r) => r.required(),
    }),
    requiredText("brief"),
    requiredText("solution"),
    defineField({
      name: "gallery",
      type: "array",
      of: [{ type: "accessibleImage" }],
      validation: (r) => r.required().min(1),
    }),
    refs("services", "service"),
    defineField({
      name: "verifiedOutcome",
      type: "text",
      description:
        "Include only outcomes verified and approved for publication.",
    }),
    link("externalUrl"),
    seoField,
  ],
});
const testimonial = defineType({
  name: "testimonial",
  type: "document",
  fields: [
    requiredText("quote"),
    requiredString("attribution"),
    defineField({
      name: "permissionConfirmed",
      type: "boolean",
      initialValue: false,
      validation: (r) =>
        r.custom((v) => v === true || "Confirm permission before publishing."),
    }),
    refs("services", "service"),
    refs("projects", "project"),
  ],
  preview: { select: { title: "attribution", subtitle: "quote" } },
});
const legalPage = defineType({
  name: "legalPage",
  title: "Legal draft",
  type: "document",
  description:
    "Public legal pages remain pending owner-supplied copy and effective dates.",
  fields: [
    requiredString("title"),
    slug(),
    defineField({
      name: "effectiveDate",
      type: "date",
      validation: (r) => r.required(),
    }),
    textBody,
    defineField({
      name: "revisions",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "date",
              type: "date",
              validation: (r) => r.required(),
            }),
            requiredString("summary"),
          ],
        },
      ],
    }),
  ],
});
const siteSettings = defineType({
  name: "siteSettings",
  type: "document",
  fields: [
    requiredString("brandName"),
    requiredString("tagline"),
    defineField({ name: "logo", type: "accessibleImage" }),
    defineField({ name: "businessEmail", type: "email" }),
    defineField({
      name: "socialLinks",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            requiredString("label"),
            {
              ...link("url"),
              validation: (r) => r.required().uri({ scheme: ["https"] }),
            },
          ],
        },
      ],
    }),
    defineField({ name: "phone", type: "string" }),
    defineField({
      name: "whatsapp",
      type: "url",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    refs("homeFaqs", "faq"),
    seoField,
  ],
});
export const schemaTypes = [
  accessibleImage,
  seo,
  topic,
  siteSettings,
  service,
  project,
  post,
  category,
  person("author", "Author"),
  person("teamMember", "Team member"),
  faq,
  testimonial,
  legalPage,
];
