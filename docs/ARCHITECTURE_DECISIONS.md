# Architecture decisions

The first four records preserve SDD section 01. Changes affecting requirements or architecture require owner review.

| Record | Decision                                      | Consequence                                                                                    |
| ------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ADR-01 | Use a modular Next.js App Router application. | Public pages can be prerendered. Route Handlers and server-only services share the deployment. |
| ADR-02 | Use Sanity for editorial content.             | M07 owns schemas, publishing, protected preview and revalidation.                              |
| ADR-03 | Deliver release 1 leads by email.             | The authorized mailbox holds lead records. Customer persistence and Supabase are deferred.     |
| ADR-04 | Use Route Handlers for inquiry transport.     | M10 shares validated server-only services. Internal workflows may use Server Actions.          |

## M01 implementation choices

- Use `next/font/local` with the locked Fontsource variable-font packages for Space Grotesk and Inter. Builds use the installed Latin font files without a network request to a font CDN.
- Initialize shadcn/ui manually with TypeScript aliases, the class merging utility and Tailwind 4 theme mappings. Reserve reusable component implementation for M02.
- Prerender the temporary marketing route without external services. Keep it noindex. Add Sanity, Resend, Turnstile, durable rate limiting and analytics at their designated milestones.
- Declare the exact Node patch in `.nvmrc`, the Node major in `engines` and exact pnpm in `packageManager`. CI enforces the lockfile and strict peer compatibility. Use Next.js's ESLint presets and track upstream peer support before upgrading ESLint.
- Use Vercel project-level access control for preview authentication. Repository build settings and robots metadata serve separate purposes.

## M05 implementation choices

- Generate the five slug routes from a typed catalog keyed to the public service paths. Navigation imports only the short labels and paths. M07 can replace the server-side content source behind the detail template.
- Use standard document navigation to the service directory and details. On the pinned stack, WebKit retained the previous title and description after client-side transitions. Loading each prerendered document preserves its unique head and also works with scripts disabled.

## M07 implementation choices

- Keep public reads on the published perspective and use an isolated, uncached `/preview` tree for drafts. Use Sanity-managed short-lived preview URL secrets. Only same-origin preview paths can be framed by Studio.
- Use the local service catalog only when disconnected. A connected dataset is authoritative, including when a document is unpublished. Use explicit published cache tags, signed webhook invalidation and four-minute revalidation.
- Keep the original brand identity and pending legal documents under the existing owner-approval process. The public legal renderer has no CMS body query.
- Pin patched transitive releases for the Sanity CLI dependency tree. Recheck the overrides when upgrading the CLI. CI reproduces the dependency audit and regenerates query types.

## M08 · Portfolio publication and category filters

The directory and category routes use static generation and four-minute revalidation. Ordinary links keep filters shareable and usable with JavaScript disabled. The listing requests summaries and one cover reference. Details use a separate parameterized read. Image optimization accepts the configured Sanity dataset’s image path. Project and category events refresh detail and filter pages.

Four owner-confirmed external links supply the disconnected directory. A configured dataset controls the directory and its routes, including empty results and unpublication.

## M09 · Static blog and paginated search

The blog landing page and article pages use static rendering and four-minute revalidation. A separate GET results route combines a literal title/excerpt search, category and page number. The query fetches six summaries plus one lookahead row. Editor-approved bylines and UTC publication dates are displayed consistently. The homepage uses the same published query. Sanity supplies Portable Text rendering, and project and article media share the dataset-scoped image resolver. Private draft rendering stays behind the existing preview session.

## M10 · Inquiry delivery and retries

The owner approved Upstash Redis REST for durable throttling and the quote choices “Not decided” and “Flexible”. Both static pages use a client form and share validation with their Next.js Route Handlers. A runtime configuration endpoint exposes the Turnstile site key only when delivery is configured. Preview and local deployments require a separate test recipient.

Atomic Redis scripts share the submission limit across both routes and reserve a short delivery lease. A stable Resend idempotency key handles uncertain outcomes. The application stores keyed digests and opaque identifiers in Redis. The agency mailbox receives the formatted inquiry and the same reference shown on acceptance. See [inquiry operations](INQUIRIES.md).

## M11 · Canonical URLs and consent-controlled analytics

Use https://beyondbravion.com for canonical metadata in every environment. Only the production deployment advertises indexable routes. The sitemap, page metadata, social cards and structured data use the same published page descriptions and index policy.

Configure analytics only after owner approval. A first-party preference control loads the Google tag after opt-in in a dedicated document with a blank body. Only controlled event names, route families and inquiry type reach the tag. The document is removed on withdrawal. Accepted inquiry references are retained locally for deduplication. The application uses no analytics credentials or tag on ordinary local and preview builds.

## M12 · Responsive artwork and motion

The homepage and editorial hero share one responsive image component. Its preload and width hints follow the stacked, two-column and capped desktop layouts. Standard links to the quote page avoid fetching the form while a visitor is still reading another page.

The decorative artwork follows fine pointers at most once per animation frame. Reduced motion, pointer cancellation and document visibility changes clear pending work. The server-rendered heading, artwork and actions stay available throughout. The Lighthouse runner uses the lockfile's development-only Lighthouse release and Playwright's Chromium to repeat mobile audits against a production build.

## M13 · Browser policy and inquiry diagnostics

Public documents restrict native form submissions to the same origin. They permit same-origin frames for the consent-controlled analytics document and Cloudflare's challenge origin for verification. Studio, private preview and the analytics document retain their dedicated framing policies. The production fixture checks the headers returned by the built application. [CSP form destinations](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/form-action) · [Turnstile frame requirements](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)

Inquiry configuration, throttle-store, verification and delivery failures emit error-level events with the stage, form kind, request ID and outcome. A concurrent reservation takes the informational path. The API preserves its existing public response shape. The [QA guide](RELEASE_QA.md) describes configuring alerts and demonstrating operator receipt on staging.

## M14 · Production build checks and verification

The Vercel build command runs a Node 24 configuration check before the Next.js build. It reads the same Sanity settings, inquiry configuration and legal editions as the application. A preview can build without connected providers. The production check reports missing settings by purpose and omits credential values.

A standalone Playwright configuration targets the approved domain for read-only smoke tests. The production-mode CI suite exercises the same checks against loopback with disconnected services, local host routing and the current legal publication records. Real inbox receipt, operator sign-off and Search Console submission are tracked separately in the [launch guide](LAUNCH.md).
