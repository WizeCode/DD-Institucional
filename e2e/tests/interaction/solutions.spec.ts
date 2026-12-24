import type { Page } from "@playwright/test"
import { expect, test } from "../../support/test"

const PATH = "/solucoes/quadro-eletrico"

const menu = (page: Page) => page.getByRole("banner")
const contact = (page: Page) =>
    page
        .getByRole("main")
        .getByRole("heading", { level: 2, name: "SOLICITE UM ORÇAMENTO" })

/** The cookie notice covers part of the page until it is answered. */
async function openPage(page: Page) {
    await page.goto(PATH)
    await page.getByRole("button", { name: "Negar" }).click()
}

for (const name of ["CONTATO", "ORÇAMENTO"])
    test(`${name} leva ao formulário da própria página`, async ({ page }) => {
        await openPage(page)
        await expect(contact(page)).not.toBeInViewport()
        await menu(page).getByRole("link", { name, exact: true }).click()
        await expect(page).toHaveURL(`${PATH}#contato`)
        await expect(contact(page)).toBeInViewport()
    })

test("o menu destaca a Solução atual", async ({ page }) => {
    await openPage(page)
    await menu(page)
        .getByRole("link", { name: "SOLUÇÕES", exact: true })
        .hover()
    const link = (name: string) =>
        menu(page).getByRole("link", { name, exact: true })
    await expect(link("QUADRO ELÉTRICO")).toHaveAttribute(
        "aria-current",
        "page"
    )
    await expect(link("QUADRO ELÉTRICO")).toHaveCSS("color", "rgb(253, 220, 3)")
    await expect(link("SEGURANÇA")).not.toHaveAttribute("aria-current")
})

test("o ícone de Compatibilidade Universal é o do site antigo", async ({
    page,
}) => {
    await page.goto("/solucoes/automacao")
    const icon = page
        .getByRole("listitem")
        .filter({ hasText: "Compatibilidade Universal" })
        .locator("svg")
    // The branch leaves the top circle, on the right, and curves down to the
    // bottom one. The current Lucide drawing curves the other way.
    const passesBy = (x: number, y: number) =>
        icon.evaluate(
            (svg, point) =>
                [
                    ...svg.querySelectorAll<SVGGeometryElement>(
                        "path, line, circle"
                    ),
                ].some((shape) => shape.isPointInStroke(point)),
            { x, y }
        )
    expect(await passesBy(15.4, 15.4)).toBe(true)
    expect(await passesBy(8.6, 8.6)).toBe(false)
})

test.describe("menu no celular", () => {
    test.use({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    })

    test("destaca a Solução atual e CONTATO fecha o menu e fica na página", async ({
        page,
    }) => {
        await openPage(page)
        await menu(page).getByRole("button", { name: "Abrir Menu" }).tap()
        const panel = page.getByRole("dialog", { name: "Menu" })
        await expect(
            panel.getByRole("link", { name: "QUADRO ELÉTRICO" })
        ).toHaveAttribute("aria-current", "page")
        await panel.getByRole("link", { name: "CONTATO" }).tap()
        await expect(panel).toBeHidden()
        await expect(page).toHaveURL(`${PATH}#contato`)
        await expect(contact(page)).toBeInViewport()
    })
})
