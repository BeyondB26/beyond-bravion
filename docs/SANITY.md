# Sanity CMS

## Connection and ownership

The application can run without a Sanity account. With both public identifiers unset, it serves the approved local content and client website directory. Set both identifiers to connect a dataset. In connected mode, a missing service disappears from listings and its URL returns 404. An upstream read error propagates so a failed refresh can retain the last successful cached page. An uncached failed request shows the retry screen.

M07 implements the embedded Studio and the schemas for site settings, services, projects, posts, categories, authors, team members, FAQs, testimonials, legal drafts and SEO. Current frontend integrations cover service pages, the portfolio and case studies, home service and project listings, FAQs, navigation and footer settings. M09 also connects the public blog, article pages and homepage latest articles.

Privacy Policy and Terms and Conditions continue to read the M06 publication records, both pending. The Studio legal document is for drafting. The public site has no CMS legal-body query. Only the owner's approved text and effective dates can unblock publication.

## Connect a staging project

1. Use the owner-selected Sanity organization, project and staging dataset. Keep production on a separate dataset with separate tokens and webhook secrets. Confirm plan and dataset visibility with the owner.
2. Set the public project ID and dataset in the build and runtime environments using the names in `.env.example`. For a private dataset, configure `SANITY_PUBLISHED_READ_TOKEN` with the narrowest available published-read scope. `SANITY_API_READ_TOKEN` is the separate server-side preview reader and needs access to drafts and Sanity preview URL secrets. Neither token requires write access. See [Sanity perspectives](https://www.sanity.io/docs/content-lake/perspectives).
3. Add the exact development or protected staging origin to the project's CORS origins with credentials enabled. Open `/studio` and authenticate with Sanity. Assign actual dataset roles in Sanity Manage. Confirm a draft-only editor and an authorized publisher on the chosen plan. Studio action visibility is an editing convenience. Dataset permissions enforce access.
4. Run `pnpm cms:baseline` to write the approved services, service FAQs, homepage FAQs and site settings to `.sanity/baseline.ndjson`. This command runs locally. Review the file, target project and staging dataset before first import. From an authenticated Sanity CLI session, `pnpm exec sanity dataset import .sanity/baseline.ndjson staging --missing` imports only missing IDs into the named staging dataset. Substitute the approved dataset name. Generated data excludes legal editions, people, client work and testimonials.
5. Configure a GROQ-powered webhook for the staging dataset on create, update and delete. Use POST to the protected environment's `/api/revalidate`. Match the webhook signing secret to `SANITY_REVALIDATE_SECRET`. Disable draft and version events. Use the projection below so deletions carry their former document identity. If the host protects preview deployments, configure the approved automation bypass for the webhook in a secret request header at Sanity. See [Sanity webhook revalidation](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs).
6. Rebuild after setting public identifiers. Check both public and editorial flows on a protected staging deployment before enabling the integration in production.

```groq
{
  "_id": coalesce(after()._id, before()._id),
  "_type": coalesce(after()._type, before()._type)
}
```

## Editorial workflow

Create or edit a draft in Studio. In Presentation, open the service from the preview directory. Studio's short-lived URL secret is verified by the official draft-mode handler. The signed-in preview session reads drafts only under `/preview` using uncached fetches. Exit preview using the form on that page. Public routes always request the published perspective, including for browsers that have a preview cookie. The preview is same-origin embeddable, private and noindex. See [Sanity's Next.js preview integration](https://www.sanity.io/docs/nextjs/visual-editing-with-next-js-app-router).

A publisher reviews and publishes the draft. A valid signed publish or unpublish notification expires the published data tag and refreshes affected routes, including listings, dynamic detail paths, home and the sitemap path reserved for M11. Public reads also have a four-minute revalidation interval. Unknown, unsupported or unpublished service slugs return 404. Required field errors in published content are surfaced through the safe error boundary.

## Check changes

Run `pnpm cms:types` after changing schemas or GROQ queries. The CLI extracts the schema to `.sanity/schema.json` and regenerates `src/sanity/types.ts`. For an offline schema check, set the two public environment variables to the CI fixture values for this command only. Clear them before building the disconnected website. CI regenerates and compares the output.

Local tests cover public versus draft clients, the approved baseline, empty and missing content, read failures, webhook signature checks, ignored legal and draft events, and the disabled preview routes. On staging, verify Studio access for the assigned roles, resolve validation errors, edit a service, preview it while signed in and compare it with a signed-out page. Publish, change and unpublish the test service, checking its directory, detail URL and navigation within five minutes. Restore the staging record after verification. Keep effective legal dates and public legal text pending throughout.

## Publishing a case study

Create a category, then a project with a unique slug, client or concept classification, approved brief and delivery summary. Add a gallery with alt text for meaningful images. The first image is the cover. Link relevant services, add the official project URL if available, and enter an outcome only when substantiated. Open the project’s Presentation location to inspect the draft.

The disconnected directory links to Third Space, BlackCarbon Strive LLP, Tushar Patel and BuildWithKrishika. The owner identified all four as client projects. Their public pages establish the displayed names and subject matter. Briefs, delivery scope and approved project images are pending. These links are outside the CMS baseline export. Prepare approved projects in staging before switching the public site to a connected dataset. An empty connected collection displays its empty state.

To verify publication, publish an approved staging record, follow its directory link, change its category, then unpublish it. Within five minutes, check the homepage, both category pages and the project URL. A removed project must return HTTP 404. Confirm a signed-out visitor cannot open its preview URL.

## Publishing an article

Create or select the author and category, then create a post. Enter the title, unique slug, excerpt, publication date, cover and Portable Text body. Describe meaningful images with alt text. Use headings for article sections, and add descriptive links where they help a reader act. Supply approved copy and a confirmed byline before publishing.

Open the post’s Presentation location to review the draft. A signed-in editor with a draft session can read a complete future-dated article there. Public routes use the published perspective and the publication clock. The listing orders ties by document ID. The homepage and related links use the same public filters. Publish, edit, change the category, then unpublish an approved test post in protected staging. Verify the article URL, both categories, search, pagination and homepage update within five minutes. A removed article returns HTTP 404.

The first proposed article is a local owner-review draft. It has no public URL, byline or publication date. The public blog can launch with its empty state until the owner approves an article and a dataset is connected.
