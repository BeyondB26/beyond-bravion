# Project status

## 2027-01-01 · Public page motion and responsive layouts

- The current working tree on `codex/immersive-studio-hero` includes the owner's page updates. No deployment or legal publication was made.
- The preview build, lint, formatting and strict type checks passed. Unit tests reported 81 passes and two skips. Chromium and WebKit reported 107 passes and one skip for the Chromium-only default font check. Firefox stopped at startup with a Windows registry error before loading the site.
- After replacing the About, Services and Contact images, both Chromium and WebKit confirmed that the new assets decode on the intended pages. The focused browser run had 61 passes and one skip. The build, type checks, formatting, lint on the changed files and 81 unit tests passed with two unit tests skipped.
- Review is still pending. The browser run used automated assertions without screenshots, video or traces.

## 2026-12-20 · Website customization

- Design review is pending on `feat/website-customization`. The branch includes the owner's earlier self-hosting changes. The M14 notes below describe the previous deployment plan. No production change was made.
- The homepage keeps the supplied founder portrait, logo, sticker and expertise card. Public pages share navigation, staged entrances and image reveals. Portfolio categories display the first available project cover. Browsers without cross-document view transitions use normal navigation. Reduced motion disables movement.
- Local verification passed lint, formatting, strict type checks, both builds, 80 unit tests, 142 preview browser tests and 24 production-mode fixture tests. Two Redis tests require Linux and the enlarged default font check runs only on Chromium. The dependency audit found no known vulnerabilities. The build scan checked 397 public artifacts against 11 synthetic server values.
- The Third Space source image already trims the small wordmark at the upper left. Replace it if a full-width capture becomes available. Approved legal text and effective dates, live provider verification and launch approval remain pending.

**2026-12-15 · M14 release preparation in progress.** PR #13 merged. Production is on hold.

## M14 implementation and acceptance

- Vercel reports the Beyond Bravion team on Hobby. The owner confirmed Pro is unavailable. The repository has no linked Vercel project. Vercel reports both beyondbravion.com and www.beyondbravion.com as misconfigured.
- Added a production configuration check and read-only smoke tests. The disconnected rehearsal blocked production as expected with pending legal editions, missing origin settings, Sanity and inquiry configuration. The preview path passed.
- Local checks passed the frozen install, lint, strict types, both Next.js builds, 80 unit tests, 136 preview checks and 24 production-mode checks. The two Redis tests run on Linux. The default-font regression runs on Chromium only. All 390 public artifacts passed the synthetic credential scan. The dependency audit found no known vulnerabilities. The production domain smoke tests were rehearsed on loopback.
- Protected hosting, DNS and TLS, approved copy and dated legal documents, live Sanity publication, real form receipt, consent and measurement approval, accessibility review, alerts, backup and rollback rehearsals remain open. Search Console submission and the release tag follow verified launch. See the [launch and handover guide](LAUNCH.md).

## M13 implementation and acceptance

- Added release checks for server-only values in public build artifacts, actual HTTP headers, inquiry failure diagnostics, and accessible form errors and confirmations.
- Local verification passed 76 unit tests, 136 preview browser checks and 15 production-mode checks. Two Redis tests require the isolated Linux socket and two Chromium-only font checks skip on the other browser engines. Both builds, frozen install, lint, formatting and typecheck passed. The dependency audit found no known vulnerabilities. The production scan checked 390 public files against 11 synthetic server-only values and found no matches.
- The [release QA matrix](RELEASE_QA.md) maps T-01 through T-06 to evidence and gives the operator steps for notifications, application rollback and a Sanity restore.
- The owner reconfirmed that protected staging is unavailable. Live CMS roles and publication, inbox and alert receipt, HTTPS, rollback and restore rehearsals remain open. Manual assistive-technology and device review, approved legal copy and effective dates, and post-launch field measurements also remain open.

## M12 implementation and acceptance

- Refined tablet hero composition, responsive image selection, pointer and reduced-motion handling, and navigation at 200% default text size.
- All eight local production routes met the mobile Lighthouse targets across three runs each. Median performance was 98–100, with zero median layout shift on every route. See the [measurement conditions, results and reproduction steps](PERFORMANCE.md).
- Playwright passed 136 preview checks across three engines and all 12 production SEO and analytics checks. The browser-default text-size check uses Chromium’s DevTools protocol and skips the other two engines. Local unit verification passed 71 tests. Linux CI exercises the two Redis socket cases. Both Next.js builds passed. The dependency audit found no known vulnerabilities.
- A protected Vercel preview, manual screen-reader and device review, and post-launch field data are pending. The legal pages still await approved text and effective dates.

## M11 implementation and acceptance

- Marketing routes have canonical links, social cards and structured data. The sitemap uses published, indexable routes on the approved origin. Previews, pending legal editions, search results and private routes are excluded.
- GA4 enablement requires an approved opt-in policy and a measurement ID. Tests cover grant, decline, withdrawal, sanitized page views and provider-accepted conversions. Live analytics, Search Console verification and sitemap submission await account configuration and launch.
- The production-mode fixture crawl reached 14 unique canonical URLs and checked metadata, crawlable links, schema, exclusions, 404 responses and the permanent www redirect. Twelve production-mode browser checks passed across Chromium, Firefox and WebKit.
- The frozen install, full dependency audit, lint, formatting, strict TypeScript, Sanity type generation, Studio build and Next.js build passed. The local suite passed 71 unit tests and 120 preview browser checks. Linux CI runs the two additional Redis socket tests.
- Live CMS publication and M10 test-inbox delivery still require staging. The M06 legal documents await approved copy and dates. See the [search and measurement guide](SEO_ANALYTICS.md).

## M10 implementation and acceptance

- Contact and Get a Quote use static pages with client-side form islands. Quotes preserve selections and contact details between five steps. Both workflows share limits, validation, verification and idempotent email delivery.
- The owner approved Upstash Redis REST, “Not decided” for budget and “Flexible” for timeline. The test inbox, verified Resend sender, Turnstile widget and staging store have yet to be configured.
- Local unit verification passed 65 tests. Two Redis concurrency tests require a Unix socket and run in Linux CI. All 117 Playwright checks passed in Chromium, Firefox and WebKit, including axe checks on both new pages at 375 CSS pixels and reflow checks at five widths. Browser tests simulate external services. Lint, formatting, strict TypeScript and the production build passed. Next.js generated 23 pages. The full dependency audit reported zero known vulnerabilities after updating the minimatch pin.
- Acceptance requires inbox receipt for both forms on a protected preview, confirmation of the live sender and recipient, and owner review. Privacy Policy and Terms copy and effective dates remain pending. See the [inquiry guide](INQUIRIES.md).

## M09 implementation and acceptance

- The blog directory supports published articles, search, topics, pagination and an informative empty state. Articles include a byline, UTC date, cover, rich text, related links and a quote CTA. The homepage displays recent published articles.
- The owner requested an original article for review. The proposed website-brief article is held outside the public site, pending copy, author and publication approval.
- Live Studio preview, publication and cache refresh await a Sanity staging dataset and protected hosted preview. M06 legal text and effective dates remain pending.

### M09 verification

Local verification passed the frozen install with strict peer dependencies, dependency audit, lint, strict TypeScript and production build. The build generated 23 pages. Sanity TypeGen regenerated eight queries. All 52 unit tests and 102 Playwright checks passed across the unit suite and Chromium, Firefox and WebKit. Query fixtures exercise publication timing, draft exclusion, search, stable pagination and related content. The public blog and private article proof passed the configured axe checks at 375 and 1440 CSS pixels. Live publication is pending a connected staging environment.

## M08 implementation and acceptance

- Four owner-confirmed client websites appear in the disconnected portfolio. Business and personal website filters have shareable URLs. The homepage features two entries.
- Published Sanity case studies include classification, brief, delivery details, accessible media, optional approved outcomes, service links and a quote CTA. Studio can open a private project preview.
- Acceptance awaits approved briefs, delivery descriptions and project imagery, a provisioned staging dataset, a protected preview and a live publish/unpublish check. The legal pages still await owner-approved text and effective dates.

### M08 verification

The frozen install with strict peer dependencies, dependency audit, formatting, lint, strict TypeScript and production build passed. Next.js generated 22 pages, including the portfolio and both categories. All 44 unit tests passed. Sanity TypeGen regenerated five query types against the offline schema. All four supplied client URLs returned HTTP 200. Desktop and mobile screenshots were reviewed. All 93 Playwright tests passed in Chromium, Firefox and WebKit. The suite exercises project links, filters, script-free navigation, draft isolation and axe checks on the directory and a populated case-study fixture. Publishing against a live dataset and reviewing the protected deployment remain open.

## M07 implementation and acceptance

- The embedded Studio includes the SDD content schemas, service validation, a singleton settings editor and a separate preview workspace. Services, homepage FAQs, navigation and published contact details use server-side reads. The approved local baseline is available without a project.
- Public queries always use the published perspective. Draft reads are uncached and require the Studio-authorized preview session. A signed publish/unpublish webhook expires the published cache and refreshes the affected routes. Project and blog UI remain scheduled for M08 and M09.
- Privacy Policy and Terms continue to render publication notices. CMS legal drafts cannot replace the owner-approved M06 edition records.
- The owner confirmed there is no Sanity project or staging dataset yet. Live Studio sign-in, role restrictions, protected preview, actual publication/unpublication and refresh within five minutes await provisioning. Follow the [Sanity guide](SANITY.md) for the exact live checks.

### M07 verification

The frozen install and strict peer dependency check, full dependency audit, formatting, ESLint, TypeScript, Next.js production build and separate Studio build passed locally. Sanity TypeGen compiled the schema and three GROQ projections with offline identifiers. All 39 unit tests and 81 Playwright tests passed across the unit suite and Chromium, Firefox and WebKit projects. The local baseline export produced 25 documents and no legal editions. Query tests resolved service and FAQ references from that export. Webhook tests used genuine signatures over fixture payloads. Live role enforcement and end-to-end publication timing are unverified without an account and dataset.

## M06 implementation and owner decisions

- About uses approved studio and process language. The page includes the brand tagline and routes to services and quote. Team profiles, client logos and testimonials await verified material and permission.
- The legal routes have dedicated titles, original artwork and publication notices. Approved editions render sectioned body copy, an effective date and supplied revision history. The owner confirmed that final policies, dates and formal mission, vision and values are unavailable. M06 content acceptance remains open.
- Proposed company wording for owner review only:
  - **Mission.** Give businesses a recognizable visual identity and build websites that make it easy for visitors to take their next step.
  - **Vision.** A business should feel like the same brand wherever someone encounters it, from a printed card to a mobile screen.
  - **Values.** Clarity in the brief, consistency across formats and care in how the finished work performs on real screens.
- D-05 awaits the approved Privacy Policy, Terms and Conditions and an effective date for each. The drafts above and legal test fixtures are outside the public pages.

### M06 verification

The frozen install, dependency audit, formatting, lint, strict TypeScript, 26 unit tests and static production build passed locally. All 78 Playwright tests passed across Chromium, Firefox and WebKit. Each browser checked the three new routes at five design widths and reported zero axe violations in the 320 px scans. Verified footer and related navigation, single metadata titles and descriptions, pending publication, motion preferences and script-free use. Visually checked the three pages at 375 and 1440 px. Unit tests exercise approved paragraphs, effective dates and revision history with test-only content.

## M05 implementation and review

The service directory links all five approved offerings. Each statically generated page has an individual hero illustration, overview, deliverables, process, FAQs, metadata, breadcrumbs, related service and quote links carrying its public slug. The shared editorial motion respects reduced motion. The content and navigation work without JavaScript. CMS publishing belongs to M07 and quote form preselection and validation to M10.

The local frozen install, dependency audit, ESLint, Prettier, strict TypeScript, 24 unit tests and production build passed. The build prerendered all six service routes. All 60 Playwright tests passed across Chromium, Firefox and WebKit. Each engine checked the six pages at 320, 375, 768, 1024 and 1440 CSS pixels and reported zero axe violations in the 320 px full-page scans. Verified single service titles and descriptions after navigation, contextual quote URLs, keyboard FAQs, script-free browsing, reduced motion and unknown-slug HTTP 404. Visually reviewed all six heroes at 375 and 1440 px.

The five service write-ups and illustrations await owner review. The existing protected-preview and manual screen-reader checks remain open.

## M04 implementation and review

- The homepage renders the agency proposition, all five service paths, the studio approach and its benefits, technology context, process, four project FAQs and quote links. Form delivery remains scheduled for M10.
- New WebP editorial artwork supports the purple and gold identity. The homepage uses short entrances and interactive motion, stays readable without JavaScript and honors reduced motion. The original logo is unchanged.
- Project and insight features await published material. Client logos, testimonials and industry-specific claims await owner-verified content. Homepage copy and the visual direction are submitted for review.

### M04 verification

The frozen install, dependency audit, ESLint, formatting, strict TypeScript, 24 unit tests and static production build passed locally. All 33 Playwright tests passed across Chromium, Firefox and WebKit. The tests verify navigation, keyboard interaction, reflow and no-JavaScript behavior. Each engine completed full-page axe scans with zero reported violations at 375 px with answers collapsed and at 1280 px with all answers expanded. Desktop and mobile renders were visually inspected at 1440 and 375 CSS pixels, including a live switch to reduced motion.

## M03 implementation and evidence

- The marketing layout and 404 share the header, skip link, main landmark and footer. The header exposes six primary destinations, a five-service disclosure and a persistent quote link. Footer links include services, contact and legal destinations. Verified mailbox, social and WhatsApp details are pending owner input.
- Thirteen allowlisted, noindex development routes resolve the links until the scheduled page milestones replace those placeholders. Unknown service, blog, portfolio and top-level paths return HTTP 404 with home and contact recovery links. No redirect mappings have been supplied.
- Node 24 and pinned pnpm passed the frozen install, dependency audit, lint, formatting, strict TypeScript and production build. The suite includes 24 unit cases and 24 browser cases across Chromium, Firefox and WebKit. Navigation checks cover status codes, skip navigation, active links, keyboard dismissal, mobile menus, resizing and axe. The native mobile service menu also worked with JavaScript disabled in Chromium.
- Inspected desktop and mobile open menus at 1440 and 320 CSS pixels. The Vercel preview access check and broader manual screen-reader review remain open.

## M02 implementation and evidence

- All eight SDD primitives, a responsive 1280px container, semantic color roles, font scales and keyboard focus states are implemented. See the [design system](DESIGN_SYSTEM.md) for component usage and contrast ratios.
- Frozen install, full dependency audit, lint, formatting, strict TypeScript and static production build passed. The unit suite covers 24 cases, including 12 color-pair regressions. The production Playwright suite covers 15 cases across Chromium, Firefox and WebKit, including default and edited states, disclosure, reduced motion and reflow. Axe reported zero violations in the tested states.
- The owner accepted the M02 implementation. Additional logo variants require owner input. Manual screen-reader review remains open. The protected Vercel preview is still an M01 acceptance item.

## M01 record

## Delivered

The feature branch includes the static development page and official logo, pinned runtime and dependency tree, strict TypeScript, Tailwind 4 and shadcn/ui initialization, feature boundaries, environment template, quality tooling, GitHub Actions, Vercel build configuration and project records. The SRS and SDD Markdown copies were compared in source order with all 502 body table cells. The original PNG and repository asset have matching SHA-256 digests.

## Verification evidence

| Check                   | Result                                                                                                                                                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clean install           | Fresh Windows clone, Node 24.22.3, pnpm 10.34.9. Frozen lockfile and strict peer dependency checks passed.                                                                                                                        |
| Static checks           | ESLint with zero warnings, Prettier and strict TypeScript passed.                                                                                                                                                                 |
| Unit tests              | 12 passed, including optional and invalid canonical origins.                                                                                                                                                                      |
| Production build        | Next.js 16.4.6 compiled and passed type checks. Both `/` and the framework fallback were prerendered. A second build passed in the fresh clone.                                                                                   |
| Browser baseline        | 9 passed across Chromium, Firefox and WebKit against the production server. Five reflow widths per engine: 320, 375, 768, 1024 and 1440 CSS px.                                                                                   |
| Automated accessibility | The preview had zero axe violations for the configured WCAG A/AA tags in all three engines. Broader manual conformance review belongs to the design and QA milestones.                                                            |
| Dependencies            | Full pnpm audit found no known vulnerabilities. ESLint 9.39.5 is deprecated upstream. Its major remains necessary for the Next.js preset's import, JSX accessibility and React plugin peers. Recheck the preset before upgrading. |
| Secrets                 | Gitleaks 8.30.1 found no leaks in the implementation history. Real environment files and Vercel state are ignored. CI scans repository history with redacted findings.                                                            |
| Hosted CI               | Review the check attached to the feature branch pull request for the result on the reviewed commit.                                                                                                                               |
| Protected preview       | Blocked. This checkout has no linked Vercel project or available authenticated Vercel session. Build configuration is committed.                                                                                                  |

## Pending acceptance

1. Link the approved Vercel Pro project and protect preview deployments with Vercel Authentication. Verify denial or a login challenge in a signed-out session and successful access for the reviewer. Record the URL and evidence.
2. Review the M14 pull request and its hosted checks. The owner retains merge approval.

## Outstanding owner decisions

The source decision register (SRS section 10) remains open. The owner approved beyondbravion.com under D-01. DNS, hosting budget, business mailbox and sender remain open. D-02 covers audience, service area, language and copy. D-03 covers accessible brand tokens, type and logo variants. D-04 covers verified portfolio, testimonials, team and optional links. D-05 covers legal text, data retention, consent and inquiry policy. D-06 covers CMS roles, monitoring, rate-limiter provider, backup schedule and operational owner. D-07 covers budget ranges, quality thresholds, browser coverage and acceptance exceptions.
