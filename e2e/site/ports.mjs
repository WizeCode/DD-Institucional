/** Production build. Not WC's port, so both suites can run at once. */
export const SITE_URL = "http://127.0.0.1:3200"
/** Preview build of the same code, the one staging publishes. */
export const STAGING_URL = "http://127.0.0.1:3201"
/** Production build whose backup e-mail is always refused. */
export const NO_EMAIL_URL = "http://127.0.0.1:3202"
/** Production build configured with the webhook of staging. */
export const WRONG_WEBHOOK_URL = "http://127.0.0.1:3203"
/** Simulated destinations of the form: Turnstile and n8n. */
export const STUB_URL = "http://127.0.0.1:4210"
/** Values the site under test is configured with. */
export const FAKE_WEBHOOK_SECRET = "e2e-fake-webhook-secret"
export const FAKE_TURNSTILE_SECRET = "e2e-fake-turnstile-secret"
/** Everything the local site writes to its log. */
export const SITE_LOG = ".cloudflare/e2e/site.log"
