# BeyondBravion

Official digital marketing and web development agency website. **Elevating Brands, Empowering Business.**

The agency homepage at `/` is statically prerendered. It includes the five service links, studio introduction, project process, FAQs and quote entry points. The original logo and both fonts are served locally. The unlisted `/design-system` route retains the M02 review specimen.

## Local development

Install Node.js **24.22.3** (see `.nvmrc`) and **pnpm 10.34.9** (see `packageManager`). With that Node version active:

```sh
npm install --global pnpm@10.34.9
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm dev
```

Open http://localhost:3000. For optional local configuration, copy `.env.example` to `.env.local`. Leave the canonical origin blank until an approved origin is available. A configured value must be an HTTPS origin or a local loopback HTTP origin. The site retains the prelaunch noindex policy.

## Verification

```sh
pnpm audit --audit-level high
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

On a fresh Linux runner, add `--with-deps` to the browser install command. Playwright starts the built app on 127.0.0.1:3100. Run `pnpm build` before the browser suite. To inspect the production build manually, run `pnpm start`. Run `pnpm format` to apply Prettier. Source transcriptions and the generated lockfile are excluded from reformatting.

Pull requests to main run the same quality checks on Ubuntu with read-only repository permissions, including a Gitleaks history scan. Browser coverage includes Chromium, Firefox and WebKit, automated axe checks and the five SDD viewport widths.

## Where code belongs

| Path                                               | Responsibility                                             |
| -------------------------------------------------- | ---------------------------------------------------------- |
| `src/app/(marketing)`, `src/app/layout.tsx`        | Static-first routes, root metadata and fonts               |
| `src/components/{ui,layout,sections,forms,shared}` | Reusable presentation and interactive components           |
| `src/features/{services,portfolio,blog,leads}`     | Feature-specific logic and composition                     |
| `src/lib/{env,seo,security,analytics}`             | Configuration validation and shared integration boundaries |
| `src/sanity/{lib,schemaTypes}`                     | Future CMS reads, publishing and schemas (M07)             |
| `src/config`, `src/types`                          | Brand constants and shared types                           |
| `public/brand`                                     | Original owner-supplied assets                             |
| `tests/{unit,e2e}`, `.github/workflows`            | Unit and production browser checks, CI                     |

Tailwind 4 is configured through PostCSS and CSS theme mappings. The shadcn/ui manual setup uses `components.json`, the `@/*` alias and `cn` in `src/lib/utils.ts`. The eight M02 primitives and their accessibility contracts are documented in the [design system](docs/DESIGN_SYSTEM.md). CMS routes, lead endpoints and analytics enter in their scheduled milestones.

## Environments and protected previews

Use distinct credentials for local development, Vercel Preview and Production. Only `NEXT_PUBLIC_*` values are browser-visible. The names reserved for later integrations are listed in `.env.example`. Never reuse production sender credentials or live recipients in preview.

In the owner-approved Vercel Pro team, link this repository as a Next.js project with Node 24.x. Use `main` as the production branch. Enable Vercel Authentication under **Settings → Deployment Protection** with coverage for preview deployments before creating or sharing the branch preview. The checked-in Vercel configuration supplies the frozen install and build commands. Verify that a signed-out private window is challenged and an authorized reviewer can load the homepage. Record that evidence and the preview URL in [project status](docs/PROJECT_STATUS.md). [Vercel Authentication documentation](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication)

## Global layout and navigation

The marketing route group uses a shared header, main landmark and footer. Native disclosures support the service menu and compact navigation. The client navigation adds Escape dismissal, focus restoration and current-page state. The responsive header keeps the quote link visible while the mobile menu is closed.

Edit `src/config/navigation.ts` to maintain the approved link destinations. During development, the catch-all marketing route prerenders only the entries in `previewDestinations`. When a milestone adds a dedicated page, remove its path from that preview list while retaining its navigation link. Unknown paths return HTTP 404. Keep contact addresses and optional social destinations hidden until verified.

## Project records

- [Requirements](docs/SRS.md) and [design](docs/SDD.md) transcribe the supplied v1.0 Word documents.
- [Roadmap](docs/ROADMAP.md) and [project status](docs/PROJECT_STATUS.md) track scope, decisions and evidence.
- [Architecture decisions](docs/ARCHITECTURE_DECISIONS.md), [changelog](docs/CHANGELOG.md) and [engineering instructions](AGENTS.md) govern development.
