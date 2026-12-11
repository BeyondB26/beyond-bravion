# Contact and quote operations

The contact form and five-step quote form post to `/api/contact` and `/api/quote`. Service-page links preselect the service in the quote. Form entries stay in page memory across steps and recoverable errors. Closing or reloading the page clears them.

## Configure an environment

| Variable                                                 | Value                                                                                                                                                                                      |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `LEAD_FORM_ORIGIN`                                       | Exact HTTPS origin visitors open. For a Vercel preview the default is its deployment hostname, otherwise the canonical site origin. Set this explicitly when using a stable preview alias. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Paired keys for a widget allowing the form hostname. Server verification expects the action `contact` or `quote`.                                                                          |
| `RATE_LIMIT_STORE_URL`, `RATE_LIMIT_STORE_TOKEN`         | HTTPS REST endpoint and write-capable token for the environment's Upstash Redis database.                                                                                                  |
| `RATE_LIMIT_KEY_SECRET`                                  | Environment-specific random secret of at least 32 characters for keyed digests. Keep it stable across instances and deployments.                                                           |
| `RESEND_API_KEY`, `LEAD_FROM_EMAIL`                      | Sending key and plain sender address on a verified domain.                                                                                                                                 |
| `LEAD_TEST_TO_EMAIL`                                     | Required test inbox for local and preview environments.                                                                                                                                    |
| `LEAD_TO_EMAIL`                                          | Approved agency recipient for Vercel Production.                                                                                                                                           |

Scope credentials separately in Vercel and redeploy. Use a sender and test inbox authorized for staging. Missing configuration disables sending and the API returns a temporary failure. Use the provider setup guides for [Turnstile verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Upstash REST](https://upstash.com/docs/redis/features/restapi) and [Resend domains](https://resend.com/docs/dashboard/domains/introduction).

## What the application records

Each requester has five attempts per 15-minute window shared by both routes. On Vercel, the server hashes the platform-supplied requester IP. Requests without a trusted IP share one bucket. Redis holds counters, keyed message digests and opaque submission identifiers. A 30-second reservation coordinates simultaneous sends, and the deduplication record expires after 24 hours. The same unchanged retry uses the original Resend key. The inquiry text and reply address go to the authorized mailbox through Resend. Application logs contain the inquiry type, request identifier and outcome. Visitor acknowledgments are disabled. Mailbox access, retention, deletion and consent wording await owner approval. [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)

## Verify on a protected preview

1. Configure the staging environment, open its approved origin and complete one contact inquiry and one multi-service quote with synthetic details.
2. Check provider acceptance, then inspect the test inbox for both messages. Match the on-screen reference, service choices, body and Reply-To. Record receipt evidence without personal information.
3. Confirm failed or expired verification prevents sending. Retry a temporary error with the same details and verify only one message reaches the inbox. Confirm the sixth attempt inside the window is throttled.
4. Verify approved direct contact links with the owner. Confirm the preview challenges a signed-out visitor. Record the results in project status.

The automated browser suite uses simulated providers. CI also runs the actual limiter and reservation scripts against an isolated Redis socket. A developer with Redis installed can set `M10_TEST_REDIS_SOCKET` to a dedicated disposable Unix socket before running `pnpm test`.
