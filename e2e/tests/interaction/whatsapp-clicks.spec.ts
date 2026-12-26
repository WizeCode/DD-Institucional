import type { Page } from "@playwright/test"
import {
    fillForm,
    form,
    lead,
    openForm,
    submitButton,
} from "../../support/forms"
import { recordDataLayer, type DataLayerEntry } from "../../support/tag-manager"
import { expect, test as base } from "../../support/test"
import { holdTurnstile, reportTurnstile } from "../../support/turnstile"

// Every Clique no WhatsApp is measured, and never as a Lead (#10).

const test = base.extend<{ dataLayer: DataLayerEntry[] }>({
    dataLayer: async ({ context }, provide) => {
        const dataLayer = await recordDataLayer(context)
        // An answer without content keeps the visitor on the page.
        await context.route("https://wa.me/**", (route) =>
            route.fulfill({ status: 204 })
        )
        await provide(dataLayer)
    },
})

// The browser may open connections that interception does not see: they fail
// here instead of reaching WhatsApp.
test.use({ proxy: { server: "http://127.0.0.1:9", bypass: "127.0.0.1" } })

/** Every link to WhatsApp, however its address is written. */
const whatsappLinks = (page: Page) =>
    page.locator('a[href*="wa.me"], a[href*="whatsapp" i]')

/** What the clicks put in the data layer after the page opened, whole. */
const events = (dataLayer: DataLayerEntry[]) =>
    dataLayer.filter(([kind]) => kind === "event")
const click = (position: string) => [
    "event",
    "whatsapp_click",
    { posicao: position },
]

const SOLUTIONS = [
    "climatizacao",
    "seguranca",
    "automacao",
    "energia-solar",
    "quadro-eletrico",
    "instalacao-eletrica",
]

for (const { path, positions } of [
    { path: "/", positions: ["rodape"] },
    { path: "/politica-de-privacidade", positions: ["rodape"] },
    { path: "/endereco-que-nao-existe", positions: ["rodape"] },
    ...SOLUTIONS.map((name) => ({
        path: `/solucoes/${name}`,
        positions: ["abertura", "rodape"],
    })),
])
    test(`em ${path}, cada link do WhatsApp é medido com a posição dele`, async ({
        page,
        dataLayer,
    }) => {
        await page.goto(path)
        for (const link of await whatsappLinks(page).all()) await link.click()
        await expect.poll(() => events(dataLayer)).toEqual(positions.map(click))
    })

test("no menu do celular, o botão ORÇAMENTO é medido", async ({
    page,
    dataLayer,
}) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/")
    await page.getByRole("button", { name: "Abrir Menu" }).click()
    await page.getByRole("link", { name: "ORÇAMENTO" }).click()
    await expect.poll(() => events(dataLayer)).toEqual([click("menu_celular")])
})

test("quando o envio falha, o link do aviso é medido, e não como Lead", async ({
    page,
    dataLayer,
}) => {
    await openForm(page, "/")
    await fillForm(page, lead())
    await page.route("**/api/contato", (route) => route.abort())
    await submitButton(page).click()
    await form(page)
        .getByRole("link", { name: /WhatsApp/ })
        .click()
    await expect
        .poll(() => events(dataLayer))
        .toEqual([click("falha_no_envio")])
})

test("quando a verificação de segurança falha, o link do aviso é medido", async ({
    page,
    dataLayer,
}) => {
    await holdTurnstile(page)
    await page.goto("/")
    await submitButton(page).scrollIntoViewIfNeeded()
    await reportTurnstile(page, "error-callback", "300030")
    await form(page)
        .getByRole("link", { name: /WhatsApp/ })
        .click()
    await expect
        .poll(() => events(dataLayer))
        .toEqual([click("falha_na_verificacao")])
})

test("abrir com o botão do meio conta; o menu do botão direito, não", async ({
    page,
    dataLayer,
}) => {
    await page.goto("/")
    const link = whatsappLinks(page)
    await link.click({ button: "right" })
    await link.click({ button: "middle" })
    await expect.poll(() => events(dataLayer)).toEqual([click("rodape")])
})
