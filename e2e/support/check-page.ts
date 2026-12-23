import type { Difference } from "../contract/differences"
import { baseURL } from "./env"
import { expect, test } from "./test"
import { expectReferenceText } from "./text"

/** Address the site declares to search engines, whatever host serves it. */
const CANONICAL_ORIGIN = "https://www.derivadaengenharia.com"
export const PERMANENT = [301, 308]

export interface PageContract {
    path: string
    /** Name of the reference file in e2e/snapshots/text, without `.txt`. */
    reference: string
    title: string
    description: string
    heading: string
    /** Text that differs on purpose from the reference. */
    textDifferences?: Difference[]
}

/** What every page must do. Each page has its own file in e2e/tests/pages. */
export function checkPage(contract: PageContract) {
    const { path, title, description, heading } = contract

    test(`${path} abre com o conteúdo principal, mesmo sem JavaScript`, async ({
        browser,
        request,
    }) => {
        const response = await request.get(path, { maxRedirects: 0 })
        expect(response.status()).toBe(200)

        const context = await browser.newContext({
            baseURL,
            javaScriptEnabled: false,
        })
        const page = await context.newPage()
        await page.goto(path)
        await expect(
            page.getByRole("heading", { level: 1, name: heading })
        ).toBeVisible()
        await context.close()
    })

    test(`${path} mantém os textos`, async ({ page }) => {
        await page.goto(path)
        await expectReferenceText(
            page.getByRole("main"),
            contract.reference,
            contract.textDifferences
        )
    })

    test(`${path} tem título, descrição e endereço canônico`, async ({
        page,
    }) => {
        await page.goto(path)
        await expect(page).toHaveTitle(title)
        await expect(page.locator("meta[name=description]")).toHaveAttribute(
            "content",
            description
        )
        await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
            "href",
            new URL(path, CANONICAL_ORIGIN).href
        )
    })

    if (path === "/") return
    test(`${path}/ redireciona de forma permanente para o endereço sem barra`, async ({
        request,
    }) => {
        const response = await request.get(`${path}/?origem=teste`, {
            maxRedirects: 0,
        })
        expect(PERMANENT).toContain(response.status())
        const location = new URL(response.headers().location, baseURL)
        expect(location.pathname + location.search).toBe(`${path}?origem=teste`)
    })
}
