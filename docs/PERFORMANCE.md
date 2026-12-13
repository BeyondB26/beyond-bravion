# Mobile performance and responsive verification

## M12 measurements · 11 December 2026

A local production build served the public routes over loopback on Windows with Node.js 24.24.0 and pnpm 10.34.9. Lighthouse 13.8.0 used its default simulated mobile throttling in Playwright Chromium 159.0.8154.6. Each route received three runs with a fresh browser profile per run. The Next.js server and image cache persisted across runs. The build used production indexing with analytics disabled and no live provider credentials. The blog and portfolio listings reflect the content available to that build.

Each column shows its own median. TTFB is the simulated navigation metric. TBT measures main-thread blocking during load. INP needs interaction data from real visits.

| Route                | Performance | Accessibility | Best practices | SEO | LCP (s) | CLS | TBT (ms) | TTFB (ms) | Transfer (KiB) |
| -------------------- | ----------: | ------------: | -------------: | --: | ------: | --: | -------: | --------: | -------------: |
| `/`                  |         100 |           100 |            100 | 100 |    1.51 |   0 |     26.0 |       455 |          314.8 |
| `/services`          |         100 |           100 |            100 | 100 |    1.59 |   0 |     26.5 |       455 |          376.4 |
| `/services/branding` |         100 |           100 |            100 | 100 |    1.29 |   0 |     28.5 |       455 |          276.3 |
| `/about`             |         100 |           100 |            100 | 100 |    1.29 |   0 |     45.0 |       454 |          302.9 |
| `/portfolio`         |         100 |           100 |            100 | 100 |    1.44 |   0 |     29.0 |       455 |          278.5 |
| `/blog`              |         100 |           100 |            100 | 100 |    1.21 |   0 |     49.5 |       455 |          271.0 |
| `/contact`           |          98 |           100 |            100 | 100 |    1.51 |   0 |    166.4 |       455 |          342.9 |
| `/get-a-quote`       |          98 |           100 |            100 | 100 |    1.59 |   0 |    145.0 |       455 |          346.8 |

All eight routes met the SRS category targets of 95 for performance, 98 for accessibility, 95 for best practices and 95 for SEO. On the homepage the median transfer fell from 382,460 to 322,377 bytes (15.7%). At a 768 px viewport and 1× pixel density, the branding hero now uses a 384 px image candidate for a 320 px slot. The previous stacked layout requested 828 px and occupied 688 px vertically. The refined hero occupies 416 px.

## Reproduce the audit

1. Use the pinned Node 24 and pnpm versions. Run `pnpm install --frozen-lockfile --strict-peer-dependencies` and `pnpm exec playwright install chromium`.
2. Set `VERCEL_ENV=production` in the build and server environments. Leave optional analytics and provider settings unset to reproduce the local baseline.
3. Run `pnpm build`, then `pnpm start --hostname 127.0.0.1 --port 3100`.
4. In a second terminal run `pnpm audit:mobile http://127.0.0.1:3100`. Append paths to limit the audit. The runner prints each sample and route median as JSON and fails if any route misses a category target.

## Responsive and motion coverage

Playwright exercises the public layouts at 320, 375, 768, 1024 and 1440 CSS px, the tablet hero's image selection, narrow footer wrapping, pointer cancellation, reduced motion and keyboard access to the expanded landscape menu. A Chromium-specific check doubles the browser's default text size at 320 and 375 px across nine templates. It verifies access to the primary quote link and service navigation. The existing suites cover article and case-study fixtures, inquiry validation, keyboard and axe checks.

## Outstanding acceptance

The owner confirmed that a protected Vercel preview is unavailable. Repeat the mobile audit on the protected deployment with representative published content and its actual CDN, then record the medians. Hands-on screen-reader and device review remain open. After launch, verify the field p75 targets of LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 when sufficient traffic is available. The diagnostic TTFB target is ≤800 ms.
