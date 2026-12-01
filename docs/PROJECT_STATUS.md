# Project status

**2026-12-01 · M01 implementation under review.** M02–M14 are pending. M01 acceptance requires a protected Vercel preview and owner approval.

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
2. Review the pull request and its hosted checks. The owner controls merge and authorization to begin M02.

## Outstanding owner decisions

The source decision register (SRS section 10) remains open. D-01 covers domain, hosting budget, business mailbox and sender. D-02 covers audience, service area, language and copy. D-03 covers accessible brand tokens, type and logo variants. D-04 covers verified portfolio, testimonials, team and optional links. D-05 covers legal text, data retention, consent and inquiry policy. D-06 covers CMS roles, monitoring, rate-limiter provider, backup schedule and operational owner. D-07 covers budget ranges, quality thresholds, browser coverage and acceptance exceptions.
