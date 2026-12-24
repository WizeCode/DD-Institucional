import type { Page } from "@playwright/test"
import { expect, test } from "../../support/test"

const main = (page: Page) => page.getByRole("main")
const review = (page: Page, author: string) =>
    main(page).getByRole("listitem").filter({ hasText: author })

/** The cookie notice covers part of the page until it is answered. */
async function openPage(page: Page) {
    await page.goto("/")
    await page.getByRole("button", { name: "Negar" }).click()
}

test("o menu leva a cada seção e destaca a página atual", async ({ page }) => {
    await openPage(page)
    const menu = page.getByRole("banner")
    await expect(
        menu.getByRole("link", { name: "HOME", exact: true })
    ).toHaveAttribute("aria-current", "page")
    for (const { link, section } of [
        { link: "SOLUÇÕES", section: "NOSSAS SOLUÇÕES" },
        { link: "SOBRE NÓS", section: "SOBRE NÓS" },
        { link: "AVALIAÇÕES", section: "AVALIAÇÕES" },
        { link: "CONTATO", section: "SOLICITE UM ORÇAMENTO" },
    ]) {
        await menu.getByRole("link", { name: link, exact: true }).click()
        await expect(
            main(page).getByRole("heading", { level: 2, name: section })
        ).toBeInViewport()
    }
})

test("a Avaliação longa abre inteira e fecha, também pelo teclado", async ({
    page,
}) => {
    await openPage(page)
    for (const { author, end } of [
        { author: "Paulo C", end: "Recomendado a todos!" },
        { author: "Graziele D", end: "os serviços deles agora!!!" },
        { author: "Guilherme Y", end: "um serviço elétrico de confiança!" },
    ]) {
        const card = review(page, author)
        const text = card.getByText(end)
        const height = async () => (await text.boundingBox())!.height
        const closed = await height()

        await card.getByRole("button", { name: "Leia mais" }).click()
        expect(await height()).toBeGreaterThan(closed)

        const close = card.getByRole("button", { name: "Esconder" })
        await expect(close).toBeFocused()
        await page.keyboard.press("Enter")
        expect(await height()).toBe(closed)
    }
    await expect(review(page, "Ruan L").getByRole("button")).toBeHidden()
})

test("a Avaliação só tem o botão quando o texto não cabe", async ({ page }) => {
    const width = (width: number) =>
        page.setViewportSize({ width, height: 900 })
    // At 620 px, a single column, the text fits; at 1440 px, in four, it does not.
    await openPage(page)
    const card = review(page, "Graziele D")
    await card.getByRole("button", { name: "Leia mais" }).click()
    await width(620)
    await card.getByRole("button", { name: "Esconder" }).click()
    await expect(card.getByRole("button")).toBeHidden()
    await width(1440)
    await expect(card.getByRole("button", { name: "Leia mais" })).toBeVisible()
})
