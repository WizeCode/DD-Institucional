import type { Page } from "@playwright/test"
import { deliveries, requireSubmission } from "../../support/destinations"
import {
    field,
    fillForm,
    form,
    lead,
    openForm,
    option,
    submitButton,
    SUCCESS,
} from "../../support/forms"
import { expect, test } from "../../support/test"

const REQUIRED = "Este campo é requerido."
const INVALID_PHONE = "Por favor insira um número de telefone válido"
const NO_CONSENT = "Este consentimento é requerido."
const TOO_LONG = "Este campo é longo demais."

const solutions = (page: Page) =>
    form(page).getByRole("group", { name: "Serviço de Interesse" })
const consent = (page: Page) => option(page, "Sim, eu concordo")

test.beforeEach(requireSubmission)

test("cada campo obrigatório mostra o seu erro, e o foco vai ao primeiro", async ({
    page,
}) => {
    await openForm(page, "/")
    await submitButton(page).click()
    for (const [control, message] of [
        [field(page, "Nome Completo"), REQUIRED],
        [field(page, "Telefone"), REQUIRED],
        [field(page, "Cidade"), REQUIRED],
        [solutions(page), REQUIRED],
        [consent(page), NO_CONSENT],
    ] as const)
        // The description is what ties the message to its field.
        await expect(control).toHaveAccessibleDescription(message)
    await expect(form(page).getByText(REQUIRED)).toHaveCount(4)
    await expect(form(page).getByText(NO_CONSENT)).toBeVisible()
    await expect(field(page, "Mensagem")).not.toHaveAttribute(
        "aria-invalid",
        "true"
    )
    await expect(field(page, "Nome Completo")).toBeFocused()
    await expect(form(page).getByRole("status")).toBeEmpty()
})

for (const { name, label, value, message } of [
    {
        name: "telefone incompleto",
        label: "Telefone",
        value: "34 9000",
        message: INVALID_PHONE,
    },
    {
        // Cut to eleven digits, it would pass as another number, of area 55.
        name: "telefone incompleto com o código do país",
        label: "Telefone",
        value: "559190000000",
        message: INVALID_PHONE,
    },
    {
        name: "nome longo demais",
        label: "Nome Completo",
        value: "a".repeat(101),
        message: TOO_LONG,
    },
    {
        name: "mensagem longa demais",
        label: "Mensagem",
        value: "a".repeat(2001),
        message: TOO_LONG,
    },
])
    test(`recusa ${name} e aceita depois da correção`, async ({ page }) => {
        const data = lead()
        await openForm(page, "/solucoes/seguranca")
        await fillForm(page, data)
        const control = field(page, label)
        const valid = await control.inputValue()
        await control.fill(value)
        await submitButton(page).click()
        await expect(control).toHaveAccessibleDescription(message)
        await expect(control).toHaveAttribute("aria-invalid", "true")
        expect(await deliveries(data.nome)).toHaveLength(0)

        await control.fill(valid)
        await expect(form(page).getByText(message)).toBeHidden()
        await submitButton(page).click()
        await expect(form(page).getByRole("status")).toHaveText(SUCCESS)
        expect(await deliveries(data.nome)).toHaveLength(1)
    })

for (const { typed, shown } of [
    { typed: "34900000000", shown: "34 90000-0000" },
    { typed: "(34) 3200 0000", shown: "34 3200-0000" },
    { typed: "349000", shown: "34 9000" },
    { typed: "349000000001234", shown: "34 90000-0000" },
    { typed: "+5534900000000", shown: "34 90000-0000" },
    { typed: "+55 (91) 90000-0000", shown: "91 90000-0000" },
    { typed: "5591900000000", shown: "91 90000-0000" },
    { typed: "55900000000", shown: "55 90000-0000" },
    { typed: "+12125550100", shown: "+12125550100" },
])
    test(`digitar ${typed} no telefone mostra ${shown}`, async ({ page }) => {
        await openForm(page, "/")
        await field(page, "Telefone").pressSequentially(typed)
        await expect(field(page, "Telefone")).toHaveValue(shown)
    })

test("o telefone colado ou preenchido com o código do país perde o +55", async ({
    page,
}) => {
    await openForm(page, "/")
    await field(page, "Telefone").fill("+55 34 90000-0000")
    await expect(field(page, "Telefone")).toHaveValue("34 90000-0000")
})

test("o telefone pode ser apagado e corrigido no meio", async ({ page }) => {
    await openForm(page, "/")
    const phone = field(page, "Telefone")
    await phone.pressSequentially("34900000000")
    // The cursor goes after the 3 and the digit is replaced where it is.
    await phone.press("Home")
    await phone.press("ArrowRight")
    await phone.press("Delete")
    await phone.pressSequentially("5")
    await expect(phone).toHaveValue("35 90000-0000")
    await phone.press("End")
    for (let digit = 0; digit < 11; digit++) await phone.press("Backspace")
    await expect(phone).toHaveValue("")
})
