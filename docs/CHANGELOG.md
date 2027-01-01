# Implementation history

## 2027-01-01 · Public page motion and responsive layouts

- Added distinct WebP illustrations for the About studio section, Services overview and Contact hero. Get a Quote and Privacy retain their existing images.
- Linked the five inner disks in the homepage exploded view to the published services. The two end caps stay decorative. Links use the poster projection when motion or WebGL is unavailable.
- Replaced the five images under `public/services` with original 1536 × 1024 WebP illustrations. Service cards and detail pages use higher quality responsive image variants.
- Extended the homepage lighting and scroll effects to service pages, the studio story, portfolio, blog and inquiry pages. Kept the owner's section designs and glass footer. Home and Services now share one principles component.
- Added coverage for inner-page scroll motion, live reduced-motion preferences, keyboard navigation and card and footer sizing at six widths.

## 2026-12-20 · Website customization

- Refined the hero, service cards, navigation and portfolio preview using the existing artwork and the visual direction of the original BeyondBravion site.
- Added native cross-document transitions, staggered reveals and pointer and scroll effects. Fixed mobile menu clipping at 200% text size and tested card interaction after arrival, reduced motion and category-specific project covers.
- Local verification passed lint, formatting, strict type checks, both builds, 80 unit tests, 142 preview browser tests and 24 production-mode fixture tests. Two Redis tests require Linux and the enlarged default font check runs only on Chromium. The dependency audit found no known vulnerabilities. The build scan checked 397 public artifacts against 11 synthetic server values.

## 2026-12-15 · M14 release preparation

- Added Vercel production configuration checks, a preview build rehearsal and read-only launch tests for the canonical domain.
- Passed 80 local unit tests, 136 preview browser checks and 24 production-mode browser checks. The release check correctly blocked incomplete production settings.
- Recorded the [deployment and handover steps](LAUNCH.md). Hosting, legal and provider acceptance remain open.

## 2026-12-13 · M13 release QA

- Restricted form and frame destinations on public documents and verified the response headers on public, private and missing pages.
- Added synthetic server-value checks to the production build, privacy-preserving inquiry failure signals, and accessibility assertions for contact errors and receipts.
- Added the [release evidence matrix and operations rehearsals](RELEASE_QA.md). Hosted acceptance awaits protected staging.

## 2026-12-11 · M12 responsive, motion and performance refinement

- Tuned the shared hero artwork and tablet layout, reduced pointer animation work and fixed navigation reflow at enlarged text sizes.
- Added five-width browser coverage, a 200% text-size regression check and a repeatable mobile Lighthouse budget check for CI. Documented all eight local route medians in the [performance report](PERFORMANCE.md).

## 2026-12-11 · M11 search and analytics implementation

- Added canonical metadata, social images, structured data, robots rules and a published-content sitemap for the approved production domain.
- Added consent-gated GA4 events and acceptance-only inquiry measurement. Created a production-mode crawl and cross-browser consent suite.
- Patched three CSS parser advisories in the Sanity CLI dependency tree and verified the Studio build. Local verification passed 71 unit tests, 120 preview browser checks and 12 production-mode browser checks.

## 2026-12-06 · M10 contact and quote implementation

- Replaced the contact and quote previews with accessible forms, service preselection, review and retry states.
- Added validated inquiry endpoints, Cloudflare Turnstile verification, shared Upstash throttling and idempotent Resend delivery.
- Added browser, provider and Redis concurrency checks. Verified 65 local unit tests, 117 browser checks and a production build. Updated minimatch to its patched version and verified a clean dependency audit. Live receipt verification awaits the staging integrations.

## 2026-12-02 · M09 blog implementation

- Added the blog, paginated archive search, article reading layout and homepage latest articles. Introduced an original journal illustration and reduced-motion support.
- Integrated published Sanity posts, private Studio preview and article cache invalidation. Prepared the first editorial draft for owner review.
- Verified the production build, 52 unit tests and 102 browser checks. The dependency audit reported no known vulnerabilities.

## 2026-12-02 · M08 portfolio implementation

- Added category filters, homepage selected work, branded header artwork and animated project cards.
- Added public and private-preview case-study templates, typed queries, scoped image delivery and category cache invalidation.
- Linked four owner-confirmed client websites. Full case-study content awaits approved briefs, delivery details and imagery.

- Verified the production build, 44 unit tests and 93 browser checks. The dependency audit reported no known vulnerabilities.

## 2026-12-02 · M07 under review

- Embedded Sanity Studio and added the SDD content schemas, generated query types and a local baseline export.
- Connected published service and settings content to the public website. Added isolated service preview, signed cache invalidation and offline publishing tests.
- Preserved pending legal pages. Documented required Sanity provisioning and the live acceptance checks.

## 2026-12-02 · M06 implementation

- Added prerendered About, Privacy Policy and Terms and Conditions pages, original amethyst-and-gold illustrations and descriptive metadata.
- Reused the editorial hero and reduced-motion behavior across company, legal and service routes. Legal reading text stays still.
- Added publication states for legal documents, fixtures for approved editions, and three-browser coverage for navigation, responsive layouts, accessibility, reduced motion and script-free reading.

## 2026-12-02 · M05 services

- Replaced the six service placeholders with a prerendered directory and five detail pages. Added contextual quote links, breadcrumbs, related services and unique page metadata.
- Added five original, optimized illustrations and shared the homepage motion component across the service routes.
- Added browser coverage for service discovery, quote context, responsive layouts, keyboard FAQs, motion preferences, JavaScript-disabled browsing and full-page axe scans.

## 2026-12-02 · M04 homepage

- Replaced the development landing page with the static agency homepage. Added original editorial artwork, linked service descriptions, a studio introduction, project process, FAQs and quote entry points.
- Added finite hero and scroll entrances, pointer-responsive artwork and accessible interaction states. Preserved the M02 typography review at an unlisted route.
- Added browser checks for homepage navigation, responsive layout, reduced motion, keyboard FAQ use and operation without JavaScript.

## 2026-12-02 · M03 under review

- Integrated the accepted M02 branch with main and added shared responsive navigation, footer, skip navigation and branded 404 recovery.
- Added static preview destinations, navigation regression tests and documented replacement points for later milestones.

## 2026-12-01 · M02 under review

- Added brand and semantic tokens, the eight SDD primitives and an editable type specimen on the temporary development page.
- Added contrast, keyboard, focus, reduced-motion and mobile reflow checks. Extended PR verification to support milestone branches stacked for review.

## 2026-12-01 · M01 under review

- Initialized Next.js 16 App Router, React 19, strict TypeScript, Tailwind 4 and shadcn/ui configuration. Added the server-rendered temporary page, the original logo and locally hosted brand fonts.
- Added the environment contract, repository boundaries, PR verification workflow, unit and browser tests, dependency audit and secret scanning.
- Transcribed both supplied specifications and recorded the roadmap, decisions and environment setup. See [project status](PROJECT_STATUS.md) for verification results and remaining acceptance checks.
