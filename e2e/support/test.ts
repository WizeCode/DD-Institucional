import { test as base, expect } from "@playwright/test"
import { NO_EMAIL_URL } from "../site/ports.mjs"
import { baseURL } from "./env"
import { submissionBlock } from "./submission-guard"
import { passTurnstile } from "./turnstile"

const siteOrigins = [new URL(baseURL).origin, NO_EMAIL_URL]

/**
 * Every spec imports `test` from here. The browser only reaches the site under
 * test, so no run ever calls a third party, and Turnstile is simulated. Writes
 * to an address that may not receive submissions are cut at the network, no
 * matter what the spec does.
 */
export const test = base.extend<{ isolation: void }>({
    isolation: [
        async ({ context }, provide) => {
            await context.route(
                (url) =>
                    url.protocol.startsWith("http") &&
                    (!siteOrigins.includes(url.origin) ||
                        submissionBlock(url.href) !== null),
                (route) =>
                    siteOrigins.includes(
                        new URL(route.request().url()).origin
                    ) && ["GET", "HEAD"].includes(route.request().method())
                        ? route.fallback()
                        : route.abort()
            )
            await passTurnstile(context)
            await provide()
        },
        { auto: true },
    ],
})

export { expect }
