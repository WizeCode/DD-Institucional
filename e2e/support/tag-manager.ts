import type { BrowserContext } from "@playwright/test"
import { baseURL, stagingURL } from "./env"

/** The address visitors use, the only one where the site loads GTM. */
export const PRODUCTION = "https://www.derivadaengenharia.com"
export const STAGING = "https://staging.site.derivadaengenharia.com"
const GTM = "https://www.googletagmanager.com"

/** What reached the data layer, in order; `["page", path]` marks a new page. */
export type DataLayerEntry = unknown[]

/**
 * Shows each build at its own address, production and staging, with a fake GTM. All of them are answered here, so no request leaves the machine.
 */
export async function visitByAddress(context: BrowserContext) {
    const dataLayer: DataLayerEntry[] = []
    const gtmRequests: string[] = []

    for (const [address, build] of [
        [PRODUCTION, baseURL],
        [STAGING, stagingURL ?? baseURL],
    ])
        await context.route(`${address}/**`, async (route) => {
            const { pathname, search } = new URL(route.request().url())
            await route.fulfill({
                response: await route.fetch({
                    url: build + pathname + search,
                }),
            })
        })
    await context.route(`${GTM}/**`, (route) => {
        gtmRequests.push(route.request().url())
        return route.fulfill({ contentType: "text/javascript", body: "" })
    })

    // Recorded outside the page, so that the entries survive a reload.
    await context.exposeFunction("recordEntry", (entry: DataLayerEntry) => {
        dataLayer.push(entry)
    })
    await context.addInitScript(() => {
        const record = (entry: unknown[]) =>
            (
                window as unknown as { recordEntry(entry: unknown[]): void }
            ).recordEntry(entry)
        const queue: unknown[] = []
        queue.push = (...items) => {
            for (const item of items)
                // GTM only reads a consent command from an `arguments` object.
                record(
                    Object.prototype.toString.call(item) ===
                        "[object Arguments]"
                        ? [...(item as unknown[])]
                        : ["event", (item as { event?: string }).event]
                )
            return Array.prototype.push.apply(queue, items)
        }
        Object.assign(window, { dataLayer: queue })
        record(["page", location.pathname])
    })
    return { dataLayer, gtmRequests }
}
