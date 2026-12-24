import type { Page } from "@playwright/test"
import { NO_EMAIL_URL } from "../../site/ports.mjs"
import {
    expectBackups,
    deliveries,
    requireSubmission,
    setScenario,
} from "../../support/destinations"
import {
    expectDelivered,
    field,
    fillForm,
    form,
    lead,
    openForm,
    option,
    submitButton,
    SUCCESS,
    type Lead,
} from "../../support/forms"
import { expect, test } from "../../support/test"
import { forgeTurnstile } from "../../support/turnstile"

const status = (page: Page) => form(page).getByRole("status")
const alert = (page: Page) => form(page).getByRole("alert")

async function expectKept(page: Page, data: Lead) {
    await expect(field(page, "Nome Completo")).toHaveValue(data.nome)
    await expect(field(page, "Telefone")).toHaveValue(data.telefone)
    await expect(field(page, "Cidade")).toHaveValue(data.cidade)
    await expect(field(page, "Mensagem")).toHaveValue(data.mensagem)
    await expect(
        form(page).getByRole("checkbox", { checked: true })
    ).toHaveCount(data.servicos.length + 1)
    for (const name of data.servicos)
        await expect(option(page, name)).toBeChecked()
}

test.beforeEach(requireSubmission)

for (const path of [
    "/",
    "/solucoes/climatizacao",
    "/solucoes/seguranca",
    "/solucoes/automacao",
    "/solucoes/energia-solar",
    "/solucoes/quadro-eletrico",
    "/solucoes/instalacao-eletrica",
])
    test(`em ${path}, o pedido é entregue e confirmado na própria página`, async ({
        page,
    }) => {
        const data = lead()
        await openForm(page, path)
        // No Solução comes selected, not even on its own page.
        await expect(form(page).getByRole("checkbox")).toHaveCount(7)
        for (const checkbox of await form(page).getByRole("checkbox").all())
            await expect(checkbox).not.toBeChecked()

        await fillForm(page, data)
        await submitButton(page).click()
        await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
        await expect(page).toHaveURL(path)

        const received = await deliveries(data.nome)
        expect(received).toHaveLength(1)
        expectDelivered(received[0].fields, data, path)
        await expectBackups(data.nome, 0)
    })

test("depois da confirmação, o formulário fica limpo", async ({ page }) => {
    await openForm(page, "/")
    await fillForm(page, lead())
    await submitButton(page).click()
    await expect(status(page)).toHaveText(SUCCESS)
    for (const label of ["Nome Completo", "Telefone", "Cidade", "Mensagem"])
        await expect(field(page, label)).toHaveValue("")
    await expect(
        form(page).getByRole("checkbox", { checked: true })
    ).toHaveCount(0)
})

test("a confirmação sai quando o visitante tenta enviar de novo, sem preencher", async ({
    page,
}) => {
    await openForm(page, "/")
    await fillForm(page, lead())
    await submitButton(page).click()
    await expect(status(page)).toHaveText(SUCCESS)
    await submitButton(page).click()
    await expect(form(page).getByText("Este campo é requerido.")).toHaveCount(4)
    await expect(status(page)).toBeEmpty()
})

test("a mensagem é opcional", async ({ page }) => {
    const data = { ...lead(), mensagem: "" }
    await openForm(page, "/")
    await fillForm(page, data)
    await submitButton(page).click()
    await expect(status(page)).toHaveText(SUCCESS)
    const [{ fields }] = await deliveries(data.nome)
    expectDelivered(fields, data, "/")
})

test("com o n8n fora do ar, o visitante vê a confirmação", async ({ page }) => {
    const data = lead()
    await setScenario(data.nome, { status: 0 })
    await openForm(page, "/")
    await fillForm(page, data)
    await submitButton(page).click()
    await expect(status(page)).toHaveText(SUCCESS)
    await expectBackups(data.nome, 1)
})

test("quando tudo falha, avisa, mantém os dados, oferece o WhatsApp e permite reenviar", async ({
    page,
}) => {
    const data = lead()
    await setScenario(data.nome, { status: 500 })
    await openForm(page, `${NO_EMAIL_URL}/`)
    await fillForm(page, data)
    await submitButton(page).click()
    await expect(alert(page)).toContainText("Não foi possível enviar")
    await expect(status(page)).toBeEmpty()
    await expectKept(page, data)
    await expect(
        alert(page).getByRole("link", { name: /WhatsApp/ })
    ).toHaveAttribute("href", /^https:\/\/wa\.me\/5534996325270\?text=/)

    await setScenario(data.nome, {})
    await submitButton(page).click()
    await expect(status(page)).toHaveText(SUCCESS)
    await expect(alert(page)).toBeHidden()
})

test("sem internet, avisa e mantém os dados", async ({ page }) => {
    const data = lead()
    await openForm(page, "/")
    await fillForm(page, data)
    await page.route("**/api/contato", (route) => route.abort())
    await submitButton(page).click()
    await expect(alert(page)).toContainText("Não foi possível enviar")
    await expectKept(page, data)
})

test("quando o servidor recusa a verificação de segurança, avisa e mantém os dados", async ({
    page,
}) => {
    await forgeTurnstile(page)
    const data = lead()
    await openForm(page, "/")
    await fillForm(page, data)
    await submitButton(page).click()
    await expect(alert(page)).toContainText(
        "Falha na verificação de segurança."
    )
    await expect(
        alert(page).getByRole("link", { name: /WhatsApp/ })
    ).toBeVisible()
    await expectKept(page, data)
    expect(await deliveries(data.nome)).toHaveLength(0)
})

test("clicar duas vezes em enviar gera um só Lead", async ({ page }) => {
    const data = lead()
    await setScenario(data.nome, { delayMs: 1_000 })
    await openForm(page, "/")
    await fillForm(page, data)
    await submitButton(page).dblclick()
    const sending = form(page).getByRole("button", { name: "Enviando..." })
    await expect(sending).toBeDisabled()
    await expect(status(page)).toHaveText(SUCCESS)
    expect(await deliveries(data.nome)).toHaveLength(1)
})

test("o que foi preenchido antes de o formulário carregar é mantido", async ({
    page,
}) => {
    const data = lead()
    // Holds the scripts, as a slow network does.
    let release = () => {}
    const slow = new Promise<void>((done) => (release = done))
    await page.route("**/_astro/*.js", async (route) => {
        await slow
        await route.fallback()
    })
    await page.goto("/", { waitUntil: "commit" })
    await fillForm(page, { ...data, telefone: "34900000000" })
    release()
    await expect(submitButton(page)).toBeEnabled()
    await expectKept(page, data)
})

test("o formulário inteiro funciona pelo teclado", async ({ page }) => {
    const data = { ...lead(), servicos: ["Climatização"], mensagem: "Teste" }
    await openForm(page, "/")
    await field(page, "Nome Completo").focus()
    for (const text of [data.nome, data.telefone, data.cidade]) {
        await page.keyboard.type(text)
        await page.keyboard.press("Tab")
    }
    await expect(option(page, "Climatização")).toBeFocused()
    await page.keyboard.press("Space")
    for (let step = 0; step < 6; step++) await page.keyboard.press("Tab")
    await page.keyboard.type(data.mensagem)
    await page.keyboard.press("Tab")
    await page.keyboard.press("Space")
    await page.keyboard.press("Tab")
    await expect(
        form(page).getByRole("link", { name: "Política de Privacidade" })
    ).toBeFocused()
    await page.keyboard.press("Tab")
    await page.keyboard.press("Enter")
    await expect(status(page)).toHaveText(SUCCESS)
    const [{ fields }] = await deliveries(data.nome)
    expectDelivered(fields, data, "/")
})
