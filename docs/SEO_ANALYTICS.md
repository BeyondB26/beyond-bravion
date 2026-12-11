# Search and measurement

The owner approved `https://beyondbravion.com` as the canonical origin. Local and preview builds emit production canonical and social links, a noindex directive, a disallow-all robots file and an empty sitemap. A Vercel Production build enables indexing for eligible pages. It permanently redirects the www host to the apex, preserving the path and query. Both domains require DNS, TLS and Vercel domain configuration.

## Publication

The sitemap reads the same published service, project and article records that the routes render. It includes every article page and portfolio category. Missing records, drafts, scheduled posts, external client sites, canonical aliases, CMS noindex entries, and unapproved legal editions are excluded. Sitemap and social cards revalidate every four minutes. The existing signed webhook expires published data. Keep canonical overrides for editorially justified equivalents. There are no historical page moves in the supplied requirements.

Eligible pages publish Open Graph and Twitter card metadata. The generated fallback is a 1200 × 630 branded card. Published articles and case studies use the content cover by default. An editor can choose a Sanity social image. JSON-LD uses the visible organization, service, article and breadcrumb information.

## Search Console acceptance

1. Add the Domain property for `beyondbravion.com` and verify using the DNS record Google supplies. For a URL-prefix property using HTML verification, put the provided token in `GOOGLE_SITE_VERIFICATION` in Vercel Production and redeploy.
2. After DNS, TLS and production launch, verify the www redirect and inspect the homepage, service, and a published article in URL Inspection. Check the rendered structured data against the public content.
3. Submit `https://beyondbravion.com/sitemap.xml` in the verified property. Record the processing result and monitor indexing reports. [Google ownership verification](https://support.google.com/webmasters/answer/9008080) · [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## GA4 consent and event contract

Keep `ANALYTICS_CONSENT_MODE` and `NEXT_PUBLIC_GA_ID` unset until the owner approves the visitor-facing preference text and policy, and supplies the GA4 web stream. After approval, set the mode to `opt-in` and the ID to the appropriate `G-…` value in Production, then redeploy. Turn off enhanced measurement in the stream to keep collection limited to the application event contract. Keep advertising features disabled.

The visitor can allow, decline or withdraw analytics from the preference control after the page footer. Grant loads the Google tag in a dedicated same-origin document with an empty body and no referrer. Decline and withdrawal disable the tag. Withdrawal removes its document, app-prefixed analytics cookies and stored lead deduplication references. The preference is stored locally and synchronized across open tabs. When browser storage is unavailable, the choice applies to the current document.

| Event                             | Trigger                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `page_view`                       | A visitor with analytics enabled opens an eligible public route.                 |
| `service_view`, `portfolio_view`  | An eligible service detail, portfolio directory, filter or case study is viewed. |
| `quote_start`                     | First successful advance from service selection in the quote.                    |
| `contact_click`, `whatsapp_click` | An approved contact destination or a marked WhatsApp link is activated.          |
| `generate_lead`, `quote_submit`   | The inquiry API confirms acceptance. A quote emits both events.                  |

Only controlled route labels and the inquiry type are passed as application event parameters. Content detail slugs are generalized. Query strings, fragments, document referrers, typed values, email addresses and inquiry references are excluded. Acceptance references are used only for in-tab deduplication after consent.

Before live acceptance, use the approved test stream and GA4 DebugView to verify allow, decline, withdrawal, repeated navigation, failed delivery and one accepted inquiry per form. Check request payloads and record the event counts. [Google consent guidance](https://developers.google.com/tag-platform/security/guides/consent) · [DebugView](https://support.google.com/analytics/answer/7201382)

## Reproduce automated checks

The ordinary production build and Playwright suite run in preview indexing mode by default. CI then rebuilds with `VERCEL_ENV=production`, `NEXT_PUBLIC_GA_ID=G-TESTM11000`, `ANALYTICS_CONSENT_MODE=opt-in` and a public verification fixture. It runs `pnpm exec playwright test --config playwright.measurement.config.ts` against that build. The browser intercepts the Google tag and simulates inquiry delivery. Real Search Console ownership, GA4 receipt and mailbox delivery require their respective staging or production services.
