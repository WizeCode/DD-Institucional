import { NO_EMAIL_URL } from "../../site/ports.mjs"
import { requireSubmission, setScenario } from "../../support/destinations"
import {
    fillForm,
    form,
    lead,
    openForm,
    submitButton,
    SUCCESS,
} from "../../support/forms"
import {
    recordDataLayer,
    type DataLayerEntry,
} from "../../support/tag-manager"
import { expect, test as base } from "../../support/test"

// The event the client counts as a conversion (#10).

const test = base.extend<{ dataLayer: DataLayerEntry[] }>({
    dataLayer: async ({ context }, provide) => {
        await provide(await recordDataLayer(context))
    },
})

test.beforeEach(requireSubmission)

/** Every entry about a Lead, whole: anything else in it fails the test. */
const leadEvents = (dataLayer: DataLayerEntry[]) =>
    dataLayer.filter(([, name]) => name === "generate_lead")

test("o Lead confirmado gera um generate_lead, com a página e as Soluções, mesmo com os cookies negados", async ({
    page,
    dataLayer,
}) => {
    await openForm(page, "/solucoes/seguranca")
    await fillForm(page, lead())
    await submitButton(page).click()
    await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
    await expect
        .poll(() => leadEvents(dataLayer))
        .toEqual([
            [
                "event",
                "generate_lead",
                {
                    pagina_origem: "/solucoes/seguranca",
                    solucoes: "Climatização, Energia Solar",
                },
            ],
        ])
})

test("o envio que falha não conta, e o reenvio confirmado conta uma vez", async ({
    page,
    dataLayer,
}) => {
    const data = lead()
    await setScenario(data.nome, { status: 500 })
    await openForm(page, `${NO_EMAIL_URL}/`)
    await fillForm(page, data)
    await submitButton(page).click()
    await expect(form(page).getByRole("alert")).toBeVisible()
    expect(leadEvents(dataLayer)).toEqual([])

    await setScenario(data.nome, {})
    await submitButton(page).click()
    await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
    await expect.poll(() => leadEvents(dataLayer)).toHaveLength(1)
})

test("clicar duas vezes em enviar gera um só generate_lead", async ({
    page,
    dataLayer,
}) => {
    const data = lead()
    await setScenario(data.nome, { delayMs: 1_000 })
    await openForm(page, "/")
    await fillForm(page, data)
    await submitButton(page).dblclick()
    await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
    await expect.poll(() => leadEvents(dataLayer)).toHaveLength(1)
})

test("nada do que o visitante digitou chega à camada de dados", async ({
    page,
    dataLayer,
}) => {
    const { nome, telefone, cidade, mensagem, ...rest } = {
        ...lead(),
        mensagem: "Mensagem de teste automatizado.",
    }
    await openForm(page, "/")
    await fillForm(page, { nome, telefone, cidade, mensagem, ...rest })
    await submitButton(page).click()
    await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
    await expect.poll(() => leadEvents(dataLayer)).toHaveLength(1)

    const everything = JSON.stringify(dataLayer)
    for (const typed of [nome, telefone, cidade, mensagem])
        expect(everything).not.toContain(typed)
    // Nor the phone in another format.
    expect(everything.replace(/\D/g, "")).not.toContain(
        telefone.replace(/\D/g, "")
    )
})
