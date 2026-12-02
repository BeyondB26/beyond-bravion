"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool, defineLocations } from "sanity/presentation";
import { sanityConfig } from "./src/sanity/lib/config";
import { schemaTypes } from "./src/sanity/schemaTypes";

const settings = sanityConfig();
export default settings
  ? defineConfig({
      ...settings,
      name: "beyondbravion",
      title: "BeyondBravion",
      basePath: "/studio",
      plugins: [
        structureTool({
          structure: (S) =>
            S.list()
              .title("Content")
              .items([
                S.listItem()
                  .title("Site settings")
                  .child(
                    S.document()
                      .schemaType("siteSettings")
                      .documentId("siteSettings"),
                  ),
                ...S.documentTypeListItems().filter(
                  (item) => item.getId() !== "siteSettings",
                ),
              ]),
        }),
        presentationTool({
          resolve: {
            locations: {
              post: defineLocations({
                select: { title: "title", slug: "slug.current" },
                resolve: (doc) => ({
                  locations:
                    typeof doc?.slug === "string"
                      ? [
                          {
                            title: doc.title || "Preview article",
                            href:
                              "/preview/blog/" + encodeURIComponent(doc.slug),
                          },
                        ]
                      : [],
                }),
              }),
              project: defineLocations({
                select: { title: "title", slug: "slug.current" },
                resolve: (doc) => ({
                  locations:
                    typeof doc?.slug === "string"
                      ? [
                          {
                            title: doc.title || "Preview project",
                            href:
                              "/preview/portfolio/" +
                              encodeURIComponent(doc.slug),
                          },
                        ]
                      : [],
                }),
              }),
              service: defineLocations({
                select: { title: "title", slug: "slug.current" },
                resolve: (doc) => ({
                  locations:
                    typeof doc?.slug === "string"
                      ? [
                          {
                            title: doc.title || "Preview service",
                            href:
                              "/preview/services/" +
                              encodeURIComponent(doc.slug),
                          },
                        ]
                      : [],
                }),
              }),
            },
          },
          previewUrl: {
            initial: "/preview",
            previewMode: { enable: "/api/draft/enable" },
          },
        }),
      ],
      schema: {
        types: schemaTypes,
        templates: (templates) =>
          templates.filter((t) => t.schemaType !== "siteSettings"),
      },
      document: {
        actions: (actions, { schemaType }) =>
          schemaType === "legalPage"
            ? actions.filter((a) => a.action !== "publish")
            : schemaType === "siteSettings"
              ? actions.filter(
                  (a) => a.action !== "duplicate" && a.action !== "delete",
                )
              : actions,
      },
    })
  : null;
