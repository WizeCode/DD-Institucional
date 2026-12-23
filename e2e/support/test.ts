import { test as base, expect } from "@playwright/test"
import { baseURL } from "./env"

/**
 * Every spec imports `test` from here. The browser only reaches the site under
 * test, so no run ever calls a third party.
 */
export const test = base.extend<{ isolation: void }>({
    isolation: [
        async ({ context }, provide) => {
            await context.route(
                (url) =>
                    url.protocol.startsWith("http") &&
                    url.origin !== new URL(baseURL).origin,
                (route) => route.abort()
            )
            await provide()
        },
        { auto: true },
    ],
})

export { expect }
