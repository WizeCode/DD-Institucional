import type { Locator, Page } from "@playwright/test"
import { field, openForm, option, submitButton } from "../../support/forms"
import { expect, test } from "../../support/test"

// The sizes and positions are the ones measured on the WordPress site in
// December 2026, in pixels.

/** Distances from the first field, down the page. */
async function expectDistances(
    page: Page,
    [solutions, message, consent, submit]: number[]
) {
    const top = async (item: Locator) => (await item.boundingBox())!.y
    const start = await top(field(page, "Nome Completo"))
    for (const [item, distance] of [
        [option(page, "Climatização"), solutions],
        [field(page, "Mensagem"), message],
        [option(page, "Sim, eu concordo"), consent],
        [submitButton(page), submit],
    ] as const)
        // Less than what the eye sees.
        expect(Math.abs((await top(item)) - start - distance)).toBeLessThan(2)
}

test("no computador, os campos têm a largura do site antigo", async ({
    page,
}) => {
    await openForm(page, "/solucoes/automacao")
    const box = await field(page, "Nome Completo").boundingBox()
    expect(box).toMatchObject({ x: 105, width: 578 })
})

test("no computador, o formulário tem os espaços do site antigo", async ({
    page,
}) => {
    await openForm(page, "/solucoes/automacao")
    await expectDistances(page, [290, 395, 507, 557])
})

test("o botão de enviar é o do site antigo: mais claro até passar o mouse", async ({
    page,
}) => {
    await openForm(page, "/solucoes/automacao")
    const button = submitButton(page)
    expect((await button.boundingBox())!.height).toBeCloseTo(42.4, 0)
    const opacity = () =>
        // Painted on a canvas, any notation becomes red, green, blue and alpha.
        button.evaluate((element) => {
            const context = document.createElement("canvas").getContext("2d")!
            context.fillStyle = getComputedStyle(element).backgroundColor
            context.fillRect(0, 0, 1, 1)
            return context.getImageData(0, 0, 1, 1).data[3] / 255
        })
    // The colour fades in when the button is enabled.
    await expect.poll(opacity).toBeCloseTo(0.85, 2)
    await button.hover()
    await expect.poll(opacity).toBe(1)
    await expect(button).toHaveCSS("scale", "none")
})

test.describe("no celular", () => {
    // Not 390: there the first two Soluções miss a shared line by less than 1px,
    // and the width of a text varies that much between machines, on both sites.
    test.use({ viewport: { width: 386, height: 844 }, isMobile: true })

    test("as Soluções quebram de linha como no site antigo", async ({
        page,
    }) => {
        await openForm(page, "/solucoes/automacao")
        const rows = new Map<number, string[]>()
        for (const name of [
            "Climatização",
            "Segurança",
            "Automação",
            "Energia Solar",
            "Quadro Elétrico",
            "Instalação Elétrica",
        ]) {
            const { y } = (await option(page, name).boundingBox())!
            rows.set(y, [...(rows.get(y) ?? []), name])
        }
        expect([...rows.values()]).toEqual([
            ["Climatização"],
            ["Segurança", "Automação"],
            ["Energia Solar"],
            ["Quadro Elétrico"],
            ["Instalação Elétrica"],
        ])
    })

    test("o formulário tem os espaços do site antigo", async ({ page }) => {
        await openForm(page, "/solucoes/automacao")
        await expectDistances(page, [290, 479, 594, 647])
    })
})
