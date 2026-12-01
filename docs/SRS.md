SOFTWARE ENGINEERING  /  PRODUCT SPECIFICATION

![BeyondBravion logo](../public/brand/logo_white_bg.png)

# Software Requirements Specification

BeyondBravion | Official digital agency website

Elevating Brands, Empowering Business

| Document control | Value |
| --- | --- |
| Document ID | SRS-BB-001 |
| Version / date | 1.0 proposed baseline / 30 November 2026 |
| Status | Technology stack approved; detailed requirements pending owner sign-off |
| Product owner | BeyondBravion |
| Release scope | Public marketing website, content management and inquiry capture |
| Audience | Product owner, designer, developers, QA and content editors |

### Document map

01 Scope & stakeholders  •  02 Sitemap  •  03 Public website requirements  •  04 Lead workflows  •  05 CMS & content  •  06 Architecture & integrations  •  07 SEO & analytics  •  08 Quality & security  •  09 Testing & release  •  10 Decisions & roadmap

Requirement IDs are stable across revisions. “Shall” denotes a launch requirement unless marked otherwise.

SECTION 01

## Scope & stakeholders

Purpose: establish a testable baseline for designing, developing and accepting the official BeyondBravion website.

### Business objectives

Establish a credible online presence; communicate the five core services; attract qualified inquiries; showcase real capabilities; support organic discovery and enable independently managed content. The website is a flagship demonstration of agency quality, not a guarantee of search rankings or sales.

### Launch boundaries

| In scope (release 1) | Deferred / out of scope |
| --- | --- |
| Public multi-page website; five service detail pages; responsive navigation | Paid advertising and social media management service pages until officially offered |
| Portfolio, case studies, blog, FAQs and legal pages | Public pricing, industry pages, automated estimates and website audit tool (phase 2) |
| Contact and quote forms; email delivery; anti-spam | Client accounts, CRM, payments, invoices, AI assistant, careers (future) |
| Sanity content management, metadata, sitemap, analytics and deployment | Separate Express backend, custom CMS or customer database at launch |

### Actors and permissions

| Actor | Needs and permissions |
| --- | --- |
| Visitor / prospect | Browse public content, compare services, read work and articles, submit an inquiry. No login required. |
| Content editor | Authenticated Sanity access; create/edit draft content and preview it. Publish only if permitted. |
| Agency owner / publisher | Approve content, publish/unpublish, maintain verified business details and receive inquiries. |
| Developer / operator | Manage code, environment secrets, deployment, access controls, backups and monitoring. No routine access to lead content unless authorized. |

### Success measures

Track successful inquiry submissions, organic impressions/clicks, service-page engagement and Core Web Vitals. Set business KPI baselines after launch; no fabricated traffic or conversion targets. English is the proposed launch language; localization is deferred.

SECTION 02

## Information architecture

Primary navigation: Home, Services, Portfolio, About, Blog, Contact; persistent Get a Quote CTA. Footer contains service links, verified contact details and legal pages.

| Route | Content / intent |
| --- | --- |
| / | Hero, five services, benefits, process, selected work, FAQs, insights, final CTA. |
| /about | Mission, vision, brand values, approach, team only if verified. |
| /services | Overview of all core services and links to details. |
| /services/web-development | Business, landing, portfolio, e-commerce and custom websites; responsive design. |
| /services/branding | Logo, brand identity, palettes, typography and branded materials. |
| /services/social-media-design | Posts, campaigns, event graphics, carousels and templates. |
| /services/seo | On-page and technical SEO, audits, speed and optimization. |
| /services/website-maintenance | Updates, fixes, performance, content and security assistance. |
| /portfolio; /portfolio/[slug] | Project listing and case studies with context, work, outcome and CTA. |
| /blog; /blog/[slug] | Article listing and article detail; author/date, related content and CTA. |
| /contact; /get-a-quote | General inquiries; project-specific brief with budget and timeline. |
| /privacy-policy; /terms-and-conditions | Owner-approved privacy and terms; effective dates. |
| /404 (framework not-found) | Helpful error page, navigation and contact link; HTTP 404. |

### Deferred routes

/pricing, /industries, /industries/[slug], /free-website-audit (phase 2); /careers and /portal (future). Do not publish placeholders or empty indexable pages.

SECTION 03

## Functional requirements: public UI

Priority: all FR requirements in sections 03–05 are launch requirements unless explicitly deferred. Acceptance checks are minimum evidence, not an exhaustive test suite.

| ID | Requirement (shall) | Acceptance evidence |
| --- | --- | --- |
| FR-01 | Render approved BeyondBravion identity, tagline and consistent design tokens across pages. | Header/footer and brand content match owner-approved assets. |
| FR-02 | Provide responsive navigation, service submenu and prominent quote CTA; mobile menu supports keyboard and dismissal. | All links work on desktop/mobile; focus and menu states tested. |
| FR-03 | Homepage presents the core value proposition, services, approach, available work/insights, FAQs and CTA. | All applicable sections present; unavailable trust claims hidden. |
| FR-04 | Service overview links to all five dedicated detail pages. Each includes overview, deliverables, process, FAQs and relevant CTA. | Five unique URLs return 200; CTA carries service context where applicable. |
| FR-05 | About page shows approved mission, vision, values and company approach. | Copy reviewed against brand description; no invented staff or claims. |
| FR-06 | Portfolio lists published projects; detail pages contain project type, brief, solution, media and substantiated outcome when available. | Published items link correctly; concepts clearly labeled; no fake metrics. |
| FR-07 | Blog lists published articles with pagination when needed; detail includes title, author, date, content and related links. | Drafts excluded; links and pagination work; empty state informative. |
| FR-08 | Display genuine testimonials/client logos only with permission; suppress sections without approved content. | No unverified claims, broken images or empty trust widgets. |
| FR-09 | Provide accessible FAQ accordions and footer links to legal and contact pages. | Keyboard controls, ARIA state and links verified. |
| FR-10 | Handle missing/unpublished slugs with HTTP 404 and helpful navigation; support approved redirects. | Unknown slugs return 404; redirect tests return configured status. |

SECTION 04

## Functional requirements: inquiries

Two public workflows: contact for general queries, and a multi-step quote form for project qualification. No customer account is required.

### Data contract and interaction

| Field | Contact | Quote |
| --- | --- | --- |
| Name / email | Required | Required |
| Business name / phone | Optional | Optional |
| Service | Optional | Required: five services or multiple |
| Project description | Required | Required |
| Budget / timeline | Not required | Required selection; “Not decided” / “Flexible” allowed |
| Existing website | Optional | Optional; valid HTTP(S) URL if supplied |
| Privacy notice | Visible near submit | Visible near submit |

| ID | Requirement (shall) | Acceptance evidence |
| --- | --- | --- |
| FR-11 | Provide contact and quote forms with clear labels, step navigation, error messages and preserved inputs across steps. | Required/optional fields behave as specified; back/next tested. |
| FR-12 | Validate all submitted fields on the server with Zod; reject invalid, oversized or malicious input. | Direct invalid requests fail; client validation is not relied on. |
| FR-13 | Verify Turnstile token server-side and apply server-side throttling before sending mail. | Invalid, expired, replayed or rate-limited requests do not send. |
| FR-14 | Send a formatted inquiry via Resend to approved agency mailbox; send acknowledgement only if configured. | Test recipient receives expected fields; secrets and PII absent from browser logs. |
| FR-15 | Show success only when provider accepts the send; handle errors with retry guidance and prevent double submit. | Simulated provider failure and duplicate click tested; no false success. |
| FR-16 | Display approved email/social links; WhatsApp link only when verified and enabled. | Correct destinations verified; optional links hidden when unset. |

Proposed limits: name/business 100 chars, email 254, description 2,000, URL 2,048; rate limit 5 submissions per 15 minutes per requester (tune after abuse testing). No attachments at launch. Mailbox is the initial lead record; a provider acceptance is not proof of final delivery.

SECTION 05

## CMS & content requirements

Sanity is the content system of record. Editors should not need source code changes for routine content updates.

| Content type | Required fields / rules |
| --- | --- |
| Site settings | Brand name, tagline, approved logo, business email, contact links, social links, default SEO. |
| Service | Title, unique slug, summary, overview, deliverables, process, FAQs, CTA, SEO metadata. |
| Project / case study | Title, unique slug, category, concept/client flag, brief, solution, images + alt, outcome if verified, SEO. |
| Article | Title, unique slug, excerpt, body, author, published date, cover + alt, category, SEO. |
| Author / team | Display name, role, optional photo and bio; use verified details. |
| FAQ / testimonial | Question + answer; testimonial quote, attribution and permission confirmation. |
| Legal page | Title, effective date, approved body text; revision history. |
| SEO object | Title, description, canonical override when justified, OG image, index policy. |

| ID | Requirement (shall) | Acceptance evidence |
| --- | --- | --- |
| FR-17 | Enforce schema validation, unique slugs per content type and meaningful image alt text (or decorative flag). | CMS rejects missing required fields and duplicate slugs. |
| FR-18 | Support draft, preview, publish and unpublish workflows with role-controlled access. | Draft content never appears in public responses, sitemap or feed. |
| FR-19 | Refresh affected cached pages and sitemap after approved content changes using authenticated webhook/revalidation. | Published changes visible within 5 minutes under normal operation; removed URLs 404 or redirect. |
| FR-20 | Handle missing optional content gracefully and provide a safe error/fallback when CMS is unavailable. | No draft/secret exposure; outage and empty-state tests pass. |

Publishing workflow: editor drafts → owner reviews → publisher publishes → authenticated webhook revalidates relevant pages → QA verifies public content. Roles depend on the chosen Sanity plan.

SECTION 06

## Architecture & integrations

Approved architecture: modular Next.js full-stack application, static-first public rendering with isolated server-side operations.

| Layer | Selected technology / responsibility |
| --- | --- |
| App / language | Next.js 16 App Router; React 19; TypeScript; Node.js 24 LTS; pnpm. |
| UI | Tailwind CSS 4, shadcn/ui, Lucide React; Motion + CSS for limited animation; next/font and next/image. |
| Server | Next.js Server Actions / Route Handlers; React Hook Form + Zod; no separate API server. |
| Content | Sanity + official Next.js integration; production dataset, protected preview, authenticated revalidation. |
| Inquiry | Resend, verified sending domain, Cloudflare Turnstile; durable server-side rate limiter. |
| Deployment | Vercel Pro (commercial), GitHub, CI via GitHub Actions; Cloudflare DNS if selected. |
| Quality / measurement | Vitest, Playwright, ESLint, Prettier, axe; GA4 and Search Console; Sentry later if needed. |
| Future persistence | Supabase PostgreSQL and authentication only when CRM/portal scope is approved. |

### Rendering and interfaces

Public home, about and service content are statically prerendered where feasible. Blog/portfolio pages use static generation with revalidation. Forms use interactive client components for UX and server actions for validation and delivery. Preview and webhook routes are protected; private dashboard rendering is deferred.

Logical flows: Browser → Vercel CDN/Next.js → Sanity read API (published content); Browser → server action → validate + Turnstile + rate limit → Resend → business mailbox; Sanity → signed webhook → cache invalidation.

### Repository and environments

src/app/(marketing), src/components/{ui,layout,sections,forms}, src/features, src/lib, src/sanity, src/config, src/types, public/brand, tests, .github/workflows. Maintain development, preview and production environments with distinct secrets and safe test data. Pin versions in pnpm lockfile; confirm security-patched compatible releases at implementation.

SECTION 07

## Search discovery & measurement

SEO is an implementation requirement, not a promise of ranking. Use unique useful content, accessible HTML and accurate structured data.

| ID | Requirement (shall) | Acceptance evidence |
| --- | --- | --- |
| SEO-01 | Generate unique titles, descriptions, canonical URLs, Open Graph and social images for indexable routes. | Rendered HTML inspected for home, every service and sample dynamic page. |
| SEO-02 | Generate sitemap.xml of canonical published URLs and robots.txt. Exclude preview, admin, drafts and non-indexable pages. | Sitemap validates; no 404, redirect, draft or duplicate URL entries. |
| SEO-03 | Use semantic landmarks, logical headings, crawlable anchor links, breadcrumbs on nested pages and meaningful alt text. | HTML and accessibility audit; crawl reveals no orphan launch routes. |
| SEO-04 | Generate valid Organization, WebSite, BreadcrumbList, Service and Article JSON-LD where appropriate. LocalBusiness only if eligible and accurate. | Schema validator passes; facts match visible content; no fake ratings. |
| SEO-05 | Use consistent lowercase slugs, permanent redirects for moved pages, and real 404 responses for missing pages. | Crawler verifies canonical host, redirects, status and no loops. |
| SEO-06 | Connect verified Search Console and submit sitemap after launch. | Ownership verified; sitemap submitted; coverage monitored. |
| AN-01 | Configure GA4 events for successful inquiries, quote completion and key CTA interactions, subject to consent policy. | DebugView/test environment verifies event firing once; no PII in payload. |
| AN-02 | Ensure tracking honors approved consent/privacy requirements; defer nonessential scripts as needed. | Consent allow/deny and withdrawal behavior tested as applicable. |

### Editorial strategy

Map each service to distinct search intent; research actual keyword demand before final copy. Use original case studies, practical blog articles and internal links. Ahmedabad/local landing pages only if the owner confirms service area and content is genuinely useful. Verify business details before any local listings.

SECTION 08

## Non-functional requirements

Quality requirements apply to all launch routes, including mobile, forms and published CMS content.

| ID | Requirement (shall) | Acceptance evidence |
| --- | --- | --- |
| NFR-01 | Target WCAG 2.2 AA: keyboard access, focus, semantic controls, contrast, zoom/reflow, labels and errors. Respect reduced motion. | axe plus manual keyboard/screen reader checks; no unresolved critical/serious accessibility issues; manual conformance review. |
| NFR-02 | Support responsive layouts from 320 CSS px through large desktop; no unintended horizontal scrolling. | Test 320, 375, 768, 1024, 1440 px; content and CTAs usable. |
| NFR-03 | Target field Core Web Vitals at p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; TTFB ≤ 800 ms diagnostic goal. | Prelaunch lab checks; field verification after sufficient real traffic. |
| NFR-04 | Target mobile Lighthouse median of 3 runs: performance ≥95, accessibility ≥98, best practices ≥95, SEO ≥95 for representative public pages. | Production-like deployment; documented test conditions and exceptions. |
| NFR-05 | Optimize image dimensions, modern formats, fonts, caching and client bundles; avoid blocking animation and layout shifts. | Lighthouse/network review; no oversized above-fold assets or unnecessary scripts. |
| NFR-06 | Use HTTPS, secure headers and appropriate CSP; server-only secrets; authenticated CMS preview/webhooks; no public write token. | Header checks, unauthorized requests rejected, secret scan clean. |
| NFR-07 | Minimize PII, restrict mailbox/CMS access, redact logs, implement approved privacy retention/deletion and consent policies. | Access review, privacy walkthrough; no PII in analytics or query strings. |
| NFR-08 | Maintain reproducible builds, dependency checks, lint/typecheck, automated tests and documented environment configuration. | CI passes from clean clone; no unresolved critical/high vulnerabilities without approved mitigation. |
| NFR-09 | Provide rollback, backup/export and restore instructions; monitor availability and inquiry errors. | Rollback and restore rehearsed; alert and email-failure handling tested. |

SECTION 09

## Verification & release

Every launch requirement must be linked to test evidence. A failing mandatory requirement blocks release unless the owner accepts a documented exception with remediation.

| Test ID | Coverage / evidence |
| --- | --- |
| T-01 \| UI & navigation | FR-01–10; Playwright route and mobile navigation tests; visual checks. |
| T-02 \| Form workflows | FR-11–16; valid/invalid fields, accessibility, duplicate, anti-spam, throttling, provider outage and receipt tests. |
| T-03 \| CMS | FR-17–20; schema, role permissions, draft isolation, publish/unpublish and cache refresh. |
| T-04 \| Search & tracking | SEO-01–06, AN-01–02; crawl, rendered metadata, schema validation, tracking and consent. |
| T-05 \| Quality | NFR-01–05; manual accessibility, axe, device/browser checks, Lighthouse and post-launch field monitoring. |
| T-06 \| Security & ops | NFR-06–09; access checks, dependency scan, rollback, restore, alerts and no secret leakage. |

### Release checklist

1. Owner approves page copy, logo assets, verified portfolio, legal notices and contact details. 2. CI passes lint, TypeScript checks, tests and production build. 3. Test Chrome, Edge, Firefox and Safari (current stable), Android Chrome and iOS Safari on representative devices. 4. Complete security, accessibility, SEO and form delivery checks. 5. Configure commercial hosting, DNS, HTTPS, verified email sender, environment secrets, CMS/webhooks and monitoring. 6. Verify canonical redirects, sitemap, analytics consent and production smoke tests. 7. Document rollback and hand over editor access and operating procedures.

### Release acceptance

Product owner signs the scope and acceptance evidence; unresolved blockers are documented. Production URLs, form receipts, CMS publish workflow and legal pages must work. No known critical security, privacy, functionality or accessibility blockers. Post-launch Core Web Vitals measurement is tracked once field data is available.

SECTION 10

## Roadmap & open decisions

Approved technology stack is the baseline. The detailed requirements, thresholds and scope assumptions below require product-owner review before implementation.

| Milestone | Deliverable |
| --- | --- |
| M1 \| Requirements | Approve SRS, content inventory, page scope and open decisions. |
| M2 \| UX/UI | Figma wireframes, mobile layouts, design tokens and accessible components. |
| M3 \| Foundation | Next.js repository, CI, routes, shared layout, environments. |
| M4 \| Build | Public pages, responsive components, CMS schemas and content integration. |
| M5 \| Integrations | Contact/quote forms, email, spam protection, SEO, analytics and legal content. |
| M6 \| Launch | QA evidence, release checklist, deployment, handover and monitoring. |
| Phase 2 / future | Pricing, industries, audit and quote calculator; later portal, CRM, invoices, payments and AI assistant. |

### Open decisions / owner inputs

| Decision | Required before |
| --- | --- |
| D-01 Confirm domain, commercial hosting budget, business email and verified sender. | Production integration |
| D-02 Confirm service area, audience, English launch language and final service copy. | Content / SEO design |
| D-03 Approve brand tokens, accessible color contrast, typography and logo variants. | UI design |
| D-04 Provide verified work, testimonial permissions, team info and optional links. | Content publication |
| D-05 Approve privacy/terms, data retention, consent, inquiry fields and acknowledgment policy. | Form / analytics launch |
| D-06 Confirm CMS roles/plan, monitoring, rate-limiter provider, backup frequency and operational owner. | Production readiness |
| D-07 Approve budget ranges, quality thresholds, browser matrix and final acceptance exceptions. | QA / sign-off |

Change control: record request, affected requirement IDs, scope/cost/test impacts, owner decision and SRS version. Deferred features require separate specifications.
