# Project status

**2026-12-02 · M03 global layout and navigation under review.** The owner accepted M01 and M02. GitHub PR #1 merged into main before PR #2 merged into the M01 branch. The M03 branch integrates the accepted design system with main. M04–M14 are pending.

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
2. Review the M03 pull request and its hosted checks. The owner retains merge approval.

## Outstanding owner decisions

The source decision register (SRS section 10) remains open. D-01 covers domain, hosting budget, business mailbox and sender. D-02 covers audience, service area, language and copy. D-03 covers accessible brand tokens, type and logo variants. D-04 covers verified portfolio, testimonials, team and optional links. D-05 covers legal text, data retention, consent and inquiry policy. D-06 covers CMS roles, monitoring, rate-limiter provider, backup schedule and operational owner. D-07 covers budget ranges, quality thresholds, browser coverage and acceptance exceptions.
