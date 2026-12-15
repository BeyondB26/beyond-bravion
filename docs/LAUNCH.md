# BeyondBravion release and handover

## Decision on 15 December 2026

**Hold production.** The owner approved `https://beyondbravion.com` and confirmed Pro hosting is pending. The Beyond Bravion team reports Hobby, with no project linked to this repository. Vercel reports both the apex and www host as misconfigured. The owner still needs to supply the approved Privacy Policy and Terms with effective dates. [Vercel commercial use](https://vercel.com/docs/limits/fair-use-guidelines)

## Before directing traffic

1. Confirm the approved Pro team. Create or link the Next.js project to `BeyondB26/beyond-bravion` with Node 24 and the repository build settings. Enable Vercel Authentication on previews. Verify that a signed-out session receives a challenge and an authorized reviewer can access the preview. Record the reviewed SHA and CI result.
2. Use separate Preview and Production values from [.env.example](../.env.example). Set `NEXT_PUBLIC_SITE_URL=https://beyondbravion.com` for both. Confirm the exact preview origin for inquiry POSTs. Configure production Sanity, editor and publisher roles, scoped tokens, signed webhook and the published service catalog. Confirm the four client projects have the approved material needed for connected-mode publication. Rehearse a publish and removal in staging. [CMS guide](SANITY.md)
3. Configure the verified Resend sender, Turnstile hostnames and Upstash store separately per environment. Match a synthetic contact inquiry and quote against the test inbox. Record reference, time and outcome. Confirm authorized production recipient, retention and deletion procedures. [Inquiry guide](INQUIRIES.md)
4. Obtain owner approval for final content, contact details, both dated legal documents, analytics and consent handling. Enter approved editions in [documents.ts](../src/features/legal/documents.ts). Check the contact and quote flows with keyboard, screen reader, desktop and mobile devices. Record any owner-approved exception with its remediation.
5. Assign incident and backup owners. Export the intended dataset and confirm an isolated restore, app rollback, uptime alert and inquiry failure notification. Record the backup checksum and recovery target in the restricted operations record. If this is the first deployment, agree on a fallback domain destination before switching traffic. [Recovery and acceptance rehearsals](RELEASE_QA.md)
6. Confirm CI and protected preview results, then obtain owner review and merge approval. In the Vercel project, confirm both domain names and the DNS values assigned to that project. Preserve existing mail and verification records. Verify the production build and domain assignments before switching traffic.

## Build and smoke tests

Vercel runs `pnpm release:check && pnpm build`. The check uses exported environment variables. It allows a preview to build with disconnected providers and checks the production origin, legal editions, CMS configuration, inquiry settings and analytics pairing for Production. A passing configuration check still requires the live evidence above. Keep analytics disabled until consent and the real measurement ID are approved. The ordinary `pnpm build` remains available for local review. CI runs the public artifact and SEO rehearsal with synthetic settings.

Once the approved build serves the domain, run `pnpm release:smoke` with the pinned Playwright Chromium installed. This read-only check uses the canonical HTTPS host and the www host, with JavaScript disabled. It checks the twelve primary, service and quote routes, sitemap membership, crawl directives, canonical URLs, form destinations, permanent redirect, 404 behavior, both legal dates and public inquiry configuration. It sends no inquiries. Separately confirm approved live receipt, CMS refresh, consent controls and monitoring. On failure, pause sign-off and use the recovery guide.

## Close the release

Record the production SHA, deployment ID, DNS and TLS results, smoke run, receipt references, CMS evidence, incident contact and owner decision. Verify Search Console ownership and submit `https://beyondbravion.com/sitemap.xml` after launch. Track indexing and field Core Web Vitals as traffic accrues. Provide the editor and operator with their assigned access and the guides above. Tag the verified production commit `v1.0.0` after production verification and sign-off. [Search and measurement](SEO_ANALYTICS.md)
