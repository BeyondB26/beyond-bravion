# BeyondBravion Developer Codebase Guide

This document explains every directory and file in the repository, what responsibility each module owns, and **why** the architecture is structured this way.

BeyondBravion is built as a **static-first Next.js App Router modular monolith** using strict TypeScript, React Server Components by default, and isolated client islands for interactive navigation, forms, motion, and consent-controlled analytics.

---

## 1. System Architecture & Data Flows

```mermaid
flowchart TD
  Browser["Visitor Browser"]
  PublicPages["Static / ISR App Router Pages (src/app/(marketing))"]
  QuoteContact["Lead Forms (src/features/leads/inquiry-form.tsx)"]
  ApiLeads["POST /api/contact & /api/quote (src/features/leads/handler.ts)"]
  Upstash["Upstash Redis (Rate Limit & Idempotency)"]
  Turnstile["Cloudflare Turnstile"]
  Resend["Resend Email API"]
  Sanity["Sanity Content Lake"]
  Webhook["POST /api/revalidate"]
  Preview["/preview/* (authorizedDraftClient)"]

  Browser --> PublicPages
  Browser --> QuoteContact
  PublicPages -->|"Published reads or local fallback"| Sanity
  QuoteContact -->|"GET /api/inquiries/config & POST"| ApiLeads
  ApiLeads --> Upstash
  ApiLeads --> Turnstile
  ApiLeads --> Resend
  Sanity -->|"Signed publish webhook"| Webhook
  Sanity -->|"Draft preview session"| Preview
```

Key design boundaries:

- **Server-only integrations (`import "server-only"`):** Sanity credentials, Resend mail transport, Upstash Redis secrets, and rate-limit hashing keys never enter browser bundles.
- **Disconnected baseline fallback:** Without external Sanity environment variables, public routes automatically render verified local defaults (`src/features/services/catalog.ts`, `src/features/portfolio/client-sites.ts`, `src/features/company/`).
- **Phase 1 visibility gating:** Empty Blog links and unapproved Legal links stay hidden in navigation/footer/sitemap until articles or approved legal editions exist.
- **Indexing isolation:** Search indexing, `robots.txt` allows, `sitemap.xml` URLs, and production HSTS/`www` redirects only activate when `APP_ENV=production` (or `VERCEL_ENV=production` fallback).

---

## 2. Root Configuration, Tooling & Deployment Files

| File                                                     | Purpose & Reason                                                                                                                                                                                                                                                                                                        |
| :------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                                           | Defines project scripts (`dev`, `build`, `release:check`, `lint`, `typecheck`, `test`, `test:e2e`, `audit:mobile`), Next 16 + React 19 dependencies, `engines.node` (`24.x`), and `packageManager` (`pnpm@10.34.9`).                                                                                                    |
| `pnpm-lock.yaml` & `pnpm-workspace.yaml`                 | Locks deterministic dependency resolution and workspace settings for `--frozen-lockfile --strict-peer-dependencies`.                                                                                                                                                                                                    |
| `.nvmrc`                                                 | Pins the Node.js 24 patch version (`24.22.3` in docs) used by CI and developers.                                                                                                                                                                                                                                        |
| `tsconfig.json`                                          | Enables `strict: true`, `noUncheckedIndexedAccess: true`, `allowJs: false`, `@/*` path alias to `./src/*`, and TS extension imports for Node `.mts` scripts.                                                                                                                                                            |
| `next.config.ts`                                         | Configures allowed Next Image sizes (`[32..544]`), Sanity CDN `remotePatterns`, `poweredByHeader: false`, production `www` to apex `308` redirect, and HTTP security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`, and production `Strict-Transport-Security`). |
| `eslint.config.mjs`                                      | Applies `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` while ignoring generated `.next`, `.sanity`, `src/sanity/types.ts`, and Playwright output.                                                                                                                                             |
| `.prettierrc.json` & `.prettierignore`                   | Enforces consistent formatting across `.ts`, `.tsx`, `.css`, `.md`, and excludes generated files and lockfiles.                                                                                                                                                                                                         |
| `postcss.config.mjs` & `components.json`                 | Wires Tailwind CSS v4 via `@tailwindcss/postcss` and records shadcn/ui path aliases (`@/components`, `@/lib/utils`).                                                                                                                                                                                                    |
| `sanity.config.ts` & `sanity.cli.ts`                     | Configures the embedded Sanity Studio at `/studio` (singleton `siteSettings`, document lists, and Presentation live preview URL resolution) plus Sanity CLI project bindings.                                                                                                                                           |
| `playwright.config.ts`                                   | Configures main cross-browser E2E testing (`tests/e2e`) across Chromium, Firefox, and WebKit against `next start` on `127.0.0.1:3100`.                                                                                                                                                                                  |
| `playwright.measurement.config.ts`                       | Runs `tests/measurement` (`headers.spec.ts`, `launch.spec.ts`, `release.spec.ts`) on an `APP_ENV=production` loopback build.                                                                                                                                                                                            |
| `playwright.release.config.ts`                           | Standalone read-only Playwright smoke config targeting the live canonical origin (`https://beyondbravion.com` or `RELEASE_SMOKE_URL`).                                                                                                                                                                                  |
| `vitest.config.mts`                                      | Configures Vitest unit testing for `tests/unit/**/*.test.ts`.                                                                                                                                                                                                                                                           |
| `.env.example`                                           | Documents all Phase 1 (`APP_ENV`, `RELEASE_PHASE`, `TRUST_PROXY`, Turnstile, Resend, Upstash) and Phase 2 (Sanity CMS, GA4) environment variable names without real secrets.                                                                                                                                            |
| `.github/workflows/ci.yml`                               | Runs Gitleaks secret history scan, frozen pnpm install, audit, ESLint, Prettier, Sanity typegen diff check, TypeScript, Vitest with isolated Linux Redis, Playwright E2E, public secret leak scan, and mobile Lighthouse audit.                                                                                         |
| `.gitignore`, `.gitattributes`, `AGENTS.md`, `README.md` | Git line-ending/ignore rules, engineering guardrails, and developer/Hostinger deployment instructions.                                                                                                                                                                                                                  |

---

## 3. `scripts/` — Build Safety, Release Gates & Auditing

| File                                 | Purpose & Reason                                                                                                                                                                                                                                       |
| :----------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/release-readiness.mts`      | Validates deployment preconditions: exports `phase1Blockers()` (canonical origin, `APP_ENV=production`, full lead delivery config, safe analytics pairing) and `releaseBlockers(documents)` (adds approved Legal editions and Sanity CMS credentials). |
| `scripts/check-release.mts`          | CLI entrypoint for `pnpm release:check`. Defers checks on `preview`, runs `phase1Blockers()` when `RELEASE_PHASE=1`, and runs full `releaseBlockers()` otherwise.                                                                                      |
| `scripts/check-public-build.mjs`     | Runs an isolated `next build` injected with 11 synthetic UUID secrets, then scans generated `.html`, `.rsc`, `.js`, `.txt`, and `.meta` artifacts inside `.next/` to prove zero server secrets leak into client bundles.                               |
| `scripts/audit-mobile.mjs`           | Launches Playwright Chromium and runs 3 mobile Lighthouse audits per route (`/`, `/services/branding`, `/get-a-quote`, etc.), enforcing median thresholds (`>= 95` Performance, `>= 98` Accessibility, `>= 95` Best Practices, `>= 95` SEO).           |
| `scripts/export-sanity-baseline.mts` | Exports `catalog`, `studioProcess`, `initialFaqs`, and `clientSites` into `.sanity/baseline.ndjson` so a new Sanity dataset can be seeded immediately.                                                                                                 |

---

## 4. `src/app/` — App Router Pages, Styles & Route Handlers

### Root Shell, Global Styles & Metadata Routes

| File                                                          | Purpose & Reason                                                                                                                                                                                                                                                     |
| :------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/layout.tsx`                                          | Root layout loading local variable fonts (`@fontsource-variable/space-grotesk` & `inter`) via `next/font/local` (zero external font CDN requests), configuring `metadataBase`, optional Google Search Console verification, and default `noindex` safety.            |
| `src/app/tokens.css`                                          | Core CSS design tokens: brand purple/gold palette, semantic background/surface/border/ring colors, radii, typography family mappings, and spacing variables.                                                                                                         |
| `src/app/globals.css`                                         | Imports Tailwind CSS v4, `tokens.css`, `navigation.css`, and defines `.bb-container`, high-visibility `.bb-focus`, `.bb-disclosure`, and `.preview-label`.                                                                                                           |
| `src/app/navigation.css`                                      | Sticky header styling, landscape logo sizing rules (desktop, mobile, and `200%` text size at `<= 19.99rem`), desktop dropdown & mobile drawer menus, footer grid, and motion transitions.                                                                            |
| `src/app/error.tsx`                                           | Client error boundary rendering an accessible recovery screen (`Try again` button) when a runtime error occurs.                                                                                                                                                      |
| `src/app/not-found.tsx` & `src/app/(marketing)/not-found.tsx` | Framework and marketing-group 404 fallbacks delegating to `NotFoundContent` so missing routes keep the shared header/footer and return real HTTP 404.                                                                                                                |
| `src/app/icon.png`                                            | App Router favicon asset used by Next.js metadata generation.                                                                                                                                                                                                        |
| `src/app/robots.ts`                                           | Generates `/robots.txt`: `Disallow: /` in preview/dev; in `APP_ENV=production`, allows `/` while disallowing `/api/`, `/studio`, `/preview`, `/design-system`, `/analytics/`, and `/blog/archive/results`, and links `sitemap.xml`.                                  |
| `src/app/sitemap.ts`                                          | Dynamically builds `/sitemap.xml` when `APP_ENV=production`: gathers indexable `publicPages` (skipping `/blog` when 0 articles exist), Sanity services, portfolio categories, internal case studies, and paginated blog slugs with `changeFrequency` and `priority`. |
| `src/app/share/[...parts]/route.tsx`                          | Uses `next/og` (`ImageResponse`) to dynamically generate `1200x630` branded Open Graph social preview PNGs per public route, tagged `X-Robots-Tag: noindex`.                                                                                                         |
| `src/app/analytics/frame/route.ts`                            | Serves a minimal blank-body HTML iframe document with `Referrer-Policy: no-referrer` so optional GA4 scripts run isolated away from forms and search inputs.                                                                                                         |

### Public Marketing Routes (`src/app/(marketing)/`)

| File                                                                                                                                                               | Purpose & Reason                                                                                                                                                                                                                                                                                                                                                       |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/(marketing)/layout.tsx`                                                                                                                                   | Wraps public routes in `SiteShell` and mounts the opt-in `Consent` banner only when `APP_ENV=production`, `ANALYTICS_CONSENT_MODE=opt-in`, and a valid `NEXT_PUBLIC_GA_ID` are set.                                                                                                                                                                                    |
| `src/app/(marketing)/page.tsx` & `editorial.css`                                                                                                                   | Homepage (`/`): Hero showcase (layered founder portrait, sticker, badge, studio highlight strip), 5 Service cards, Studio/Approach showcase, Process steps, Portfolio preview, conditional Blog preview, FAQs, Contact CTA, and `EditorialMotion`. `editorial.css` styles all editorial bands, hero compositions, and reduced-motion-safe entrances/hover transitions. |
| `src/app/(marketing)/services/page.tsx`, `services/[slug]/page.tsx`, `services/layout.tsx`, `services/services.css`                                                | Service directory (`/services`) and statically generated detail pages (`/services/[slug]`) with ISR (`revalidate = 240`), service-specific metadata, JSON-LD `Service` schema, and `ServiceDetail` component.                                                                                                                                                          |
| `src/app/(marketing)/portfolio/page.tsx`, `portfolio/category/[category]/page.tsx`, `portfolio/[slug]/page.tsx`, `portfolio/layout.tsx`, `portfolio/portfolio.css` | Portfolio directory (`/portfolio`), shareable category filter pages (`/portfolio/category/[category]`), and case-study detail route (`/portfolio/[slug]`), using ISR (`240s`) and dark obsidian portfolio card styles.                                                                                                                                                 |
| `src/app/(marketing)/blog/page.tsx`, `blog/[slug]/page.tsx`, `blog/archive/results/page.tsx`, `blog/layout.tsx`, `blog/blog.css`                                   | Blog index (`/blog`), SSR paginated/filtered search route (`/blog/archive/results` kept `noindex`), and article detail page (`/blog/[slug]`).                                                                                                                                                                                                                          |
| `src/app/(marketing)/(company)/about/page.tsx`, `privacy-policy/page.tsx`, `terms-and-conditions/page.tsx`, `company/layout.tsx`, `company.css`                    | About page (approved studio narrative + process steps) and legal pages rendered via `LegalPage` (`noindex` automatically while `approvedEdition` is `null`).                                                                                                                                                                                                           |
| `src/app/(marketing)/contact/page.tsx` & `get-a-quote/page.tsx`                                                                                                    | Server-rendered wrappers mounting `InquiryPage` (`kind="contact"` and `kind="quote"`) plus JSON-LD `PageData`.                                                                                                                                                                                                                                                         |
| `src/app/(marketing)/design-system/page.tsx`                                                                                                                       | Unlisted (`noindex`) typography and token review route for M02 design system inspection.                                                                                                                                                                                                                                                                               |

### API Routes, Draft Previews & Embedded CMS

| File                                                                                                            | Purpose & Reason                                                                                                                                                                                                 |
| :-------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/api/health/route.ts`                                                                                   | Returns safe deployment readiness booleans (`{ ok, env, leadsReady, cmsConnected }`) with `Cache-Control: no-store` for Hostinger uptime and integration checks.                                                 |
| `src/app/api/inquiries/config/route.ts`                                                                         | Exposes `NEXT_PUBLIC_TURNSTILE_SITE_KEY` only when full server delivery config is valid (`siteKey: null` disables sending safely when unconfigured).                                                             |
| `src/app/api/contact/route.ts` & `src/app/api/quote/route.ts`                                                   | `nodejs` runtime POST handlers delegating to `submitInquiry("contact" \| "quote", request)` for validation, throttling, Turnstile check, and Resend email delivery.                                              |
| `src/app/api/revalidate/route.ts`                                                                               | Verified Sanity webhook endpoint (`sanity-webhook-signature`) validating payload schemas with Zod, ignoring `drafts.`/`versions.`/`legalPage` mutations, and expiring `sanity:published` tags + affected routes. |
| `src/app/api/draft/enable/route.ts` & `src/app/api/draft/disable/route.ts`                                      | Enables/disables Next.js Draft Mode for Sanity Presentation using `SANITY_API_READ_TOKEN` with `private, no-store` caching and same-origin checks.                                                               |
| `src/app/preview/[[...segments]]/page.tsx`, `preview/blog/[slug]/page.tsx`, `preview/portfolio/[slug]/page.tsx` | Uncached (`force-dynamic`), `noindex` draft preview routes gated behind `authorizedDraftClient()` for Sanity Studio reviewers.                                                                                   |
| `src/app/studio/[[...tool]]/page.tsx` & `studio.tsx`                                                            | Embeds Sanity Studio v6 behind `/studio` (`noindex`), displaying an informational waiting state cleanly when Sanity env vars are disconnected.                                                                   |

---

## 5. `src/config/`, `src/components/` & `src/lib/`

### Brand & Navigation Config (`src/config/`)

| File                       | Purpose & Reason                                                                                                               |
| :------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `src/config/brand.ts`      | Central brand strings (`name`, `tagline`) and asset paths (`logo` for schema/docs, `headerLogo` for the landscape navbar PNG). |
| `src/config/navigation.ts` | Single source of truth for `primaryLinks`, the 5 approved `services`, `quoteLink`, and `legalLinks`.                           |

### Reusable Components (`src/components/`)

| File                                                                          | Purpose & Reason                                                                                                                                                                                                                                     |
| :---------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/layout/site-shell.tsx`                                        | Server shell shared across all marketing routes and 404. Fetches services, settings, and latest article count so empty Blog / unapproved Legal links stay hidden in Phase 1 automatically.                                                           |
| `src/components/layout/primary-navigation.tsx`                                | `"use client"` navigation island supporting native `<details>` dropdown/drawer menus, Escape key focus restoration, outside-click dismissal, and breakpoint cleanup.                                                                                 |
| `src/components/layout/not-found-content.tsx`                                 | Branded 404 UI with recovery links back to `/` and `/contact`.                                                                                                                                                                                       |
| `src/components/sections/editorial-hero.tsx`                                  | Shared subpage hero featuring breadcrumbs, display heading, optional action button, and `HeroArtwork`.                                                                                                                                               |
| `src/components/sections/hero-artwork.tsx`                                    | Responsive `<Image preload ... />` wrapper enforcing tuned `sizes` breakpoints across mobile, tablet, and desktop layouts.                                                                                                                           |
| `src/components/sections/editorial-motion.tsx`                                | `"use client"` progressive enhancement attaching `IntersectionObserver` arrivals (`.enter-section`, `.home-in-view`) and `requestAnimationFrame` fine-pointer parallax (`--art-x`, `--art-y`) strictly when `prefers-reduced-motion: no-preference`. |
| `src/components/sections/process-section.tsx`                                 | Numbered process list (`studioProcess` or custom steps) used on Homepage and About.                                                                                                                                                                  |
| `src/components/sections/faq-section.tsx` & `src/components/ui/accordion.tsx` | Semantic `<details>`/`<summary>` FAQ accordions that remain accessible even without JavaScript.                                                                                                                                                      |
| `src/components/sections/type-specimen.tsx`                                   | Interactive `"use client"` specimen rendered on `/design-system` to test heading/body scales and contrast pairs.                                                                                                                                     |
| `src/components/shared/site-link.tsx`                                         | Forces full document navigation (`<a>`) instead of Next client routing for editorial routes so WebKit/Safari always refreshes `<head>` title/meta descriptions accurately.                                                                           |
| `src/components/shared/container.tsx` & `section-heading.tsx`                 | Layout container (`.bb-container`) and semantic heading helper (`h1`–`h3` in Space Grotesk).                                                                                                                                                         |
| `src/components/ui/button.tsx`, `card.tsx`, `form-controls.tsx`               | Accessible design-system primitives (`buttonVariants` via `cva`, `Card`, `Input`, `Textarea`, `Select`).                                                                                                                                             |

### Cross-Cutting Utilities (`src/lib/`)

| File                                                   | Purpose & Reason                                                                                                                                                                                                                                                           |
| :----------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/utils.ts`                                     | Exports `cn(...)` combining `clsx` and `tailwind-merge` for safe class composition.                                                                                                                                                                                        |
| `src/lib/env/site-origin.ts`                           | Validates `NEXT_PUBLIC_SITE_URL` / `LEAD_FORM_ORIGIN` (requires `https:` or loopback `http:`, forbids credentials/paths/queries).                                                                                                                                          |
| `src/lib/seo/site.ts`                                  | Computes `siteOrigin`, `indexDeployment`, `canonicalUrl()`, `metadataFor()` (OG + Twitter + robots), `graphFor()` (`Organization`, `WebSite`, `BreadcrumbList`, `Service`, `Article`, `CollectionPage`/`AboutPage`/`ContactPage`/`CreativeWork`), and XSS-safe `jsonLd()`. |
| `src/lib/seo/pages.ts` & `editor.ts` & `page-data.tsx` | Resolves page metadata per route/slug (merging Sanity SEO overrides cleanly) and injects `<script type="application/ld+json">` via `<PageData path={...} />`.                                                                                                              |
| `src/lib/analytics/consent.tsx` & `measure.ts`         | Implements opt-in-only GA4 measurement: loads `gtag.js` inside `/analytics/frame`, strips PII from route dimensions (`reportingPath`), deduplicates accepted lead conversions in `sessionStorage`, and clears cookies/state on withdrawal.                                 |

---

## 6. `src/features/` — Business Domains

### `src/features/leads/` (Contact & Quote Lead Capture)

| File                                                                                      | Purpose & Reason                                                                                                                                                                                                                                                                                                                 |
| :---------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/leads/schema.ts`                                                            | Shared Zod schemas (`contactFields`, `quoteFields`) for both client validation and server handlers, service/budget/timeline options, and email field label mapping.                                                                                                                                                              |
| `src/features/leads/config.ts`                                                            | Parses Turnstile, Resend, Upstash Redis, `LEAD_FROM_EMAIL`, `LEAD_TO_EMAIL` (production) vs `LEAD_TEST_TO_EMAIL` (preview/dev), and `LEAD_FORM_ORIGIN`. Fails closed (`null`) if incomplete.                                                                                                                                     |
| `src/features/leads/providers.ts`                                                         | Implements atomic Upstash Redis Lua scripts (`throttleScript` shared across both routes, `reserveScript` + `finishScript` for 24h message fingerprint deduplication and 30s delivery lease), Cloudflare Turnstile verification (`hostname` + `action` match), HTML/text `makeMail()`, and Resend sending with `Idempotency-Key`. |
| `src/features/leads/handler.ts`                                                           | `submitInquiry(kind, request)` validates MIME/16KB payload cap, strict origin check, proxy IP hashing (`x-vercel-forwarded-for` or `TRUST_PROXY=1` `x-forwarded-for`), throttling, Zod parsing, Turnstile check, and delivery; logs only `{ kind, requestId, outcome, stage }` with zero PII.                                    |
| `src/features/leads/inquiry-form.tsx`, `challenge.tsx`, `inquiry-page.tsx`, `inquiry.css` | Multi-step Quote wizard (5 steps, preserves values across steps/retries with stable `submissionId`) and Contact form (`react-hook-form`), dynamic Turnstile widget loader (`Challenge`), and page layout.                                                                                                                        |

### Other Feature Modules

| File                                                                                                                   | Purpose & Reason                                                                                                                                                                          |
| :--------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/services/catalog.ts` & `service-detail.tsx`                                                              | Offline baseline copy, deliverables, 3-step process, FAQs, and image mappings for all 5 services plus the service detail template (passing `?service=<slug>` into Quote CTAs).            |
| `src/features/portfolio/client-sites.ts`, `model.ts`, `portfolio-index.tsx`, `project-cards.tsx`, `project-detail.tsx` | Disconnected baseline of 4 verified client websites, Zod case-study validators, category filters (`Business websites`, `Personal websites`), and dark portfolio cards / case-study views. |
| `src/features/blog/model.ts`, `blog-index.tsx`, `article-cards.tsx`, `article-detail.tsx`                              | Safe search filter parsing (`q`, `category`, `page`), article pagination/card components, Portable Text rendering, and empty-state directory.                                             |
| `src/features/legal/documents.ts`, `legal-page.tsx`, `legal-text.tsx`                                                  | Holds `privacy` and `terms` editions (`approvedEdition: null` until owner supplies approved copy & date) and renders dated legal sections without CMS overrides.                          |
| `src/features/company/approach.ts` & `home-faqs.ts`                                                                    | Disconnected baseline for `studioProcess` (3 workflow stages) and homepage `initialFaqs` (4 items).                                                                                       |

---

## 7. `src/sanity/` — Sanity CMS Data Layer

| File                                                                                   | Purpose & Reason                                                                                                                                                                                 |
| :------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/sanity/lib/config.ts`                                                             | Validates `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`; returns `null` when disconnected.                                                                                    |
| `src/sanity/lib/public-client.ts`                                                      | Creates read-only `published` perspective client and shared `publishedCache` (`revalidate: 240`, tag `"sanity:published"`).                                                                      |
| `src/sanity/lib/drafts.ts`                                                             | Creates uncached `drafts` perspective client using server-only `SANITY_API_READ_TOKEN`, strictly gated by `draftMode()`.                                                                         |
| `src/sanity/lib/queries.ts` & `src/sanity/types.ts`                                    | GROQ queries (`defineQuery`) for services, settings, projects, and blog articles, plus generated TypeScript query types checked by CI.                                                           |
| `src/sanity/lib/content-model.ts`, `image.ts`, `read.ts`, `projects.ts`, `articles.ts` | Zod validation over Sanity responses, safe dataset-scoped `cdn.sanity.io` image URL builders (`contentImage()`), React per-request `cache()` wrappers, and graceful fallbacks when disconnected. |
| `src/sanity/schemaTypes/index.ts`                                                      | Defines all Sanity schemas (`siteSettings`, `service`, `faq`, `project`, `post`, `author`, `teamMember`, `category`, `testimonial`, `legalPage`, `seoFields`) with validation rules.             |

---

## 8. `public/`, `tests/` & `docs/`

- **`public/`**: Verified WebP images organized by section (`home/`, `services/`, `portfolio/`, `blog/`, `company/`) and original brand logos (`brand/logo-landscape.png`, `brand/logo_white_bg.png`). Every asset is actively referenced in `src/` or `docs/`.
- **`tests/unit/` & `tests/fixtures/`**: 12 Vitest suites covering color contrast (`contrast.test.ts`), origin validation (`site-origin.test.ts`), legal rendering (`legal-text.test.ts`), SEO/sitemap/schema (`seo.test.ts`, `published-seo.test.ts`), Sanity schemas/queries/webhooks (`sanity-content.test.ts`, `sanity-queries.test.ts`, `sanity-webhook.test.ts`), inquiry security & idempotency (`leads.test.ts`), release blockers (`release.test.ts`), portfolio (`portfolio.test.ts`), and blog (`blog.test.ts`).
- **`tests/e2e/`**: 11 Playwright suites verifying homepage, navigation, 200% zoom reflow, services, portfolio, blog, company/legal, lead forms, preview isolation, design system, and SEO across Chromium, Firefox, and WebKit (including axe WCAG 2.2 AA scans and JS-disabled flows).
- **`tests/measurement/`**: 3 production-mode Playwright suites verifying HTTP security headers (`headers.spec.ts`), sitemap/canonical/consent-gated GA4 measurement (`launch.spec.ts`), and `www` 308 redirects / 404 contracts (`release.spec.ts`).
- **`docs/`**: Project specs (`SRS.md`, `SDD.md`), roadmap/status (`ROADMAP.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `ARCHITECTURE_DECISIONS.md`), operational runbooks (`INQUIRIES.md`, `SANITY.md`, `SEO_ANALYTICS.md`, `PERFORMANCE.md`, `RELEASE_QA.md`, `LAUNCH.md`, `DESIGN_SYSTEM.md`), and this guide.

---

## 9. Developer Quick-Reference: Where to Edit Common Things

- **Change homepage text or sections:** [page.tsx](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/app/(marketing)/page.tsx) & [editorial.css](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/app/(marketing)/editorial.css)
- **Change header/footer links or add Phase 2 links manually:** [navigation.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/config/navigation.ts) & [site-shell.tsx](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/components/layout/site-shell.tsx)
- **Update service offerings / FAQs (disconnected mode):** [catalog.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/services/catalog.ts), [home-faqs.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/company/home-faqs.ts)
- **Add/edit portfolio sites (disconnected mode):** [client-sites.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/portfolio/client-sites.ts)
- **Publish approved Privacy Policy & Terms:** [documents.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/legal/documents.ts)
- **Modify lead form fields, validation, or email formatting:** [schema.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/leads/schema.ts), [providers.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/leads/providers.ts), [handler.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/features/leads/handler.ts)
- **Update page SEO titles, descriptions, or Schema.org JSON-LD:** [pages.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/lib/seo/pages.ts) & [site.ts](file:///e:/BeyondBravion/Beyond%20Bravion Codex/beyond-bravion/src/lib/seo/site.ts)
