![BeyondBravion logo](../public/brand/logo_white_bg.png)

# Software Design Document

BeyondBravion | Official digital agency website

Elevating Brands, Empowering Business

| Document control | Value |
| --- | --- |
| Document ID | SDD-BB-001 |
| Version / date | 1.0 / 30 November 2026 |
| Status | Proposed design baseline; owner review pending |
| Requirements baseline | SRS-BB-001 v1.0 |
| Implementation baseline | Coding milestones M01–M14 |
| Release | Public website, CMS and inquiry capture |

### Document map

01 Architecture  •  02 Repository and foundation  •  03 Routes and rendering  •  04 UI system  •  05 CMS  •  06 Inquiry API  •  07 Security and configuration  •  08 SEO and performance  •  09 QA and deployment  •  10 Milestone traceability and decisions

Design contracts are versioned. Proposed defaults may be refined before the relevant milestone; changes affecting requirements require owner review.

DESIGN SPECIFICATION  /  01

## System architecture

Use a modular monolith with server-rendered React, static-first public routes, isolated server-side integrations, and a headless content system. No standalone Express API or customer database is required at launch.

| Layer | Implementation / responsibility |
| --- | --- |
| Browser | React 19, Tailwind CSS 4, shadcn/ui, Lucide and Motion; hydrate only interactive islands. |
| Edge / hosting | Vercel Pro CDN, HTTPS, preview and production deployments. |
| Application | Next.js 16 App Router, TypeScript strict, Node.js 24 LTS; server components, route handlers, metadata and cache. |
| Content | Sanity + next-sanity; published GROQ queries, Studio authentication, draft preview, signed webhook. |
| Lead delivery | Zod, React Hook Form, Turnstile, durable shared rate limiter and Resend. |
| Operations | GitHub Actions, pnpm, Vitest, Playwright, axe, GA4, Search Console; error and uptime monitoring. |

### Logical data flows

```text
Visitor -> CDN -> Next.js public route -> Sanity published content
Visitor -> Form -> API -> Validation -> Abuse checks -> Resend
                                                    -> Agency mailbox
Editor -> Sanity Studio -> Publish -> Signed webhook -> Cache refresh
```

### Architecture decisions

ADR-01: Next.js over SPA-only React for pre-rendering and integrated backend. ADR-02: Sanity over a custom CMS to reduce editorial infrastructure. ADR-03: Email-only lead delivery at launch; Supabase deferred. ADR-04: Route handlers for inquiry transport, with shared server-only services; server actions remain available for internal workflows. This refines the SRS transport description without changing the functional requirements.

Trust boundaries: public browser input is untrusted; tokens and mail credentials stay server-side; CMS editors are authenticated; preview content is never public. Do not place lead records in Sanity.

DESIGN SPECIFICATION  /  02

## Repository & M01 foundation

```text
beyondbravion/
  public/brand/                  # logo and approved variants
  src/app/
    (marketing)/                 # public layout and routes
    api/{contact,quote,revalidate}/route.ts
    api/draft/{enable,disable}/route.ts
    studio/[[...tool]]/page.tsx   # authenticated CMS Studio
    layout.tsx  globals.css  not-found.tsx
    sitemap.ts  robots.ts  opengraph-image.tsx
  src/components/{ui,layout,sections,shared}/
  src/features/{services,portfolio,blog,leads}/
  src/lib/{seo,security,env,analytics}/
  src/sanity/{lib,schemaTypes}/
  src/config/  src/types/
  tests/{unit,e2e}/  .github/workflows/
  .env.example  .gitignore  package.json  pnpm-lock.yaml
  next.config.ts  tsconfig.json  README.md
```

### Dependency and project setup

Use Node 24 LTS and pnpm. Install compatible patched Next.js 16 and React 19 versions; lock the exact resolved dependency tree. Record the exact pnpm version in packageManager, Node major in engines and a runtime version file. Avoid unreviewed major upgrades.

```text
pnpm create next-app@16 beyondbravion
# TypeScript, ESLint, Tailwind, App Router, src/, @/*
cd beyondbravion
pnpm add motion lucide-react zod react-hook-form @hookform/resolvers
pnpm dlx shadcn@latest init
# Add CMS, email and testing dependencies at their milestones.
```

| Script | Implementation |
| --- | --- |
| dev / build / start | next dev / next build / next start |
| lint / typecheck | eslint . / tsc --noEmit |
| format:check | prettier --check . |
| test / test:e2e | vitest run / playwright test (after setup) |

M01 exit gate: clean install, strict types, successful build, CI, protected preview, README and no secrets in Git. Feature branch feat/m01-project-setup.

DESIGN SPECIFICATION  /  03

## Routes & rendering contracts

| Route(s) | Page design / rendering |
| --- | --- |
| / | Home composition; static with CMS revalidation when connected. |
| /about; /privacy-policy; /terms-and-conditions | Static-first company and legal content; approved legal copy, effective date. |
| /services; /services/[slug] | Listing and shared detail template; generate known slugs; 404 unknown or unpublished. |
| /portfolio; /portfolio/[slug] | Published listing/filter and case study template; cached content, 404 absent slugs. |
| /blog; /blog/[slug] | Published listing/category/search and article template; cached content; paginated links. |
| /contact; /get-a-quote | Static shell; client form islands; no personal data in URL. |
| /studio/[[...tool]] | Authenticated CMS interface; noindex; exclude from sitemap. |
| /api/contact; /api/quote | POST only; dynamic, no-store; response contract in section 06. |
| /api/revalidate; /api/draft/* | Authenticated webhook and protected draft-mode entry/exit; no-store. |

### Service slugs

web-development, branding, social-media-design, seo, website-maintenance. Each has unique copy, CTA, deliverables, FAQs and metadata. A query parameter may preselect a public service slug on the quote form; validate it.

### Caching and failure policy

Use explicit cached published reads and tag/path invalidation. Start with the standard App Router caching model; do not enable experimental caching modes without design review. Build-time generateStaticParams covers known detail pages; support newly published slugs at runtime. Use signed publish/unpublish webhook to invalidate both listings and details, home, and sitemap; target visibility within five minutes. Preview uses uncached, authenticated draft reads. Distinguish missing records (404) from upstream failure (safe error/retry); do not cache an outage as empty content.

DESIGN SPECIFICATION  /  04

## UI & component architecture

| Component group | Responsibilities |
| --- | --- |
| RootLayout / MarketingLayout | Fonts, theme tokens, metadata defaults; shared Header, Footer and main landmark. |
| Header / MobileNavigation | Navigation links, service menu, focus management, Escape and quote CTA. |
| UI primitives | Button, Input, Textarea, Select, Accordion, Card, Container and SectionHeading. |
| Home sections | Hero, AboutPreview, Services, FeaturedProjects, WhyChooseUs, Process, Industries, Technology, Testimonials, LatestInsights, FAQ and CTA. |
| ServiceDetail / ProjectDetail / ArticleDetail | Server templates consuming typed content, breadcrumbs, media, related links and CTA. |
| ContactForm / QuoteForm | Client components with step state, errors, progress and network status. |
| AnimatedSection | Small client island for optional motion; no hidden server content when scripts fail. |

### Design tokens

| Token | Proposed value / purpose |
| --- | --- |
| Primary / deep purple | #790BC4 / #350064; actions and emphasis |
| Gold / midnight | #D49B14 / #13051F; accents and dark hero |
| Surface / text | #FFFFFF / #F7F3FC / #111111; backgrounds and copy |
| Typography | Space Grotesk headings; Inter body; next/font |
| Layout | Mobile-first; max content 1280–1440 px; 320 px minimum test width |

Use semantic CSS variables and Tailwind theme mappings. Primary text and interactive states must pass contrast; gold is decorative unless contrast verified. Focus visible, touch targets usable, reduced motion honored. Avoid autoplay video and excessive hydration. Hide unverifiable trust, team and project claims.

DESIGN SPECIFICATION  /  05

## CMS data & publishing design

| Schema | Key fields and relationships |
| --- | --- |
| siteSettings (singleton) | Brand, tagline, logo, business email, social links, optional phone/WhatsApp, default SEO. |
| service | Title, unique slug, summary, overview, deliverables[], process[], FAQ refs[], CTA, SEO. |
| project | Title, slug, category ref, concept/client flag, brief, solution, gallery[], service refs[], verified outcome?, external link?, SEO. |
| post | Title, slug, excerpt, Portable Text body, author ref, publishedAt, cover image, category ref, SEO. |
| category / author / teamMember | Name/title, slug where relevant; role, optional image and bio for people. |
| faq / testimonial | Question + answer; quote, attribution, permission confirmed and service/project refs if relevant. |
| legalPage | Title, slug, effective date, approved body, revision history. |
| seo (object) | Title, description, OG image, optional canonical override, index policy. |

### Validation and query contracts

Require unique lowercase slugs by document type; reject invalid URLs. Image object includes alt text or decorative marker. Use GROQ parameters, explicit projections, generated TypeScript types and server-only read functions. List returns published summaries; detail returns one record or null; missing references omitted safely. Avoid broad unrestricted document queries.

### Publishing and access

Draft -> owner review -> authorized publish -> authenticated webhook -> revalidate affected tags and paths -> verify public URL. Use a separate preview dataset or restricted staging environment, minimal token scopes, protected draft-mode entry and no public write credentials. Unpublished content must not be visible through public queries, sitemap or preview leaks. Role availability depends on Sanity plan; confirm with owner.

DESIGN SPECIFICATION  /  06

## Inquiry workflows & API

Both endpoints accept JSON via POST. Contact: general inquiry. Quote: service selection, requirements, budget/timeline, contact details, review. Client steps preserve inputs in memory; no persistent browser storage of personal information.

| Field | Validation / contract |
| --- | --- |
| name, email | Required; trimmed 1–100 chars; email up to 254 chars. |
| businessName, phone | Optional; business <=100; phone <=30 chars, validate sensible characters. |
| service | Optional contact / required quote; five service slugs or multiple. |
| description | Required; 1–2,000 chars; plain text. |
| website | Optional HTTP(S) URL <=2,048 chars; never fetch supplied URL. |
| budget, timeline | Required for quote; approved enum values incl. not-decided/flexible. |
| turnstileToken, submissionId | Required; nonempty bounded token; UUID per submission attempt. |

### Response and processing

```text
201 { ok: true, requestId: "..." }
400 { ok: false, code: "VALIDATION", fieldErrors: {...} }
403 { ok: false, code: "CHALLENGE_FAILED" }
429 { ok: false, code: "RATE_LIMITED" }  # Retry-After
503 { ok: false, code: "TEMPORARY_FAILURE" }
```

Check method, content type, origin and request size (proposed 16 KiB); apply atomic shared-store throttling (5 attempts / 15 minutes per requester, adjustable); validate Zod payload; verify Turnstile server-side including expected hostname/action; reserve idempotency key; send escaped plain-text/HTML mail via Resend with verified From and validated Reply-To. Use the same provider idempotency key for retries. Return success only after provider acceptance, not proof of inbox delivery. On transient failures preserve form, refresh token, show safe retry guidance; avoid duplicate mail on uncertain outcomes. Log request ID and outcome, never form contents.

DESIGN SPECIFICATION  /  07

## Security & environment design

| Environment variable | Scope / purpose |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Public; canonical origin; never use preview host as canonical. |
| NEXT_PUBLIC_SANITY_PROJECT_ID / DATASET | Public identifiers; restrict dataset access as appropriate. |
| SANITY_API_READ_TOKEN | Server-only; restricted preview token, optional for public content. |
| SANITY_REVALIDATE_SECRET / SANITY_PREVIEW_SECRET | Server-only; signed webhook and protected preview authorization. |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Public challenge key; domain restricted. |
| TURNSTILE_SECRET_KEY | Server-only verification credential. |
| RESEND_API_KEY / LEAD_FROM_EMAIL / LEAD_TO_EMAIL | Server-only; authorized mail delivery configuration. |
| RATE_LIMIT_STORE_URL / TOKEN / RATE_LIMIT_KEY_SECRET | Server-only; provider-specific durable store and hashed requester key. |
| NEXT_PUBLIC_GA_ID | Public; load only per consent policy. |

### Security controls

Keep .env.local out of Git; .env.example contains placeholders only. Validate environment configuration per feature and fail fast for required production settings. Use separate development, preview and production credentials; nonproduction mail routes to test inbox. HTTPS, CSP tested with Sanity/Turnstile and analytics, frame protection, nosniff, referrer and permissions policies. Use origin allowlists for browser POSTs, verified webhook signatures over raw body, and never expose secrets in client bundles.

### Privacy and abuse

No file uploads, customer accounts or CRM at launch. Retain minimal rate-limit/idempotency state for short TTLs; hash requester keys; avoid storing lead PII outside the authorized mailbox. Document deletion/retention, operator access and consent with owner. Fail closed when abuse controls are unavailable. Dependency scan and MFA where supported; rotate secrets after exposure.

DESIGN SPECIFICATION  /  08

## SEO, analytics & performance

| Design area | Implementation contract |
| --- | --- |
| Metadata | Global metadataBase; route-specific titles/descriptions and canonical URLs; dynamic OG images; noindex admin, draft and noncanonical pages. |
| Crawl | sitemap.ts uses published canonical routes; robots.ts; approved permanent redirects; real 404; semantic HTML and crawlable links. |
| Structured data | Organization/WebSite, Service, Article and BreadcrumbList JSON-LD as applicable. LocalBusiness only if eligible. Escape JSON-LD safely; no fabricated ratings. |
| Analytics | GA4: generate_lead on provider acceptance, quote_start, quote_submit, contact_click, whatsapp_click and service/portfolio views. Consent-aware, no PII; deduplicate successful inquiry events. |
| Media | next/image or Sanity optimized URLs, dimensions/sizes, responsive formats, lazy below fold; prioritize actual LCP image. |
| Rendering | Server components by default; small client islands; self-host fonts, defer optional scripts and avoid excessive animation. |

### Acceptance targets from SRS

| Metric | Target |
| --- | --- |
| Lighthouse mobile (median of 3 runs) | Performance >=95; accessibility >=98; best practices >=95; SEO >=95 |
| Core Web Vitals field p75 | LCP <=2.5s; INP <=200ms; CLS <=0.1 |
| TTFB | <=800ms diagnostic target |
| Accessibility / responsive | WCAG 2.2 AA target; widths 320, 375, 768, 1024, 1440 px |

Record production-like test conditions and exceptions. Field metrics require real traffic; Lighthouse and accessibility automation do not establish SEO ranking or full WCAG conformance. Research keywords and service geography before final copy.

DESIGN SPECIFICATION  /  09

## Verification & release design

| Test layer | Implementation and release evidence |
| --- | --- |
| Unit / integration | Vitest: Zod, slug utilities, metadata, GROQ mapping, mail adapter, rate limiter and idempotency. Mock external providers. |
| End to end | Playwright: navigation, 404, responsive menu, service CTA, form steps, success/failure and duplicate submits; Chromium, Firefox, WebKit. |
| CMS | Test draft isolation, role permissions, new slug, update/unpublish, invalid signatures, refresh within five minutes. |
| Accessibility / SEO | axe plus keyboard, focus, screen reader, contrast/reflow and motion checks; crawl metadata, canonical, sitemap and JSON-LD. |
| Security / performance | Secret and dependency scan, abuse cases, CSP, rate limit concurrency, production-like Lighthouse, post-launch field metrics. |
| Operations | Test real email receipt, rollback, backup/export and restore, uptime and inquiry-failure alert. |

### CI/CD sequence

```text
feature branch -> pull request -> CI (frozen install, lint,
format, typecheck, tests, build) -> protected Vercel preview
-> owner review -> main -> production deployment -> smoke test
```

GitHub Actions uses Node 24 and pnpm pinned version; run pnpm install --frozen-lockfile. Keep real provider secrets out of untrusted PR builds; use fixtures or limited test credentials. Main protected where plan permits; tag v1.0.0 after production verification. Use distinct Sanity datasets and environment values. Register domain, verify sender DNS, configure HTTPS and canonical redirects, verify Search Console and submit sitemap.

### Recovery

Retain previous known-good Vercel deployment; rollback application without reverting CMS content unless required. Export Sanity data before schema changes; rehearse restore in staging. Configure uptime and email failure alerts, record incident owner and recovery steps. No unresolved critical release blockers.

DESIGN SPECIFICATION  /  10

## Milestones & requirements traceability

| Milestone | Design implementation / SRS coverage |
| --- | --- |
| M01 Setup | Repository, runtime, CI, environments; NFR-08. |
| M02 Design system | Tokens, primitives; FR-01, NFR-01–02. |
| M03 Layout | Navigation, footer, 404; FR-02, FR-09–10. |
| M04 Homepage | Home composition; FR-03, FR-01. |
| M05 Services | Five detail routes; FR-04, FR-10. |
| M06 Company/legal | About and legal; FR-05, FR-08. |
| M07 CMS | Schemas, publishing, cache; FR-17–20. |
| M08 Portfolio | Projects and case studies; FR-06. |
| M09 Blog | Articles and listing; FR-07. |
| M10 Leads | Contact, quote, anti-abuse; FR-11–16. |
| M11 SEO/analytics | SEO-01–06, AN-01–02. |
| M12 Refinement | Responsive, motion, performance; NFR-01–05. |
| M13 QA | T-01–06; all requirements, NFR-06–09. |
| M14 Release | Production verification, backup and rollback; SEO-06, NFR-09. |

### Open decisions / release dependencies

D-01 domain, budget, verified sender and email; D-02 target market and final copy; D-03 approved tokens and logo variants; D-04 genuine portfolio and testimonials; D-05 legal/privacy, budget options, retention and consent; D-06 CMS roles, rate-limiter provider, monitoring and backups; D-07 quality thresholds and acceptance exceptions. Exact compatible package patches are selected at M01; hosting and provider plans verified before purchase.

Next implementation: M01. Create the repository and baseline checks; subsequent milestones refine their design contracts before implementation. Phase 2 pricing, industry pages, audit/calculator and later Supabase CRM/portal are excluded from this release.
