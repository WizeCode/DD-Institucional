import type { BrowserContext, Page } from "@playwright/test"

export const TURNSTILE = "https://challenges.cloudflare.com"
export const TURNSTILE_SCRIPT = `${TURNSTILE}/turnstile/v0/api.js*`

/** What the real widget reports to the page, by the name of its option. */
type Report =
    | "callback"
    | "before-interactive-callback"
    | "expired-callback"
    | "error-callback"

/**
 * Puts a widget controlled by the test in place of Cloudflare's. No test calls
 * the real one; the simulated server decides which tokens are valid.
 */
async function replaceWidget(target: BrowserContext | Page, onRender: string) {
    await target.route(TURNSTILE_SCRIPT, (route) => {
        const onload = new URL(route.request().url()).searchParams.get("onload")
        return route.fulfill({
            contentType: "text/javascript",
            body: `
                // The sizes that Cloudflare documents for each option.
                function draw(target, size) {
                    const box = document.createElement("div")
                    box.dataset.testid = "caixa-turnstile"
                    box.style.cssText =
                        size === "compact"
                            ? "width: 150px; height: 140px"
                            : "width: 100%; min-width: 300px; height: 65px"
                    const container =
                        typeof target === "string"
                            ? document.querySelector(target)
                            : target
                    container.append(box)
                }
                window.turnstile = {
                    render(container, options) {
                        window.reportTurnstile = (name, value) => {
                            options[name](value)
                            if (name === "before-interactive-callback")
                                draw(container, options.size)
                        }
                        ${onRender}
                        return "teste"
                    },
                    ready: (callback) => callback(),
                    execute() {}, remove() {}, reset() {},
                    getResponse: () => "teste",
                    isExpired: () => false,
                }
                window[${JSON.stringify(onload)}]?.()
            `,
        })
    })
}

/** Each widget passes at once, with a token the server accepts one time. */
export const passTurnstile = (target: BrowserContext | Page) =>
    replaceWidget(
        target,
        `setTimeout(() => options.callback("valid-" + crypto.randomUUID()))`
    )

/** The visitor passes in the browser, but the server refuses the token. */
export const forgeTurnstile = (page: Page) =>
    replaceWidget(page, `setTimeout(() => options.callback("refused"))`)

/** The widget loads and stays silent until `reportTurnstile()`. */
export const holdTurnstile = (page: Page) => replaceWidget(page, "")

export const blockTurnstile = (page: Page) =>
    page.route(`${TURNSTILE}/**`, (route) => route.abort())

export async function reportTurnstile(page: Page, name: Report, value = "") {
    await page.waitForFunction(() => "reportTurnstile" in window)
    await page.evaluate(
        ([name, value]) =>
            (
                window as unknown as {
                    reportTurnstile(name: string, value: string): void
                }
            ).reportTurnstile(name, value),
        [name, value]
    )
}
