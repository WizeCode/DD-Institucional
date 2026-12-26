import type { Page } from "@playwright/test"
import { expected, type Difference } from "../contract/differences"
import { baseURL } from "./env"
import { expect, test } from "./test"
import { expectReferenceText } from "./text"

/** Address the site declares to search engines, whatever host serves it. */
const CANONICAL_ORIGIN = "https://www.derivadaengenharia.com"
const PERMANENT = [301, 308]

const slashInAddress = (path: string): Difference => ({
    reason: "O endereço canônico e o de compartilhamento perdem a barra final, como o endereço novo de cada página (#1).",
    before: `${CANONICAL_ORIGIN}${path}/`,
    after: `${CANONICAL_ORIGIN}${path}`,
})

/** The home page is only a slash: nothing changes there. */
const address = (path: string) =>
    path === "/" ? `${CANONICAL_ORIGIN}/` : expected(slashInAddress(path))

const meta = (page: Page, name: string) =>
    page.locator(`meta[name="${name}"], meta[property="${name}"]`)

interface PageContract {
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

    test.describe("sem JavaScript", () => {
        test.use({ javaScriptEnabled: false })

        test(`${path} abre com o conteúdo principal`, async ({
            page,
            request,
        }) => {
            const response = await request.get(path, { maxRedirects: 0 })
            expect(response.status()).toBe(200)

            await page.goto(path)
            await expect(
                page.getByRole("heading", { level: 1, name: heading })
            ).toBeVisible()
        })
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
            address(path)
        )
    })

    test(`${path} permite prévias completas nos buscadores`, async ({
        page,
    }) => {
        await page.goto(path)
        const content = await meta(page, "robots").getAttribute("content")
        // A set: order and spacing mean nothing to a crawler.
        expect(
            content
                ?.split(",")
                .map((item) => item.trim())
                .sort()
        ).toEqual([
            "follow",
            "index",
            "max-image-preview:large",
            "max-snippet:-1",
            "max-video-preview:-1",
        ])
    })

    test(`${path} tem os dados de compartilhamento`, async ({ page }) => {
        await page.goto(path)
        for (const [name, content] of Object.entries({
            "og:url": address(path),
            "og:site_name": "Derivada Engenharia",
            "og:locale": "pt_BR",
            "og:type": path === "/" ? "website" : "article",
            "og:title": title,
            "og:description": description,
            "twitter:card": "summary",
            "twitter:locale": "pt_BR",
            "twitter:title": title,
            "twitter:description": description,
            "twitter:url": address(path),
        }))
            await expect
                .soft(meta(page, name), name)
                .toHaveAttribute("content", content)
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
