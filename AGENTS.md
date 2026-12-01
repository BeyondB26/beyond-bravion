# BeyondBravion engineering instructions

Read [the SRS](docs/SRS.md), [the SDD](docs/SDD.md), [the roadmap](docs/ROADMAP.md), [project status](docs/PROJECT_STATUS.md) and [decisions](docs/ARCHITECTURE_DECISIONS.md) before changing the project. Preserve owner-approved requirements, architecture, brand and the original logo. Ask the owner before changing scope or resolving an outstanding business decision.

## Delivering a milestone

- Work through M01–M14 in order on a separate feature branch per milestone. The owner must approve M01 before M02 begins.
- Use Conventional Commits. Open a pull request for review. Obtain explicit owner approval before merging.
- Use Node.js 24, the pinned pnpm version and a frozen lockfile. Review compatibility, peer dependencies, audit results and any major upgrade.
- Run the checks documented in README. Record actual results and outstanding acceptance checks in project status and implementation history. Mark a milestone complete only when its exit criteria are satisfied.

## Architecture and interface

- Use the Next.js App Router modular monolith, strict TypeScript, static-first public routes and server components by default. Isolate client interactions and server integrations.
- Use the approved brand colors, Space Grotesk and Inter with next/font, semantic HTML, mobile-first responsive layouts and WCAG 2.2 AA as the accessibility target. Validate contrast and interaction states before design sign-off.
- Keep Sanity access, mail transport, preview authentication and shared abuse controls behind server boundaries. Use Route Handlers for inquiry transport. Release 1 excludes Express, a custom CMS and a separate customer database.
- Publish only verified brand, team, project and testimonial claims. Keep draft content isolated. Prioritize accessibility, SEO, performance and security.

## Secrets and operations

Track placeholder names in .env.example. Store actual credentials outside Git. Separate development, preview and production environments. Use test recipients for nonproduction mail. Keep lead PII out of logs and analytics. Require protected Vercel previews before sharing draft work. Record project decisions, changelog entries and verification evidence alongside code.
